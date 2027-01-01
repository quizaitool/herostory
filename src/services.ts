import {Order,Story,Page,tr} from './storySchema';import {themeLabel,roleLabel,valueLabel} from './i18n';
/** Swap these mocks for server/edge calls. Keep API keys and payment checks server-side. */
export interface StoryPipeline{writeStory(o:Order):Promise<Story>;characterSheet(o:Order):Promise<string>;illustrate(p:Page,ref:string,variant:number,o:Order):Promise<string>}
export interface Payments{checkout(amountDH:number):Promise<{paid:boolean}>} // confirm via webhook in production
const wait=(ms:number)=>new Promise(r=>setTimeout(r,ms));
// Downscale and re-encode: smaller upload, strips EXIF/GPS.
async function shrink(url:string){const img=new Image();img.src=url;await img.decode();const k=Math.min(1,1024/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.9)}
async function draw(body:object):Promise<string>{const r=await fetch('/api/image',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw new Error('image');return (await r.json()).image}
// [masculine|feminine|neutral]
const TEXT={
fr:['Voici {n}, {a} ans, qui rêve d’une grande aventure.','Un matin, {n} découvre un monde : {t}.','[Il|Elle|{n}] avance avec un grand sourire.','Une mission attend notre [héros|héroïne|jeune talent] : {r}.','Soudain, un défi ! {n} respire et réfléchit.','Le secret du jour : « {v} ». {n} essaie, et ça marche !','Tout le monde applaudit {n}.','Le soir, {n} s’endort avec de beaux souvenirs.'],
ar:['[هذا|هذه|هذا] {n}، [عمره|عمرها|عمره] {a} {y}، و[يحلم|تحلم|يحلم] بمغامرة كبيرة.','ذات صباح، [اكتشف|اكتشفت|اكتشف] {n} عالماً جديداً: {t}.','[تقدم|تقدمت|تقدم] {n} بابتسامة عريضة.','كانت هناك مهمة في انتظار [البطل|البطلة|البطل]: {r}.','فجأة ظهر تحدٍّ! [توقف|توقفت|توقف] {n} و[فكر|فكرت|فكر].','سر اليوم هو: «{v}». [جربه|جربته|جربه] {n} ونجح الأمر!','صفق الجميع [له|لها|له] بحرارة.','وفي المساء [نام|نامت|نام] {n} مع أجمل الذكريات.'],
en:['Meet {n}, age {a}, who dreams of a big adventure.','One morning, {n} discovers a new world: {t}.','[He|She|{n}] steps in with a big smile.','A mission awaits our young hero: {r}.','Suddenly, a challenge! {n} takes a breath and thinks.','Today’s secret is “{v}”. {n} tries it, and it works!','Everyone cheers for {n}.','That night, {n} falls asleep full of happy memories.']};
export const pipeline:StoryPipeline={
 async writeStory(o){await wait(900);const g={boy:0,girl:1,other:2}[o.gender||'other'];
  const ageNum=Number(o.age);
  const vars:Record<string,string>={n:o.name.trim(),a:o.age,y:ageNum>=11?'سنة':'سنوات',t:themeLabel(o),r:roleLabel(o)||themeLabel(o),v:valueLabel(o)||tr(['croire en soi','الثقة بالنفس','believe in yourself'],o.lang)};
  const fill=(s:string)=>s.replace(/\[([^\]]+)\]/g,(_,x:string)=>{const c=x.split('|');return c[g]??c[0]}).replace(/\{(\w+)\}/g,(_,k)=>vars[k]);
  const character_bible=`${o.age}-year-old ${o.gender}, likeness from reference photo, same hair, skin tone and outfit on every page. Parent notes: ${o.notes||'none'}`;
  return {title:tr([`L’aventure de ${vars.n}`,`مغامرة ${vars.n}`,`${vars.n}’s adventure`],o.lang),language:o.lang,character_bible,
   pages:TEXT[o.lang].map((s,i)=>({page_number:i+1,text:fill(s),scene_prompt:`Children's book art, ${themeLabel(o)}, scene ${i+1}. ${character_bible}. No text or letters in image.`,layout_hint:i%2?'art-bottom':'art-top'}))}},
 async characterSheet(o){return draw({image:await shrink(o.photo),theme:o.theme,role:o.role})},
 async illustrate(p,ref,variant,o){return draw({image:ref,theme:o.custom?'':o.theme,role:o.role,scene:p.page_number-1,variant})}};
export const payments:Payments={async checkout(){await wait(1200);return {paid:true}}};
