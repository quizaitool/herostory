import {useEffect,useState} from 'react';
import {Lang,Order,Tri,tr} from '../storySchema';
import {api} from '../db';
import {SHOP} from '../config';

export default function Checkout({lang,amount,order,onPaid}:{lang:Lang;amount:number;order:Order;onPaid:()=>void}){
 const t=(...x:Tri)=>tr(x,lang);
 const [ref,setRef]=useState(localStorage.getItem('orderRef')||'');
 const [name,setName]=useState('');
 const [phone,setPhone]=useState('');
 const [format,setFormat]=useState<'digital'|'printed'>('digital');
 const [city,setCity]=useState('');
 const [address,setAddress]=useState('');
 const [msg,setMsg]=useState('');

 const check=async()=>{
  try{
   const {status,payment_status}=await api<{status:string;payment_status?:string}>('/orders/'+ref);
   if(payment_status==='paid'||status==='paid')onPaid();
   else setMsg(status==='cancelled'?t('Commande annulée','تم إلغاء الطلب','Order cancelled'):t('Paiement en attente de vérification','الأداء في انتظار التأكيد','Payment awaiting confirmation'));
  }catch{
   setMsg(t('Erreur, réessayez','خطأ، حاول مرة أخرى','Error, try again'));
  }
 };

 useEffect(()=>{if(ref)check()},[ref]);

 const submitOrder=async()=>{
  if(format==='printed'&&(!city.trim()||!address.trim())){
   setMsg(t('Ajoutez la ville et l’adresse','أضف المدينة والعنوان','Add city and address'));
   return;
  }
  try{
   const r=await api<{ref:string}>('/orders',{
    name,phone,custom:order.custom,format,city,address,
    age:order.age,gender:order.gender,lang:order.lang,
    theme:order.theme,role:order.role,value:order.value
   });
   localStorage.setItem('orderRef',r.ref);
   setRef(r.ref);
   setMsg('');
  }catch{
   setMsg(t('Vérifiez le nom et le téléphone','تأكد من الاسم والهاتف','Check name and phone'));
  }
 };

 return <div className="space-y-2 rounded-2xl bg-white p-4">
  <p className="text-xl font-extrabold">
   {amount} DH — {t('sans acompte, confirmé par WhatsApp','بدون تسبيق، التأكيد عبر واتساب','no deposit, confirmed on WhatsApp')}
  </p>
  {!ref?<>
   <div className="grid grid-cols-2 gap-2">
    <button className={`chip ${format==='digital'?'on':''}`} aria-pressed={format==='digital'} onClick={()=>setFormat('digital')}>📱 {t('Numérique (PDF)','رقمي (PDF)','Digital (PDF)')}</button>
    <button className={`chip ${format==='printed'?'on':''}`} aria-pressed={format==='printed'} onClick={()=>setFormat('printed')}>📘 {t('Livre imprimé','كتاب مطبوع','Printed book')}</button>
   </div>
   <input className="field" placeholder={t('Votre nom','اسمك','Your name')} value={name} onChange={e=>setName(e.target.value)}/>
   <input className="field" type="tel" dir="ltr" placeholder="06XXXXXXXX" value={phone} onChange={e=>setPhone(e.target.value)}/>
   {format==='printed'&&<>
    <p className="text-sm opacity-80">{t('Paiement à la livraison (sans acompte). Confirmation par téléphone avant impression.','الأداء عند التسليم (بدون تسبيق). تأكيد عبر الهاتف قبل الطباعة.','Cash on delivery (no deposit). Confirmed by phone before printing.')}</p>
    <input className="field" maxLength={60} placeholder={t('Ville','المدينة','City')} value={city} onChange={e=>setCity(e.target.value)}/>
    <textarea className="field" maxLength={200} placeholder={t('Adresse complète','العنوان الكامل','Full address')} value={address} onChange={e=>setAddress(e.target.value)}/>
   </>}
   <button className="btn w-full" onClick={submitOrder}>{t('Commander','اطلب','Order')}</button>
  </>:<>
   {SHOP.bank&&<p>{SHOP.bank}<br/>{SHOP.holder}<br/><b dir="ltr" className="break-all select-all">{SHOP.rib}</b></p>}
   <p>{t('Référence','مرجع الطلب','Reference')}: <b className="select-all">{ref}</b></p>
   <a className="btn flex items-center justify-center" target="_blank" rel="noreferrer" href={`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(`HeroStory ${ref} - ${format} - ${amount} DH`)}`}>💬 {t('Confirmer sur WhatsApp','تأكيد عبر واتساب','Confirm on WhatsApp')}</a>
   <button className="btn alt w-full" onClick={check}>{t('Vérifier mon statut','تحقق من الحالة','Check my status')}</button>
  </>}
  {msg&&<p role="status">{msg}</p>}
 </div>;
}
