import {stationPosition,routeBetween,routeLength} from './geo.js';
export function routeHint(index,stations,lang){
 const next=(index+1)%stations.length,a=stationPosition(index),b=stationPosition(next);
 const bearing=(Math.atan2(b.x-a.x,-(b.z-a.z))*180/Math.PI+360)%360;
 const compass=lang==='vi'?['bắc','đông bắc','đông','đông nam','nam','tây nam','tây','tây bắc']:['north','northeast','east','southeast','south','southwest','west','northwest'];
 const direction=compass[Math.round(bearing/45)%8],metres=Math.round(routeLength(routeBetween(a,b)));
 const name=stations[next][lang==='vi'?'nameVi':'nameEn'];
 return lang==='vi'?`${name} nằm về hướng ${direction}. Tuyến đi bộ theo đường OSM dài khoảng ${metres} m. Bạn có thể đi tới trạm này hoặc chọn bất kỳ trạm nào trong sổ.`:`${name} is to the ${direction}. The walking route along OSM streets is about ${metres} m. Visit it next or choose any other station in your journal.`;
}
