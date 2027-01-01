import {useEffect,useRef,useState} from 'react';
import {Order,Story,tr} from './storySchema';
import {UI,themeLabel,roleLabel,valueLabel} from './i18n';
import {saveBook,loadBook,api,ApiError} from './db';
import {SHOP} from './config';
import Admin from './components/Admin';
import WizardForm from './components/WizardForm';
import BookReader from './components/BookReader';
import SampleBook from './components/SampleBook';
import StoryPreviewCard from './components/StoryPreviewCard';

type Submitted={ref:string;amount:number;format:'digital'|'printed';waUrl:string};

function mapOrderError(err:unknown):string{
 if(err instanceof ApiError){
  if(err.code==='invalid_contact'||err.status===400){
   return 'تأكد من الاسم ورقم الهاتف المغربي (مثال: 06XXXXXXXX) ثم أعد المحاولة.';
  }
  if(err.code==='rate_limited'||err.status===429){
   return 'تم إرسال عدد كبير من الطلبات. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.';
  }
  if(err.status>=500){
   return 'حدث خطأ في الخادم أثناء تسجيل الطلب. يرجى المحاولة بعد لحظات أو التواصل معنا عبر واتساب.';
  }
 }
 return 'تعذر إرسال الطلب. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.';
}

function buildWhatsAppOrderMessage(o:Order,ref:string,amount:number,format:'digital'|'printed'):string{
 const genderAr=o.gender==='boy'?'ولد':o.gender==='girl'?'بنت':'آخر';
 const langAr={fr:'الفرنسية',ar:'العربية',en:'الإنجليزية'}[o.lang];
 const lines=[
  'طلب كتاب جديد — HeroStory',
  `مرجع الطلب: ${ref}`,
  `اسم الطفل: ${o.name.trim()||'—'}`,
  `هاتف الزبون: ${(o.phone||'').trim()||'—'}`,
  `العمر: ${o.age||'—'}`,
  `الجنس: ${genderAr}`,
  `لغة الكتاب: ${langAr}`,
  `الموضوع: ${themeLabel(o)||'—'}`,
  `الدور: ${roleLabel(o)||'—'}`,
  `القيمة: ${valueLabel(o)||'—'}`,
  `موضوع خاص (+50 درهم): ${o.custom?'نعم':'لا'}`,
  `الصيغة: ${format==='printed'?'كتاب مطبوع':'رقمي (PDF)'}`,
 ];
 if(format==='printed'){
  lines.push(`المدينة: ${(o.city||'').trim()||'—'}`);
  lines.push(`العنوان: ${(o.address||'').trim()||'—'}`);
 }
 if(o.notes.trim())lines.push(`ملاحظات: ${o.notes.trim()}`);
 lines.push(`المبلغ: ${amount} درهم`);
 // Photo is NEVER attached, uploaded, logged, or included in WhatsApp/D1/R2.
 return lines.join('\n');
}

export default function App(){
 const [o,setO]=useState<Order>(()=>({...emptyFromLang()}));
 const [story,setStory]=useState<Story|null>(null),[sheet,setSheet]=useState('');
 const [submitted,setSubmitted]=useState<Submitted|null>(null);
 const [busy,setBusy]=useState(false),[errMsg,setErrMsg]=useState('');
 const latestPhoto=useRef('');

 useEffect(()=>{latestPhoto.current=o.photo},[o.photo]);
 useEffect(()=>()=>{
  if(latestPhoto.current.startsWith('blob:'))URL.revokeObjectURL(latestPhoto.current);
 },[]);

 useEffect(()=>{document.documentElement.lang=o.lang;document.documentElement.dir=o.lang==='ar'?'rtl':'ltr'},[o.lang]);
 const [ready,setReady]=useState(false);
 useEffect(()=>{loadBook<{o:Order;story:Story;sheet:string}>().then(b=>{if(b){setO(b.o);setStory(b.story);setSheet(b.sheet)}}).catch(()=>{}).finally(()=>setReady(true))},[]);
 useEffect(()=>{if(!ready)return;const id=setTimeout(()=>{saveBook(story&&{o:{...o,photo:''},story,sheet}).catch(()=>{})},400);return()=>clearTimeout(id)},[ready,story,sheet,o]);

 // Public wizard submits a book request ONLY (no public /api/image call, no photo sent).
 const submit=async()=>{
  setBusy(true);setErrMsg('');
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
   const waMsg=buildWhatsAppOrderMessage(o,res.ref,res.amount,format);
   const waUrl=SHOP.whatsapp?`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(waMsg)}`:'';
   setSubmitted({ref:res.ref,amount:res.amount,format,waUrl});
   if(waUrl){
    window.open(waUrl,'_blank','noopener,noreferrer');
   }
  }catch(e){
   setErrMsg(mapOrderError(e));
  }finally{
   setBusy(false);
  }
 };

 const resetOrder=()=>{
  if(o.photo.startsWith('blob:'))URL.revokeObjectURL(o.photo);
  setSubmitted(null);
  setErrMsg('');
  setO(emptyFromLang());
 };

 if(location.hash==='#admin')return <Admin/>;
 return <main className="mx-auto max-w-md p-4">
  <header className="no-print mb-4 text-3xl font-extrabold">📖 HeroStory</header>
  {!story&&!submitted&&<SampleBook lang={o.lang}/>}
  {story?(
   <BookReader o={o} story={story} sheet={sheet} update={setStory} renameOrder={n=>setO(v=>({...v,name:n}))} close={()=>{localStorage.removeItem('orderRef');setStory(null)}}/>
  ):submitted?(
   <section dir="rtl" className="space-y-4 rounded-3xl border-2 border-indigo-950 bg-white p-5 text-center shadow-sm">
    <div className="text-5xl">✅</div>
    <h2 className="text-2xl font-extrabold">تم إرسال الطلب!</h2>
    <StoryPreviewCard o={o}/>
    <p>مرجع الطلب: <b dir="ltr" className="select-all text-xl">{submitted.ref}</b></p>
    <p className="text-lg font-bold">{submitted.amount} DH · {submitted.format==='printed'?'كتاب مطبوع':'رقمي (PDF)'}</p>
    <p className="text-sm opacity-80">بدون تسبيق. تم فتح واتساب بتفاصيل طلبك؛ إذا لم يفتح تلقائياً اضغط الزر أسفله.</p>
    {submitted.waUrl&&<a className="btn flex items-center justify-center" target="_blank" rel="noopener noreferrer" href={submitted.waUrl}>💬 إرسال ملخص الطلب عبر واتساب</a>}
    <button className="btn alt w-full" onClick={resetOrder}>{tr(UI.edit,o.lang)}</button>
   </section>
  ):(
   <WizardForm o={o} set={p=>setO(v=>({...v,...p}))} submit={submit} busy={busy}/>
  )}
  {errMsg&&<p role="alert" dir="rtl" className="mt-2 rounded-2xl bg-red-100 p-3 text-sm font-semibold text-red-700">{errMsg}</p>}
  {SHOP.whatsapp&&!submitted&&<a className="no-print btn alt mt-4 flex items-center justify-center" href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noopener noreferrer">💬 {tr(UI.help,o.lang)}</a>}
 </main>;
}

function emptyFromLang():Order{
 const lang=(['ar','en'] as const).find(l=>navigator.language.startsWith(l))??'fr';
 return {name:'',age:'',gender:'',lang,photo:'',consent:false,theme:'',custom:false,customText:'',role:'',roleText:'',value:'',valueText:'',notes:'',parentName:'',phone:'',format:'digital',city:'',address:''};
}
