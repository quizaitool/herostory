import {Order,Tri,tr,price} from '../storySchema';import {UI,themeLabel,roleLabel,valueLabel} from '../i18n';
export default function SummaryCard({o}:{o:Order}){
 const t=(x:Tri)=>tr(x,o.lang);
 const rows:[Tri,string][]=[[UI.name,o.name],[UI.age,o.age],[UI.gender,o.gender?t(UI[o.gender]):''],[UI.lang,{fr:'Français',ar:'العربية',en:'English'}[o.lang]],[UI.theme,themeLabel(o)],[UI.role,roleLabel(o)],[UI.value,valueLabel(o)],[UI.custom,o.custom?'+50 DH':''],[UI.notes,o.notes]];
 return <section className="rounded-3xl border-2 border-indigo-950 bg-white p-4"><h2 className="text-xl font-extrabold">{t(UI.summary)}</h2>
  {o.photo&&<img src={o.photo} alt="" className="my-2 h-20 w-20 rounded-2xl object-cover"/>}
  <dl>{rows.map(([k,v])=><div key={k[0]} className="flex justify-between gap-3 border-b py-1"><dt>{t(k)}</dt><dd className="min-w-0 break-words font-semibold">{v||'—'}</dd></div>)}</dl>
  <p className="mt-2 text-2xl font-extrabold">{t(UI.price)}: {price(o)} DH</p></section>}
