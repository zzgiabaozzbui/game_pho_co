// Keep screenshots out of synchronous localStorage. Failure never blocks a quest.
let connection;
async function database(){
 if(!globalThis.indexedDB)throw new Error('IndexedDB unavailable');
 return connection??=new Promise((resolve,reject)=>{
  const request=indexedDB.open('phoco3d-photos',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('photos');
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>{connection=null;reject(request.error);};
 });
}
export async function savePhoto(index,data){const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction('photos','readwrite');tx.objectStore('photos').put(data,index);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
export async function loadPhoto(index){const db=await database();return new Promise((resolve,reject)=>{const r=db.transaction('photos').objectStore('photos').get(index);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
export async function clearPhotos(){const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction('photos','readwrite');tx.objectStore('photos').clear();tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
