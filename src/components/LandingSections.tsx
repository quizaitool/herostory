import {Lang,Order,Tri,tr} from '../storySchema';
import {THEMES} from '../i18n';
import {SHOP} from '../config';
import StoryPreviewCard from './StoryPreviewCard';

const TRUST_STRIP:Tri[]=[
 ['🚚 Livraison partout au Maroc','🚚 التوصيل لجميع مدن المغرب','🚚 Delivery across Morocco'],
 ['💵 Paiement à la livraison · Sans acompte','💵 الدفع عند الاستلام · بدون تسبيق','💵 Cash on delivery · No deposit'],
 ['⭐ Satisfaction garantie','⭐ ضمان الرضا 100%','⭐ Satisfaction guaranteed'],
 ['⚡ Création rapide & confirmation WhatsApp','⚡ تجهيز سريع وتأكيد عبر واتساب','⚡ Fast prep & WhatsApp confirmation'],
];

const THEME_ACCENTS:Record<string,string>={
 animals:'from-emerald-500 to-teal-600',
 jobs:'from-sky-500 to-blue-600',
 heroes:'from-rose-500 to-orange-500',
 princess:'from-pink-500 to-purple-500',
 football:'from-green-600 to-emerald-600',
 cartoon:'from-violet-500 to-indigo-500',
 dino:'from-amber-600 to-orange-600',
 eid:'from-emerald-700 to-amber-500',
 ramadan:'from-indigo-800 to-amber-500',
 alphabet:'from-cyan-500 to-fuchsia-500',
};

const STEPS:{num:string;icon:string;title:Tri;desc:Tri}[]=[
 {
  num:'1',
  icon:'🎨',
  title:['Choisissez le thème','اختر الموضوع','Pick a theme'],
  desc:['Animaux, métiers, super-héros, Ramadan, Aïd… 10 univers pensés pour les enfants au Maroc.','الحيوانات، المهن، الأبطال، رمضان، عيد الأضحى… 10 عوالم محببة للأطفال في المغرب.','Animals, jobs, superheroes, Ramadan, Eid… 10 joyful worlds for kids in Morocco.'],
 },
 {
  num:'2',
  icon:'✨',
  title:['Personnalisez le héros','خصص بطل القصة','Personalize the hero'],
  desc:['Prénom, âge, langue (AR/FR/EN) et aperçu de couverture instantané sur votre écran.','الاسم، العمر، اللغة (العربية/الفرنسية/الإنجليزية) مع معاينة فورية للغلاف.','Name, age, language (AR/FR/EN), and an instant live cover preview on screen.'],
 },
 {
  num:'3',
  icon:'📦',
  title:['Confirmation & livraison','التأكيد والتوصيل','Confirm & deliver'],
  desc:['Envoyez votre demande sans acompte via WhatsApp. Version PDF ou livre imprimé livré chez vous.','أرسل طلبك بدون تسبيق عبر واتساب. نسخة PDF أو كتاب مطبوع يصل إلى باب بيتك.','Send your request with no deposit on WhatsApp. Digital PDF or printed book delivered.'],
 },
];

const REVIEWS:{name:string;city:Tri;quote:Tri}[]=[
 {
  name:'Salma B.',
  city:['Casablanca','الدار البيضاء','Casablanca'],
  quote:['Mon fils a sauté de joie en voyant son prénom sur la couverture ! Qualité superbe.','ابني فرح كثيراً عندما رأى اسمه على الغلاف! جودة رائعة وتجربة سهلة جداً.','My son jumped with joy seeing his name on the cover! Lovely quality.'],
 },
 {
  name:'Youssef E.',
  city:['Rabat','الرباط','Rabat'],
  quote:['Texte en arabe clair et bien accordé, livraison rapide sans acompte. Je recommande !','نص عربي واضح ومضبوط لغوياً وتوصيل سريع بدون تسبيق. أنصح به بشدة!','Clear, properly gendered Arabic text and fast delivery with no deposit.'],
 },
 {
  name:'Imane K.',
  city:['Marrakech','مراكش','Marrakech'],
  quote:['Un cadeau inoubliable pour l’anniversaire de ma fille. Merci pour le suivi WhatsApp.','هدية لا تُنسى لعيد ميلاد ابنتي. شكراً على المتابعة اللطيفة عبر واتساب.','An unforgettable birthday gift for my daughter. Great WhatsApp support.'],
 },
];

