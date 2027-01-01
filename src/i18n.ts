import {Tri,Order,tr} from './storySchema';
type Item=[icon:string,label:Tri];
const make=(s:string):Record<string,Item>=>Object.fromEntries(s.trim().split('\n').map(r=>{const [k,i,f,a,e]=r.split('|');return [k,[i,[f,a,e]]]}));
export const THEMES=make(`
animals|🦁|Animaux|الحيوانات|Animals
jobs|🧰|Métiers|المهن|Professions
heroes|🦸|Super-héros|الأبطال الخارقون|Superheroes
princess|👑|Princesses|الأميرات|Princesses
football|⚽|Sports : foot au quartier|الرياضة: كرة الحي|Sports: street football
cartoon|🎨|Dessins animés|الرسوم المتحركة|Cartoons
dino|🦕|Dinosaures|الديناصورات|Dinosaurs
eid|🐑|Aïd Al-Adha|عيد الأضحى|Eid Al-Adha
ramadan|🌙|Ramadan|رمضان|Ramadan
alphabet|🔤|Alphabet & Numéros|الحروف والأرقام|Alphabet & Numbers`);
export const ROLES=make(`
astronaut|🧑‍🚀|Astronaute|رواد الفضاء|Astronaut
doctor|🩺|Médecine|الطب|Doctor
police|👮|Police|الشرطة|Police officer
fire|🚒|Pompiers|الإطفاء|Firefighter
pilot|✈️|Pilotage|الطيران|Pilot
vet|🐾|Vétérinaire|الطب البيطري|Vet
chef|🧑‍🍳|Cuisine|الطبخ|Chef
farmer|🌾|Agriculture|الزراعة|Farmer
other|✨|Autre|أخرى|Other`);
export const VALUES=make(`
share|🤝|Partager avec les autres|المشاركة مع الآخرين|Sharing
polite|🙏|Être poli et respectueux|الأدب والاحترام|Politeness
confidence|💪|Avoir confiance en soi|الثقة بالنفس|Confidence
brave|🛡️|Être courageux|الشجاعة|Bravery
reading|📚|Aimer la lecture|حب القراءة|Reading
teeth|🪥|Se brosser les dents|تنظيف الأسنان|Brushing teeth
screens|📵|Moins d’écrans|تقليل وقت الشاشة|Less screen time
sleep|😴|Dormir à l’heure|النوم في الوقت|Sleeping on time
veggies|🥕|Manger des légumes|أكل الخضر|Eating vegetables
custom|✏️|Comportement personnalisé|سلوك آخر|Custom behavior`);
export const themeLabel=(o:Order)=>o.custom?o.customText:THEMES[o.theme]?tr(THEMES[o.theme][1],o.lang):'';
export const roleLabel=(o:Order)=>o.role==='other'?o.roleText:ROLES[o.role]?tr(ROLES[o.role][1],o.lang):'';
export const valueLabel=(o:Order)=>o.value==='custom'?o.valueText:VALUES[o.value]?tr(VALUES[o.value][1],o.lang):'';
export const UI:Record<string,Tri>={
name:['Prénom','الاسم','First name'],age:['Âge (2–12)','العمر (2–12)','Age (2–12)'],gender:['Genre','الجنس','Gender'],boy:['Garçon','ولد','Boy'],girl:['Fille','بنت','Girl'],other:['Autre','آخر','Other'],
lang:['Langue du livre','لغة الكتاب','Book language'],photo:['Ajouter une photo','أضف صورة','Add a photo'],remove:['Retirer','حذف','Remove'],
ok:['Portrait net de face','صورة واضحة من الأمام','Clear front portrait'],side:['Profil','صورة جانبية','Side profile'],group:['Photo de groupe','صورة جماعية','Group photo'],
tip:['Photo récente, bien éclairée, sans filtre ni lunettes de soleil.','صورة حديثة وبإضاءة جيدة، دون فلاتر أو نظارات شمسية.','Recent, well-lit, no filters or sunglasses.'],
consent:['J’autorise l’utilisation de cette photo uniquement pour créer l’histoire. Elle est envoyée au service d’images de Google et n’est pas conservée par HeroStory et ne sert jamais à entraîner une IA.','أوافق على استعمال هذه الصورة لإنشاء القصة فقط، وتُرسل إلى خدمة الصور من Google ولا يحتفظ بها HeroStory ولا تُستعمل لتدريب الذكاء الاصطناعي.','I consent to this photo being used only to create the story. It is sent to Google’s image service, not kept by HeroStory, and never used to train AI.'],
theme:['Thème','الموضوع','Theme'],custom:['Thème personnalisé (+50 DH)','موضوع خاص (+50 درهم)','Custom theme (+50 DH)'],role:['Rôle (facultatif)','الدور (اختياري)','Role (optional)'],value:['Valeur (facultatif)','القيمة (اختياري)','Value (optional)'],
notes:['Précisions (facultatif)','ملاحظات (اختياري)','Notes (optional)'],summary:['Récapitulatif avant envoi','ملخص قبل الإرسال','Summary before sending'],price:['Prix','الثمن','Price'],
next:['Suivant','التالي','Next'],back:['Retour','رجوع','Back'],create:['Envoyer la demande','إرسال الطلب','Submit order'],missing:['À compléter :','المرجو إكمال:','Please complete:'],
loading:['Envoi en cours…','جارٍ إرسال الطلب…','Sending order…'],regen:['Régénérer la page','إعادة رسم الصفحة','Regenerate page'],unlock:['Débloquer le livre','افتح الكتاب كاملاً','Unlock full book'],locked:['Aperçu gratuit : couverture et 2 pages.','المعاينة المجانية: الغلاف وصفحتان.','Free preview: cover and 2 pages.'],
pdf:['Exporter en PDF','تصدير PDF','Export PDF'],error:['Échec. Réessayez.','تعذر الطلب. حاول مرة أخرى.','That failed. Try again.'],ded:['Dédicace des parents','إهداء من الوالدين','Parents’ dedication'],listen:['Écouter','استمع','Listen'],share:['Partager la couverture','شارك الغلاف','Share the cover'],
text:['Modifier le texte','عدّل النص','Edit the text'],rename:['Corriger le prénom','صحح الاسم','Fix the name'],help:['Aide sur WhatsApp','المساعدة عبر واتساب','WhatsApp support'],sample:['Voir un exemple (personnage fictif)','شاهد نموذجاً (شخصية خيالية)','See a sample (fictional character)'],
edit:['Nouveau livre','كتاب جديد','New book']};
