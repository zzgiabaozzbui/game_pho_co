/** Read literals through the TypeScript AST. Never imports or executes the seed. */
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../../web/package.json', import.meta.url));
const ts = require('typescript');
const source = await readFile(new URL('../../../web/prisma/seed.ts', import.meta.url), 'utf8');
const ast = ts.createSourceFile('seed.ts', source, ts.ScriptTarget.Latest, true);
let array;
function visit(node) {
  if (ts.isVariableDeclaration(node) && node.name.getText(ast) === 'stations') array = node.initializer;
  ts.forEachChild(node, visit);
}
visit(ast);
function literal(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
  if (ts.isObjectLiteralExpression(node)) return Object.fromEntries(node.properties.map((property) => {
    if (!ts.isPropertyAssignment(property)) throw new Error('Seed must contain literal properties only');
    return [property.name.getText(ast).replace(/^['"]|['"]$/g, ''), literal(property.initializer)];
  }));
  throw new Error(`Unsupported nonliteral seed node: ${node?.getText(ast)}`);
}
if (!array || !ts.isArrayLiteralExpression(array)) throw new Error('Missing stations literal array');
const fields = ['slug', 'nameVi', 'nameEn', 'storyVi', 'storyEn', 'questionVi', 'questionEn', 'options', 'correctIndex', 'hintVi', 'hintEn'];
const stations = literal(array).map((station) => Object.fromEntries(fields.map((key) => [key, station[key]])));
if (stations.length !== 36 || new Set(stations.map((station) => station.slug)).size !== 36) throw new Error('Expected 36 unique stations');
await writeFile(new URL('../src/stations.json', import.meta.url), JSON.stringify(stations, null, 2) + '\n');
try {
  const locations = JSON.parse(await readFile(new URL('../src/station-locations.json', import.meta.url), 'utf8'));
  let updatedSeed = source;
  for (const loc of locations) {
    const re = new RegExp(`(slug:\\s*"${loc.slug}"[\\s\\S]*?lat:\\s*)[0-9.]+(,\\s*\\r?\\n\\s*lng:\\s*)[0-9.]+`);
    updatedSeed = updatedSeed.replace(re, `$1${loc.lat}$2${loc.lng}`);
  }
  if (updatedSeed !== source) await writeFile(new URL('../../../web/prisma/seed.ts', import.meta.url), updatedSeed);
} catch { /* Optional coordinate sync when station-locations.json exists. */ }
console.log(`Imported ${stations.length} stations without QR tokens or database access.`);
