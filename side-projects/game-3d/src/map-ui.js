import {mapData,project,unproject,stationPosition,routeBetween,geoBounds} from './geo.js';

const min=geoBounds.min,max=geoBounds.max;
const width=max.x-min.x,height=max.z-min.z;
export const mapPoint=p=>({x:(p.x-min.x)/width*1000,y:(p.z-min.z)/height*1000});
const coord=p=>{const {x,y}=mapPoint(project(p));return `${x.toFixed(1)},${y.toFixed(1)}`;};
const ringPath=coords=>Array.isArray(coords)&&coords.length?'M'+coords.map(coord).join('L')+'Z':'';

const water=mapData.water.map(w=>ringPath(w.coordinates)+(w.holes||[]).map(ringPath).join('')).join('');
const majorBuildings=(mapData.buildings||[]).filter(b=>b.name||Number(b.height)>12||Number(b.levels)>4).slice(0,220).map(b=>ringPath(b.coordinates)).join('');
const mainSet=new Set(['motorway','trunk','primary','secondary','tertiary','primary_link','secondary_link','tertiary_link']);
const walkableRoads=(mapData.roads||[]).filter(r=>r.walkable!==false&&!mainSet.has(r.highway)).map(r=>'M'+r.coordinates.map(coord).join('L')).join('');
const mainRoads=(mapData.roads||[]).filter(r=>mainSet.has(r.highway)).map(r=>'M'+r.coordinates.map(coord).join('L')).join('');
const landmarkDots=(mapData.landmarks||[]).filter(l=>l.name&&Array.isArray(l.coordinates)&&(l.tags?.historic||l.tags?.tourism==='attraction'||l.tags?.amenity==='place_of_worship')).slice(0,24).map(l=>({name:l.name,...mapPoint(project(l.coordinates))}));
const scale200m=(200/width*1000).toFixed(1);

let lastRoutePath='';
let lastPlayerPos=stationPosition(0);
let lastTargetIndex=0;

function routePathD(points){
 if(!Array.isArray(points)||points.length<2)return '';
 return 'M'+points.map(p=>{const m=mapPoint(p);return `${m.x.toFixed(1)},${m.y.toFixed(1)}`;}).join('L');
}

export function updateMapRoute(pathPoints){
 lastRoutePath=routePathD(pathPoints);
 document.querySelectorAll('.map-route').forEach(el=>el.setAttribute('d',lastRoutePath));
}

export function formatWgs84(position,digits=5){
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z))return '';
 const [lng,lat]=unproject(position);
 return `${lat.toFixed(digits)}°N, ${lng.toFixed(digits)}°E`;
}

