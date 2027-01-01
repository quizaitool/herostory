// Keeps the unfinished book on this device so it survives while a transfer is checked.
const open=()=>new Promise<IDBDatabase>((ok,no)=>{const r=indexedDB.open('herostory',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
export async function saveBook(v:unknown){const s=(await open()).transaction('k','readwrite').objectStore('k');v?s.put(v,'book'):s.delete('book')}
export async function loadBook<T>(){const q=(await open()).transaction('k').objectStore('k').get('book');return new Promise<T|undefined>(ok=>{q.onsuccess=()=>ok(q.result)})}
export class ApiError extends Error{
 status:number;
 code:string;
 constructor(status:number,code:string){
  super(code||String(status));
  this.status=status;
  this.code=code;
 }
}
export async function api<T>(url:string,body?:object,token?:string):Promise<T>{
 const r=await fetch('/api'+url,{
  method:body?'POST':'GET',
  headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},
  body:body&&JSON.stringify(body),
 });
 if(!r.ok){
  const data=await r.json().catch(()=>({})) as {error?:string};
  throw new ApiError(r.status,data.error||'');
 }
 return r.json();
}
