/** One bounded OSM snapshot. No map tiles, geocoding bulk calls, or seed execution. */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const bounds = [105.839, 21.0205, 105.859, 21.045];
const [west, south, east, north] = bounds;
const bbox = `${south},${west},${north},${east}`;
const query = `[out:json][timeout:120];(way[highway](${bbox});way[building](${bbox});relation[building](${bbox});way[natural=water](${bbox});relation[natural=water](${bbox});way[waterway=riverbank](${bbox});relation[waterway=riverbank](${bbox});nwr[historic](${bbox});nwr[tourism](${bbox});nwr[amenity=place_of_worship](${bbox}););out body geom;`;
const rawURL = new URL('../public/data/osm-source.json', import.meta.url);
let raw;
let endpoint = 'https://overpass-api.de/api/interpreter';
const reuse = process.argv.includes('--reuse');
if (reuse) raw = await readFile(rawURL, 'utf8');
else {
  const response = await fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'PhoCo3D/1.0 (bounded cultural game map snapshot)' },
    body: new URLSearchParams({ data: query }), signal: AbortSignal.timeout(150000),
  });
  if (!response.ok) throw new Error(`Overpass ${response.status}: ${(await response.text()).slice(0, 400)}`);
  raw = await response.text();
  const parsed = JSON.parse(raw);
  if (parsed.remark) throw new Error(`Incomplete Overpass response: ${parsed.remark}`);
  await mkdir(new URL('../public/data/', import.meta.url), { recursive: true });
  await writeFile(rawURL, raw);
}
const snapshot = JSON.parse(raw);
if (snapshot.remark || !Array.isArray(snapshot.elements)) throw new Error('Invalid/incomplete OSM snapshot');
const elements = snapshot.elements;
const coordinate = (node) => [node.lon, node.lat];
const geometry = (element) => (element.geometry || []).filter(Boolean).map(coordinate);
const closed = (ring) => ring.length >= 4 && ring[0][0] === ring.at(-1)[0] && ring[0][1] === ring.at(-1)[1];
const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
function stitch(members) {
  const pending = members.map(geometry).filter((line) => line.length > 1);
  const rings = [];
  while (pending.length) {
    let ring = pending.shift();
    let changed = true;
    while (!closed(ring) && changed) {
      changed = false;
      for (let i = 0; i < pending.length; i++) {
        let line = pending[i];
        if (same(ring.at(-1), line[0])) ring.push(...line.slice(1));
        else if (same(ring.at(-1), line.at(-1))) ring.push(...line.slice(0, -1).reverse());
        else if (same(ring[0], line.at(-1))) ring.unshift(...line.slice(0, -1));
        else if (same(ring[0], line[0])) ring.unshift(...line.slice(1).reverse());
        else continue;
        pending.splice(i, 1); changed = true; break;
      }
    }
    if (closed(ring)) rings.push(ring);
  }
  return rings;
}
function polygons(element) {
  if (element.type === 'way') { const ring = geometry(element); return closed(ring) ? [{ coordinates: ring, holes: [] }] : []; }
  if (element.type !== 'relation') return [];
  const members = element.members || [];
  const outer = stitch(members.filter((m) => m.type === 'way' && m.role !== 'inner'));
  const inner = stitch(members.filter((m) => m.type === 'way' && m.role === 'inner'));
  return outer.map((coordinates) => ({ coordinates, holes: inner.filter((hole) => pointInRing(hole[0], coordinates)) }));
}
function pointInRing(point, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > point[1]) !== (b[1] > point[1]) && point[0] < (b[0] - a[0]) * (point[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
function centerOf(element) {
  if (element.type === 'node') return coordinate(element);
  const b = element.bounds;
  return b ? [(b.minlon + b.maxlon) / 2, (b.minlat + b.maxlat) / 2] : null;
}
const nameOf = (e) => e.tags?.['name:vi'] || e.tags?.name || '';
const nameEnOf = (e) => e.tags?.['name:en'] || '';
const walkable = (tags) => !['no', 'private'].includes(tags.foot) &&
  (['yes', 'designated', 'permissive'].includes(tags.foot) ||
    (!['no', 'private'].includes(tags.access) && !['motorway', 'motorway_link', 'trunk', 'trunk_link', 'construction', 'proposed'].includes(tags.highway)));
const roads = elements.filter((e) => e.type === 'way' && e.tags?.highway && e.nodes?.length === e.geometry?.length && e.geometry.every(Boolean)).map((e) => {
  const tags = {};
  if (e.tags.bridge === 'yes') tags.bridge = 'yes';
  if (e.tags.width) tags.width = e.tags.width;
  if (e.tags.foot) tags.foot = e.tags.foot;
  if (e.tags.access) tags.access = e.tags.access;
  if (e.tags['name:vi']) tags['name:vi'] = e.tags['name:vi'];
  if (e.tags['name:en']) tags['name:en'] = e.tags['name:en'];
  if (e.tags['alt_name']) tags['alt_name'] = e.tags['alt_name'];
  return {
    id: e.id, name: nameOf(e), highway: e.tags.highway, nodes: e.nodes, coordinates: geometry(e), tags, walkable: walkable(e.tags),
  };
});
// Multipolygon member ways are represented by their relation, avoiding doubled surfaces.
const polygonMemberIds = new Set(elements.filter((e) => e.type === 'relation' && (e.tags?.building || e.tags?.natural === 'water' || e.tags?.waterway === 'riverbank')).flatMap((e) => (e.members || []).filter((m) => m.type === 'way').map((m) => m.ref)));
const buildings = [], water = [], landmarks = [];
for (const e of elements) {
  const tags = e.tags || {};
  if (!(e.type === 'way' && polygonMemberIds.has(e.id))) {
    const shapes = polygons(e);
    if (tags.building) {
      for (const shape of shapes) {
        const b = { id: `${e.type}/${e.id}`, ...shape, levels: Number.parseFloat(tags['building:levels']) || null, height: Number.parseFloat(tags.height) || null };
        const n = nameOf(e);
        if (n) b.name = n;
        buildings.push(b);
      }
    }
    if (tags.natural === 'water' || tags.waterway === 'riverbank') {
      for (const shape of shapes) {
        water.push({ id: `${e.type}/${e.id}`, ...shape, name: nameOf(e), nameEn: nameEnOf(e) });
      }
    }
  }
  if (nameOf(e) && (tags.historic || tags.tourism || tags.amenity === 'place_of_worship')) {
    const coordinates = centerOf(e);
    if (coordinates) {
      const lTags = {};
      if (tags.historic) lTags.historic = tags.historic;
      if (tags.tourism) lTags.tourism = tags.tourism;
      if (tags.amenity) lTags.amenity = tags.amenity;
      landmarks.push({ id: `${e.type}/${e.id}`, name: nameOf(e), nameEn: nameEnOf(e), coordinates, tags: lTags });
    }
  }
}
const normalizeStrict = (text) => String(text || '').normalize('NFC').toLowerCase().replace(/^(phố|đường|ngõ|pho|duong|ngo|street)\s+/, '').trim();
const normalizeAscii = (text) => String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/^(pho|duong|ngo|street)\s+/, '').trim();
const isAlleyName = (text) => /^(ngõ|ngo|ngách|ngach|hẻm|hem)\s+/i.test(String(text || '').normalize('NFC').trim());
const stations = JSON.parse(await readFile(new URL('../src/stations.json', import.meta.url), 'utf8'));
const matches = stations.map((station) => {
  const expectedStrict = normalizeStrict(station.nameVi);
  const expectedAscii = normalizeAscii(station.nameVi);
  let candidates = roads.filter((road) => road.walkable && [road.name, road.tags['name:vi'], road.tags['alt_name']].filter(Boolean).some((name) => name.split(';').some((alias) => normalizeStrict(alias) === expectedStrict)));
  if (!candidates.length) {
    candidates = roads.filter((road) => road.walkable && [road.name, road.tags['name:vi'], road.tags['alt_name']].filter(Boolean).some((name) => name.split(';').some((alias) => normalizeAscii(alias) === expectedAscii)));
  }
  const streetCandidates = candidates.filter((road) => !isAlleyName(road.name) && road.highway !== 'service' && road.highway !== 'footway');
  if (streetCandidates.length) candidates = streetCandidates;
  if (!candidates.length) return { slug: station.slug, missing: true, expectedName: station.nameVi };
  // Select the longest named segment and an existing midpoint node: always on actual road topology.
  const distance = (a, b) => Math.hypot((b[0] - a[0]) * Math.cos(21.03 * Math.PI / 180), b[1] - a[1]);
  const length = (road) => road.coordinates.slice(1).reduce((sum, p, i) => sum + distance(road.coordinates[i], p), 0);
  candidates.sort((a, b) => length(b) - length(a));
  const road = candidates[0], half = length(road) / 2;
  let accumulated = 0, index = 0;
  for (let i = 1; i < road.coordinates.length; i++) { accumulated += distance(road.coordinates[i - 1], road.coordinates[i]); index = i; if (accumulated >= half) break; }
  const [lng, lat] = road.coordinates[index];
  return { slug: station.slug, lng, lat, osmWayId: road.id, osmNodeId: road.nodes[index], sourceName: road.name, matchedWayIds: candidates.map((candidate) => candidate.id) };
});
const missing = matches.filter((station) => station.missing);
let originalFetchedAt;
if (reuse) { try { originalFetchedAt = JSON.parse(await readFile(new URL('../src/map-data.json', import.meta.url), 'utf8')).source.fetchedAt; } catch {} }
const source = {
  provider: 'OpenStreetMap contributors', license: 'ODbL 1.0', attributionURL: 'https://www.openstreetmap.org/copyright',
  endpoint, query, fetchedAt: originalFetchedAt || new Date().toISOString(),
  osmBaseTimestamp: snapshot.osm3s?.timestamp_osm_base || null,
  rawSHA256: createHash('sha256').update(raw).digest('hex'), rawPath: 'public/data/osm-source.json',
};
const map = { bounds, center: [(west + east) / 2, (south + north) / 2], roads, buildings, water, landmarks, source };
const graph = new Map();
for (const road of roads.filter((road) => road.walkable)) {
  for (let i = 1; i < road.nodes.length; i++) {
    const a = road.nodes[i - 1], b = road.nodes[i];
    if (!graph.has(a)) graph.set(a, new Set());
    if (!graph.has(b)) graph.set(b, new Set());
    graph.get(a).add(b); graph.get(b).add(a);
  }
}
const visited = new Set(matches[0].osmNodeId ? [matches[0].osmNodeId] : []), queue = [...visited];
for (let i = 0; i < queue.length; i++) for (const next of graph.get(queue[i]) || []) {
  if (!visited.has(next)) { visited.add(next); queue.push(next); }
}
const audit = {
  roads: roads.length, walkableRoads: roads.filter((road) => road.walkable).length,
  buildings: buildings.length, waterPolygons: water.length, landmarks: landmarks.length,
  matchedStations: matches.length - missing.length, missingStations: missing.map((station) => station.slug),
  unreachableStations: matches.filter((station) => !station.missing && !visited.has(station.osmNodeId)).map((station) => station.slug),
  outsideStations: matches.filter((station) => !station.missing && (station.lng < west || station.lng > east || station.lat < south || station.lat > north)).map((station) => station.slug),
  duplicateStationNodes: matches.filter((station, i) => station.osmNodeId && matches.findIndex((other) => other.osmNodeId === station.osmNodeId) !== i).map((station) => station.slug),
  walkableGraphNodes: graph.size, nodesConnectedToFirstStation: visited.size,
  buildingsWithHeightOrLevels: buildings.filter((building) => building.height || building.levels).length,
};
source.audit = audit;
await writeFile(new URL('../src/map-data.json', import.meta.url), JSON.stringify(map) + '\n');
await writeFile(new URL('../src/station-locations.json', import.meta.url), JSON.stringify(matches, null, 2) + '\n');
console.log(JSON.stringify({ ...audit, sha256: source.rawSHA256 }, null, 2));
if (missing.length || audit.unreachableStations.length || audit.outsideStations.length || audit.duplicateStationNodes.length) process.exitCode = 1;
