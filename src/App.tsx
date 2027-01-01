import {useEffect,useRef,useState} from 'react';
import {Order,Story,tr} from './storySchema';
import {UI,themeLabel,roleLabel,valueLabel} from './i18n';
import {saveBook,loadBook,api,ApiError} from './db';
import {SHOP} from './config';
import Admin from './components/Admin';
import WizardForm from './components/WizardForm';
import BookReader from './components/BookReader';
import StoryPreviewCard from './components/StoryPreviewCard';
import FlipBookPreview from './components/FlipBookPreview';
import {
 TopTrustBar,
 StickyHeader,
 HeroSection,
 HowItWorks,
 LandingThemesGrid,
 ReviewsAndTrust,
 FaqSection,
 CtaBannerAndFooter,
} from './components/LandingSections';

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

function scrollToId(id:string){
 document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});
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
   scrollToId('builder');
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

 const selectThemeFromLanding=(id:string)=>{
  setO(v=>({...v,theme:id,custom:false}));
  setSubmitted(null);
  scrollToId('builder');
 };

 if(location.hash==='#admin')return <Admin/>;

 if(story){
  return (
   <main className="mx-auto max-w-md p-4">
    <header className="no-print mb-4 text-3xl font-extrabold">📖 HeroStory</header>
    <BookReader o={o} story={story} sheet={sheet} update={setStory} renameOrder={n=>setO(v=>({...v,name:n}))} close={()=>{localStorage.removeItem('orderRef');setStory(null)}}/>
   </main>
  );
 }

 const rtl=o.lang==='ar';

 return (
  <div className="min-h-screen bg-white text-indigo-950">
   <TopTrustBar lang={o.lang}/>
   <StickyHeader lang={o.lang} setLang={lang=>setO(v=>({...v,lang}))} onOrder={()=>scrollToId('builder')}/>

   <main>
    <HeroSection o={o} onOrder={()=>scrollToId('builder')} onPreview={()=>scrollToId('preview')}/>
    <HowItWorks lang={o.lang}/>
    <LandingThemesGrid
     lang={o.lang}
     selectedTheme={o.theme}
     isCustom={o.custom}
     onSelectTheme={selectThemeFromLanding}
    />
    <FlipBookPreview lang={o.lang} onCta={()=>scrollToId('builder')}/>

    {/* Integrated Order Builder & Live Preview */}
    <section id="builder" dir={rtl?'rtl':'ltr'} className="scroll-mt-24 border-y border-pink-100 bg-[#fff8fb] py-14">
     <div className="mx-auto max-w-6xl px-4">
      <div className="mb-8 text-center">
       <span className="inline-block rounded-full bg-pink-100 px-4 py-1 text-xs font-extrabold text-pink-700">
        {tr(['Personnalisation · 149 DH','التخصيص · 149 درهم','Personalization · 149 DH'],o.lang)}
       </span>
       <h2 className="mt-3 text-3xl font-extrabold text-indigo-950 sm:text-4xl">
        {tr(['Créez votre commande','أنشئ طلب كتاب طفلك','Build your order'],o.lang)}
       </h2>
       <p className="mt-2 text-sm text-indigo-900/75">
        {tr(['Sans acompte : envoyez la demande puis confirmez sur WhatsApp.','بدون تسبيق: أرسل الطلب ثم أكّده عبر واتساب.','No deposit: submit your request and confirm on WhatsApp.'],o.lang)}
       </p>
      </div>

      {submitted?(
       <section dir="rtl" className="mx-auto max-w-lg space-y-4 rounded-3xl border-2 border-indigo-950 bg-white p-6 text-center shadow-lg">
        <div className="text-5xl">✅</div>
        <h3 className="text-2xl font-extrabold">تم إرسال الطلب!</h3>
        <StoryPreviewCard o={o}/>
        <p>مرجع الطلب: <b dir="ltr" className="select-all text-xl">{submitted.ref}</b></p>
        <p className="text-lg font-bold">{submitted.amount} DH · {submitted.format==='printed'?'كتاب مطبوع':'رقمي (PDF)'}</p>
        <p className="text-sm opacity-80">بدون تسبيق. تم فتح واتساب بتفاصيل طلبك؛ إذا لم يفتح تلقائياً اضغط الزر أسفله.</p>
        {submitted.waUrl&&<a className="btn btn-pink flex items-center justify-center" target="_blank" rel="noopener noreferrer" href={submitted.waUrl}>💬 إرسال ملخص الطلب عبر واتساب</a>}
        <button className="btn alt w-full" onClick={resetOrder}>{tr(UI.edit,o.lang)}</button>
       </section>
      ):(
       <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-3xl border border-pink-100 bg-white p-4 shadow-lg sm:p-6">
         <WizardForm o={o} set={p=>setO(v=>({...v,...p}))} submit={submit} busy={busy}/>
         {errMsg&&<p role="alert" dir="rtl" className="mt-3 rounded-2xl bg-red-100 p-3 text-sm font-semibold text-red-700">{errMsg}</p>}
        </div>
        <aside className="hidden lg:sticky lg:top-24 lg:block">
         <div className="rounded-3xl border border-pink-100 bg-white p-4 shadow-lg">
          <p className="mb-3 text-center text-sm font-extrabold text-indigo-950">
           {tr(['Aperçu en direct','معاينة مباشرة للغلاف','Live cover preview'],o.lang)}
          </p>
          <StoryPreviewCard o={o}/>
         </div>
        </aside>
       </div>
      )}
     </div>
    </section>

    <ReviewsAndTrust lang={o.lang}/>
    <FaqSection lang={o.lang}/>
    <CtaBannerAndFooter lang={o.lang} onOrder={()=>scrollToId('builder')}/>
   </main>
  </div>
 );
}

function emptyFromLang():Order{
 const lang=(['ar','en'] as const).find(l=>navigator.language.startsWith(l))??'fr';
 return {name:'',age:'',gender:'',lang,photo:'',consent:false,theme:'',custom:false,customText:'',role:'',roleText:'',value:'',valueText:'',notes:'',parentName:'',phone:'',format:'digital',city:'',address:''};
}
