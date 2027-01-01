import {useEffect,useMemo,useState} from 'react';
import {Order,tr} from '../storySchema';
import {ROLES,THEMES,themeLabel} from '../i18n';

type Preset={bg:string;accent:string;emoji:string;stars:string};

const PRESETS:Record<string,Preset>={
 animals:{bg:'from-emerald-700 via-teal-600 to-lime-500',accent:'bg-amber-300',emoji:'🦁',stars:'🌿🍃✨'},
 jobs:{bg:'from-sky-700 via-blue-600 to-indigo-500',accent:'bg-amber-300',emoji:'🧰',stars:'⭐🔧✨'},
 heroes:{bg:'from-red-700 via-rose-600 to-orange-500',accent:'bg-yellow-300',emoji:'🦸',stars:'⚡💥✨'},
 princess:{bg:'from-fuchsia-700 via-pink-600 to-purple-500',accent:'bg-amber-200',emoji:'👑',stars:'✨🌟💫'},
 football:{bg:'from-green-800 via-emerald-600 to-teal-500',accent:'bg-yellow-300',emoji:'⚽',stars:'🏆✨⭐'},
 cartoon:{bg:'from-violet-700 via-indigo-600 to-sky-500',accent:'bg-pink-300',emoji:'🎨',stars:'🌈✨🎈'},
 dino:{bg:'from-amber-800 via-orange-700 to-emerald-600',accent:'bg-lime-300',emoji:'🦕',stars:'🌋🌿✨'},
 space:{bg:'from-slate-950 via-indigo-900 to-purple-800',accent:'bg-amber-300',emoji:'🚀',stars:'🪐⭐🌙'},
 bedtime:{bg:'from-indigo-950 via-blue-900 to-violet-800',accent:'bg-amber-200',emoji:'🌙',stars:'⭐💤✨'},
 eid:{bg:'from-emerald-800 via-green-700 to-amber-600',accent:'bg-amber-200',emoji:'🐑',stars:'🌙✨🎉'},
 ramadan:{bg:'from-indigo-950 via-violet-900 to-amber-700',accent:'bg-amber-300',emoji:'🌙',stars:'🏮⭐🌙'},
 alphabet:{bg:'from-sky-600 via-cyan-600 to-fuchsia-500',accent:'bg-yellow-300',emoji:'🔤',stars:'1️⃣2️⃣✨'},
 custom:{bg:'from-indigo-900 via-purple-700 to-pink-600',accent:'bg-amber-300',emoji:'✨',stars:'🌟💫✨'},
};

const ROLE_TITLES:Record<string,[male:string,female:string]>={
 astronaut:['رائد الفضاء','رائدة الفضاء'],
 doctor:['الطبيب','الطبيبة'],
 police:['الشرطي','الشرطية'],
 fire:['رجل الإطفاء','بطلة الإطفاء'],
 pilot:['الطيار','الطيارة'],
 vet:['الطبيب البيطري','الطبيبة البيطرية'],
 chef:['الشيف','الشيف'],
 farmer:['المزارع','المزارعة'],
};

export function getStoryPreviewTitle(o:Order):string{
 const name=(o.name||'بطلنا').trim()||'بطلنا';
 const isGirl=o.gender==='girl';
 if(o.role&&ROLE_TITLES[o.role]){
  const [m,f]=ROLE_TITLES[o.role];
  return `${isGirl?f:m} ${name}`;
 }
 if(o.custom)return `مغامرة ${name} الخاصة`;
 switch(o.theme){
  case 'princess':return `${name} ونجمة القصر`;
  case 'football':return `${name} يلعب بروح الفريق`;
  case 'heroes':return `${name} وعباءة الشجاعة`;
  case 'animals':return `${name} ومغامرة الغابة`;
  case 'dino':return `${name} وعالم الديناصورات`;
  case 'space':return `${name} ورحلة إلى النجوم`;
  case 'bedtime':return `${name} وأحلام المساء`;
  case 'cartoon':return `${name} وعالم الألوان`;
  case 'jobs':return `${name} ومهنة المستقبل`;
  case 'eid':return `${name} وفرحة عيد الأضحى`;
  case 'ramadan':return `${name} وفانوس رمضان`;
  case 'alphabet':return `${name} ورحلة الحروف والأرقام`;
  default:return `مغامرة ${name}`;
 }
}

