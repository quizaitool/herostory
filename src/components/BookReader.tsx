import {useRef,useState} from 'react';
import {Order,Story,Tri,tr,price} from '../storySchema';
import {UI} from '../i18n';
import Checkout from './Checkout';
import {pipeline} from '../services';

function escapeRegExp(s:string){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
// Unicode-aware boundary replacement so short names like "Ali" do not corrupt "Alice" or "Valise".
function replaceName(text:string,oldName:string,newName:string){
 if(!oldName)return text;
 const re=new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(oldName)}(?![\\p{L}\\p{N}])`,'gu');
 return text.replace(re,newName);
}

export default function BookReader({
 o,story,sheet,update,renameOrder,close
}:{
 o:Order;story:Story;sheet:string;
 update:(s:(x:Story|null)=>Story|null)=>void;
 renameOrder:(name:string)=>void;
 close:()=>void;
}){
 const [i,setI]=useState(0),[paid,setPaid]=useState(false),[busy,setBusy]=useState(false),[err,setErr]=useState(false);
 const [name,setName]=useState(o.name.trim()),[draft,setDraft]=useState(o.name.trim());
 const variant=useRef<Record<number,number>>({}),x=useRef(0);
 const ded=story.dedication||'';
 const t=(k:string)=>tr(UI[k] as Tri,story.language);const rtl=story.language==='ar';
 const max=story.pages.length,locked=!paid&&i>2,page=story.pages[i-1];
 const rename=()=>{
  const n=draft.trim();
  if(!n||!name||n===name)return;
  update(s=>s&&{
   ...s,
   title:replaceName(s.title,name,n),
   dedication:s.dedication?replaceName(s.dedication,name,n):s.dedication,
   pages:s.pages.map(p=>({...p,text:replaceName(p.text,name,n)}))
  });
  setName(n);
  renameOrder(n);
 };
 const listen=()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(i?page.text:story.title);u.lang={fr:'fr-FR',ar:'ar-SA',en:'en-US'}[story.language];speechSynthesis.speak(u)};
 // Shares the image file itself from the parent's phone: no public link is created.
 const share=()=>run(async()=>{const b=await (await fetch(sheet)).blob();const files=[new File([b],'cover.'+(b.type.split('/')[1]||'jpg'),{type:b.type})];if(navigator.canShare?.({files}))await navigator.share({files,title:story.title}).catch(e=>{if(e.name!=='AbortError')throw e});else window.open('https://wa.me/?text='+encodeURIComponent(story.title),'_blank')});
 const move=(d:number)=>(speechSynthesis.cancel(),setI(v=>Math.min(max,Math.max(0,v+d))));
 const run=async(f:()=>Promise<void>)=>{setBusy(true);setErr(false);try{await f()}catch{setErr(true)}finally{setBusy(false)}};
 const regen=()=>run(async()=>{const n=page.page_number,v=(variant.current[n]??0)+1;const image=await pipeline.illustrate(page,sheet,v,o);variant.current[n]=v;update(s=>s&&{...s,pages:s.pages.map(p=>p.page_number===n?{...p,image}:p)})});
 const cover=<article className="sheet overflow-hidden rounded-3xl bg-indigo-950 p-6 text-center text-white"><h1 className="text-3xl font-extrabold">{story.title}</h1><img src={sheet} alt="" className="mx-auto mt-4 aspect-square w-4/5 rounded-full border-8 border-amber-300 object-cover"/></article>;
 const leaf=(p:Story['pages'][number])=><article key={p.page_number} className={`sheet flex overflow-hidden rounded-3xl bg-white shadow-xl ${p.layout_hint==='art-top'?'flex-col':'flex-col-reverse'}`}><img src={p.image} alt="" className="w-full"/><p className="p-5 text-center text-2xl leading-relaxed">{p.text}</p><small className="pb-2 text-center">{p.page_number}</small></article>;
 return <div dir={rtl?'rtl':'ltr'} className="space-y-3">
  <div className="no-print" onTouchStart={e=>x.current=e.touches[0].clientX} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-x.current;if(Math.abs(d)>50)move((d<0)!==rtl?1:-1)}}>
   {i===0?cover:locked?<div className="rounded-3xl bg-white p-8 text-center"><div className="text-6xl">🔒</div><p>{t('locked')}</p></div>:leaf(page)}</div>
  <div className="no-print space-y-2">
   {!locked&&<button className="btn alt w-full" onClick={listen}>🔊 {t('listen')}</button>}
   {i===0&&<><label className="block">{t('ded')}<textarea className="field" dir="auto" maxLength={200} value={ded} onChange={e=>update(s=>s&&{...s,dedication:e.target.value})}/><span className="text-sm">{ded.length}/200</span></label>{ded&&<p className="text-center italic">{ded}</p>}
    <div className="flex gap-2"><input className="field" aria-label={t('rename')} maxLength={30} value={draft} onChange={e=>setDraft(e.target.value)}/><button className="btn" onClick={rename}>{t('rename')}</button></div>
    <button className="btn alt w-full" disabled={busy} onClick={share}>💬 {t('share')}</button></>}
   {i>0&&!locked&&<label className="block">{t('text')}<textarea className="field" maxLength={300} value={page.text} onChange={e=>{const text=e.target.value;update(s=>s&&{...s,pages:s.pages.map(p=>p.page_number===i?{...p,text}:p)})}}/></label>}
  </div>
  <div className="no-print flex items-center justify-between gap-2"><button className="btn alt" disabled={i===0} onClick={()=>move(-1)}>{t('back')}</button><span>{i}/{max}</span><button className="btn" disabled={i===max} onClick={()=>move(1)}>{t('next')}</button></div>
  <div className="no-print grid gap-2">{i>0&&!locked&&<button className="btn alt" disabled={busy} onClick={regen}>{busy?'⏳':'🔄'} {t('regen')}</button>}
   {paid?<button className="btn" onClick={()=>window.print()}>{t('pdf')}</button>:<Checkout lang={story.language} amount={price(o)} order={o} onPaid={()=>setPaid(true)}/>}
   {err&&<p role="alert" className="text-red-700">{t('error')}</p>}<button className="min-h-12 underline" onClick={close}>{t('edit')}</button></div>
  {paid&&<div className="hidden print:block">{cover}{ded&&<article className="sheet p-10 text-center text-2xl">{ded}</article>}{story.pages.map(leaf)}</div>}
 </div>}
