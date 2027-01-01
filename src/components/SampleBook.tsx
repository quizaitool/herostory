import {useState} from 'react';
import {Lang,Tri,tr} from '../storySchema';
import {UI} from '../i18n';

const PAGES:{img:string;emoji:string;text:Tri}[]=[
 {
  img:'/sample/fox-forest.jpg',
  emoji:'🦊🌳',
  text:['Nour le petit renard entre dans la forêt magique.','الثعلب الصغير نور يدخل الغابة السحرية.','Nour the little fox enters the magical forest.'],
 },
 {
  img:'/sample/fox-stars.jpg',
  emoji:'🦊🚀',
  text:['Nour s’envole joyeusement vers les étoiles dorées.','نور يطير بفرح نحو النجوم الذهبية.','Nour flies joyfully toward the golden stars.'],
 },
 {
  img:'/sample/fox-sleep.jpg',
  emoji:'🦊🌙',
  text:['Le soir, Nour rentre dormir bien au chaud, heureux.','في المساء، يعود نور لينام دافئاً وسعيداً.','At night, Nour goes home to sleep warm and happy.'],
 },
];

export default function SampleBook({lang}:{lang:Lang}){
 const [idx,setIdx]=useState(0);
 const [missing,setMissing]=useState<Record<number,boolean>>({});
 const page=PAGES[idx];
 const rtl=lang==='ar';
 return (
  <details className="mb-4 rounded-2xl bg-white p-3 shadow-sm">
   <summary className="min-h-10 cursor-pointer font-semibold">{tr(UI.sample,lang)}</summary>
   <div dir={rtl?'rtl':'ltr'} className="mt-3 space-y-3 text-center">
    {!missing[idx]?(
     <img
      src={page.img}
      alt={tr(page.text,lang)}
      className="mx-auto aspect-square w-full max-w-xs rounded-2xl object-cover shadow"
      onError={()=>setMissing(m=>({...m,[idx]:true}))}
     />
    ):(
     <div className="mx-auto flex aspect-square w-full max-w-xs items-center justify-center rounded-2xl bg-indigo-50 text-7xl">
      {page.emoji}
     </div>
    )}
    <p className="px-2 text-lg font-semibold leading-relaxed">{tr(page.text,lang)}</p>
    <div className="flex items-center justify-between gap-2">
     <button
      type="button"
      className="btn alt min-h-11 px-4"
      disabled={idx===0}
      onClick={()=>setIdx(i=>Math.max(0,i-1))}
     >
      {tr(UI.back,lang)}
     </button>
     <span className="text-sm font-semibold">{idx+1}/{PAGES.length}</span>
     <button
      type="button"
      className="btn min-h-11 px-4"
      disabled={idx===PAGES.length-1}
      onClick={()=>setIdx(i=>Math.min(PAGES.length-1,i+1))}
     >
      {tr(UI.next,lang)}
     </button>
    </div>
   </div>
  </details>
 );
}