function buildSamplePages(o:Order){
 const name=(o.name||tr(['héros','بطلنا','hero'],o.lang)).trim();
 const age=o.age||'6';
 const theme=themeLabel(o)||tr(['aventure','مغامرة','adventure'],o.lang);
 const g={boy:0,girl:1,other:2}[o.gender||'other'];
 const pick=(opts:[string,string,string])=>opts[g]??opts[0];
 const isGirl=o.gender==='girl';
 const ta=isGirl?'ت':'';
 const templates={
  fr:[
   `Voici ${name}, ${age} ans, prêt${isGirl?'e':''} pour une grande aventure.`,
   `Un matin, ${name} découvre l’univers magique : ${theme}.`,
   `${pick(['Il','Elle',name])} avance avec courage et un grand sourire.`,
   `Une belle mission commence pour notre jeune ${pick(['héros','héroïne','talent'])}.`,
   `Soudain, une énigme ! ${name} respire et trouve une idée.`,
   `${name} choisit d’aider ses amis avec gentillesse.`,
   `Tout le monde applaudit ${name} pour sa bravoure !`,
   `Le soir, ${name} s’endort avec des rêves pleins d’étoiles.`,
  ],
  ar:[
   `${isGirl?'هذه':'هذا'} ${name}، عمر${isGirl?'ها':'ه'} ${age} ${Number(age)>=11?'سنة':'سنوات'}، ${isGirl?'تستعد':'يستعد'} لمغامرة رائعة.`,
   `ذات صباح، اكتشف${ta} ${name} عالماً ساحراً: ${theme}.`,
   `تقدم${ta} ${name} بشجاعة وابتسامة مشرقة.`,
   `مهمة جميلة تنتظر ${isGirl?'بطلتنا الصغيرة':'بطلنا الصغير'}.`,
   `فجأة ظهر لغز! فكر${ta} ${name} بهدوء ووجد${ta} الحل.`,
   `اختار${ta} ${name} مساعدة الأصدقاء بلطف.`,
   `صفّق الجميع لـ ${name} فخراً بما أنجز${ta}!`,
   `وفي المساء، نام${ta} ${name} مع أحلام سعيدة.`,
  ],
  en:[
   `Meet ${name}, age ${age}, ready for a wonderful adventure.`,
   `One morning, ${name} discovers a magical world: ${theme}.`,
   `${pick(['He','She',name])} steps forward with a big brave smile.`,
   `A special mission awaits our young hero.`,
   `Suddenly, a puzzle! ${name} pauses and finds a clever idea.`,
   `${name} chooses to help friends with kindness.`,
   `Everyone cheers loudly for ${name}!`,
   `At bedtime, ${name} drifts off to starry, happy dreams.`,
  ],
 };
 const texts=templates[o.lang];
 return Array.from({length:8},(_,i)=>({
  page_number:i+1,
  layout_hint:(i%2===0?'art-top':'art-bottom') as 'art-top'|'art-bottom',
  text:texts[i],
 }));
}

