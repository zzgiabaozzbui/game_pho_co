import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createStaticServer} from '../scripts/serve.mjs';
test('production server serves compressed assets, safe headers and rejects traversal/missing assets',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'phoco-server-'));
 await mkdir(path.join(root,'assets'));await writeFile(path.join(root,'index.html'),'<html>Game</html>');await writeFile(path.join(root,'assets','test-12345678.js'),'const x=1;\n'.repeat(1000));
 const server=await createStaticServer(root);await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`;
 try{
  const index=await fetch(base);assert.equal(index.status,200);assert.match(index.headers.get('content-security-policy'),/script-src 'self'/);assert.equal(index.headers.get('cache-control'),'no-cache');
  const asset=await fetch(base+'/assets/test-12345678.js',{headers:{'Accept-Encoding':'gzip'}});assert.equal(asset.status,200);assert.equal(asset.headers.get('content-encoding'),'gzip');assert.match(asset.headers.get('cache-control'),/immutable/);assert.ok((await asset.text()).startsWith('const x'));
  assert.equal((await fetch(base+'/missing.js')).status,404);assert.equal((await fetch(base+'/..%2fsecret')).status,400);assert.equal((await fetch(base,{method:'POST'})).status,405);
  const cached=await fetch(base+'/assets/test-12345678.js',{headers:{'If-None-Match':asset.headers.get('etag')}});assert.equal(cached.status,304);
  const head=await fetch(base+'/healthz',{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
 }finally{await new Promise(resolve=>server.close(resolve));await rm(root,{recursive:true,force:true});}
});
