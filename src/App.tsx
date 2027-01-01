import {useEffect,useState} from 'react';
import {Order,Story,tr} from './storySchema';
import {UI} from './i18n';
import {saveBook,loadBook,api} from './db';
import {SHOP} from './config';
import Admin from './components/Admin';
import WizardForm from './components/WizardForm';
import BookReader from './components/BookReader';
import SampleBook from './components/SampleBook';

type Submitted={ref:string;amount:number;format:'digital'|'printed'};

export default function App(){
 const [o,setO]=useState<Order>(()=>({...emptyFromLang()}));
 const [story,setStory]=useState<Story|null>(null),[sheet,setSheet]=useState('');
 const [submitted,setSubmitted]=useState<Submitted|null>(null);
 const [busy,setBusy]=useState(false),[err,setErr]=useState(false);
 useEffect(()=>{document.documentElement.lang=o.lang;document.documentElement.dir=o.lang==='ar'?'rtl':'ltr'},[o.lang]);
 const [ready,setReady]=useState(false);
 useEffect(()=>{loadBook<{o:Order;story:Story;sheet:string}>().then(b=>{if(b){setO(b.o);setStory(b.story);setSheet(b.sheet)}}).catch(()=>{}).finally(()=>setReady(true))},[]);
 useEffect(()=>{if(!ready)return;const id=setTimeout(()=>{saveBook(story&&{o:{...o,photo:''},story,sheet}).catch(()=>{})},400);return()=>clearTimeout(id)},[ready,story,sheet,o]);

 // Public wizard submits a book request ONLY (no public /api/image call, no API spend).
 // Admin generates the story and illustrations per approved request from /#admin.
 const submit=async()=>{
  setBusy(true);setErr(false);
  try{
   const format=o.format||'digital';
   const res=await api<{ref:string;amount:number}>('/orders',{
    name:(o.parentName||o.name).trim(),
    phone:(o.phone||'').trim(),
    custom:o.custom,
    format,
    city:format==='printed'?(o.city||'').trim():'',
    address:format==='printed'?(o.address||'').trim():'',
    age:o.age,
    gender:o.gender,
    lang:o.lang,
    theme:o.custom?'custom':o.theme,
    role:o.role,
    value:o.value,
   });
   localStorage.setItem('orderRef',res.ref);
   setSubmitted({ref:res.ref,amount:res.amount,format});
  }catch{
   setErr(true);
  }finally{
   setBusy(false);
  }
 };

 if(location.hash==='#admin')return <Admin/>;
 const waMsg=submitted?`HeroStory ${submitted.ref} - ${o.name} (${o.age}) - ${submitted.format} - ${submitted.amount} DH`:'';
 return <main className="mx-auto max-w-md p-4">
  <header className="no-print mb-4 text-3xl font-extrabold">📖 HeroStory</header>
  {!story&&!submitted&&<SampleBook lang={o.lang}/>}
  {story?(
   <BookReader o={o} story={story} sheet={sheet} update={setStory} renameOrder={n=>setO(v=>({...v,name:n}))} close={()=>{localStorage.removeItem('orderRef');setStory(null)}}/>
  ):submitted?(
   <section className="space-y-3 rounded-3xl border-2 border-indigo-950 bg-white p-5 text-center shadow-sm">
    <div className="text-5xl">✅</div>
    <h2 className="text-2xl font-extrabold">{tr(['Demande envoyée !','تم إرسال طلبك!','Request received!'],o.lang)}</h2>
    <p>{tr(['Référence','مرجع الطلب','Reference'],o.lang)}: <b dir="ltr" className="select-all text-xl">{submitted.ref}</b></p>
    <p className="text-lg font-bold">{submitted.amount} DH · {submitted.format==='printed'?tr(['Livre imprimé','كتاب مطبوع','Printed book'],o.lang):tr(['Numérique (PDF)','رقمي (PDF)','Digital (PDF)'],o.lang)}</p>
    <p className="text-sm opacity-80">{tr(['Aucun acompte demandé. Envoyez votre référence sur WhatsApp pour confirmer la création du livre.','بدون تسبيق. أرسل مرجع طلبك عبر واتساب لتأكيد إنشاء الكتاب.','No deposit required. Send your reference on WhatsApp to confirm book creation.'],o.lang)}</p>
    {SHOP.whatsapp&&<a className="btn flex items-center justify-center" target="_blank" rel="noreferrer" href={`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(waMsg)}`}>💬 {tr(['Confirmer sur WhatsApp','تأكيد عبر واتساب','Confirm on WhatsApp'],o.lang)}</a>}
    <button className="btn alt w-full" onClick={()=>{setSubmitted(null);setO(emptyFromLang())}}>{tr(UI.edit,o.lang)}</button>
   </section>
  ):(
   <WizardForm o={o} set={p=>setO(v=>({...v,...p}))} submit={submit} busy={busy}/>
  )}
  {err&&<p role="alert" className="mt-2 font-semibold text-red-700">{tr(UI.error,o.lang)}</p>}
  {SHOP.whatsapp&&!submitted&&<a className="no-print btn alt mt-4 flex items-center justify-center" href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noreferrer">💬 {tr(UI.help,o.lang)}</a>}
 </main>;
}

function emptyFromLang():Order{
 const lang=(['ar','en'] as const).find(l=>navigator.language.startsWith(l))??'fr';
 return {name:'',age:'',gender:'',lang,photo:'',consent:false,theme:'',custom:false,customText:'',role:'',roleText:'',value:'',valueText:'',notes:'',parentName:'',phone:'',format:'digital',city:'',address:''};
}