export default function StoryPreviewCard({o,compact=false}:{o:Order;compact?:boolean}){
 const [open,setOpen]=useState(false);
 const key=o.custom?'custom':o.theme||'space';
 const preset=PRESETS[key]||PRESETS.space;
 const roleEmoji=o.role&&ROLES[o.role]?ROLES[o.role][0]:'';
 const themeEmoji=o.custom?'✨':(o.theme&&THEMES[o.theme]?THEMES[o.theme][0]:preset.emoji);
 const displayEmoji=roleEmoji||themeEmoji;
 const title=useMemo(()=>getStoryPreviewTitle(o),[o.name,o.gender,o.role,o.theme,o.custom]);
 const pages=useMemo(()=>buildSamplePages(o),[o.name,o.age,o.gender,o.lang,o.theme,o.custom,o.customText]);
 const childName=(o.name||'بطلنا').trim()||'بطلنا';

 useEffect(()=>{
  if(!open)return;
  const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};
  window.addEventListener('keydown',onKey);
  return()=>window.removeEventListener('keydown',onKey);
 },[open]);

 return (
  <div className="space-y-3">
   <figure className="mx-auto w-full max-w-[260px]">
    <div
     dir="rtl"
     className={`relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br ${preset.bg} p-4 text-white shadow-xl ring-4 ring-white`}
    >
     {/* Decorative storybook backdrop (pure CSS, zero network calls) */}
     <div className="pointer-events-none absolute -top-10 -left-10 h-32 w-32 rounded-full bg-white/15 blur-xl"/>
     <div className="pointer-events-none absolute right-2 bottom-2 h-24 w-24 rounded-full bg-amber-300/20 blur-lg"/>

     <div className="relative z-10 flex items-center justify-between text-xs font-bold">
      <span className="rounded-full bg-black/25 px-2.5 py-1 backdrop-blur-xs">HeroStory</span>
      <span aria-hidden="true" className="text-base tracking-widest">{preset.stars}</span>
     </div>

     <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <span aria-hidden="true" className="text-7xl drop-shadow-md">{displayEmoji}</span>
      <p className="rounded-2xl bg-black/30 px-3 py-2 text-xl font-extrabold leading-snug shadow-sm backdrop-blur-xs">
       {title}
      </p>
     </div>

     <div className="relative z-10 flex items-end justify-between">
      <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
       8 صفحات · {o.lang.toUpperCase()}
      </span>
      {/* Circular avatar badge strictly in bottom-right corner (in-memory only) */}
      <div className={`h-16 w-16 shrink-0 overflow-hidden rounded-full border-4 border-amber-300 shadow-lg ${preset.accent}`}>
       {o.photo?(
        <img src={o.photo} alt="" className="h-full w-full object-cover"/>
       ):(
        <div className="flex h-full w-full items-center justify-center text-3xl">{displayEmoji}</div>
       )}
      </div>
     </div>
    </div>

    <figcaption className="mt-2 text-center">
     <span className="inline-block rounded-full bg-indigo-950 px-4 py-1 text-sm font-extrabold text-white shadow-sm">
      {childName}
     </span>
    </figcaption>
   </figure>

   {!compact&&(
    <button
     type="button"
     className="btn alt w-full"
     onClick={()=>setOpen(true)}
    >
     📖 معاينة الصفحات
    </button>
   )}

   {open&&(
    <div
     role="dialog"
     aria-modal="true"
     aria-label="معاينة الصفحات"
     className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/70 p-3 backdrop-blur-xs"
     onClick={()=>setOpen(false)}
    >
     <div
      dir={o.lang==='ar'?'rtl':'ltr'}
      className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#eef4ff] p-4 shadow-2xl"
      onClick={e=>e.stopPropagation()}
     >
      <div className="mb-3 flex items-center justify-between gap-2">
       <div>
        <h3 className="text-xl font-extrabold">معاينة الصفحات (8)</h3>
        <p className="text-xs opacity-75">{title} · {o.lang.toUpperCase()}</p>
       </div>
       <button
        type="button"
        className="btn alt min-h-11 px-4 text-sm"
        onClick={()=>setOpen(false)}
       >
        إغلاق
       </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
       {pages.map(pg=>(
        <article
         key={pg.page_number}
         className={`flex min-h-[170px] overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm ${
          pg.layout_hint==='art-top'?'flex-col':'flex-col-reverse'
         }`}
        >
         <div className={`flex h-20 items-center justify-center bg-gradient-to-br ${preset.bg} text-3xl`}>
          {displayEmoji}
         </div>
         <div className="flex flex-1 flex-col justify-between p-2 text-center">
          <p className="text-xs font-semibold leading-relaxed">{pg.text}</p>
          <div className="mt-1 flex items-center justify-between text-[10px] font-bold opacity-60">
           <span>{pg.page_number}/8</span>
           <span dir="ltr">{pg.layout_hint}</span>
          </div>
         </div>
        </article>
       ))}
      </div>
     </div>
    </div>
   )}
  </div>
 );
}
