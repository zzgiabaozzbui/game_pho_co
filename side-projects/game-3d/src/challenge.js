export const CHALLENGE_SECONDS=300;
export function startChallenge(targets,nowMs=Date.now()){
 const clean=[...new Set(targets)].filter(i=>Number.isInteger(i)&&i>=0&&i<36).slice(0,6);
 if(clean.length!==6)return null;
 return {targets:clean,completed:[],remaining:CHALLENGE_SECONDS,status:'active',updatedAt:Number.isFinite(nowMs)?nowMs:Date.now()};
}
export function tickChallenge(run,seconds,nowMs=Date.now()){
 if(!run||run.status!=='active'||!Number.isFinite(seconds)||seconds<=0)return run;
 const remaining=Math.max(0,run.remaining-seconds);
 return {...run,remaining,status:remaining===0?'lost':'active',updatedAt:Number.isFinite(nowMs)?nowMs:Date.now()};
}
export function solveChallenge(run,index,nowMs=Date.now()){
 if(!run||run.status!=='active'||!run.targets.includes(index)||run.completed.includes(index))return run;
 const completed=[...new Set([...run.completed,index])];
 return {...run,completed,status:completed.length===6?'won':'active',updatedAt:Number.isFinite(nowMs)?nowMs:Date.now()};
}
export function restoreChallenge(raw){
 try{const value=typeof raw==='string'?JSON.parse(raw):raw;if(!value||!['active','won','lost'].includes(value.status)||!Array.isArray(value.targets)||!Array.isArray(value.completed))return null;
 const run=startChallenge(value.targets,Number.isFinite(value.updatedAt)?value.updatedAt:Date.now());if(!run||run.targets.length!==value.targets.length||!Number.isFinite(value.remaining)||value.remaining<0||value.remaining>CHALLENGE_SECONDS)return null;
 run.completed=[...new Set(value.completed)].filter(i=>run.targets.includes(i));run.remaining=value.remaining;
 run.status=run.completed.length===6?'won':run.remaining===0?'lost':value.status==='active'?'active':'lost';return run;
 }catch{return null;}
}
