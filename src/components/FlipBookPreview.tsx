import {useState} from 'react';
import {Lang,Tri,tr} from '../storySchema';

type Spread={
 label:Tri;
 leftImg:string;
 leftTitle:Tri;
 leftText:Tri;
 rightBg:string;
 rightNum:string;
 rightText:Tri;
 rightEmoji:string;
};

const SPREADS:Spread[]=[
 {
  label:['Pages 1–2','الصفحتان 1–2','Pages 1–2'],
  leftImg:'/sample/fox-forest.jpg',
  leftTitle:['Chapitre 1 : La forêt magique','الفصل 1: الغابة السحرية','Chapter 1: The magical forest'],
  leftText:['Nour le petit renard découvre un sentier doré rempli de fleurs lumineuses.','يكتشف الثعلب الصغير نور ممراً ذهبياً مليئاً بالزهور المضيئة.','Nour the little fox discovers a golden path full of glowing flowers.'],
  rightBg:'from-emerald-50 to-amber-50',
  rightNum:'2',
  rightText:['Chaque pas lui donne un peu plus de courage pour continuer son aventure.','كل خطوة تمنحه شجاعة أكبر ليواصل مغامرته السعيدة.','Every step gives him a little more courage to continue his adventure.'],
  rightEmoji:'🌿✨',
 },
 {
  label:['Pages 3–4','الصفحتان 3–4','Pages 3–4'],
  leftImg:'/sample/fox-stars.jpg',
  leftTitle:['Chapitre 2 : Sous les étoiles','الفصل 2: تحت النجوم','Chapter 2: Under the stars'],
  leftText:['Le ciel s’ouvre sur mille étoiles brillantes qui invitent Nour à rêver grand.','تنفتح السماء على ألف نجمة لامعة تدعو نور إلى الحلم الكبير.','The sky opens to a thousand bright stars inviting Nour to dream big.'],
  rightBg:'from-indigo-50 to-purple-50',
  rightNum:'4',
  rightText:['Avec un grand sourire, il apprend que la gentillesse éclaire plus fort que la lune.','وبابتسامة كبيرة، يتعلم أن اللطف يضيء أقوى من نور القمر.','With a big smile, he learns that kindness shines brighter than the moon.'],
  rightEmoji:'🌙⭐',
 },
 {
  label:['Pages 5–6','الصفحتان 5–6','Pages 5–6'],
  leftImg:'/sample/fox-sleep.jpg',
  leftTitle:['Chapitre 3 : Douce nuit','الفصل 3: ليلة سعيدة','Chapter 3: Sweet dreams'],
  leftText:['De retour à la maison, Nour se glisse sous sa couverture toute chaude.','عند عودته إلى البيت، يتدثر نور ببطانيته الدافئة.','Back at home, Nour tucks himself under his cozy patchwork blanket.'],
  rightBg:'from-rose-50 to-amber-50',
  rightNum:'6',
  rightText:['Demain, une nouvelle histoire commence… avec votre enfant en héros !','غداً تبدأ حكاية جديدة… وبطلها طفلك!','Tomorrow, a brand-new story begins… starring your child!'],
  rightEmoji:'💤💛',
 },
];

export default function FlipBookPreview({lang,onCta}:{lang:Lang;onCta:()=>void}){
 const [idx,setIdx]=useState(0);
 const s=SPREADS[idx];
 const rtl=lang==='ar';
 return (
  <section id="preview" className="scroll-mt-24 bg-[#fff8fb] py-14">
   <div className="mx-auto max-w-5xl px-4">
    <div className="mb-8 text-center">
     <span className="inline-block rounded-full bg-pink-100 px-4 py-1 text-xs font-extrabold text-pink-700">
      {tr(['Personnage fictif · Exemple','شخصية خيالية · نموذج','Fictional character · Sample'],lang)}
     </span>
     <h2 className="mt-3 text-3xl font-extrabold text-indigo-950 sm:text-4xl">
      {tr(['Feuilletez un livre','تصفّح كتاباً','Flip through a book'],lang)}
     </h2>
     <p className="mx-auto mt-2 max-w-xl text-sm text-indigo-900/75 sm:text-base">
      {tr(['Découvrez la mise en page illustrée et la qualité de nos histoires bilingues et arabes.','اكتشف تصميم الصفحات المصوّرة وجودة قصصنا باللغة العربية والفرنسية والإنجليزية.','Explore the illustrated spread layout crafted for Arabic, French, and English readers.'],lang)}
     </p>
    </div>

    <div dir={rtl?'rtl':'ltr'} className="mx-auto max-w-4xl rounded-[32px] bg-white p-3 shadow-xl ring-1 ring-pink-100 sm:p-5">
     <div className="grid gap-3 md:grid-cols-2">
      <div className="relative overflow-hidden rounded-2xl bg-indigo-950">
       <img src={s.leftImg} alt={tr(s.leftTitle,lang)} className="aspect-square w-full object-cover"/>
       <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-4 text-white">
        <p className="text-xs font-bold opacity-90">{tr(s.leftTitle,lang)}</p>
        <p className="mt-1 text-sm font-semibold leading-relaxed">{tr(s.leftText,lang)}</p>
       </div>
      </div>

      <div className={`flex flex-col justify-between rounded-2xl bg-gradient-to-br ${s.rightBg} p-6 text-center md:p-8`}>
       <span className="text-xs font-bold uppercase tracking-wider text-pink-700">{tr(s.label,lang)}</span>
       <div className="my-6 space-y-4">
        <div aria-hidden="true" className="text-5xl">{s.rightEmoji}</div>
        <p className="text-lg font-bold leading-relaxed text-indigo-950 sm:text-xl">{tr(s.rightText,lang)}</p>
       </div>
       <span className="text-xs font-extrabold text-indigo-900/50">{s.rightNum} / 8</span>
      </div>
     </div>

     <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
       <button
        type="button"
        className="btn alt min-h-11 px-4 text-sm"
        disabled={idx===0}
        onClick={()=>setIdx(v=>Math.max(0,v-1))}
       >
        {tr(['Précédent','السابق','Previous'],lang)}
       </button>
       <span className="min-w-16 text-center text-sm font-bold text-indigo-950">{tr(s.label,lang)}</span>
       <button
        type="button"
        className="btn alt min-h-11 px-4 text-sm"
        disabled={idx===SPREADS.length-1}
        onClick={()=>setIdx(v=>Math.min(SPREADS.length-1,v+1))}
       >
        {tr(['Suivant','التالي','Next'],lang)}
       </button>
      </div>
      <button type="button" className="btn btn-pink min-h-11 px-6 text-sm" onClick={onCta}>
       ✨ {tr(['Personnaliser le mien','خصص كتاب طفلي','Personalize mine'],lang)}
      </button>
     </div>
    </div>
   </div>
  </section>
 );
}
