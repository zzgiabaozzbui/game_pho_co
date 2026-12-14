import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProjection,makeRoadGraph,projectSegment,routeLength,elevationAt} from '../src/geo-model.js';
import {project} from '../src/geo.js';
import {isWaterBlocked} from '../src/world.js';
test('geographic projection preserves east/north, metric scale and round-trip',()=>{
 const {project,unproject}=createProjection([105.85,21.03]);
 assert.ok(project([105.851,21.03]).x>100);assert.ok(project([105.85,21.031]).z< -110);
 const p=[105.84674,21.03718];assert.deepEqual(unproject(project(p)),p);
});
test('walking routes follow actual shared OSM node topology, never a diagonal across blocks',()=>{
 const graph=makeRoadGraph({roads:[{id:1,highway:'residential',nodes:[1,2,3,4],coordinates:[[0,0],[0,10],[10,10],[10,0]]}]},([x,z])=>({x,z}));
 const path=graph.route({x:0,z:1},{x:10,z:1});
 assert.equal(routeLength(path),28);assert.ok(path.some(p=>p.z===10));
 assert.equal(graph.nearest({x:5,z:0}).distance,5);
});
test('disconnected private/motorway roads cannot become walking shortcuts',()=>{
 const graph=makeRoadGraph({roads:[
  {id:1,highway:'residential',nodes:[1,2,3],coordinates:[[0,0],[0,10],[10,10]]},
  {id:2,highway:'motorway',nodes:[1,3],coordinates:[[0,0],[10,10]]},
  {id:3,highway:'residential',access:'private',nodes:[1,3],coordinates:[[0,0],[10,10]]},
  {id:4,highway:'footway',nodes:[4,5],coordinates:[[50,50],[60,50]]},
 ]},([x,z])=>({x,z}));
 assert.equal(routeLength(graph.route({x:0,z:0},{x:10,z:10})),20);
 assert.equal(graph.edges.length,2);
});
test('segment snapping clamps endpoints and reports real offset',()=>{
 assert.deepEqual(projectSegment({x:15,z:4},{x:0,z:0},{x:10,z:0}),{x:10,z:0,t:1,distance:Math.sqrt(41)});
});
test('elevationAt models Hanoi Old Quarter topography with Red River dike and Hoan Kiem bowl',()=>{
 const core=elevationAt({x:0,z:0});
 const dike=elevationAt({x:520,z:0});
 const lake=elevationAt({x:250,z:420});
 assert.ok(Number.isFinite(core)&&core>=1.0&&core<=3.2);
 assert.ok(dike>core+1.5&&dike<=6);
 assert.ok(lake<core&&lake>=0);
 assert.equal(elevationAt({x:120,z:-80}),elevationAt({x:120,z:-80}));
});
test('isWaterBlocked blocks Hoan Kiem Lake water while allowing Turtle Island and Hang Bac street',()=>{
 const openWater=project([105.8522,21.0285]);
 const turtleIsland=project([105.85233,21.02788]);
 const hangBac=project([105.8525892,21.0342525]);
 assert.equal(isWaterBlocked(openWater),true);
 assert.equal(isWaterBlocked(turtleIsland),false);
 assert.equal(isWaterBlocked(hangBac),false);
});
