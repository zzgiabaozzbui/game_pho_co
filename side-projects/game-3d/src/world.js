import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mapData, project, unproject, stationPosition, nearestRoadPoint, routeBetween, routeLength, elevationAt } from './geo.js';
import { createPBRCatalog } from './pbr-materials.js';
import { buildHeritageMonuments, buildTravelerAvatar, createAtmosphereParticles } from './world-assets.js';
export { stationPosition, elevationAt } from './geo.js';

const AUTO_SPEED = 35, WALK_SPEED = 12, CHECK_IN_RADIUS = 22;
const ROAD_WIDTH = {motorway:18,trunk:17,primary:15,secondary:12,tertiary:10,residential:7,unclassified:7,living_street:5,service:5,pedestrian:6,footway:3,path:2.5,steps:2.5,cycleway:3};

export function pointInside(p, polygon) {
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
    const a=polygon[i],b=polygon[j];
    if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x) inside=!inside;
  }
  return inside;
}
function sanitizeNormals(geometry) {
  const n = geometry.attributes.normal;
  if (!n) return geometry;
  for (let i = 0; i < n.count; i++) {
    const x = n.getX(i), y = n.getY(i), z = n.getZ(i);
    const len = Math.hypot(x, y, z);
    if (!Number.isFinite(len) || len < 1e-4) n.setXYZ(i, 0, 1, 0);
    else if (Math.abs(len - 1) > 1e-3) n.setXYZ(i, x / len, y / len, z / len);
  }
  return geometry;
}
function polygonPoints(coordinates) {
  if(!Array.isArray(coordinates)) return [];
  const ring=typeof coordinates[0]?.[0]==='number'?coordinates:coordinates[0];
  if(!ring) return [];
  const points=ring.filter(p=>Number.isFinite(p?.[0])&&Number.isFinite(p?.[1])).map(project);
  if(points.length>1&&Math.hypot(points[0].x-points.at(-1).x,points[0].z-points.at(-1).z)<.01)points.pop();
  return points;
}
function polygonShape(points, holes=[]) {
  const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(p.x,-p.z)));
  for(const coordinates of holes) {
    const ring=polygonPoints(coordinates);
    if(ring.length>=3)shape.holes.push(new THREE.Path(ring.map(p=>new THREE.Vector2(p.x,-p.z))));
  }
  return shape;
}
const cachedWaterPolygons=(mapData.water||[]).map(water=>{
  const points=polygonPoints(water.coordinates);
  const bbox={minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity};
  points.forEach(p=>{bbox.minX=Math.min(bbox.minX,p.x);bbox.maxX=Math.max(bbox.maxX,p.x);bbox.minZ=Math.min(bbox.minZ,p.z);bbox.maxZ=Math.max(bbox.maxZ,p.z);});
  return {points,holes:(water.holes||[]).map(polygonPoints),...bbox};
}).filter(w=>w.points.length>=3);
const cachedBridgeSegments=(mapData.roads||[]).filter(r=>r.tags?.bridge==='yes'&&r.walkable!==false).flatMap(r=>{
  const pts=(r.coordinates||[]).map(project);
  const segs=[];
  for(let i=1;i<pts.length;i++)segs.push([pts[i-1],pts[i]]);
  return segs;
});
export function isWaterBlocked(p) {
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))return false;
  for(const [a,b] of cachedBridgeSegments){
    const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
    if(Math.hypot(p.x-(a.x+t*dx),p.z-(a.z+t*dz))<=4.5)return false;
  }
  return cachedWaterPolygons.some(w=>p.x>w.minX&&p.x<w.maxX&&p.z>w.minZ&&p.z<w.maxZ&&pointInside(p,w.points)&&!w.holes.some(h=>pointInside(p,h)));
}
function ribbon(points,width,yOffset) {
  const positions=[],uvs=[];
  const radius=width/2;
  const circleSegs=10;
  let dist=0;
  for(let i=0;i<points.length;i++){
    const c=points[i],yc=elevationAt(c)+yOffset;
    for(let s=0;s<circleSegs;s++){
      const a0=(s/circleSegs)*Math.PI*2,a1=((s+1)/circleSegs)*Math.PI*2;
      const x0=Math.cos(a0)*radius,z0=Math.sin(a0)*radius;
      const x1=Math.cos(a1)*radius,z1=Math.sin(a1)*radius;
      positions.push(c.x,yc,c.z, c.x+x1,yc,c.z+z1, c.x+x0,yc,c.z+z0);
      uvs.push(0.5,0.5, 0.5+Math.cos(a1)*0.5,0.5+Math.sin(a1)*0.5, 0.5+Math.cos(a0)*0.5,0.5+Math.sin(a0)*0.5);
    }
  }
  for(let i=1;i<points.length;i++) {
    const a=points[i-1],b=points[i],length=Math.hypot(b.x-a.x,b.z-a.z);
    if(length<.01)continue;
    const nx=-(b.z-a.z)/length*radius,nz=(b.x-a.x)/length*radius;
    const ya=elevationAt(a)+yOffset,yb=elevationAt(b)+yOffset;
    const p=[a.x+nx,ya,a.z+nz],q=[a.x-nx,ya,a.z-nz],r=[b.x+nx,yb,b.z+nz],s=[b.x-nx,yb,b.z-nz];
    positions.push(...p,...r,...q,...q,...r,...s);
    const v0=dist*0.2,v1=(dist+length)*0.2;
    uvs.push(0,v0, 0,v1, 1,v0, 1,v0, 0,v1, 1,v1);
    dist+=length;
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.computeVertexNormals();
  return sanitizeNormals(geometry);
}

// Cinematic Golden-Hour Warm Vignette + Filmic Contrast Shader
const HanoiFilmicGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    vignetteStrength: { value: 0.22 },
    warmth: { value: 0.024 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float vignetteStrength;
    uniform float warmth;
    varying vec2 vUv;
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 col = texel.rgb;
      // Subtle golden-hour warmth & shadow jade tint without blowing out highlights
      col.r += warmth * 0.7;
      col.g += warmth * 0.25;
      col.b -= warmth * 0.2;
      // Gentle filmic S-curve contrast
      col = clamp(mix(col, smoothstep(0.0, 1.0, col), 0.16), 0.0, 1.0);
      // Soft optical vignette framing the streets
      vec2 centered = vUv - 0.5;
      float vig = 1.0 - dot(centered, centered) * vignetteStrength * 2.1;
      col *= clamp(vig, 0.74, 1.0);
      gl_FragColor = vec4(col, texel.a);
    }
  `,
};

/** Source geographic geometry; all scene coordinates and route lengths are metres. */
export function createWorld(container,stations,callbacks={}) {
  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#d2bda0');
  scene.fog=new THREE.FogExp2('#d2bda0',.00022);

  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=0.92;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';
  renderer.domElement.setAttribute('aria-label','Geographic 3D map of Hanoi Old Quarter');
  container.appendChild(renderer.domElement);

  const camera=new THREE.PerspectiveCamera(40,1,1,12000),resources=new Set();
  const own=value=>{if(value&&typeof value.dispose==='function')resources.add(value);return value;};
  const pbr=createPBRCatalog(own);

  // Image-Based Lighting (IBL) via PMREMGenerator + RoomEnvironment for balanced specular reflections
  try {
    const pmrem=new THREE.PMREMGenerator(renderer);
    const envTex=pmrem.fromScene(new RoomEnvironment(),0.04).texture;
    scene.environment=own(envTex);
    scene.environmentIntensity=0.28;
    pmrem.dispose();
  } catch { /* Graceful fallback if PMREM unavailable */ }

  // Preetham Physical Atmospheric Sky Dome (Golden Hour sunset over Hanoi)
  try {
    const sky=new Sky();
    sky.scale.setScalar(9500);
    const su=sky.material.uniforms;
    su.turbidity.value=6.5;
    su.rayleigh.value=2.1;
    su.mieCoefficient.value=0.005;
    su.mieDirectionalG.value=0.82;
    const sunDir=new THREE.Vector3(-230,380,180).normalize();
    su.sunPosition.value.copy(sunDir);
    scene.add(sky);
    own(sky.geometry);own(sky.material);
  } catch { /* Sky optional */ }

  const material=(color,options={})=>own(new THREE.MeshStandardMaterial({color,roughness:.84,metalness:.04,...options}));
  const basic=(color,options={})=>own(new THREE.MeshBasicMaterial({color,...options}));
  const makeMesh=(geometry,mat)=>{const object=new THREE.Mesh(own(geometry),mat);object.receiveShadow=true;scene.add(object);return object;};
  const corners=[project([mapData.bounds[0],mapData.bounds[1]]),project([mapData.bounds[2],mapData.bounds[3]])];
  const bounds={minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
  const withinBounds=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.x>=bounds.minX&&p.x<=bounds.maxX&&p.z>=bounds.minZ&&p.z<=bounds.maxZ;
  const mapCenter=new THREE.Vector3((bounds.minX+bounds.maxX)/2,0,(bounds.minZ+bounds.maxZ)/2);
  const mapSize=Math.max(bounds.maxX-bounds.minX,bounds.maxZ-bounds.minZ);
  renderer.clippingPlanes=[new THREE.Plane(new THREE.Vector3(1,0,0),-bounds.minX),new THREE.Plane(new THREE.Vector3(-1,0,0),bounds.maxX),new THREE.Plane(new THREE.Vector3(0,0,1),-bounds.minZ),new THREE.Plane(new THREE.Vector3(0,0,-1),bounds.maxZ)];

  // 1. High-resolution DEM Terrain with submerged lakebeds, slope-aware vertex colors & micro-bump
  const groundGeom=new THREE.PlaneGeometry(bounds.maxX-bounds.minX,bounds.maxZ-bounds.minZ,128,128);
  groundGeom.rotateX(-Math.PI/2);
  groundGeom.translate(mapCenter.x,0,mapCenter.z);
  const gPos=groundGeom.attributes.position,gColors=[];
  const lakesideGrass=new THREE.Color('#7f9468'),oldQuarterEarth=new THREE.Color('#b0a286'),dikeSlope=new THREE.Color('#bda988'),lakeBed=new THREE.Color('#1a3d38');
  for(let i=0;i<gPos.count;i++) {
    const vx=gPos.getX(i),vz=gPos.getZ(i),vy=elevationAt({x:vx,z:vz});
    const inLake=cachedWaterPolygons.some(w=>vx>w.minX&&vx<w.maxX&&vz>w.minZ&&vz<w.maxZ&&pointInside({x:vx,z:vz},w.points)&&!w.holes.some(h=>pointInside({x:vx,z:vz},h)));
    if(inLake){
      gPos.setY(i,vy-1.25);
      gColors.push(lakeBed.r,lakeBed.g,lakeBed.b);
    } else {
      gPos.setY(i,vy-.32);
      const t=THREE.MathUtils.clamp((vy-.2)/4.2,0,1);
      const col=t<0.35?lakesideGrass.clone().lerp(oldQuarterEarth,t/0.35):oldQuarterEarth.clone().lerp(dikeSlope,(t-0.35)/0.65);
      gColors.push(col.r,col.g,col.b);
    }
  }
  groundGeom.setAttribute('color',new THREE.Float32BufferAttribute(gColors,3));
  groundGeom.computeVertexNormals();
  const ground=makeMesh(groundGeom,material('#ffffff',{vertexColors:true,roughness:.94,bumpMap:pbr.roadBump,bumpScale:.14}));

  // 2. Multi-Layer Golden-Hour Lighting Rig (Calibrated HDR ratios to prevent highlight clipping)
  scene.add(new THREE.HemisphereLight('#f5e1be','#3f544f',1.05));
  const sun=new THREE.DirectionalLight('#ffcf8c',1.75);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-175,right:175,top:175,bottom:-175,near:10,far:1100});
  sun.shadow.bias=-.00035;
  sun.shadow.normalBias=.38;
  scene.add(sun,sun.target);

  const rimLight=new THREE.DirectionalLight('#84a5ba',0.42);
  rimLight.position.set(240,260,-220);
  scene.add(rimLight);

  // 3. Hanoi Old Quarter Tube-Houses ("Nhà ống") with Stucco Facades, Terracotta Tile Roofs & 3D Louvered Shutters
  const buildingPolygons=[];
  const wallPalette=['#d8ba84','#ceb082','#dbd0b8','#c5b092','#d2a97a','#d5c7ad','#c2ba9e'];
  const roofPalette=['#b55438','#c06244','#a44931','#c76e4b','#9e5840','#847566'];
  const buildingChunks=new Map(),roofChunks=new Map(),windowTransforms=[],awningTransforms=[],transform=new THREE.Object3D();
  const buildingMaterial=material('#ffffff',{
    vertexColors:true,
    map:pbr.facadeColor,
    roughness:.88,
    metalness:.02,
    bumpMap:pbr.facadeBump,
    bumpScale:.18,
  });
  const roofMaterial=material('#ffffff',{
    vertexColors:true,
    map:pbr.roofColor,
    roughness:.74,
    metalness:.05,
    bumpMap:pbr.roofBump,
    bumpScale:.26,
  });

  // Prioritize street-facing buildings near Old Quarter core so 3D shutters/awnings populate all 36 streets
  const sortedForDetails=[...(mapData.buildings||[]).entries()].sort(([,bA],[,bB])=>{
    const pA=typeof bA.coordinates?.[0]?.[0]==='number'?bA.coordinates[0]:bA.coordinates?.[0]?.[0];
    const pB=typeof bB.coordinates?.[0]?.[0]==='number'?bB.coordinates[0]:bB.coordinates?.[0]?.[0];
    const dA=Array.isArray(pA)?Math.hypot(pA[0]-105.8515,pA[1]-21.0335):1;
    const dB=Array.isArray(pB)?Math.hypot(pB[0]-105.8515,pB[1]-21.0335):1;
    return dA-dB;
  });
  for(const [index,building] of sortedForDetails) {
    const points=polygonPoints(building.coordinates);if(points.length<3)continue;
    const bbox={minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity};
    points.forEach(p=>{bbox.minX=Math.min(bbox.minX,p.x);bbox.maxX=Math.max(bbox.maxX,p.x);bbox.minZ=Math.min(bbox.minZ,p.z);bbox.maxZ=Math.max(bbox.maxZ,p.z);});
    if(bbox.maxX<bounds.minX||bbox.minX>bounds.maxX||bbox.maxZ<bounds.minZ||bbox.minZ>bounds.maxZ)continue;
    buildingPolygons.push({points,holes:(building.holes||[]).map(polygonPoints),...bbox});
    const bCenter={x:(bbox.minX+bbox.maxX)/2,z:(bbox.minZ+bbox.maxZ)/2};
    const baseElev=elevationAt(bCenter)+.15;
    const parsedH=Number.parseFloat(building.height),parsedL=Number.parseFloat(building.levels);
    // Natural height variation across tube-houses when OSM height is unspecified
    const defaultLevels=2.4+((index*7)%4)*0.65;
    const height=Math.max(3.5,Math.min(70,parsedH||(parsedL||defaultLevels)*3.3));
    const shape=polygonShape(points,building.holes);
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,steps:1,curveSegments:1});
    geometry.rotateX(-Math.PI/2);geometry.translate(0,baseElev,0);
    sanitizeNormals(geometry);

    const wall=new THREE.Color(wallPalette[index%wallPalette.length]);
    const roof=new THREE.Color(roofPalette[index%roofPalette.length]);
    const normals=geometry.attributes.normal,posAttr=geometry.attributes.position,colors=[];
    for(let i=0;i<normals.count;i++){
      const ny=normals.getY(i),vy=posAttr.getY(i)-baseElev;
      if(ny>.55){
        colors.push(roof.r,roof.g,roof.b);
      } else {
        // Strong vertical Ambient Occlusion (darker weathered plinth at street level, warm cornice)
        const ao=THREE.MathUtils.clamp(0.56+0.42*(vy/Math.max(height,4)),0.54,0.98);
        colors.push(wall.r*ao,wall.g*ao,wall.b*ao);
      }
    }
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.clearGroups();
    const chunkKey=`${Math.floor(bCenter.x/280)}:${Math.floor(bCenter.z/280)}`;
    if(!buildingChunks.has(chunkKey))buildingChunks.set(chunkKey,[]);
    buildingChunks.get(chunkKey).push(geometry);

    const roofGeom=new THREE.ShapeGeometry(shape);
    roofGeom.rotateX(-Math.PI/2);roofGeom.translate(0,baseElev+height+0.06,0);
    const rCount=roofGeom.attributes.position.count,rColors=[];
    for(let i=0;i<rCount;i++)rColors.push(roof.r,roof.g,roof.b);
    roofGeom.setAttribute('color',new THREE.Float32BufferAttribute(rColors,3));
    if(!roofChunks.has(chunkKey))roofChunks.set(chunkKey,[]);
    roofChunks.get(chunkKey).push(roofGeom);

    // French-colonial louvered shutters & shopfront awnings on street-facing tube-house walls (>= 2.1m wide)
    for(let i=0;i<points.length&&windowTransforms.length<32000;i++) {
      const a=points[i],b=points[(i+1)%points.length],length=Math.hypot(b.x-a.x,b.z-a.z);if(length<2.1||length>150)continue;
      const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length,yaw=Math.atan2(-dz,dx);
      const nx=-dz,nz=dx;
      const numCols=Math.max(1,Math.floor(length/3.2));
      for(let c=0;c<numCols;c++){
        const d=((c+0.5)/numCols)*length;
        for(let y=3.1;y<Math.min(height-0.9,16.5);y+=3.2){
          transform.position.set(a.x+dx*d,baseElev+y,a.z+dz*d);
          transform.rotation.set(0,yaw,0);
          transform.scale.set(Math.min(1.24,length*0.52),1.48,.22);
          transform.updateMatrix();
          windowTransforms.push(transform.matrix.clone());
        }
        if(c===0&&index%2===0&&awningTransforms.length<8500&&height>=5.2){
          for(const s of [-1,1]){
            transform.position.set(a.x+dx*(length*0.5)+nx*s*0.44,baseElev+2.8,a.z+dz*(length*0.5)+nz*s*0.44);
            transform.rotation.set(0.28*s,yaw,0);
            transform.scale.set(Math.min(2.4,length*0.82),.08,.96);
            transform.updateMatrix();
            awningTransforms.push(transform.matrix.clone());
          }
        }
      }
    }
  }
  for(const chunkGeoms of buildingChunks.values()){
    const merged=mergeGeometries(chunkGeoms,false);chunkGeoms.forEach(g=>g.dispose());
    if(merged){merged.computeBoundingSphere();const object=makeMesh(merged,buildingMaterial);object.castShadow=true;object.receiveShadow=true;}
  }
  buildingChunks.clear();
  for(const chunkGeoms of roofChunks.values()){
    const merged=mergeGeometries(chunkGeoms,false);chunkGeoms.forEach(g=>g.dispose());
    if(merged){merged.computeBoundingSphere();const object=makeMesh(merged,roofMaterial);object.receiveShadow=true;}
  }
  roofChunks.clear();

  if(windowTransforms.length){
    const shutterMat=material('#ffffff',{map:pbr.shutterColor,roughness:.58,metalness:.08});
    const windows=new THREE.InstancedMesh(own(new THREE.BoxGeometry(1,1,1)),shutterMat,windowTransforms.length);
    windowTransforms.forEach((m,i)=>windows.setMatrixAt(i,m));
    windows.frustumCulled=false;scene.add(windows);own(windows);
  }
  if(awningTransforms.length){
    const awningMat=material('#ffffff',{map:pbr.awningColor,roughness:.78});
    const awnings=new THREE.InstancedMesh(own(new THREE.BoxGeometry(1,1,1)),awningMat,awningTransforms.length);
    awningTransforms.forEach((m,i)=>awnings.setMatrixAt(i,m));
    awnings.frustumCulled=false;scene.add(awnings);own(awnings);
  }

  // 4. Textured Streets, Brick Sidewalks & Vermilion Bridges
  const sidewalks=[],streets=[],minorStreets=[],bridges=[];
  for(const road of mapData.roads||[]) {
    const points=(road.coordinates||[]).map(project);if(points.length<2)continue;
    const width=Math.max(2,Math.min(22,Number.parseFloat(road.width||road.tags?.width)||ROAD_WIDTH[road.highway]||6));
    if(road.tags?.bridge==='yes'){bridges.push(ribbon(points,width,1));continue;}
    sidewalks.push(ribbon(points,width+2.8,.12));
    (['footway','pedestrian','path','steps'].includes(road.highway)?minorStreets:streets).push(ribbon(points,width,.19));
  }
  function mergeRibbons(geometries,mat){if(!geometries.length)return;const merged=mergeGeometries(geometries,false);geometries.forEach(g=>g.dispose());if(merged)makeMesh(merged,mat);}
  mergeRibbons(sidewalks,material('#ebe5d8',{map:pbr.sidewalkColor,roughness:.88,side:THREE.DoubleSide}));
  mergeRibbons(streets,material('#e2e0da',{map:pbr.roadColor,bumpMap:pbr.roadBump,bumpScale:.22,roughness:.8,side:THREE.DoubleSide}));
  mergeRibbons(minorStreets,material('#dfd6c5',{map:pbr.sidewalkColor,roughness:.86,side:THREE.DoubleSide}));
  mergeRibbons(bridges,material('#a82b1c',{roughness:.52,metalness:.12,side:THREE.DoubleSide}));

  // 5. Shimmering Hoan Kiem Emerald Water ("Lục Thủy" — Rich Jade Surface + Animated Wave Ripples)
  const waterMaterial=own(new THREE.MeshPhysicalMaterial({
    color:'#2d8075',
    map:pbr.waterColor,
    emissive:'#0c332e',
    emissiveIntensity:0.2,
    roughness:0.22,
    metalness:0.08,
    reflectivity:0.75,
    clearcoat:0.65,
    clearcoatRoughness:0.2,
    bumpMap:pbr.waterBump,
    bumpScale:0.35,
  }));
  const shoreMaterial=material('#d4c5aa',{map:pbr.sidewalkColor,roughness:.88,side:THREE.DoubleSide});
  for(const water of mapData.water||[]) {
    const points=polygonPoints(water.coordinates);if(points.length<3)continue;
    const geometry=new THREE.ShapeGeometry(polygonShape(points,water.holes));geometry.rotateX(-Math.PI/2);
    const wPos=geometry.attributes.position;
    for(let i=0;i<wPos.count;i++)wPos.setY(i,elevationAt({x:wPos.getX(i),z:wPos.getZ(i)})-0.04);
    geometry.computeVertexNormals();
    sanitizeNormals(geometry);
    makeMesh(geometry,waterMaterial);
    makeMesh(ribbon([...points,points[0]],2.4,.13),shoreMaterial);
  }

  // 6. Iconic Architectural Heritage Monuments, Weeping Lakeside Trees & Streetlamps
  buildHeritageMonuments({ scene, own, material, project, elevationAt, mapData, withinBounds, isWaterBlocked, buildingPolygons });

  // 7. Crisp 3D Typography & Silk Lantern Station Markers with Tassels
  let language='vi';
  function labelTexture(title,subtitle='',tone='dark') {
    const cleanTitle=String(title??'').normalize('NFC');
    const cleanSubtitle=String(subtitle??'').normalize('NFC');
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=cleanSubtitle?144:96;const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.fillStyle=tone==='gold'?'#dcb86e':tone==='landmark'?'#152928d9':'#10302af2';
      ctx.beginPath();ctx.roundRect(6,6,628,canvas.height-12,22);ctx.fill();
      ctx.strokeStyle=tone==='gold'?'#f7e4b2':tone==='landmark'?'#7fa89d':'#c9a760';ctx.lineWidth=3;ctx.stroke();
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle=tone==='gold'?'#14332c':'#f7ecd0';
      ctx.font='700 32px "Be Vietnam Pro","Segoe UI",system-ui,-apple-system,sans-serif';
      ctx.fillText(cleanTitle,320,cleanSubtitle?50:48,584);
      if(cleanSubtitle){
        ctx.font='600 19px "Be Vietnam Pro","Segoe UI",system-ui,-apple-system,sans-serif';
        ctx.fillStyle=tone==='gold'?'#3b4a3c':tone==='landmark'?'#adcac4':'#d4be8e';
        ctx.fillText(cleanSubtitle,320,104,584);
      }
    }
    const texture=own(new THREE.CanvasTexture(canvas));texture.colorSpace=THREE.SRGBColorSpace;return texture;
  }
  function label(title,p,width,subtitle,tone) {
    const mat=own(new THREE.SpriteMaterial({map:labelTexture(title,subtitle,tone),depthTest:false,depthWrite:false,transparent:true,toneMapped:false}));
    const sprite=new THREE.Sprite(mat);sprite.position.set(p.x,p.y??14,p.z);sprite.scale.set(width,width*(subtitle?144:96)/640,1);sprite.renderOrder=20;sprite.visible=false;scene.add(sprite);return sprite;
  }
  const landmarks=[];
  const important=(mapData.landmarks||[]).filter(l=>l.name&&Number.isFinite(l.coordinates?.[0])&&(
    l.tags?.historic||['museum','attraction'].includes(l.tags?.tourism)||['place_of_worship','marketplace','theatre'].includes(l.tags?.amenity)
  )).slice(0,30);
  for(const landmark of important){const p=project(landmark.coordinates);if(withinBounds(p))landmarks.push({sprite:label(landmark.name,{...p,y:elevationAt(p)+21},22,'','landmark'),position:p,nameVi:landmark.name,nameEn:landmark.nameEn||landmark.name});}

  const markerGeometry=own(new THREE.CylinderGeometry(3.0,3.0,.32,24));
  const lanternBodyGeom=own(new THREE.SphereGeometry(1.22,16,12));lanternBodyGeom.scale(1,1.35,1);
  const lanternCapGeom=own(new THREE.CylinderGeometry(0.88,0.78,.35,12));
  const tasselGeom=own(new THREE.ConeGeometry(0.25,1.25,8));
  const markerGold=material('#f2bc54',{map:pbr.lanternSilk,emissive:'#b86512',emissiveIntensity:.45,roughness:.38});
  const markerGreen=material('#4fb882',{emissive:'#19633d',emissiveIntensity:.42,roughness:.38});
  const capDarkMat=material('#331d10',{roughness:.52,metalness:.25});
  const tasselMat=material('#b83223',{emissive:'#4a0e07',emissiveIntensity:.2,roughness:.62});
  const markerItems=[];
  let chestGroup=null,chestLidPivot=null,chestOpened=false;

  for(let i=0;i<=36;i++) {
    const p=stationPosition(i);if(!withinBounds(p))continue;
    const baseY=elevationAt(p);
    const ring=new THREE.Mesh(markerGeometry,markerGold);ring.position.set(p.x,baseY+.42,p.z);scene.add(ring);
    const gem=new THREE.Group();gem.position.set(p.x,baseY+5.8,p.z);
    const bodyMesh=new THREE.Mesh(lanternBodyGeom,markerGold);
    const topCap=new THREE.Mesh(lanternCapGeom,capDarkMat);topCap.position.y=1.52;
    const botCap=new THREE.Mesh(lanternCapGeom,capDarkMat);botCap.position.y=-1.52;
    const tassel=new THREE.Mesh(tasselGeom,tasselMat);tassel.rotation.x=Math.PI;tassel.position.y=-2.25;
    gem.add(bodyMesh,topCap,botCap,tassel);scene.add(gem);

    if(i===36) {
      chestGroup=new THREE.Group();
      chestGroup.position.set(p.x,baseY+.35,p.z);
      const woodMat=material('#5e2610',{roughness:.55,metalness:.12});
      const trimMat=material('#e0ac4c',{roughness:.28,metalness:.75,emissive:'#7a4e0e',emissiveIntensity:.28});
      const baseBox=new THREE.Mesh(own(new THREE.BoxGeometry(3.5,1.95,2.45)),woodMat);
      baseBox.position.y=.98;baseBox.castShadow=true;chestGroup.add(baseBox);
      chestLidPivot=new THREE.Group();chestLidPivot.position.set(0,1.95,-1.22);
      const lid=new THREE.Mesh(own(new THREE.CylinderGeometry(1.22,1.22,3.5,18,1,false,0,Math.PI)),woodMat);
      lid.rotation.z=Math.PI/2;lid.position.set(0,0,1.22);lid.castShadow=true;chestLidPivot.add(lid);
      chestGroup.add(chestLidPivot);
      const bandLeft=new THREE.Mesh(own(new THREE.BoxGeometry(.3,2.15,2.56)),trimMat);bandLeft.position.set(-1.12,1.08,0);chestGroup.add(bandLeft);
      const bandRight=new THREE.Mesh(own(new THREE.BoxGeometry(.3,2.15,2.56)),trimMat);bandRight.position.set(1.12,1.08,0);chestGroup.add(bandRight);
      const lockPlate=new THREE.Mesh(own(new THREE.BoxGeometry(.7,.9,.2)),trimMat);lockPlate.position.set(0,1.78,1.28);chestGroup.add(lockPlate);
      const halo=new THREE.Mesh(own(new THREE.RingGeometry(3.8,4.6,36)),basic('#e8c26b',{side:THREE.DoubleSide,transparent:true,opacity:.55,depthWrite:false}));
      halo.rotation.x=-Math.PI/2;halo.position.y=.22;chestGroup.add(halo);
      const chestLight=new THREE.PointLight('#ffcb6b',1.35,24,1.6);chestLight.position.set(0,3.2,0);chestGroup.add(chestLight);
      scene.add(chestGroup);
    }
    const sprite=label(i===36?'Kho báu Phố cổ':stations[i]?.nameVi||`Trạm ${i+1}`,{...p,y:baseY+8.8},12,i===36?'ĐÔNG KINH NGHĨA THỤC':`${String(i+1).padStart(2,'0')} / 36`,i===36?'gold':'dark');
    markerItems.push({index:i,position:p,baseY,ring,gem,bodyMesh,sprite});
  }

  // 8. Stylized Vietnamese Cultural Traveler Avatar & Soft Ambient Motes
  const start=stationPosition(0);
  const startRoad=nearestRoadPoint(start);
  // Offset initial avatar spawn 4.2m along the street from the station lantern so both silhouettes read clearly
  let spawnX=start.x+3.2,spawnZ=start.z+2.2;
  if(startRoad?.edge?.a&&startRoad?.edge?.b){
    const edx=startRoad.edge.b.x-startRoad.edge.a.x,edz=startRoad.edge.b.z-startRoad.edge.a.z,elen=Math.hypot(edx,edz);
    if(elen>0.1){spawnX=start.x+(edx/elen)*4.2;spawnZ=start.z+(edz/elen)*4.2;}
  }
  const {avatar,bodyRig,headGroup,leftLeg,rightLeg,leftArm,rightArm}=buildTravelerAvatar({scene,start:{x:spawnX,z:spawnZ},elevationAt,own,material});
  const atmosphereParticles=createAtmosphereParticles({scene,own,mapCenter:avatar.position,particleTexture:pbr.particleGlow});

  const locator=new THREE.Mesh(own(new THREE.RingGeometry(3.8,4.35,40)),basic('#e6c885',{side:THREE.DoubleSide,depthTest:false,transparent:true,opacity:.68}));locator.rotation.x=-Math.PI/2;locator.position.y=elevationAt(start)+.4;locator.renderOrder=10;scene.add(locator);
  const waypointRing=new THREE.Mesh(own(new THREE.RingGeometry(2.2,3.1,32)),basic('#52ab7c',{side:THREE.DoubleSide,depthTest:false,transparent:true,opacity:.78}));waypointRing.rotation.x=-Math.PI/2;waypointRing.renderOrder=11;waypointRing.visible=false;scene.add(waypointRing);
  const avatarLocator=new THREE.Sprite(own(new THREE.SpriteMaterial({map:labelTexture('◆','','gold'),transparent:true,opacity:.8,depthTest:false,depthWrite:false,toneMapped:false})));avatarLocator.scale.set(4.5,4.5,1);avatarLocator.renderOrder=30;scene.add(avatarLocator);
  const targetBeam=new THREE.Mesh(own(new THREE.CylinderGeometry(.25,1.8,36,24,1,true)),basic('#ecc065',{transparent:true,opacity:.09,side:THREE.DoubleSide,depthWrite:false}));scene.add(targetBeam);targetBeam.visible=false;
  const routeMaterial=basic('#e2ae48',{side:THREE.DoubleSide,depthTest:false,transparent:true,opacity:.85});let routeMesh=null;

  // 9. Post-Processing Pipeline (RenderPass + High-Threshold Selective Bloom + Filmic Warm Vignette + OutputPass)
  let composer=null,bloomPass=null;
  try {
    composer=new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene,camera));
    // High threshold (0.94) + subtle strength (0.12) ensures only true lantern cores glow, keeping facades & labels razor-sharp
    bloomPass=new UnrealBloomPass(new THREE.Vector2(Math.max(1,container.clientWidth),Math.max(1,container.clientHeight)),0.12,0.38,0.94);
    composer.addPass(bloomPass);
    composer.addPass(new ShaderPass(HanoiFilmicGradeShader));
    composer.addPass(new OutputPass());
  } catch { composer=null; }

  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.1;controls.screenSpacePanning=false;
  controls.minDistance=14;controls.maxDistance=Math.max(2200,mapSize*1.4);controls.minPolarAngle=.15;controls.maxPolarAngle=Math.PI*.43;
  controls.mouseButtons={LEFT:THREE.MOUSE.ROTATE,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.PAN};controls.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_PAN};controls.enabled=false;
  let follow=true;
  const defaultOffset=new THREE.Vector3(18,22,25);

  function computeClearStreetOffset(focusPos){
    const r=nearestRoadPoint(focusPos);
    if(r?.edge?.a&&r?.edge?.b){
      const edx=r.edge.b.x-r.edge.a.x,edz=r.edge.b.z-r.edge.a.z;
      const elen=Math.hypot(edx,edz);
      if(elen>0.1){
        const ux=edx/elen,uz=edz/elen;
        // Pure street-corridor axis so camera sits directly above the middle of the street
        const cand1=new THREE.Vector3(ux*25,21,uz*25);
        const cand2=new THREE.Vector3(-ux*25,21,-uz*25);
        const test1={x:focusPos.x+ux*14,z:focusPos.z+uz*14};
        if(!buildingPolygons.some(b=>test1.x>b.minX&&test1.x<b.maxX&&test1.z>b.minZ&&test1.z<b.maxZ))return cand1;
        return cand2;
      }
    }
    return defaultOffset;
  }

  controls.target.set(start.x,elevationAt(start)+2.2,start.z);
  camera.position.copy(controls.target).add(computeClearStreetOffset(start));
  controls.update();
  controls.addEventListener('change',()=>{
    const distToAv=Math.hypot(controls.target.x-avatar.position.x,controls.target.z-avatar.position.z);
    if(distToAv>12)follow=false;
  });

  let active=false,destroyed=false,contextLost=false,target=null,nearest=null,solved=new Set(),travelPath=[],travelIndex=0,travelling=false;
  let elapsed=0,distanceTravelled=0,moveTimer=0,routeTimer=0,lastRoutePosition={x:start.x,z:start.z},previousTime=performance.now(),fps=60;
  let currentRoad=nearestRoadPoint(start);
  const keys=new Set(),input={x:0,z:0},movement=new THREE.Vector3(),right=new THREE.Vector3(),forward=new THREE.Vector3(),previousAvatarPosition=avatar.position.clone(),projVec=new THREE.Vector3();
  const raycaster=new THREE.Raycaster(),pointerDownPos={x:0,y:0,time:0};
  const reducedMotionQuery=typeof window.matchMedia==='function'?window.matchMedia('(prefers-reduced-motion: reduce)'):null;

  function renderFrame(){
    if(composer)composer.render();
    else renderer.render(scene,camera);
  }

  function emitMove() {
    const pos={x:avatar.position.x,z:avatar.position.z};
    const road=getRoad(pos);if(road)currentRoad=road;
    let routeDist=null;
    if(target!==null){
      if(travelPath.length&&travelIndex<travelPath.length){
        routeDist=Math.round(routeLength([{x:pos.x,z:pos.z},...travelPath.slice(travelIndex)]));
      }else{
        const p=stationPosition(target);
        routeDist=Math.round(Math.hypot(pos.x-p.x,pos.z-p.z));
      }
    }
    callbacks.onMove?.({x:pos.x,z:pos.z,y:elevationAt(pos),street:currentRoad?.edge?.name||'',routeDist});
  }
  function setTravelling(value){if(value!==travelling){travelling=value;if(!value)waypointRing.visible=false;callbacks.onTravel?.(value);}}
  function clearManualInput(){keys.clear();input.x=input.z=0;}
  function stopTravel(){travelPath=[];travelIndex=0;waypointRing.visible=false;setTravelling(false);}
  function getRoad(p){try{return nearestRoadPoint(p);}catch{return null;}}
  function insideBuilding(p){return buildingPolygons.some(b=>p.x>b.minX&&p.x<b.maxX&&p.z>b.minZ&&p.z<b.maxZ&&pointInside(p,b.points)&&!b.holes.some(h=>pointInside(p,h)));}
  function routeTo(index){try{return routeBetween({x:avatar.position.x,z:avatar.position.z},stationPosition(index))||[];}catch(error){callbacks.onError?.(error.message||'Could not find a walking route.');return [];}}
  function drawRoute(points){
    if(routeMesh){scene.remove(routeMesh);routeMesh.geometry.dispose();resources.delete(routeMesh.geometry);routeMesh=null;}
    if(points.length<2)return;routeMesh=new THREE.Mesh(own(ribbon(points,1.35,.52)),routeMaterial);routeMesh.renderOrder=8;scene.add(routeMesh);
  }
  function updateRoute(){
    if(target===null){drawRoute([]);return;}
    const dToTarget=Math.hypot(avatar.position.x-stationPosition(target).x,avatar.position.z-stationPosition(target).z);
    if(dToTarget<=CHECK_IN_RADIUS*0.55){drawRoute([]);lastRoutePosition={x:avatar.position.x,z:avatar.position.z};routeTimer=0;return;}
    const r=routeTo(target);drawRoute(r);lastRoutePosition={x:avatar.position.x,z:avatar.position.z};routeTimer=0;
  }
  function chooseTarget(index){target=Number.isInteger(index)&&index>=0&&index<=36?index:null;targetBeam.visible=target!==null;if(target!==null){const p=stationPosition(target);targetBeam.position.set(p.x,elevationAt(p)+21,p.z);}updateRoute();}
  function recenter(){follow=true;const y=elevationAt(avatar.position)+2.2;controls.target.set(avatar.position.x,y,avatar.position.z);camera.position.copy(controls.target).add(computeClearStreetOffset(avatar.position));controls.update();}

  function onPointerDown(event) {
    if(!active||(event.button!==undefined&&event.button!==0))return;
    pointerDownPos.x=event.clientX;pointerDownPos.y=event.clientY;pointerDownPos.time=performance.now();
  }
  function onPointerUp(event) {
    if(!active||(event.button!==undefined&&event.button!==0))return;
    const dx=event.clientX-pointerDownPos.x,dy=event.clientY-pointerDownPos.y,dt=performance.now()-pointerDownPos.time;
    if(Math.hypot(dx,dy)>=6||dt>=400)return;
    const rect=renderer.domElement.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const ndc=new THREE.Vector2(((event.clientX-rect.left)/rect.width)*2-1,-((event.clientY-rect.top)/rect.height)*2+1);
    raycaster.setFromCamera(ndc,camera);
    const markerMeshes=markerItems.flatMap(m=>[m.bodyMesh,m.ring]);
    const markerHits=raycaster.intersectObjects(markerMeshes,false);
    if(markerHits.length) {
      const hitObj=markerHits[0].object;
      const found=markerItems.find(m=>m.bodyMesh===hitObj||m.ring===hitObj);
      if(found) {
        const distToAvatar=Math.hypot(avatar.position.x-found.position.x,avatar.position.z-found.position.z);
        if(distToAvatar<CHECK_IN_RADIUS){chooseTarget(found.index);callbacks.onInteract?.();}
        else api.travelTo(found.index);
        return;
      }
    }
    const groundHits=raycaster.intersectObject(ground,false);
    if(!groundHits.length)return;
    const pt={x:groundHits[0].point.x,z:groundHits[0].point.z};
    if(!withinBounds(pt))return;
    const closeStation=markerItems.find(m=>Math.hypot(m.position.x-pt.x,m.position.z-pt.z)<11);
    if(closeStation) {
      const distToAvatar=Math.hypot(avatar.position.x-closeStation.position.x,avatar.position.z-closeStation.position.z);
      if(distToAvatar<CHECK_IN_RADIUS){chooseTarget(closeStation.index);callbacks.onInteract?.();}
      else api.travelTo(closeStation.index);
      return;
    }
    const roadPoint=getRoad(pt);
    if(!roadPoint||roadPoint.distance>45)return;
    const path=routeBetween({x:avatar.position.x,z:avatar.position.z},{x:roadPoint.x,z:roadPoint.z})||[];
    if(path.length>=2) {
      clearManualInput();
      const startRoad=getRoad(avatar.position);
      if(startRoad&&insideBuilding({x:(avatar.position.x+path[0].x)/2,z:(avatar.position.z+path[0].z)/2})){
        avatar.position.x=startRoad.x;avatar.position.z=startRoad.z;
      }
      travelPath=path;travelIndex=0;follow=true;
      waypointRing.position.set(roadPoint.x,elevationAt(roadPoint)+.35,roadPoint.z);
      waypointRing.visible=true;
      drawRoute(path);
      setTravelling(true);
      callbacks.onSelectPoint?.({x:roadPoint.x,z:roadPoint.z,roadName:roadPoint.edge?.name||''});
    }
  }

  function keyDown(event){
    if(!active||/INPUT|TEXTAREA|SELECT|BUTTON/.test(event.target?.tagName))return;const key=event.key.toLowerCase();
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','e',' '].includes(key))event.preventDefault();keys.add(key);if(key==='e'&&!event.repeat)callbacks.onInteract?.();
  }
  function keyUp(event){keys.delete(event.key.toLowerCase());}function blur(){clearManualInput();}
  function onContextLost(event){event.preventDefault();contextLost=true;active=false;controls.enabled=false;stopTravel();clearManualInput();callbacks.onError?.('contextLost');}
  function onContextRestored(){contextLost=false;previousTime=performance.now();callbacks.onError?.('contextLost');}
  window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);window.addEventListener('blur',blur);
  renderer.domElement.addEventListener('pointerdown',onPointerDown);renderer.domElement.addEventListener('pointerup',onPointerUp);
  renderer.domElement.addEventListener('webglcontextlost',onContextLost);renderer.domElement.addEventListener('webglcontextrestored',onContextRestored);

  function resize(){
    const width=Math.max(1,container.clientWidth),height=Math.max(1,container.clientHeight);
    renderer.setSize(width,height,false);
    composer?.setSize(width,height);
    bloomPass?.resolution?.set(width,height);
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
  }
  const observer=new ResizeObserver(resize);observer.observe(container);resize();

  function advanceTravel(dt){
    let budget=AUTO_SPEED*dt;
    while(travelIndex<travelPath.length&&budget>0){const next=travelPath[travelIndex],dx=next.x-avatar.position.x,dz=next.z-avatar.position.z,distance=Math.hypot(dx,dz);if(distance<.05){travelIndex++;continue;}
      const step=Math.min(distance,budget);
      const nx=avatar.position.x+dx/distance*step,nz=avatar.position.z+dz/distance*step;
      if(insideBuilding({x:nx,z:nz})){avatar.position.x=next.x;avatar.position.z=next.z;travelIndex++;continue;}
      avatar.position.x=nx;avatar.position.z=nz;avatar.position.y=elevationAt(avatar.position)+.15;avatar.rotation.y=Math.atan2(dx,dz);distanceTravelled+=step;budget-=step;if(step===distance)travelIndex++;
    }
    if(travelIndex>=travelPath.length)stopTravel();
  }
  function moveManually(horizontal,vertical,dt){
    stopTravel();forward.copy(controls.target).sub(camera.position).setY(0).normalize();right.crossVectors(forward,THREE.Object3D.DEFAULT_UP).normalize();
    movement.copy(right).multiplyScalar(horizontal).addScaledVector(forward,-vertical);if(movement.lengthSq()>1)movement.normalize();
    const speed=WALK_SPEED*(keys.has('shift')?1.6:1),desired={x:avatar.position.x+movement.x*speed*dt,z:avatar.position.z+movement.z*speed*dt};if(!withinBounds(desired))return;
    const road=getRoad(desired);if(!road||!Number.isFinite(road.distance))return;
    const candidate=road.distance<=14&&!insideBuilding(desired)&&!isWaterBlocked(desired)?desired:road;
    if(!withinBounds(candidate)||isWaterBlocked(candidate)||Math.hypot(candidate.x-avatar.position.x,candidate.z-avatar.position.z)>speed*dt+.6)return;
    distanceTravelled+=Math.hypot(candidate.x-avatar.position.x,candidate.z-avatar.position.z);avatar.position.x=candidate.x;avatar.position.z=candidate.z;avatar.position.y=elevationAt(candidate)+.15;avatar.rotation.y=Math.atan2(movement.x,movement.z);
  }
  function updateNear(){
    let next=null,distance=CHECK_IN_RADIUS;for(const item of markerItems){const d=Math.hypot(avatar.position.x-item.position.x,avatar.position.z-item.position.z);if(d<distance){next=item.index;distance=d;}}
    if(target!==null){const p=stationPosition(target);if(Math.hypot(avatar.position.x-p.x,avatar.position.z-p.z)<CHECK_IN_RADIUS)next=target;}
    if(next!==nearest){nearest=next;callbacks.onNear?.(next);}
  }
  function isInHudExclusionZone(worldPos){
    projVec.copy(worldPos).project(camera);
    if(projVec.z>=1)return true;
    // Top bar & toolbar band
    if(projVec.y>0.50)return true;
    // Left HUD column (quest card, destination, travel button)
    if(projVec.x<-0.36&&projVec.y>-0.35)return true;
    // Bottom-right minimap card
    if(projVec.x>0.46&&projVec.y<-0.15)return true;
    // Bottom-center interaction card when near a station
    if(nearest!==null&&Math.abs(projVec.x)<0.35&&projVec.y<-0.42)return true;
    return false;
  }

  function frame(){
    if(destroyed||contextLost)return;const now=performance.now(),rawDt=(now-previousTime)/1000,dt=Math.min(Math.max(rawDt,0),.05);previousTime=now;elapsed+=dt;if(rawDt>0&&rawDt<1)fps+=((1/rawDt)-fps)*.035;
    const reduceMotion=!!reducedMotionQuery?.matches;
    previousAvatarPosition.copy(avatar.position);

    if(!active && !reduceMotion) {
      // Gentle cinematic turntable camera orbit during the Welcome screen
      const welcomeRadius=88;
      const angle=elapsed*0.14;
      const avY=elevationAt(start);
      controls.target.set(start.x,avY+4,start.z);
      camera.position.set(start.x+Math.cos(angle)*welcomeRadius,avY+48,start.z+Math.sin(angle)*welcomeRadius);
      camera.lookAt(controls.target);
    }

    if(active){const horizontal=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))+input.x,vertical=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))+input.z;if(Math.hypot(horizontal,vertical)>.05)moveManually(horizontal,vertical,dt);else if(travelPath.length){setTravelling(true);advanceTravel(dt);}}

    // Natural articulated character animation (walk stride + torso bob + breathing idle)
    const moved=Math.hypot(avatar.position.x-previousAvatarPosition.x,avatar.position.z-previousAvatarPosition.z);
    if(!reduceMotion){
      if(moved>.001){
        const stride=Math.sin(elapsed*13)*.55;
        leftLeg.rotation.x=stride;rightLeg.rotation.x=-stride;
        leftArm.rotation.x=-stride*.85;rightArm.rotation.x=stride*.65;
        bodyRig.position.y=Math.abs(Math.cos(elapsed*13))*.14;
        bodyRig.rotation.z=Math.sin(elapsed*13)*.035;
      }else{
        leftLeg.rotation.x*=.85;rightLeg.rotation.x*=.85;
        leftArm.rotation.x*=.85;rightArm.rotation.x*=.85;
        bodyRig.position.y=Math.sin(elapsed*2.4)*.04;
        bodyRig.rotation.z=0;
        headGroup.rotation.y=Math.sin(elapsed*1.1)*.12;
      }
      // Animate Hoan Kiem Lake water ripples
      if(pbr.waterBump){
        pbr.waterBump.offset.x=(elapsed*0.018)%1;
        pbr.waterBump.offset.y=(elapsed*0.012)%1;
      }
    } else {
      leftLeg.rotation.x=0;rightLeg.rotation.x=0;leftArm.rotation.x=0;rightArm.rotation.x=0;bodyRig.position.y=0;
    }

    const avY=elevationAt(avatar.position);
    avatar.position.y=avY+.15;
    atmosphereParticles.update(avatar.position,elapsed,reduceMotion);
    locator.position.set(avatar.position.x,avY+.45,avatar.position.z);
    avatarLocator.position.set(avatar.position.x,avY+8,avatar.position.z);
    if(waypointRing.visible){waypointRing.scale.setScalar(reduceMotion?1:1+Math.sin(elapsed*5)*.18);}
    if(chestLidPivot){
      const targetAngle=chestOpened?-Math.PI*0.62:0;
      chestLidPivot.rotation.x+=(targetAngle-chestLidPivot.rotation.x)*Math.min(1,dt*5);
    }

    if(active){
      if(follow){const dx=avatar.position.x-controls.target.x,dz=avatar.position.z-controls.target.z,dy=(avY+2)-controls.target.y,factor=reduceMotion?1:1-Math.exp(-dt*6);controls.target.x+=dx*factor;controls.target.z+=dz*factor;controls.target.y+=dy*factor;camera.position.x+=dx*factor;camera.position.z+=dz*factor;camera.position.y+=dy*factor;}
      controls.update();const cx=THREE.MathUtils.clamp(controls.target.x,bounds.minX,bounds.maxX),cz=THREE.MathUtils.clamp(controls.target.z,bounds.minZ,bounds.maxZ);camera.position.x+=cx-controls.target.x;camera.position.z+=cz-controls.target.z;controls.target.x=cx;controls.target.z=cz;
    }
    sun.position.set(avatar.position.x-230,380,avatar.position.z+180);sun.target.position.set(avatar.position.x,avY,avatar.position.z);
    const cameraDistance=camera.position.distanceTo(controls.target);
    const isOverview=cameraDistance>=450;

    if(!active) {
      for(const item of markerItems){item.sprite.visible=false;}
      for(const item of landmarks){item.sprite.visible=false;}
    } else {
      const sortedNearby=markerItems
        .map(item=>({item,d:Math.hypot(item.position.x-controls.target.x,item.position.z-controls.target.z)}))
        .filter(entry=>entry.d<(isOverview?900:95)&&entry.item.index!==nearest&&entry.item.index!==target)
        .sort((a,b)=>a.d-b.d)
        .slice(0,isOverview?6:3);
      const visibleNearbySet=new Set(sortedNearby.map(e=>e.item.index));
      for(const item of markerItems){
        if(!reduceMotion){
          item.gem.rotation.y=elapsed*.7;
          item.gem.position.y=item.baseY+5.8+Math.sin(elapsed*2+item.index)*.45;
        }
        // Apply HUD exclusion zone culling so 3D labels never collide with topbar, left HUD, minimap, or interaction prompt
        const inHudZone=isInHudExclusionZone(item.sprite.position);
        item.sprite.visible=!inHudZone&&(item.index===nearest||item.index===target||item.index===36||(isOverview?item.index%6===0:(cameraDistance<380&&visibleNearbySet.has(item.index))));
        const scale=THREE.MathUtils.clamp(cameraDistance/175,1,isOverview?3.6:2.6);
        item.ring.scale.setScalar(scale);
        item.gem.scale.setScalar(scale);
        const sScale=Math.min(scale,isOverview?1.5:0.95);
        item.sprite.scale.set(12*sScale,12*sScale*144/640,1);
      }
      landmarks.forEach((item,lIdx)=>{
        const dTarget=Math.hypot(item.position.x-controls.target.x,item.position.z-controls.target.z);
        const farFromStations=markerItems.every(m=>Math.hypot(m.position.x-item.position.x,m.position.z-item.position.z)>38);
        const inHudZone=isInHudExclusionZone(item.sprite.position);
        item.sprite.visible=!inHudZone&&farFromStations&&(isOverview?lIdx<4:(cameraDistance<380&&dTarget<140));
      });
    }
    avatarLocator.visible=active&&cameraDistance>180;avatarLocator.scale.setScalar(Math.max(5,cameraDistance/35));locator.scale.setScalar(THREE.MathUtils.clamp(cameraDistance/165,1,5));
    routeTimer+=dt;if(target!==null&&routeTimer>1.5&&Math.hypot(avatar.position.x-lastRoutePosition.x,avatar.position.z-lastRoutePosition.z)>18){if(travelPath.length)drawRoute([{x:avatar.position.x,z:avatar.position.z},...travelPath.slice(travelIndex)]);else updateRoute();lastRoutePosition={x:avatar.position.x,z:avatar.position.z};routeTimer=0;}
    updateNear();
    if(targetBeam){targetBeam.visible=active&&target!==null&&nearest!==target;}
    moveTimer+=dt;if(moveTimer>.15){emitMove();moveTimer=0;}
    renderFrame();
  }
  renderer.setAnimationLoop(frame);queueMicrotask(()=>{updateNear();emitMove();callbacks.onReady?.();});
  const api = {
    setActive(value){
      const wasActive=active;
      active=!!value&&!contextLost;
      controls.enabled=active;
      if(active&&!wasActive)recenter();
      if(!active){clearManualInput();setTravelling(false);}
    },
    setInput(x,z){input.x=Number.isFinite(x)?THREE.MathUtils.clamp(x,-1,1):0;input.z=Number.isFinite(z)?THREE.MathUtils.clamp(z,-1,1):0;},
    setTarget(index){if(target!==index&&travelPath.length)stopTravel();chooseTarget(index);},
    setSolved(indices){solved=new Set(indices);markerItems.forEach(item=>{const mat=solved.has(item.index)?markerGreen:markerGold;item.ring.material=mat;item.bodyMesh.material=mat;});},
    setChestOpen(value){chestOpened=!!value;},
    setLanguage(value){
      if(value===language)return;
      language=value;
      markerItems.forEach(item=>{
        const old=item.sprite.material.map;old?.dispose();resources.delete(old);
        const title=item.index===36?(language==='en'?'Old Quarter Treasure':'Kho báu Phố cổ'):stations[item.index]?.[language==='en'?'nameEn':'nameVi'];
        const sub=item.index===36?(language==='en'?'DONG KINH NGHIA THUC SQUARE':'ĐÔNG KINH NGHĨA THỤC'):`${String(item.index+1).padStart(2,'0')} / 36`;
        item.sprite.material.map=labelTexture(title||'',sub,item.index===36?'gold':'dark');
        item.sprite.material.needsUpdate=true;
      });
      landmarks.forEach(item=>{
        const nextText=language==='en'?(item.nameEn||item.nameVi):item.nameVi;
        const old=item.sprite.material.map;old?.dispose();resources.delete(old);
        item.sprite.material.map=labelTexture(nextText,'','landmark');
        item.sprite.material.needsUpdate=true;
      });
    },
    getPosition(){return {x:avatar.position.x,z:avatar.position.z,y:elevationAt(avatar.position)};},
    setPosition(position){if(!withinBounds(position))return false;const road=getRoad(position);if(!road||road.distance>25)return false;const p=(insideBuilding(position)||isWaterBlocked(position))?road:position;stopTravel();clearManualInput();avatar.position.set(p.x,elevationAt(p)+.15,p.z);recenter();nearest=null;callbacks.onNear?.(null);emitMove();updateNear();updateRoute();return true;},
    resetPosition(){this.setPosition(stationPosition(0));distanceTravelled=0;},
    recenter,
    zoom(factor){if(!Number.isFinite(factor)||factor<=0)return;const offset=camera.position.clone().sub(controls.target);offset.setLength(THREE.MathUtils.clamp(offset.length()*factor,controls.minDistance,controls.maxDistance));camera.position.copy(controls.target).add(offset);controls.update();},
    overview(){follow=false;controls.target.set(140,0,-40);const height=Math.min(1080,mapSize*0.40);camera.position.set(140+height*.14,height,-40+height*.48);controls.update();},
    travelTo(index){if(!Number.isInteger(index)||index<0||index>36)return false;chooseTarget(index);const path=routeTo(index);if(!path.length){callbacks.onError?.('No public walking route was found for this station.');return false;}clearManualInput();travelPath=path;travelIndex=0;follow=true;if(camera.position.distanceTo(controls.target)>450)recenter();setTravelling(active);return true;},
    stopTravel,
    capture(stationTitle=''){
      if(contextLost||destroyed)return null;
      const saved=[];
      const hideTemp=obj=>{if(obj){saved.push([obj,obj.visible]);obj.visible=false;}};
      landmarks.forEach(l=>hideTemp(l.sprite));
      markerItems.forEach(m=>hideTemp(m.sprite));
      hideTemp(locator);hideTemp(avatarLocator);hideTemp(targetBeam);hideTemp(routeMesh);hideTemp(waypointRing);
      const savedCamPos=camera.position.clone(),savedTarget=controls.target.clone();
      try{
        // Frame a clean, unobstructed street-corridor postcard shot right down the road
        const avY=elevationAt(avatar.position);
        const stPos=nearest!==null?stationPosition(nearest):avatar.position;
        const focusX=(avatar.position.x+stPos.x)/2, focusZ=(avatar.position.z+stPos.z)/2;
        controls.target.set(focusX,avY+3.2,focusZ);
        const offset=computeClearStreetOffset({x:focusX,z:focusZ});
        camera.position.set(focusX+offset.x*0.88,avY+16.5,focusZ+offset.z*0.88);
        camera.lookAt(controls.target);
        renderFrame();
        const out=document.createElement('canvas');out.width=640;out.height=400;
        const ctx=out.getContext('2d');
        ctx.drawImage(renderer.domElement,0,0,640,400);
        const grad=ctx.createLinearGradient(0,305,0,400);
        grad.addColorStop(0,'rgba(16, 35, 31, 0)');
        grad.addColorStop(1,'rgba(16, 35, 31, 0.92)');
        ctx.fillStyle=grad;ctx.fillRect(0,305,640,95);
        ctx.strokeStyle='rgba(232, 198, 128, 0.75)';ctx.lineWidth=2;ctx.strokeRect(12,12,616,376);
        const isEn=language==='en';
        const defaultName=nearest!==null?(nearest===36?(isEn?'Old Quarter Treasure':'Kho báu Phố cổ'):stations[nearest]?.[isEn?'nameEn':'nameVi']||''):(currentRoad?.edge?.name||(isEn?'Hanoi Old Quarter':'Phố cổ Hà Nội'));
        const stName=String(stationTitle||defaultName).normalize('NFC');
        const [lng,lat]=unproject({x:avatar.position.x,z:avatar.position.z});
        ctx.fillStyle='#fff5d8';ctx.font='700 19px "Be Vietnam Pro","Segoe UI",system-ui,sans-serif';
        ctx.fillText(stName,28,358,340);
        ctx.fillStyle='#d1c193';ctx.font='500 12.5px "Be Vietnam Pro","Segoe UI",system-ui,sans-serif';
        const elevLabel=isEn?'Elev':'Cao độ';
        ctx.fillText(`${lat.toFixed(5)}°N, ${lng.toFixed(5)}°E · ${elevLabel} +${elevationAt(avatar.position).toFixed(1)}m`,28,380,340);
        ctx.textAlign='right';ctx.fillStyle='#e8c680';ctx.font='700 12.5px "Be Vietnam Pro","Segoe UI",system-ui,sans-serif';
        ctx.fillText(isEn?'STREETS OF MEMORY · HANOI OLD QUARTER':'PHỐ KÝ ỨC · HÀ NỘI 36 PHỐ PHƯỜNG',612,372,240);
        return out.toDataURL('image/png');
      }catch(error){
        callbacks.onError?.(error.message||'Could not capture the 3D view.');return null;
      }finally{
        camera.position.copy(savedCamPos);controls.target.copy(savedTarget);camera.lookAt(controls.target);
        for(const [obj,vis] of saved)obj.visible=vis;
      }
    },
    getMetrics(){const remaining=travelPath.length?[{x:avatar.position.x,z:avatar.position.z},...travelPath.slice(travelIndex)]:[];return {fps:Math.round(fps),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,distanceTravelled,travelRemaining:routeLength(remaining),autoSpeed:AUTO_SPEED,travelling,follow,cameraDistance:camera.position.distanceTo(controls.target),buildings:buildingPolygons.length,roads:mapData.roads?.length||0};},
    destroy(){destroyed=true;renderer.setAnimationLoop(null);stopTravel();observer.disconnect();window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);window.addEventListener('blur',blur);renderer.domElement.removeEventListener('pointerdown',onPointerDown);renderer.domElement.removeEventListener('pointerup',onPointerUp);renderer.domElement.removeEventListener('webglcontextlost',onContextLost);renderer.domElement.removeEventListener('webglcontextrestored',onContextRestored);controls.dispose();composer?.dispose?.();resources.forEach(resource=>resource.dispose?.());renderer.dispose();renderer.domElement.remove();},
    camera,
    controls,
  };
  try { window.__world = api; } catch {}
  return api;
}
