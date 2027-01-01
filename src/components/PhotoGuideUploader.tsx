import {useState} from 'react';import {Order,Tri,tr} from '../storySchema';import {UI} from '../i18n';
export type P={o:Order;set:(p:Partial<Order>)=>void;bad:(k:string)=>string};
export default function PhotoGuideUploader({o,set,bad}:P){
 const t=(x:Tri)=>tr(x,o.lang);const [err,setErr]=useState(false);
 const pick=(f?:File)=>{if(!f)return;if(!f.type.startsWith('image/')||f.size>10e6){setErr(true);return}setErr(false);if(o.photo)URL.revokeObjectURL(o.photo);set({photo:URL.createObjectURL(f),consent:false})};
 return <section className="space-y-3">
  <div className="grid grid-cols-3 gap-2">{[['✅','🙂','ok'],['❌','👤','side'],['❌','👨‍👩‍👧','group']].map(([m,i,k])=><div key={k} className="chip text-center text-sm"><div className="text-3xl">{i}</div>{m} {t(UI[k])}</div>)}</div>
  <p>{t(UI.tip)}</p>
  <div className={bad('photo')}>{o.photo&&<img src={o.photo} alt="" className="mx-auto mb-2 h-40 w-40 rounded-3xl object-cover"/>}
   <label className="btn flex cursor-pointer items-center justify-center">📷 {t(UI.photo)}<input type="file" accept="image/*" className="sr-only" onChange={e=>{pick(e.target.files?.[0]);e.target.value=''}}/></label>
   {o.photo&&<button className="btn alt mt-2 w-full" onClick={()=>{URL.revokeObjectURL(o.photo);set({photo:'',consent:false})}}>{t(UI.remove)}</button>}
   {err&&<p role="alert" className="text-red-700">JPG / PNG, max 10 MB</p>}</div>
  <label className={`flex gap-3 ${bad('consent')}`}><input type="checkbox" className="h-7 w-7 shrink-0" checked={o.consent} onChange={e=>set({consent:e.target.checked})}/><span>{t(UI.consent)}</span></label>
 </section>}
