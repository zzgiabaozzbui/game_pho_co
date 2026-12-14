// Local tangent-plane coordinates: east = +x, north = -z, units = metres.
const R = 6371008.8, RAD = Math.PI / 180;
export function createProjection(center) {
 const scale = R * RAD, eastScale = scale * Math.cos(center[1] * RAD);
 return {
  project: ([lng,lat]) => ({x:(lng-center[0])*eastScale,z:-(lat-center[1])*scale}),
  unproject: ({x,z}) => [center[0]+x/eastScale,center[1]-z/scale],
 };
}
export const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
export function projectSegment(p,a,b) {
 const dx=b.x-a.x,dz=b.z-a.z;
 const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
 const point={x:a.x+t*dx,z:a.z+t*dz};
 return {...point,t,distance:distance(p,point)};
}
export function makeRoadGraph(data, project) {
 const nodes=new Map(), edges=[];
 for(const road of data.roads) {
  if(road.walkable===false)continue;
  if(['motorway','motorway_link','trunk','trunk_link','construction','proposed'].includes(road.highway)||(road.foot??road.tags?.foot)==='no'||(road.access??road.tags?.access)==='private')continue;
  road.coordinates.forEach((coordinate,i)=>{
   const id=road.nodes[i];if(!nodes.has(id))nodes.set(id,{id,...project(coordinate),neighbors:[]});
   if(!i)return;
   const a=nodes.get(road.nodes[i-1]), b=nodes.get(id),length=distance(a,b);
   if(length===0)return;
   a.neighbors.push({id:b.id,length});b.neighbors.push({id:a.id,length});
   edges.push({a,b,length,roadId:road.id,name:road.name,highway:road.highway});
  });
 }
 // OSM contains disconnected private courtyards. Game travel uses the largest public component.
 const seen=new Set();let largest=new Set();
 for(const id of nodes.keys()) {
  if(seen.has(id))continue;
  const component=new Set([id]),queue=[id];seen.add(id);
  for(let n=0;n<queue.length;n++)for(const next of nodes.get(queue[n]).neighbors){if(!seen.has(next.id)){seen.add(next.id);component.add(next.id);queue.push(next.id);}}
  if(component.size>largest.size)largest=component;
 }
 const walkEdges=edges.filter(edge=>largest.has(edge.a.id));
 const CELL=60, grid=new Map();
 for(const edge of walkEdges){
  const x0=Math.floor((Math.min(edge.a.x,edge.b.x)-20)/CELL), x1=Math.floor((Math.max(edge.a.x,edge.b.x)+20)/CELL);
  const z0=Math.floor((Math.min(edge.a.z,edge.b.z)-20)/CELL), z1=Math.floor((Math.max(edge.a.z,edge.b.z)+20)/CELL);
  for(let gx=x0;gx<=x1;gx++)for(let gz=z0;gz<=z1;gz++){
   const key=`${gx}:${gz}`;
   let bucket=grid.get(key);
   if(!bucket){bucket=[];grid.set(key,bucket);}
   bucket.push(edge);
  }
 }
 function nearest(point) {
  let best=null;
  const cx=Math.floor(point.x/CELL), cz=Math.floor(point.z/CELL);
  const local=new Set();
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   const bucket=grid.get(`${cx+dx}:${cz+dz}`);
   if(bucket)for(const edge of bucket)local.add(edge);
  }
  if(local.size){
   for(const edge of local){
    const candidate=projectSegment(point,edge.a,edge.b);
    if(!best||candidate.distance<best.distance)best={...candidate,edge};
   }
   if(best&&best.distance<=CELL*0.75)return best;
  }
  for(const edge of walkEdges){const candidate=projectSegment(point,edge.a,edge.b);if(!best||candidate.distance<best.distance)best={...candidate,edge};}
  return best;
 }
 function shortest(startId,endId) {
  const costs=new Map([[startId,0]]), previous=new Map(),done=new Set();
  // Binary min heap keeps routing bounded on the neighbourhood graph.
  const heap=[];
  function push(id,cost){let i=heap.length;heap.push({id,cost});while(i>0){const p=(i-1)>>1;if(heap[p].cost<=cost)break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}}
  function pop(){const root=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){let child=i*2+1;if(child>=heap.length)break;if(child+1<heap.length&&heap[child+1].cost<heap[child].cost)child++;if(heap[i].cost<=heap[child].cost)break;[heap[i],heap[child]]=[heap[child],heap[i]];i=child;}}return root;}
  push(startId,0);
  while(heap.length){const {id,cost}=pop();if(done.has(id))continue;done.add(id);if(id===endId){const path=[nodes.get(id)];let at=id;while(previous.has(at)){at=previous.get(at);path.push(nodes.get(at));}return {path:path.reverse(),length:cost};}for(const next of nodes.get(id).neighbors){const candidate=cost+next.length;if(candidate<(costs.get(next.id)??Infinity)){costs.set(next.id,candidate);previous.set(next.id,id);push(next.id,candidate);}}}
  return null;
 }
 function route(from,to) {
  const a=nearest(from), b=nearest(to);if(!a||!b)return [];
  if(a.edge===b.edge)return [{x:a.x,z:a.z},{x:b.x,z:b.z}];
  let best=null;
  for(const start of [a.edge.a,a.edge.b])for(const end of [b.edge.a,b.edge.b]){
   const found=shortest(start.id,end.id);if(!found)continue;
   const length=distance(a,start)+found.length+distance(end,b);
   if(!best||length<best.length)best={length,path:[{x:a.x,z:a.z},...found.path.map(({x,z})=>({x,z})),{x:b.x,z:b.z}]};
  }
  return best?.path??[];
 }
 return {nodes,edges:walkEdges,component:largest,nearest,route};
}
export const routeLength = path => path.reduce((total,p,i)=>i?total+distance(path[i-1],p):0,0);
export function elevationAt(point) {
 const x=Number(point?.x)||0, z=Number(point?.z)||0;
 const base=1.6+Math.max(0,(x+600)/1600)*.5+Math.max(0,(-z+200)/1400)*.4;
 const undulation=Math.sin(x*.0045+z*.0032)*.42+Math.cos(x*.0028-z*.0051)*.31;
 const dikeRamp=x>320?Math.min(1,(x-320)/220):0;
 const dike=dikeRamp*dikeRamp*(3-2*dikeRamp)*2.6;
 const lakeDx=(x-250)/160, lakeDz=(z-420)/260, lakeDistSq=lakeDx*lakeDx+lakeDz*lakeDz;
 const lakeBowl=lakeDistSq<1.8?Math.exp(-lakeDistSq*1.6)*1.45:0;
 return Math.max(.2,Math.min(5.8,base+undulation+dike-lakeBowl));
}
