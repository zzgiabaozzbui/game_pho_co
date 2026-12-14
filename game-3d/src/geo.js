import data from './map-data.json' with {type:'json'};
import locations from './station-locations.json' with {type:'json'};
import {createProjection,makeRoadGraph,routeLength,elevationAt} from './geo-model.js';
export const mapData=data;
export const {project,unproject}=createProjection(data.center);
let graph;
export function buildRoadGraph(){return graph??=makeRoadGraph(data,project);}
export const nearestRoadPoint=position=>buildRoadGraph().nearest(position);
export const routeBetween=(from,to)=>buildRoadGraph().route(from,to);
export {routeLength,elevationAt};
export const stationLocations=locations;
const positions=locations.map(location=>{
 const source=project([location.lng,location.lat]);
 const point=nearestRoadPoint(source);
 if(!point||point.distance>50)throw new Error(`Station is not connected to the walking network: ${location.slug}`);
 return {x:point.x,z:point.z,source,offset:point.distance};
});
// A game chest in the public square, not a real partner or business reward.
const treasure=nearestRoadPoint(project([105.85135,21.0318]));
export function stationPosition(index){return index===36?{x:treasure.x,z:treasure.z}:positions[index];}
export const stationOffsets=positions.map(p=>p.offset);
export const geoBounds={min:project([data.bounds[0],data.bounds[3]]),max:project([data.bounds[2],data.bounds[1]])};
