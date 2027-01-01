export type Lang='fr'|'ar'|'en'; export type Gender='boy'|'girl'|'other';
export type Tri=[fr:string,ar:string,en:string];
export const tr=(t:Tri,l:Lang)=>t[{fr:0,ar:1,en:2}[l]];
export interface Order{name:string;age:string;gender:Gender|'';lang:Lang;photo:string;consent:boolean;theme:string;custom:boolean;customText:string;role:string;roleText:string;value:string;valueText:string;notes:string;parentName?:string;phone?:string;format?:'digital'|'printed';city?:string;address?:string}
export interface Page{page_number:number;text:string;scene_prompt:string;layout_hint:'art-top'|'art-bottom';image?:string}
export interface Story{title:string;language:Lang;character_bible:string;pages:Page[];dedication?:string}
export const empty:Order={name:'',age:'',gender:'',lang:'fr',photo:'',consent:false,theme:'',custom:false,customText:'',role:'',roleText:'',value:'',valueText:'',notes:'',parentName:'',phone:'',format:'digital',city:'',address:''};
export const PRICE={base:149,custom:50,printed:0}; // set printed add-on price in DH when confirmed
export const price=(o:Order,format:'digital'|'printed'='digital')=>PRICE.base+(o.custom?PRICE.custom:0)+(format==='printed'?PRICE.printed:0);
export function missing(o:Order){const a=Number(o.age);return [
 !o.name.trim()&&'name',!(Number.isInteger(a)&&a>=2&&a<=12)&&'age',!o.gender&&'gender',!o.photo&&'photo',
 !(o.custom?o.customText.trim():o.theme)&&'theme',!o.consent&&'consent'].filter(Boolean) as string[]}