const BADGES:{icon:string;title:Tri;sub:Tri}[]=[
 {icon:'🚚',title:['Livraison Maroc','توصيل لجميع المدن','Morocco Delivery'],sub:['Partout au royaume','إلى باب منزلك','Nationwide shipping']},
 {icon:'💵',title:['Sans acompte','بدون تسبيق','No Deposit'],sub:['Paiement à la livraison','الدفع عند الاستلام','Pay on delivery']},
 {icon:'📘',title:['Qualité premium','جودة طباعة ممتازة','Premium Quality'],sub:['Couleurs vives & PDF HD','ألوان زاهية وPDF واضح','Vibrant print & HD PDF']},
 {icon:'🔒',title:['Confidentialité','خصوصية وأمان','Safe & Private'],sub:['Photo jamais stockée','لا نحتفظ بالصور','Photo never stored']},
];

const FAQS:{q:Tri;a:Tri}[]=[
 {
  q:['Dois-je payer un acompte pour commander ?','هل أحتاج لدفع تسبيق لإرسال الطلب؟','Do I need to pay a deposit to order?'],
  a:['Non, aucun acompte n’est requis. Vous envoyez votre demande et notre équipe vous confirme sur WhatsApp avant de créer le livre.','لا، لا يُطلب أي تسبيق. ترسل طلبك ويؤكده فريقنا عبر واتساب قبل البدء في إنشاء الكتاب.','No deposit is required. You submit your request and our team confirms on WhatsApp before creating the book.'],
 },
 {
  q:['Que devient la photo de mon enfant ?','ماذا يحدث لصورة طفلي؟','What happens to my child’s photo?'],
  a:['La photo reste uniquement dans votre navigateur pendant l’aperçu : elle n’est jamais envoyée dans le message WhatsApp, ni stockée dans notre base de données.','تبقى الصورة داخل متصفحك فقط أثناء المعاينة، ولا تُرسل أبداً في رسالة واتساب ولا تُخزّن في قاعدة البيانات.','The photo stays only in your browser for preview: it is never sent in WhatsApp or stored in our database.'],
 },
 {
  q:['Quelles langues sont disponibles ?','ما هي اللغات المتوفرة؟','Which languages are available?'],
  a:['Français, Arabe (RTL avec grammaire accordée) et Anglais.','العربية (من اليمين لليسار مع مراعاة التذكير والتأنيث)، الفرنسية، والإنجليزية.','French, Arabic (RTL with correct gender grammar), and English.'],
 },
 {
  q:['Quel est le délai de préparation et de livraison ?','كم تستغرق مدة التجهيز والتوصيل؟','How long does preparation and delivery take?'],
  a:['La version numérique (PDF) est confirmée rapidement sur WhatsApp. Pour le livre imprimé, la livraison se fait partout au Maroc après confirmation téléphonique.','تُؤكد النسخة الرقمية (PDF) بسرعة عبر واتساب. أما الكتاب المطبوع فيُشحن لجميع مدن المغرب بعد التأكيد الهاتفي.','Digital PDFs are confirmed quickly on WhatsApp. Printed books ship nationwide after phone confirmation.'],
 },
];

export function TopTrustBar({lang}:{lang:Lang}){
 const items=[...TRUST_STRIP,...TRUST_STRIP];
 return (
  <div className="no-print marquee-wrap overflow-hidden bg-indigo-950 py-2 text-xs font-bold text-white">
   <div className="marquee-track flex items-center gap-10 px-4">
    {items.map((item,i)=>(
     <span key={i} className="whitespace-nowrap opacity-95">{tr(item,lang)}</span>
    ))}
   </div>
  </div>
 );
}

export function StickyHeader({
 lang,setLang,onOrder,
}:{
 lang:Lang;setLang:(l:Lang)=>void;onOrder:()=>void;
}){
 const rtl=lang==='ar';
 return (
  <header dir={rtl?'rtl':'ltr'} className="no-print sticky top-0 z-40 border-b border-pink-100 bg-white/95 backdrop-blur-md">
   <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
    <a href="#" className="flex items-center gap-2 text-xl font-extrabold text-indigo-950">
     <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-pink-600 to-violet-600 text-lg text-white shadow-sm">
      📖
     </span>
     <span>Hero<span className="text-pink-600">Story</span></span>
    </a>

    <nav className="hidden items-center gap-6 text-sm font-bold text-indigo-900/80 md:flex">
     <a href="#themes" className="hover:text-pink-600">{tr(['Thèmes','المواضيع','Themes'],lang)}</a>
     <a href="#preview" className="hover:text-pink-600">{tr(['Aperçu','معاينة','Preview'],lang)}</a>
     <a href="#reviews" className="hover:text-pink-600">{tr(['Avis','آراء','Reviews'],lang)}</a>
     <a href="#faq" className="hover:text-pink-600">{tr(['FAQ','الأسئلة','FAQ'],lang)}</a>
    </nav>

    <div className="flex items-center gap-2">
     <select
      aria-label={tr(['Langue','اللغة','Language'],lang)}
      className="min-h-10 rounded-full border-2 border-slate-200 bg-white px-2.5 text-xs font-extrabold text-indigo-950"
      value={lang}
      onChange={e=>setLang(e.target.value as Lang)}
     >
      <option value="fr">FR</option>
      <option value="ar">AR</option>
      <option value="en">EN</option>
     </select>
     <button type="button" onClick={onOrder} className="btn btn-pink min-h-10 px-4 text-xs sm:px-5 sm:text-sm">
      {tr(['Commander','اطلب الآن','Order now'],lang)}
     </button>
    </div>
   </div>
  </header>
 );
}

