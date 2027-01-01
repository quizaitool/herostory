import {Order,Tri,tr,price} from '../storySchema';
import {UI,themeLabel,roleLabel,valueLabel} from '../i18n';
import StoryPreviewCard from './StoryPreviewCard';

export default function SummaryCard({o,set,contactErr}:{o:Order;set:(p:Partial<Order>)=>void;contactErr:string}){
 const t=(x:Tri)=>tr(x,o.lang);
 const rows:[Tri,string][]=[
  [UI.name,o.name],
  [UI.age,o.age],
  [UI.gender,o.gender?t(UI[o.gender]):''],
  [UI.lang,{fr:'Français',ar:'العربية',en:'English'}[o.lang]],
  [UI.theme,themeLabel(o)],
  [UI.role,roleLabel(o)],
  [UI.value,valueLabel(o)],
  [UI.custom,o.custom?'+50 DH':''],
  [UI.notes,o.notes],
 ];
 const format=o.format||'digital';
 return <section className="space-y-4 rounded-3xl border-2 border-indigo-950 bg-white p-4">
  <h2 className="text-xl font-extrabold">{t(UI.summary)}</h2>
  <StoryPreviewCard o={o}/>
  <dl>{rows.map(([k,v])=><div key={k[0]} className="flex justify-between gap-3 border-b py-1"><dt>{t(k)}</dt><dd className="min-w-0 break-words font-semibold">{v||'—'}</dd></div>)}</dl>
  <div className="space-y-2 border-t pt-3">
   <div className="grid grid-cols-2 gap-2">
    <button type="button" className={`chip ${format==='digital'?'on':''}`} aria-pressed={format==='digital'} onClick={()=>set({format:'digital'})}>📱 {t(['Numérique (PDF)','رقمي (PDF)','Digital (PDF)'])}</button>
    <button type="button" className={`chip ${format==='printed'?'on':''}`} aria-pressed={format==='printed'} onClick={()=>set({format:'printed'})}>📘 {t(['Livre imprimé','كتاب مطبوع','Printed book'])}</button>
   </div>
   <input className="field" maxLength={60} placeholder={t(['Votre nom (parent)','اسمك (ولي الأمر)','Your name (parent)'])} value={o.parentName||''} onChange={e=>set({parentName:e.target.value})}/>
   <input className="field" type="tel" dir="ltr" maxLength={20} placeholder="06XXXXXXXX" value={o.phone||''} onChange={e=>set({phone:e.target.value})}/>
   {format==='printed'&&<>
    <p className="text-sm opacity-80">{t(['Paiement à la livraison (sans acompte). Confirmation par téléphone avant impression.','الأداء عند التسليم (بدون تسبيق). تأكيد عبر الهاتف قبل الطباعة.','Cash on delivery (no deposit). Confirmed by phone before printing.'])}</p>
    <input className="field" maxLength={60} placeholder={t(['Ville','المدينة','City'])} value={o.city||''} onChange={e=>set({city:e.target.value})}/>
    <textarea className="field" maxLength={200} placeholder={t(['Adresse complète','العنوان الكامل','Full address'])} value={o.address||''} onChange={e=>set({address:e.target.value})}/>
   </>}
   {contactErr&&<p role="alert" className="text-sm font-semibold text-red-700">{contactErr}</p>}
  </div>
  <p className="mt-2 text-2xl font-extrabold">{t(UI.price)}: {price(o,format)} DH</p>
  <p className="text-xs opacity-75">{t(['Sans acompte : notre équipe confirme la demande sur WhatsApp avant création du livre.','بدون تسبيق: يؤكد فريقنا الطلب عبر واتساب قبل إنشاء الكتاب.','No deposit: our team confirms your request on WhatsApp before generating the book.'])}</p>
 </section>;
}
