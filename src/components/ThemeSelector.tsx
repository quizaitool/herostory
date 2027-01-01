import {Tri,tr} from '../storySchema';import {UI,THEMES,ROLES,VALUES} from '../i18n';import type {P} from './PhotoGuideUploader';
export default function ThemeSelector({o,set,bad}:P){
 const t=(x:Tri)=>tr(x,o.lang);
 const select=(k:'role'|'value',list:typeof ROLES)=><label className="block font-semibold">{t(UI[k])}<select className="field" value={o[k]} onChange={e=>set({[k]:e.target.value})}><option value="">—</option>{Object.entries(list).map(([id,[i,l]])=><option key={id} value={id}>{i} {t(l)}</option>)}</select></label>;
 return <section className="space-y-3">
  <div className={`grid grid-cols-2 gap-2 sm:grid-cols-3 ${!o.custom?bad('theme'):''}`}>{Object.entries(THEMES).map(([id,[i,l]])=><button key={id} aria-pressed={!o.custom&&o.theme===id} className={`chip ${!o.custom&&o.theme===id?'on':''}`} onClick={()=>set({theme:id,custom:false})}><span className="block text-4xl">{i}</span>{t(l)}</button>)}</div>
  <label className="chip flex items-center gap-3"><input type="checkbox" className="h-6 w-6" checked={o.custom} onChange={e=>set({custom:e.target.checked})}/>{t(UI.custom)}</label>
  {o.custom&&<input className={`field ${bad('theme')}`} aria-label={t(UI.custom)} maxLength={80} value={o.customText} onChange={e=>set({customText:e.target.value})}/>}
  {select('role',ROLES)}{o.role==='other'&&<input className="field" aria-label={t(UI.role)} maxLength={80} value={o.roleText} onChange={e=>set({roleText:e.target.value})}/>}
  {select('value',VALUES)}{o.value==='custom'&&<input className="field" aria-label={t(UI.value)} maxLength={80} value={o.valueText} onChange={e=>set({valueText:e.target.value})}/>}
  <label className="block font-semibold">{t(UI.notes)}<textarea className="field" maxLength={240} value={o.notes} onChange={e=>set({notes:e.target.value})}/><span className="text-sm">{o.notes.length}/240</span></label>
 </section>}