export function HeroSection({
 o,onOrder,onPreview,
}:{
 o:Order;onOrder:()=>void;onPreview:()=>void;
}){
 const rtl=o.lang==='ar';
 return (
  <section dir={rtl?'rtl':'ltr'} className="hero-tint border-b border-pink-100/70 py-10 sm:py-14">
   <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 lg:grid-cols-[1.15fr_0.85fr]">
    <div className="space-y-5 text-center lg:text-start">
     <span className="inline-flex items-center gap-2 rounded-full bg-pink-100 px-4 py-1.5 text-xs font-extrabold text-pink-700">
      ✨ {tr(['Livres personnalisés pour enfants au Maroc','قصص أطفال مخصصة في المغرب','Personalized kids books in Morocco'],o.lang)}
     </span>

     <h1 className="text-4xl font-extrabold leading-tight text-indigo-950 sm:text-5xl">
      {o.lang==='ar'?(
       <>اجعل طفلك <span className="text-pink-600">بطل</span> قصته المصوّرة</>
      ):o.lang==='en'?(
       <>Make your child the <span className="text-pink-600">hero</span> of their own story</>
      ):(
       <>Faites de votre enfant le <span className="text-pink-600">héros</span> de son livre</>
      )}
     </h1>

     <p className="mx-auto max-w-xl text-base leading-relaxed text-indigo-900/75 lg:mx-0 sm:text-lg">
      {tr([
       'Une histoire illustrée de 8 pages avec son prénom, sa langue (AR/FR/EN) et une valeur éducative. Sans acompte, confirmation rapide sur WhatsApp.',
       'قصة مصوّرة من 8 صفحات باسم طفلك ولغته (عربي/فرنسي/إنجليزي) وقيمة تربوية جميلة. بدون تسبيق وتأكيد سريع عبر واتساب.',
       'An illustrated 8-page story with their name, language (AR/FR/EN), and a positive value. No deposit, fast confirmation on WhatsApp.',
      ],o.lang)}
     </p>

     <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
      <button type="button" onClick={onOrder} className="btn btn-pink px-7 text-base">
       🚀 {tr(['Créer mon livre · 149 DH','اطلب كتاب طفلك · 149 درهم','Create my book · 149 DH'],o.lang)}
      </button>
      <button type="button" onClick={onPreview} className="btn alt px-6 text-base">
       📖 {tr(['Voir un aperçu','معاينة','See preview'],o.lang)}
      </button>
     </div>

     <p className="text-sm font-bold text-indigo-900/75">
      <span className="text-amber-500">★★★★★</span> 4.9/5 · {tr(['+500 parents satisfaits au Maroc','+500 أسرة سعيدة في المغرب','500+ happy parents in Morocco'],o.lang)}
     </p>
    </div>

    {/* Visual collage with local sample art + live floating cover mockup */}
    <div className="relative mx-auto w-full max-w-md">
     <div className="grid grid-cols-2 gap-3 rounded-[32px] bg-white/80 p-3 shadow-xl ring-1 ring-pink-100">
      <img src="/sample/fox-forest.jpg" alt="" className="aspect-square w-full rounded-2xl object-cover"/>
      <img src="/sample/fox-stars.jpg" alt="" className="aspect-square w-full rounded-2xl object-cover"/>
      <img src="/sample/fox-sleep.jpg" alt="" className="col-span-2 h-36 w-full rounded-2xl object-cover"/>
     </div>
     <div className="mt-4 lg:mt-0 lg:absolute lg:-bottom-6 lg:-start-10 lg:w-44 lg:scale-90 lg:drop-shadow-2xl">
      <StoryPreviewCard o={o} compact/>
     </div>
    </div>
   </div>
  </section>
 );
}

