import {useState} from 'react';
import {Order,Lang,Gender,Tri,tr,missing} from '../storySchema';
import {UI} from '../i18n';
import PhotoGuideUploader from './PhotoGuideUploader';
import ThemeSelector from './ThemeSelector';
import SummaryCard from './SummaryCard';

const MA_PHONE_RE=/^(\+212|0)[5-7]\d{8}$/;

export default function WizardForm({o,set,submit,busy}:{o:Order;set:(p:Partial<Order>)=>void;submit:()=>void;busy:boolean}){
 const [step,setStep]=useState(0),[tried,setTried]=useState(false),[contactErr,setContactErr]=useState('');
 const t=(x:Tri)=>tr(x,o.lang);
 const miss=missing(o);const bad=(k:string)=>tried&&miss.includes(k)?'bad':'';
 const go=(n:number)=>{setStep(n);setContactErr('');window.scrollTo(0,0)};
 const stepOf:Record<string,number>={name:0,age:0,gender:0,photo:1,consent:1,theme:2};
 const send=()=>{
  setTried(true);
  if(miss.length)return;
  const parentName=(o.parentName||o.name).trim();
  const phone=(o.phone||'').trim();
  if(!parentName||!MA_PHONE_RE.test(phone)){
   setContactErr(t(['Entrez votre nom et un numéro marocain valide (ex. 06XXXXXXXX).','أدخل اسمك ورقم هاتف مغربي صحيح (مثال: 06XXXXXXXX).','Enter your name and a valid Moroccan phone number (e.g. 06XXXXXXXX).']));
   return;
  }
  if((o.format||'digital')==='printed'&&(!o.city?.trim()||!o.address?.trim())){
   setContactErr(t(['Ajoutez la ville et l’adresse de livraison.','أضف المدينة وعنوان التوصيل.','Add city and delivery address.']));
   return;
  }
  setContactErr('');
  submit();
 };
 return <div className="space-y-4">
  <div className="flex gap-2">{[0,1,2,3].map(i=><button key={i} aria-label={`${i+1}`} onClick={()=>go(i)} className={`chip flex-1 ${i===step?'on':''}`}>{['👶','📷','🎨','✅'][i]}</button>)}</div>
  {step===0&&<section className="space-y-4">
   <label className="block font-semibold">{t(UI.lang)}<select className="field" value={o.lang} onChange={e=>set({lang:e.target.value as Lang})}><option value="fr">Français</option><option value="ar">العربية</option><option value="en">English</option></select></label>
   <label className={`block font-semibold ${bad('name')}`}>{t(UI.name)}<input className="field" dir="auto" maxLength={30} value={o.name} onChange={e=>set({name:e.target.value})}/></label>
   <label className={`block font-semibold ${bad('age')}`}>{t(UI.age)}<input className="field" type="number" inputMode="numeric" min={2} max={12} value={o.age} onChange={e=>set({age:e.target.value})}/></label>
   <fieldset className={bad('gender')}><legend className="font-semibold">{t(UI.gender)}</legend><div className="grid grid-cols-3 gap-2">{(['boy','girl','other'] as Gender[]).map(g=><button key={g} aria-pressed={o.gender===g} className={`chip ${o.gender===g?'on':''}`} onClick={()=>set({gender:g})}>{t(UI[g])}</button>)}</div></fieldset>
  </section>}
  {step===1&&<PhotoGuideUploader o={o} set={set} bad={bad}/>}
  {step===2&&<ThemeSelector o={o} set={set} bad={bad}/>}
  {step===3&&<SummaryCard o={o} set={set} contactErr={contactErr}/>}
  {tried&&miss.length>0&&<div role="alert" className="rounded-2xl bg-red-100 p-3">{t(UI.missing)} {miss.map(k=><button key={k} className="chip m-1" onClick={()=>go(stepOf[k])}>{t(UI[k])}</button>)}</div>}
  <div className="flex gap-2">{step>0&&<button className="btn alt" onClick={()=>go(step-1)}>{t(UI.back)}</button>}
   <button className="btn flex-1" disabled={busy} onClick={step<3?()=>go(step+1):send}>{busy?t(UI.loading):t(step<3?UI.next:UI.create)}</button></div>
 </div>}
