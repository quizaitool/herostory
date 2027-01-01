import {useEffect,useState} from 'react';import {Order,Story,empty,tr} from './storySchema';import {UI} from './i18n';import {pipeline} from './services';
import {saveBook,loadBook} from './db';import {SHOP} from './config';import Admin from './components/Admin';
import WizardForm from './components/WizardForm';import BookReader from './components/BookReader';import SampleBook from './components/SampleBook';
export default function App(){
 const [o,setO]=useState<Order>(()=>({...empty,lang:(['ar','en'] as const).find(l=>navigator.language.startsWith(l))??'fr'}));
 const [story,setStory]=useState<Story|null>(null),[sheet,setSheet]=useState(''),[busy,setBusy]=useState(false),[err,setErr]=useState(false);
 useEffect(()=>{document.documentElement.lang=o.lang;document.documentElement.dir=o.lang==='ar'?'rtl':'ltr'},[o.lang]);
 const [ready,setReady]=useState(false);
 useEffect(()=>{loadBook<{o:Order;story:Story;sheet:string}>().then(b=>{if(b){setO(b.o);setStory(b.story);setSheet(b.sheet)}}).catch(()=>{}).finally(()=>setReady(true))},[]);
 useEffect(()=>{if(!ready)return;const id=setTimeout(()=>{saveBook(story&&{o:{...o,photo:''},story,sheet}).catch(()=>{})},400);return()=>clearTimeout(id)},[ready,story,sheet,o]);
 const submit=async()=>{setBusy(true);setErr(false);try{
  const s=await pipeline.writeStory(o);const ref=await pipeline.characterSheet(o);
  const pages=[];for(const p of s.pages)pages.push({...p,image:await pipeline.illustrate(p,ref,0,o)});
  setSheet(ref);setStory({...s,pages})}catch{setErr(true)}finally{setBusy(false)}};
 if(location.hash==='#admin')return <Admin/>;
 return <main className="mx-auto max-w-md p-4"><header className="no-print mb-4 text-3xl font-extrabold">📖 HeroStory</header>
  {!story&&<SampleBook lang={o.lang}/>}
  {story?<BookReader o={o} story={story} sheet={sheet} update={setStory} renameOrder={n=>setO(v=>({...v,name:n}))} close={()=>{localStorage.removeItem('orderRef');setStory(null)}}/>:<WizardForm o={o} set={p=>setO(v=>({...v,...p}))} submit={submit} busy={busy}/>}
  {err&&<p role="alert" className="text-red-700">{tr(UI.error,o.lang)}</p>}
  {SHOP.whatsapp&&<a className="no-print btn alt mt-4 flex items-center justify-center" href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noreferrer">💬 {tr(UI.help,o.lang)}</a>}
 </main>}