export function HowItWorks({lang}:{lang:Lang}){
 const rtl=lang==='ar';
 return (
  <section dir={rtl?'rtl':'ltr'} className="py-14">
   <div className="mx-auto max-w-6xl px-4">
    <div className="mb-8 text-center">
     <h2 className="text-3xl font-extrabold text-indigo-950 sm:text-4xl">
      {tr(['Comment ça marche ?','كيف تعمل الخدمة؟','How it works'],lang)}
     </h2>
    </div>
    <div className="grid gap-4 md:grid-cols-3">
     {STEPS.map(s=>(
      <article key={s.num} className="relative rounded-3xl border border-pink-100 bg-white p-6 text-center shadow-sm">
       <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-600 to-violet-600 text-xl font-extrabold text-white shadow-md">
        {s.num}
       </span>
       <div aria-hidden="true" className="mb-2 text-3xl">{s.icon}</div>
       <h3 className="text-lg font-extrabold text-indigo-950">{tr(s.title,lang)}</h3>
       <p className="mt-1 text-sm leading-relaxed text-indigo-900/75">{tr(s.desc,lang)}</p>
      </article>
     ))}
    </div>
   </div>
  </section>
 );
}

export function LandingThemesGrid({
 lang,selectedTheme,isCustom,onSelectTheme,
}:{
 lang:Lang;selectedTheme:string;isCustom:boolean;onSelectTheme:(id:string)=>void;
}){
 const rtl=lang==='ar';
 return (
  <section id="themes" dir={rtl?'rtl':'ltr'} className="scroll-mt-24 bg-slate-50/70 py-14">
   <div className="mx-auto max-w-6xl px-4">
    <div className="mb-8 text-center">
     <span className="inline-block rounded-full bg-violet-100 px-4 py-1 text-xs font-extrabold text-violet-700">
      {tr(['10 univers magiques','10 عوالم ساحرة','10 magical themes'],lang)}
     </span>
     <h2 className="mt-3 text-3xl font-extrabold text-indigo-950 sm:text-4xl">
      {tr(['Choisissez son thème préféré','اختر الموضوع المفضل لطفلك','Choose their favorite theme'],lang)}
     </h2>
     <p className="mt-2 text-sm text-indigo-900/70">
      {tr(['Cliquez sur un thème pour le sélectionner instantanément.','اضغط على أي موضوع لاختياره فوراً وتحديث المعاينة.','Tap any theme to select it and update the preview instantly.'],lang)}
     </p>
    </div>

    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
     {Object.entries(THEMES).map(([id,[icon,label]])=>{
      const active=!isCustom&&selectedTheme===id;
      const grad=THEME_ACCENTS[id]||'from-pink-500 to-violet-500';
      return (
       <button
        key={id}
        type="button"
        aria-pressed={active}
        onClick={()=>onSelectTheme(id)}
        className={`group flex flex-col items-center rounded-2xl border-2 bg-white p-3 text-center transition hover:-translate-y-0.5 hover:shadow-md ${
         active?'border-pink-600 ring-2 ring-pink-200':'border-slate-200'
        }`}
       >
        <div className={`mb-2 flex aspect-square w-full items-center justify-center rounded-xl bg-gradient-to-br ${grad} text-4xl text-white shadow-inner transition group-hover:scale-[1.02]`}>
         {icon}
        </div>
        <span className="text-xs font-extrabold leading-snug text-indigo-950 sm:text-sm">
         {tr(label,lang)}
        </span>
       </button>
      );
     })}
    </div>
   </div>
  </section>
 );
}

export function ReviewsAndTrust({lang}:{lang:Lang}){
 const rtl=lang==='ar';
 return (
  <section id="reviews" dir={rtl?'rtl':'ltr'} className="scroll-mt-24 py-14">
   <div className="mx-auto max-w-6xl space-y-10 px-4">
    <div>
     <h2 className="mb-6 text-center text-3xl font-extrabold text-indigo-950 sm:text-4xl">
      {tr(['Ce que disent les parents','آراء أولياء الأمور','What parents say'],lang)}
     </h2>
     <div className="grid gap-4 md:grid-cols-3">
      {REVIEWS.map(r=>(
       <article key={r.name} className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm">
        <div className="mb-2 text-amber-500">★★★★★</div>
        <p className="text-sm leading-relaxed text-indigo-900/85">“{tr(r.quote,lang)}”</p>
        <p className="mt-3 text-xs font-extrabold text-indigo-950">
         {r.name} · <span className="font-semibold text-indigo-900/60">{tr(r.city,lang)}</span>
        </p>
       </article>
      ))}
     </div>
    </div>

    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
     {BADGES.map(b=>(
      <div key={b.title[0]} className="rounded-2xl border border-slate-200 bg-pink-50/50 p-4 text-center">
       <div aria-hidden="true" className="mb-1 text-3xl">{b.icon}</div>
       <p className="text-sm font-extrabold text-indigo-950">{tr(b.title,lang)}</p>
       <p className="text-xs text-indigo-900/70">{tr(b.sub,lang)}</p>
      </div>
     ))}
    </div>
   </div>
  </section>
 );
}

