import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { mapData, stationLocations, stationPosition, project, unproject, routeBetween, routeLength, buildRoadGraph } from '../src/geo.js';

const raw = readFileSync(new URL('../public/data/osm-source.json', import.meta.url));
const snapshot = JSON.parse(raw);
const originalWays = new Map(snapshot.elements.filter(e => e.type === 'way').map(e => [e.id, e]));
const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/^(pho|duong|ngo)\s+/, '').trim();
const haversine = (a, b) => {
  const rad = Math.PI / 180, dLat = (b[1] - a[1]) * rad, dLng = (b[0] - a[0]) * rad;
  return 2 * 6371008.8 * Math.asin(Math.sqrt(Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLng / 2) ** 2));
};

test('map attribution and snapshot hash identify the exact supplied OSM source', () => {
  assert.equal(createHash('sha256').update(raw).digest('hex'), mapData.source.rawSHA256);
  assert.equal(mapData.source.osmBaseTimestamp, snapshot.osm3s.timestamp_osm_base);
  assert.equal(mapData.source.license, 'ODbL 1.0');
  assert.equal(mapData.source.attributionURL, 'https://www.openstreetmap.org/copyright');
  assert.ok(mapData.source.query.includes('out body geom'));
});

test('all 36 stations retain exact named OSM road nodes, never seed guesses or a grid', () => {
  const content = JSON.parse(readFileSync(new URL('../src/stations.json', import.meta.url)));
  assert.equal(stationLocations.length, 36);
  assert.equal(new Set(stationLocations.map(s => s.osmNodeId)).size, 36);
  for (const station of stationLocations) {
    const original = originalWays.get(station.osmWayId);
    assert.ok(original, station.slug);
    const i = original.nodes.indexOf(station.osmNodeId);
    assert.ok(i >= 0, station.slug);
    assert.deepEqual([station.lng, station.lat], [original.geometry[i].lon, original.geometry[i].lat]);
    assert.equal(station.sourceName, original.tags['name:vi'] || original.tags.name);
    assert.equal(normalize(station.sourceName), normalize(content.find(s => s.slug === station.slug).nameVi));
    assert.ok(station.lng >= mapData.bounds[0] && station.lng <= mapData.bounds[2]);
    assert.ok(station.lat >= mapData.bounds[1] && station.lat <= mapData.bounds[3]);
  }
  const hangDau = stationLocations.find(s => s.slug === 'hang-dau');
  assert.equal(hangDau.sourceName, 'Phố Hàng Đậu');
  assert.ok(!hangDau.sourceName.startsWith('Ngõ'));
  assert.ok(new Set(stationLocations.map(s => s.lng)).size > 30);
  assert.ok(new Set(stationLocations.map(s => s.lat)).size > 30);
});

test('Hoan Kiem shoreline and island holes are preserved south of Hang Bac', () => {
  const lake = mapData.water.find(w => w.id === 'relation/198437');
  assert.ok(lake && lake.coordinates.length > 100);
  assert.equal(lake.holes.length, 2);
  const bac = stationLocations.find(s => s.slug === 'hang-bac');
  assert.ok(Math.max(...lake.coordinates.map(p => p[1])) < bac.lat);
  for (const item of [...mapData.water, ...mapData.buildings]) {
    for (const ring of [item.coordinates, ...(item.holes || [])]) {
      assert.ok(ring.length >= 4);
      assert.deepEqual(ring[0], ring.at(-1));
    }
  }
});

test('projected metres agree with haversine distances and preserve coordinate round trips', () => {
  for (let i = 0; i < 36; i++) {
    const a = stationLocations[i], b = stationLocations[(i + 13) % 36];
    const ca = [a.lng, a.lat], cb = [b.lng, b.lat], pa = project(ca), pb = project(cb);
    const metres = Math.hypot(pa.x - pb.x, pa.z - pb.z), geodesic = haversine(ca, cb);
    assert.ok(Math.abs(metres - geodesic) / geodesic < .005);
    const roundTrip = unproject(pa);
    assert.ok(Math.abs(roundTrip[0] - ca[0]) < 1e-10 && Math.abs(roundTrip[1] - ca[1]) < 1e-10);
  }
});

test('actual road graph reaches all 36 stations plus treasure with bounded route latency', t => {
  const graph = buildRoadGraph();
  assert.ok(graph.nodes.size > 1000 && graph.edges.length > 1000);
  const start = stationPosition(0), began = performance.now();
  for (let i = 0; i <= 36; i++) {
    const goal = stationPosition(i), route = routeBetween(start, goal);
    assert.ok(route.length >= 2, `no route to ${i}`);
    assert.ok(Math.hypot(route[0].x - start.x, route[0].z - start.z) < .1);
    assert.ok(Math.hypot(route.at(-1).x - goal.x, route.at(-1).z - goal.z) < .1);
    assert.ok(routeLength(route) + .1 >= Math.hypot(goal.x - start.x, goal.z - start.z));
    assert.ok(routeLength(route) < 10000, `unreasonable detour to ${i}`);
    for (const point of route) assert.ok(Number.isFinite(point.x) && Number.isFinite(point.z));
  }
  const ms = performance.now() - began;
  t.diagnostic(`37 real-map routes: ${ms.toFixed(0)} ms total (${(ms / 37).toFixed(1)} ms/route)`);
  assert.ok(ms < 15000, 'routing exceeded 15 seconds for 37 routes');
});