export function mapSvg(solved=[],target=0,names=[],large=false,sprintTargets=[],lang='vi'){
 const sprintSet=new Set(sprintTargets||[]);
 const playerPt=mapPoint(lastPlayerPos||stationPosition(0));
 if(target!==null&&target!==undefined&&(!lastRoutePath||target!==lastTargetIndex)){
  try{
   lastTargetIndex=target;
   lastRoutePath=routePathD(routeBetween(lastPlayerPos||stationPosition(0),stationPosition(target)));
  }catch{lastRoutePath='';}
 }
 const isEn=lang==='en';
 const labels=large?`<g class="map-labels" pointer-events="none" font-family="'Be Vietnam Pro',system-ui,sans-serif" font-weight="700">
  <text x="673" y="655" text-anchor="middle" font-size="18" fill="#174447" stroke="#dae1cf" stroke-width="4" paint-order="stroke">${isEn?'Hoan Kiem Lake':'Hồ Hoàn Kiếm'}</text>
  <text x="669" y="592" text-anchor="middle" font-size="13.5" fill="#1b3b38" stroke="#f4efe0" stroke-width="4" paint-order="stroke">${isEn?'Ngoc Son Temple':'Đền Ngọc Sơn'}</text>
  <text x="720" y="322" text-anchor="middle" font-size="13.5" fill="#1b3b38" stroke="#f4efe0" stroke-width="4" paint-order="stroke">${isEn?'O Quan Chuong Gate':'Ô Quan Chưởng'}</text>
  <text x="460" y="248" text-anchor="middle" font-size="14.5" fill="#1b3b38" stroke="#f4efe0" stroke-width="4" paint-order="stroke">${isEn?'Dong Xuan Market':'Chợ Đồng Xuân'}</text>
  <g transform="translate(835,935)">
   <rect x="-10" y="-24" width="${Number(scale200m)+24}" height="36" rx="5" fill="#183331cc"/>
   <line x1="0" y1="0" x2="${scale200m}" y2="0" stroke="#f7efd9" stroke-width="3"/>
   <line x1="0" y1="-5" x2="0" y2="5" stroke="#f7efd9" stroke-width="2.5"/>
   <line x1="${scale200m}" y1="-5" x2="${scale200m}" y2="5" stroke="#f7efd9" stroke-width="2.5"/>
   <text x="${(Number(scale200m)/2).toFixed(1)}" y="-7" text-anchor="middle" font-size="13" fill="#f7efd9">200m</text>
  </g>
 </g>`:'';
 const dots=large?`<g class="map-landmarks" pointer-events="none">${landmarkDots.map(l=>`<circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="3.2" fill="#8b6b3e" opacity="0.75"><title>${l.name}</title></circle>`).join('')}</g>`:'';
 const markers=Array.from({length:37},(_,i)=>{
  const p=mapPoint(stationPosition(i));
  const isSolved=solved.includes(i),isSprint=sprintSet.has(i)&&!isSolved,isTarget=target===i;
  const fill=isSolved?'#4d8b55':i===36?'#ae4632':isSprint?'#d96b27':'#e6b768';
  const r=isTarget?(large?20:18):(large?14:13);
  const label=names[i]||`#${i+1}`;
  if(!large) return `<g class="map-station ${isTarget?'is-target':''} ${isSolved?'is-solved':''} ${isSprint?'is-sprint':''}" pointer-events="none">${isTarget?`<circle class="target-pulse" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r+8}" fill="none" stroke="#e59528" stroke-width="3.5" stroke-dasharray="6 4"/>`:''}<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${fill}" stroke="${isTarget?'#ffffff':'#244c48'}" stroke-width="${isTarget?3.5:2.5}"/></g>`;
  return `<g data-action="navigate" data-index="${i}" data-name="${label}" class="map-station ${isTarget?'is-target':''} ${isSolved?'is-solved':''} ${isSprint?'is-sprint':''}" role="button" tabindex="0" aria-label="${label}"><title>${label}${isSprint?' ⚡':''}</title><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="28" fill="#000" fill-opacity="0.001" pointer-events="all"/>${isTarget?`<circle class="target-pulse" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r+8}" fill="none" stroke="#e59528" stroke-width="3.5" stroke-dasharray="6 4" pointer-events="none"/>`:''}<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${fill}" stroke="${isTarget?'#ffffff':'#244c48'}" stroke-width="${isTarget?3.5:2.5}" pointer-events="all"/><text x="${p.x.toFixed(1)}" y="${(p.y+5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="${isSolved||i===36||isSprint?'#fff8e7':'#152c2b'}" pointer-events="none">${i===36?'★':isSprint?'⚡':i+1}</text></g>`;
 }).join('');
 const miniAttrs=large?'role="group"':'data-action="map" role="button" tabindex="0"';
 return `<svg class="geo-map ${large?'large-map':'mini-map-svg'}" ${miniAttrs} viewBox="0 0 1000 1000" data-vx="0" data-vy="0" data-vw="1000" data-vh="1000" aria-label="OpenStreetMap · Hà Nội"><rect width="1000" height="1000" fill="#dae1cf"/><path d="${water}" fill="#7ab8b9" fill-rule="evenodd"/>${large?`<path d="${majorBuildings}" fill="#cbbfa6" opacity="0.72"/>`:''}<path d="${walkableRoads}" fill="none" stroke="#f4efe0" stroke-width="${large?3.2:4.8}" stroke-linecap="round"/><path d="${mainRoads}" fill="none" stroke="#ffffff" stroke-width="${large?5.2:6.5}" stroke-linecap="round"/><path class="map-route" d="${lastRoutePath}" fill="none" stroke="#e59528" stroke-width="${large?6:8}" stroke-dasharray="12 7" stroke-linecap="round" stroke-linejoin="round"/>${dots}<g class="map-compass" pointer-events="none"><rect x="20" y="20" width="66" height="40" rx="6" fill="#183331cc"/><text x="53" y="47" text-anchor="middle" font-size="24" font-weight="700" fill="#f7efd9">N ↑</text></g>${labels}${markers}<g class="map-player" transform="translate(${playerPt.x.toFixed(2)},${playerPt.y.toFixed(2)})" cx="${playerPt.x.toFixed(2)}" cy="${playerPt.y.toFixed(2)}"><circle class="player-pulse" r="20" fill="#e9593f" opacity="0.28"/><path d="M0,-17 L11,12 L0,6 L-11,12 Z" fill="#e9593f" stroke="#ffffff" stroke-width="2.5"/><circle r="8.5" fill="#e9593f" stroke="#ffffff" stroke-width="3.5"/></g></svg>`;
}