export function FaqSection({lang}:{lang:Lang}){
 const rtl=lang==='ar';
 return (
  <section id="faq" dir={rtl?'rtl':'ltr'} className="scroll-mt-24 bg-slate-50/70 py-14">
   <div className="mx-auto max-w-3xl px-4">
    <h2 className="mb-6 text-center text-3xl font-extrabold text-indigo-950 sm:text-4xl">
     {tr(['Questions fréquentes','الأسئلة الشائعة','Frequently asked questions'],lang)}
    </h2>
    <div className="space-y-3">
     {FAQS.map(f=>(
      <details key={f.q[0]} className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
       <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-extrabold text-indigo-950 sm:text-base">
        <span>{tr(f.q,lang)}</span>
        <span className="text-pink-600 transition group-open:rotate-45">＋</span>
       </summary>
       <p className="mt-2 text-sm leading-relaxed text-indigo-900/75">{tr(f.a,lang)}</p>
      </details>
     ))}
    </div>
   </div>
  </section>
 );
}

export function CtaBannerAndFooter({
 lang,onOrder,
}:{
 lang:Lang;onOrder:()=>void;
}){
 const rtl=lang==='ar';
 return (
  <>
   <section dir={rtl?'rtl':'ltr'} className="cta-gradient py-14 text-center text-white">
    <div className="mx-auto max-w-3xl space-y-4 px-4">
     <h2 className="text-3xl font-extrabold sm:text-4xl">
      {tr(['Prêt à créer un souvenir inoubliable ?','مستعد لابتكار ذكرى لا تُنسى لطفلك؟','Ready to create an unforgettable keepsake?'],lang)}
     </h2>
     <p className="text-sm opacity-90 sm:text-base">
      {tr(['Aucun acompte demandé. Envoyez votre demande en 1 minute et confirmez sur WhatsApp.','بدون أي تسبيق. أرسل طلبك خلال دقيقة واحدة وأكّده عبر واتساب.','No deposit required. Submit your request in 1 minute and confirm on WhatsApp.'],lang)}
     </p>
     <button
      type="button"
      onClick={onOrder}
      className="btn bg-white px-8 text-base text-pink-700 hover:bg-pink-50"
     >
      ✨ {tr(['Commander maintenant','اطلب الآن','Order now'],lang)}
     </button>
    </div>
   </section>

   <footer dir={rtl?'rtl':'ltr'} className="no-print bg-indigo-950 py-10 text-indigo-100">
    <div className="mx-auto grid max-w-6xl gap-6 px-4 text-sm sm:grid-cols-3">
     <div className="space-y-2">
      <p className="text-xl font-extrabold text-white">📖 Hero<span className="text-pink-400">Story</span></p>
      <p className="text-xs leading-relaxed text-indigo-200/80">
       {tr(['Livres personnalisés pour enfants au Maroc. Confidentialité respectée : la photo n’est jamais stockée.','كتب أطفال مخصصة في المغرب. نحترم خصوصيتك: لا نحتفظ بأي صورة طفل.','Personalized children’s books in Morocco. Privacy first: child photos are never stored.'],lang)}
      </p>
     </div>
     <div className="flex flex-col gap-2 text-xs font-semibold">
      <a href="#themes" className="hover:text-pink-300">{tr(['Thèmes','المواضيع','Themes'],lang)}</a>
      <a href="#preview" className="hover:text-pink-300">{tr(['Aperçu','معاينة','Preview'],lang)}</a>
      <a href="#builder" className="hover:text-pink-300">{tr(['Commander','اطلب الآن','Order'],lang)}</a>
      <a href="#faq" className="hover:text-pink-300">{tr(['FAQ','الأسئلة','FAQ'],lang)}</a>
     </div>
     <div className="space-y-2 text-xs">
      {SHOP.whatsapp&&(
       <a
        href={`https://wa.me/${SHOP.whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-500"
       >
        💬 WhatsApp · <span dir="ltr">+{SHOP.whatsapp}</span>
       </a>
      )}
      <p className="pt-2 text-indigo-300/70">© {new Date().getFullYear()} HeroStory Maroc</p>
     </div>
    </div>
   </footer>
  </>
 );
}