export function moveMapPlayer(position,targetIndex=lastTargetIndex){
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z))return;
 lastPlayerPos=position;
 if(targetIndex!==undefined)lastTargetIndex=targetIndex;
 const p=mapPoint(position);
 document.querySelectorAll('.map-player').forEach(el=>{
  el.setAttribute('transform',`translate(${p.x.toFixed(2)},${p.y.toFixed(2)})`);
  el.setAttribute('cx',p.x.toFixed(2));
  el.setAttribute('cy',p.y.toFixed(2));
 });
 if(lastTargetIndex!==null&&lastTargetIndex!==undefined){
  try{
   const route=routeBetween(position,stationPosition(lastTargetIndex));
   updateMapRoute(route);
  }catch{updateMapRoute([]);}
 }else{
  updateMapRoute([]);
 }
 const coordEl=document.querySelector('#map-player-coords');
 if(coordEl)coordEl.textContent=formatWgs84(position,5);
}

export function zoomLargeMap(factor){
 const svg=document.querySelector('.large-map');
 if(!svg)return;
 if(factor===0){
  svg.dataset.vx='0';svg.dataset.vy='0';svg.dataset.vw='1000';svg.dataset.vh='1000';
  svg.setAttribute('viewBox','0 0 1000 1000');
  return;
 }
 let vx=Number(svg.dataset.vx||0),vy=Number(svg.dataset.vy||0),vw=Number(svg.dataset.vw||1000),vh=Number(svg.dataset.vh||1000);
 const nw=Math.max(220,Math.min(1000,vw*factor)),nh=Math.max(220,Math.min(1000,vh*factor));
 vx=Math.max(0,Math.min(1000-nw,vx+(vw-nw)/2));
 vy=Math.max(0,Math.min(1000-nh,vy+(vh-nh)/2));
 svg.dataset.vx=String(vx);svg.dataset.vy=String(vy);svg.dataset.vw=String(nw);svg.dataset.vh=String(nh);
 svg.setAttribute('viewBox',`${vx.toFixed(1)} ${vy.toFixed(1)} ${nw.toFixed(1)} ${nh.toFixed(1)}`);
}

export function bindLargeMap(onSelectStation){
 const svg=document.querySelector('.large-map');
 if(!svg)return;
 const infoEl=document.querySelector('#map-station-info');
 svg.addEventListener('pointerover',e=>{
  const st=e.target.closest('.map-station');
  if(st&&infoEl)infoEl.textContent=st.dataset.name||'';
 });
 svg.addEventListener('focusin',e=>{
  const st=e.target.closest('.map-station');
  if(st&&infoEl)infoEl.textContent=st.dataset.name||'';
 });
 svg.addEventListener('wheel',e=>{
  e.preventDefault();
  zoomLargeMap(e.deltaY<0?0.8:1.25);
 },{passive:false});
 let dragging=false,startX=0,startY=0,moved=false;
 svg.addEventListener('pointerdown',e=>{
  if(e.target.closest('.map-station'))return;
  dragging=true;moved=false;startX=e.clientX;startY=e.clientY;
  svg.setPointerCapture?.(e.pointerId);
 });
 svg.addEventListener('pointermove',e=>{
  if(!dragging)return;
  const dx=e.clientX-startX,dy=e.clientY-startY;
  if(Math.hypot(dx,dy)>3)moved=true;
  startX=e.clientX;startY=e.clientY;
  const rect=svg.getBoundingClientRect();
  let vx=Number(svg.dataset.vx||0),vy=Number(svg.dataset.vy||0),vw=Number(svg.dataset.vw||1000),vh=Number(svg.dataset.vh||1000);
  vx=Math.max(0,Math.min(1000-vw,vx-dx*(vw/Math.max(1,rect.width))));
  vy=Math.max(0,Math.min(1000-vh,vy-dy*(vh/Math.max(1,rect.height))));
  svg.dataset.vx=String(vx);svg.dataset.vy=String(vy);
  svg.setAttribute('viewBox',`${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
 });
 const stopDrag=()=>{dragging=false;};
 svg.addEventListener('pointerup',stopDrag);
 svg.addEventListener('pointercancel',stopDrag);
 if(onSelectStation)svg.dataset.bound='true';
}
