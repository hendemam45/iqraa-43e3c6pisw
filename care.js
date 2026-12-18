/* care.js - ركن الأسرة: طبقة مشتركة (إعداد، خطة يومية، ملفات أطفال، تقدم، تقرير للطبيب، إنذارات، خصوصية). كل البيانات على الجهاز فقط. */
(function(){
'use strict';
if(window.__care)return;window.__care=1;
var P=location.pathname.toLowerCase();
var APP=/iqraa/.test(P)?'iqraa':/tawasol/.test(P)?'tawasol':/buthoor/.test(P)?'buthoor':/qamoos/.test(P)?'qamoos':/taleeq/.test(P)?'taleeq':'tawasol';
var HIT=/iqraa|tawasol|buthoor|qamoos|taleeq/.test(P);
var NAMES={iqraa:'اقرأ معي',tawasol:'تواصل طفلي',buthoor:'بذور الكلام',qamoos:'قاموس طفلي',taleeq:'طليق'};
var GOALS={
iqraa:['تمييز الحروف وأصواتها','القراءة المقطعية','الفهم القرائي'],
tawasol:['مهارات ما قبل اللغة','فهم اللغة','الكلمات اليومية','الجمل القصيرة'],
buthoor:['أول الكلمات','النطق والأصوات','الجمل القصيرة'],
qamoos:['إثراء المفردات','الجمل والحوار','اللغة الاجتماعية'],
taleeq:['تقليل التوتر عند الكلام','الكلام بسهولة','الثقة والمشاركة']};
var DIAL=[['eg','مصرية'],['gu','خليجية'],['lv','شامية'],['ar','فصحى']];
var LS=window.localStorage;
function ld(k,d){try{var v=LS.getItem('care.'+APP+'.'+k);if(v===null)v=LS.getItem('care.'+k);return v?JSON.parse(v):d}catch(e){return d}}
function sv(k,v){try{LS.setItem('care.'+APP+'.'+k,JSON.stringify(v))}catch(e){}}
var S=ld('s',{sensory:false,slow:false,mute:false,children:[],cur:0,log:[],track:[],sound:{},flags:{},rate:{}});
function save(){sv('s',S)}
function child(){return S.children[S.cur]||null}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
function ageTxt(m){if(m<24)return ar(m)+' شهرًا';var y=Math.floor(m/12),r=m%12;return ar(y)+(y<11?' سنوات':' سنة')+(r?' و'+ar(r)+' أشهر':'')}

/* ---------- CSS ---------- */
var css='#cr-fab{position:fixed;top:10px;left:10px;z-index:99990;width:48px;height:48px;border-radius:50%;border:0;background:#2f7f79;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;padding:0}'+
'#cr-fab svg{width:26px;height:26px}'+
'#cr-ov{position:fixed;inset:0;z-index:99995;background:#f6f3ec;color:#27403d;font-family:inherit;direction:rtl;overflow:auto;-webkit-overflow-scrolling:touch}'+
'#cr-ov *{box-sizing:border-box}'+
'#cr-top{position:sticky;top:0;background:#2f7f79;color:#fff;display:flex;align-items:center;gap:8px;padding:10px 12px;z-index:2}'+
'#cr-top h2{margin:0;font-size:18px;flex:1;color:#fff!important}'+
'.cr-b{min-height:48px;min-width:48px;border:0;border-radius:14px;background:#2f7f79;color:#fff;font-size:16px;padding:10px 16px;margin:6px 4px;font-family:inherit}'+
'.cr-b.s{background:#e3ece9;color:#27403d}.cr-b.w{background:#b5532f}'+
'#cr-tabs{display:flex;gap:6px;overflow-x:auto;padding:8px 10px;background:#e9efec}'+
'#cr-tabs button{flex:0 0 auto;min-height:44px;border:0;border-radius:22px;padding:8px 16px;background:#fff;color:#27403d;font-size:15px;font-family:inherit}'+
'#cr-tabs button.on{background:#2f7f79;color:#fff}'+
'#cr-bd{padding:14px 14px 90px;max-width:720px;margin:0 auto;line-height:1.9;font-size:16px}'+
'.cr-c{background:#fff;border-radius:16px;padding:14px;margin:10px 0;box-shadow:0 1px 4px rgba(0,0,0,.08)}'+
'.cr-c h3{margin:0 0 6px;font-size:17px}'+
'.cr-in{width:100%;min-height:48px;border:1px solid #b9c9c5;border-radius:12px;padding:8px 12px;font-size:16px;font-family:inherit;background:#fff;margin:4px 0}'+
'.cr-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}'+
'.cr-chip{min-height:44px;border:2px solid #b9c9c5;border-radius:22px;background:#fff;padding:6px 14px;font-size:15px;font-family:inherit;color:#27403d}.cr-chip.on{background:#2f7f79;border-color:#2f7f79;color:#fff}'+
'.cr-warn{background:#fdecdc;border:2px solid #d9843f;border-radius:14px;padding:12px;margin:10px 0}'+
'.cr-note{font-size:14px;color:#5a706c}'+
'.cr-chk{display:flex;gap:10px;align-items:flex-start;min-height:48px;padding:6px 0;border-bottom:1px solid #eef2f0}.cr-chk input{width:26px;height:26px;flex:0 0 auto;margin-top:6px}'+
'.cr-tog{display:flex;justify-content:space-between;align-items:center;min-height:52px;gap:10px}'+
'html.cr-sens *{animation:none!important;transition:none!important;scroll-behavior:auto!important}'+
'html.cr-bed body{filter:sepia(.35) saturate(.5) brightness(.75)!important}html.cr-sens body{filter:saturate(.6) contrast(.95) brightness(1.02)}'+
'@media print{body>*:not(#cr-print){display:none!important}#cr-print{display:block!important}}'+
'#cr-print{display:none;direction:rtl;font-family:inherit;padding:20px;line-height:1.8}#cr-print table{border-collapse:collapse;width:100%}#cr-print td,#cr-print th{border:1px solid #888;padding:4px 8px;text-align:right}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function applySens(){document.documentElement.classList.toggle('cr-sens',!!S.sensory);document.documentElement.classList.toggle('cr-bed',!!S.bed)}
applySens();

/* ---------- audio: slow listen + uniform volume + mute effects ---------- */
try{var _p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){try{if(S.slow&&!this.__crKeep)this.playbackRate=0.8;else if(!S.slow)this.playbackRate=1;this.volume=Math.min(1,this.volume||1)}catch(e){}return _p.apply(this,arguments)}}catch(e){}

/* ---------- plans ---------- */
function band(m){return m<24?0:m<48?1:m<72?2:3}
var PLAN={
tawasol:[
[['اجلس أمام طفلك وجهًا لوجه، وقلّد أصواته وحركاته وانتظر ردّه (٢ د)',2],['سمِّ ما يلمسه أو يراه بكلمة واحدة واضحة وبطيئة، وكرّرها ٣ مرات (٣ د)',3],['شاهدا معًا نشاطًا واحدًا من التطبيق وأنت تعلّق بصوتك عليه (٣ د)',3]],
[['شاهدا معًا نشاطًا واحدًا من التطبيق وتحدّثا عن الصور (٣ د)',3],['اطلب منه كلمة من كلمات اليوم، وإن لم ينطقها فأعطه البداية "با.." لينطقها (٣ د)',3],['فعل اللعب: مرّر الكرة أو الدمية وكرر كلمة الفعل (٢ د)',2]],
[['نشاط من التطبيق: صور وكلمات اليوم، ويصف الطفل كل صورة (٣ د)',3],['وسّع جملته: إن قال "ماما كوباية" فقل "ماما معاها كوباية كبيرة" (٣ د)',3],['قصة اجتماعية قصيرة وناقشا من فيها وماذا فعل (٤ د)',4]],
[['قصة اجتماعية مع أسئلة: لماذا؟ وماذا بعد؟ (٤ د)',4],['حوار قصير بجمل كاملة عن يومه (٣ د)',3],['لعبة تبادل أدوار في التطبيق (٣ د)',3]]],
buthoor:[
[['صوت واحد من أصوات الحيوانات أو الأشياء، قلّده مع طفلك وانتظر (٢ د)',2],['كلمة واحدة من قسم أول الكلمات مع صورتها، أعدها ٣ مرات (٣ د)',3],['أغنية أو لعبة وجهية قصيرة من التطبيق (٣ د)',3]],
[['٣ كلمات من مستوى اليوم بصوتك أولًا ثم التطبيق (٣ د)',3],['تمارين الفم الظاهرة: نفخ، ابتسامة، إخراج اللسان (٢ د)',2],['لعبة الكلمات المصوّرة (٣ د)',3]],
[['كلمات تحتوي صوتًا واحدًا مستهدفًا في أول الكلمة (٣ د)',3],['بطاقات الجمل المصوّرة (٣ د)',3],['لعبة الذاكرة وتكرار الكلمات بعد الفوز (٣ د)',3]],
[['جمل من ٣ و٤ كلمات (٣ د)',3],['صف صورة بجملة كاملة (٣ د)',3],['لعبة الأزواج مع النطق (٣ د)',3]]],
qamoos:[
[['٣ كلمات جديدة من الألبوم مع الإشارة للشيء الحقيقي في البيت (٣ د)',3],['سمِّ أشياء الغرفة ويشير الطفل (٣ د)',3]],
[['٥ كلمات جديدة مع صورها وصوتها (٤ د)',4],['لعبة الأضداد أو الفئات (٣ د)',3]],
[['كلمات وجمل بحرف جر وصفات (٤ د)',4],['حوار قصير يستعمل كلمات اليوم (٣ د)',3]],
[['جمل مركّبة وأسئلة (٤ د)',4],['قصة قصيرة يعيد الطفل سردها (٣ د)',3]]],
iqraa:[
[['نشاط الأصوات: صوت الحرف مع حركة الفم (٣ د)',3],['اسم الحرف وصوته مع صورة الكلمة (٣ د)',3]],
[['٣ حروف جديدة ونطق مقاطعها (٤ د)',4],['لعبة الوعي الصوتي (٣ د)',3]],
[['قراءة مقطعية بالألوان لكلمات قصيرة (٤ د)',4],['قصة قصيرة تقرأها معه بالتناوب (٤ د)',4]],
[['قصة بالتشكيل والأسئلة (٥ د)',5],['كلمات صعبة وتهجئتها (٣ د)',3]]],
taleeq:[
[['وقت خاص: ٥ دقائق لعب يقوده الطفل وأنت تصف بهدوء دون أسئلة (٥ د)',5],['تكلّم أنت ببطء وبجمل قصيرة وانتظر ثانيتين قبل الرد (٣ د)',3]],
[['وقت خاص: ٥ دقائق لعب يقوده الطفل وأنت تصف بهدوء دون أسئلة (٥ د)',5],['استمع لقصة من التطبيق بصوت بطيء ثم علّقا عليها (٣ د)',3]],
[['وقت خاص هادئ ٥ دقائق (٥ د)',5],['جلسة اليوم من البرنامج بهدوء ودون تصحيح (٣ د)',3]],
[['٣ دقائق جلسة اليوم: كلام بسهولة (بداية لينة، إطالة خفيفة) (٣ د)',3],['٣ دقائق نقاش عن مواقف تجنّبها الطفل وتشجيع المحاولة (٣ د)',3],['سجّل تقييم اليوم (٣٠ ثانية) (١ د)',1]]]};
function planFor(m){var p=(PLAN[APP]||PLAN.tawasol);return p[Math.min(band(m),p.length-1)]}

/* ---------- red flags ---------- */

/* ---------- letters ---------- */
var LET=[['ب م و','الشفتان: تنطبقان في ب وم، وتستديران في و'],['ف','الأسنان العليا تلمس الشفة السفلى والهواء يمر بينهما'],['ث ذ ظ','طرف اللسان بين الأسنان الأمامية قليلًا'],['ت د ط ض','مقدمة اللسان تلمس اللثة خلف الثنايا العليا ثم تنفلت'],['ن','مثل ت لكن الصوت يخرج من الأنف'],['س ص ز','طرف اللسان خلف الثنايا السفلى والهواء يمر في خط ضيق'],['ش ج ي','وسط اللسان يرتفع نحو سقف الفم الصلب'],['ل','طرف اللسان يلمس اللثة العليا والهواء يخرج من جانبي اللسان'],['ر','طرف اللسان يهتز قرب اللثة العليا'],['ك','مؤخرة اللسان تلمس سقف الفم الرخو ثم تنفلت'],['ق','أقصى اللسان قرب اللهاة (في بعض اللهجات ينطق همزة أو g)'],['غ خ','مؤخرة اللسان تقترب من اللهاة والهواء يحتك'],['ع ح','الحلق يضيق قليلًا والهواء يمر'],['ه ء','الصوت من الحنجرة دون حركة ظاهرة للسان']];
var PYR=['تمييز السمع: هل الصوتان متشابهان؟','الصوت منفردًا','مع حرف علة (مقطع)','كلمات: الصوت في البداية','كلمات: الصوت في الوسط والنهاية','جمل','قصص وحديث حر'];
var SOUNDS=['ب','ت','د','ك','ق','س','ش','ر','ل','ف','ج','ث'];

/* ---------- stutter guide ---------- */
var STUT_U6=['خصّص ٥ دقائق يوميًا للعب يقوده الطفل.','تكلّم ببطء وبجمل قصيرة، وانتظر قبل أن ترد.','لا تكمل كلماته ولا تطلب منه أن يعيد.'];
var STUT_O6=['اجعل الحديث عن كلامه هادئًا وطبيعيًا.','شجّعه على قول ما يريد دون تجنّب.','سجّل شعوره بعد الجلسة دون ضغط.'];
var TRIG=['الكلام السريع','الأسئلة المتتابعة','الحماس','التعب','الغرباء','الكلام أمام آخرين','المقاطعة'];

/* ---------- IndexedDB for recordings ---------- */
function idb(cb){try{var r=indexedDB.open('care-'+APP,1);r.onupgradeneeded=function(){r.result.createObjectStore('rec',{keyPath:'id'})};r.onsuccess=function(){cb(r.result)};r.onerror=function(){cb(null)}}catch(e){cb(null)}}
function recAll(cb){idb(function(db){if(!db)return cb([]);var q=db.transaction('rec').objectStore('rec').getAll();q.onsuccess=function(){cb(q.result||[])};q.onerror=function(){cb([])}})}
function recPut(o,cb){idb(function(db){if(!db)return cb&&cb();var t=db.transaction('rec','readwrite');t.objectStore('rec').put(o);t.oncomplete=function(){cb&&cb()}})}
function recDel(id,cb){idb(function(db){if(!db)return cb&&cb();var t=db.transaction('rec','readwrite');t.objectStore('rec').delete(id);t.oncomplete=function(){cb&&cb()}})}
var REC_CAP=40*1024*1024; /* 40 MB per profile: keep the newest, drop the oldest beyond this */
function recPrune(keepId,cb){recAll(function(list){list=list.filter(function(r){return r.id!==keepId}).sort(function(a,b){return a.t-b.t});var tot=0;list.forEach(function(r){tot+=(r.blob&&r.blob.size)||0});var drop=[];while(tot>REC_CAP&&list.length){var r=list.shift();tot-=(r.blob&&r.blob.size)||0;drop.push(r.id)}if(!drop.length){cb&&cb(0);return}idb(function(db){if(!db){cb&&cb(0);return}var t=db.transaction('rec','readwrite'),os=t.objectStore('rec');drop.forEach(function(id){os.delete(id)});t.oncomplete=function(){cb&&cb(drop.length)};t.onerror=function(){cb&&cb(0)}})})}
function recClear(cb){idb(function(db){if(!db)return cb&&cb();var t=db.transaction('rec','readwrite');t.objectStore('rec').clear();t.oncomplete=function(){cb&&cb()}})}



var UM={"s1_eg": 1, "s1_ar": 2, "s1_gu": 3, "s2_ar": 4, "s2_eg": 5, "s2_gu": 6, "s3_ar": 7, "s3_eg": 8, "s3_gu": 9, "s4_ar": 10, "s4_eg": 11, "s4_gu": 12, "s5_ar": 13, "s5_eg": 14, "s5_gu": 15, "s6_ar": 16, "s6_eg": 17, "s6_gu": 18};
var U6=["وقت لعب هادئ مع ماما أو بابا.", "ماما تتكلم ببطء، وأنا أسمع.", "ننتظر قليلًا ثم نتكلم.", "نقرأ قصة قصيرة معًا.", "نحكي عن يومنا بهدوء.", "أحسنت! نلعب لعبة أخيرة."];
var LVW=["ماما", "بابا", "مي", "كلب", "بسة", "أكل", "نام", "تعال", "هات", "خلصت"];
function playClip(u){var a=new Audio(u);a.__crKeep=0;a.play().catch(function(){})}
function u6HTML(c){var d=c.d==='gu'?'gu':c.d==='eg'?'eg':'ar';var h='<div class="cr-c"><h3>جلسة الوالدين (دون ٦ سنوات)</h3><p class="cr-note">الوالد يقود الجلسة، والطفل يلعب ويسمع.</p>';U6.forEach(function(t,i){h+='<div class="cr-row" style="justify-content:space-between"><span>'+ar(i+1)+'. '+t+'</span><button class="cr-b s" data-u6="u6/'+UM['s'+(i+1)+'_'+d]+'-u6s'+(i+1)+'_'+d+'.mp3">استمع</button></div>'});return h+'</div>'}
function lvHTML(){var h='<div class="cr-c"><h3>كلمات بالشامية</h3><p class="cr-note">اضغط لتسمع الكلمة، ثم شجّع طفلك على تكرارها.</p><div class="cr-row">';LVW.forEach(function(w,i){h+='<button class="cr-chip" style="min-width:90px;font-size:20px" data-lv="lv/'+((APP==='buthoor'?28:18)+i+1)+'-lv_'+('0'+(i+1)).slice(-2)+'.mp3">'+w+'</button>'});return h+'</div></div>'}
var APPS=[['iqraa-43e3c6pisw','اقرأ معي'],['tawasol-7ng2bykon13','تواصل طفلي'],['buthoor-zfi2j0arvsn','بذور الكلام'],['qamoos-k5fle03xe7t','قاموس طفلي'],['taleeq-kmwkw6pxh6n','طليق']];
function hubHTML(){var c=child(),h='<div class="cr-c"><h3>تطبيقاتنا</h3><p class="cr-note">ملف الطفل وتقدمه مشتركان بين كل التطبيقات على هذا الجهاز.'+(c?' الطفل الحالي: '+esc(c.name):'')+'</p>';
APPS.forEach(function(a){var cur=P.indexOf(a[0].split('-')[0])>-1;h+='<a class="cr-b'+(cur?' s':'')+'" style="display:block;text-align:center;text-decoration:none" href="../'+a[0]+'/">'+a[1]+(cur?' (الحالي)':'')+'</a>'});return h+'</div>'}
var SEA={'رمضان':['هلال','فانوس','تمر','صيام','إفطار','سحور','مسجد','دعاء'],'المدرسة':['كتاب','قلم','حقيبة','مدرسة','معلمة','صديق','فصل','كراسة'],'الطعام':['خبز','لبن','تفاحة','موز','ماء','أرز','بيضة','جبن']};
var seaSel='رمضان';
function seaHTML(){var h='<div class="cr-c"><h3>كلمات موسمية</h3><p class="cr-note">اختر مجموعة، وانطق الكلمة بصوتك أمام الطفل ثم اطلب منه إعادتها، أو سجّل صوتك من تبويب "جلسة العائلة".</p><div class="cr-row">';
Object.keys(SEA).forEach(function(k){h+='<button class="cr-chip'+(k===seaSel?' on':'')+'" data-sea="'+k+'">'+k+'</button>'});
h+='</div><div class="cr-row" style="margin-top:10px">';SEA[seaSel].forEach(function(w){h+='<div class="cr-c" style="flex:1 1 40%;text-align:center;font-size:26px;margin:4px">'+w+'</div>'});return h+'</div></div>'}
function famHTML(c){return '<div class="cr-c"><h3>جلسة العائلة</h3><p>يسجّل الأب أو الأخ أو أي فرد من العائلة كلمات بصوته، ثم يسمعها '+esc(c.name)+' ويكرّرها. التسجيلات على هذا الجهاز فقط، ومساحة التسجيلات محدودة بـ٤٠ ميجا لكل طفل: عند تجاوزها يُحذف أقدم تسجيل أولًا. زر المسح لا يمسح التسجيلات.</p><input class="cr-in" id="cr-rl" placeholder="الكلمة أو الجملة"><input class="cr-in" id="cr-who" placeholder="من يسجّل؟ (مثال: بابا، أخي أحمد)"><div class="cr-row"><button class="cr-b" id="cr-rs">ابدأ التسجيل</button><button class="cr-b s" id="cr-rp" disabled>إنهاء وحفظ</button><button class="cr-b s" id="cr-pa">تشغيل كل تسجيلات العائلة</button></div><div id="cr-rm" class="cr-note"></div></div><div id="cr-rlist"></div>'}
function weekStats(c){var now=Date.now(),days={},tot=0;S.log.forEach(function(l){if(l.k!==c.id)return;var t=new Date(l.d.replace(/-/g,'/')).getTime();if(now-t<=7*864e5+864e5){days[l.d]=1;tot+=l.m}});return {d:Object.keys(days).length,m:tot}}
function certHTML(c){var w=weekStats(c);return '<div class="cr-c"><h3>شهادة الأسبوع</h3><p>هذا الأسبوع: '+ar(w.d)+' أيام ممارسة، '+ar(w.m)+' دقيقة.</p><canvas id="cr-cv" width="800" height="560" style="width:100%;border-radius:12px;background:#fff"></canvas><div class="cr-row"><button class="cr-b" id="cr-sh">مشاركة على واتساب</button><button class="cr-b s" id="cr-dl">حفظ الصورة</button></div><div id="cr-cm" class="cr-note"></div></div>'}
function drawCert(c){var cv=ov.querySelector('#cr-cv');if(!cv)return null;var g=cv.getContext('2d'),w=weekStats(c);g.fillStyle='#fffaf0';g.fillRect(0,0,800,560);g.strokeStyle='#2f7f79';g.lineWidth=10;g.strokeRect(20,20,760,520);g.textAlign='center';g.direction='rtl';g.fillStyle='#2f7f79';g.font='bold 54px sans-serif';g.fillText('شهادة تشجيع',400,120);
g.fillStyle='#27403d';g.font='bold 48px sans-serif';g.fillText(c.name,400,220);g.font='34px sans-serif';g.fillText('أكمل '+ar(w.d)+' أيام ممارسة هذا الأسبوع',400,300);g.fillText('بإجمالي '+ar(w.m)+' دقيقة',400,355);
for(var i=0;i<Math.min(7,Math.max(w.d,0));i++){g.fillStyle='#e9a93a';g.beginPath();var cx=190+i*70,cy=430;for(var k=0;k<10;k++){var r=k%2?12:28,a=Math.PI/5*k-Math.PI/2;g.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a))}g.closePath();g.fill()}
g.fillStyle='#5a706c';g.font='24px sans-serif';g.fillText(NAMES[APP]+' - '+new Date().toLocaleDateString('ar-EG'),400,505);return cv}
function certBind(c){var cv=drawCert(c);if(!cv)return;var q=function(s){return ov.querySelector(s)};
function blob(cb){cv.toBlob(cb,'image/png')}
q('#cr-dl').onclick=function(){blob(function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='certificate.png';a.click()})};
q('#cr-sh').onclick=function(){blob(function(b){var f=new File([b],'certificate.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:'شهادة '+c.name+' هذا الأسبوع'}).catch(function(){})}else{q('#cr-cm').innerHTML='المشاركة المباشرة غير متاحة هنا. احفظ الصورة ثم أرسلها على واتساب. تقدّم طفلك محفوظ.'}})}}
var bedT=null;
/* ---------- UI ---------- */
var ov=null,tab='plan',gateOK=false,mr=null,chunks=[];
var TABS=[['plan','الخطة اليومية'],['kids','الأطفال'],['prog','التقدم'],['rec','التسجيلات']];
if(APP==='taleeq')TABS.splice(2,0,['stut','تتبع التلعثم']);
if(APP==='buthoor'||APP==='tawasol')TABS.splice(2,0,['art','مخارج الحروف']);
if(APP==='tawasol'||APP==='buthoor')TABS.push(['lv','كلمات شامية']);
TABS.push(['fam','جلسة العائلة'],['sea','كلمات موسمية'],['cert','شهادة الأسبوع'],['hub','تطبيقاتنا'],['rep','تقرير للطبيب'],['set','الإعدادات'],['priv','الخصوصية']);

function fab(){
if(document.getElementById('cr-fab'))return;
var b=document.createElement('button');b.id='cr-fab';b.setAttribute('aria-label','ركن الأسرة');
b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.4-7 10-7 10z"/></svg>';
b.onclick=open;document.body.appendChild(b)}

function open(){gateOK=false;render()}
function close(){if(ov){ov.remove();ov=null}if(mr&&mr.state==='recording')try{mr.stop()}catch(e){}}

var afterGate=null,ses=false;
function gate(){
var a=6+Math.floor(Math.random()*5),b=6+Math.floor(Math.random()*4),c=3+Math.floor(Math.random()*6);
var ans=a*b+c;
mk('<div id="cr-top"><h2>بوابة الوالدين</h2><button class="cr-b s" id="cr-x">إغلاق</button></div><div id="cr-bd"><div class="cr-c"><h3>هذه المنطقة للكبار</h3><p>احسب الناتج لتفتح الإعدادات والروابط:</p><p style="font-size:24px;text-align:center">'+ar(a)+' × '+ar(b)+' + '+ar(c)+' = ؟</p><input class="cr-in" id="cr-g" inputmode="numeric" placeholder="اكتب الناتج بالأرقام"><button class="cr-b" id="cr-ok">دخول</button><div id="cr-gm" class="cr-note"></div></div></div>');
ov.querySelector('#cr-x').onclick=function(){afterGate=null;close()};
ov.querySelector('#cr-ok').onclick=function(){var v=ov.querySelector('#cr-g').value.replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)});if(parseInt(v,10)===ans){ses=true;if(afterGate){var f=afterGate;afterGate=null;close();f()}else{gateOK=true;render()}}else{ov.querySelector('#cr-gm').textContent='الناتج غير صحيح، حاول مرة أخرى.';}}}
function mk(h){if(!ov){ov=document.createElement('div');ov.id='cr-ov';document.body.appendChild(ov)}ov.innerHTML=h}

function render(){
if(!gateOK)return gate();
var h='<div id="cr-top"><h2>ركن الأسرة - '+NAMES[APP]+'</h2><button class="cr-b s" id="cr-x">رجوع للتطبيق</button></div><div id="cr-tabs">';
TABS.forEach(function(t){h+='<button data-t="'+t[0]+'" class="'+(t[0]===tab?'on':'')+'">'+t[1]+'</button>'});
h+='</div><div id="cr-bd">'+body()+'</div>';
mk(h);
ov.querySelector('#cr-x').onclick=close;
ov.querySelectorAll('#cr-tabs button').forEach(function(b){b.onclick=function(){tab=b.dataset.t;render()}});
bind();}

function noKid(){return '<div class="cr-c"><p>أضف طفلًا أولًا من تبويب "الأطفال" ليُبنى له برنامج مناسب لعمره ولهجته.</p><button class="cr-b" data-go="kids">إضافة طفل</button></div>'}

function body(){
var c=child();
if(tab==='kids')return kidsHTML();
if(tab==='hub')return hubHTML();
if(tab==='lv')return lvHTML();
if(tab==='sea')return seaHTML();
if(tab==='set')return setHTML();
if(tab==='priv')return privHTML();
if(!c)return noKid();
if(tab==='plan')return planHTML(c);
if(tab==='prog')return progHTML(c);
if(tab==='stut')return stutHTML(c);
if(tab==='art')return artHTML(c);
if(tab==='fam')return famHTML(c);
if(tab==='cert')return certHTML(c);
if(tab==='rec')return '<div class="cr-c"><h3>تسجيلات '+esc(c.name)+'</h3><p>سجّل كلمة بصوتك أنت (أو صوت الأخصائي) بلهجة البيت، واحفظها، أو سجّل صوت الطفل لمقارنة التقدم عبر الوقت. التسجيلات على هذا الجهاز فقط، ومساحة التسجيلات محدودة بـ٤٠ ميجا لكل طفل: عند تجاوزها يُحذف أقدم تسجيل أولًا. زر المسح لا يمسح التسجيلات.</p><input class="cr-in" id="cr-rl" placeholder="اسم التسجيل أو الكلمة"><div class="cr-row"><select class="cr-in" id="cr-rk" style="width:auto"><option value="m">صوت الوالد/الأخصائي</option><option value="c">صوت الطفل</option></select><button class="cr-b" id="cr-rs">ابدأ التسجيل</button><button class="cr-b s" id="cr-rp" disabled>إنهاء وحفظ</button></div><div id="cr-rm" class="cr-note"></div></div><div id="cr-rlist"></div>';
if(tab==='rep')return repHTML(c);
return ''}

function kidsHTML(){
var h='<div class="cr-c"><h3>الأطفال</h3>';
S.children.forEach(function(k,i){h+='<div class="cr-row" style="justify-content:space-between"><b>'+esc(k.name)+'</b><span class="cr-note">'+ageTxt(k.m)+' - '+esc(k.dn)+' - '+esc(k.goal)+'</span><span><button class="cr-b s" data-sel="'+i+'">'+(i===S.cur?'محدد':'اختيار')+'</button><button class="cr-b w" data-del="'+i+'">حذف</button></span></div>'});
if(!S.children.length)h+='<p class="cr-note">لا يوجد أطفال بعد.</p>';
h+='</div><div class="cr-c"><h3>إضافة طفل</h3><input class="cr-in" id="cr-n" placeholder="الاسم أو الاسم المستعار"><div class="cr-row"><span>العمر:</span><input class="cr-in" id="cr-ay" inputmode="numeric" placeholder="سنوات" style="width:90px"><input class="cr-in" id="cr-am" inputmode="numeric" placeholder="أشهر" style="width:90px"></div><p>لهجة البيت</p><div class="cr-row" id="cr-d">';
DIAL.forEach(function(d,i){h+='<button class="cr-chip'+(i===0?' on':'')+'" data-d="'+d[0]+'">'+d[1]+'</button>'});
h+='</div><p>الهدف في هذا التطبيق</p><div class="cr-row" id="cr-g2">';
GOALS[APP].forEach(function(g,i){h+='<button class="cr-chip'+(i===0?' on':'')+'" data-g="'+esc(g)+'">'+g+'</button>'});
h+='</div><button class="cr-b" id="cr-add">حفظ وبناء الخطة اليومية</button><div id="cr-km" class="cr-note"></div></div>';return h}

function planHTML(c){
var pl=planFor(c.m),tot=0,d=today(),done=S.log.filter(function(l){return l.k===c.id&&l.d===d&&l.a===APP});
var h='<div class="cr-c"><h3>خطة اليوم لـ'+esc(c.name)+' ('+ageTxt(c.m)+')</h3><p class="cr-note">مشاهدة وتفاعل مشترك مع الوالد، دون فرض ودون مؤقتات. اللهجة: '+esc(c.dn)+'. الهدف: '+esc(c.goal)+'.</p>';
pl.forEach(function(s,i){var m=s[1];tot+=m;var ok=done.some(function(l){return l.i===i});h+='<label class="cr-chk"><input type="checkbox" data-st="'+i+'" data-m="'+m+'"'+(ok?' checked':'')+'><span>'+s[0]+'</span></label>'});
h+='<p>المجموع: نحو '+ar(tot)+' دقائق.</p>';
if(APP==='taleeq'&&c.m<72)h+=u6HTML(c);
if(false)h+='<div class="cr-note">للأطفال دون ٦ سنوات: الأولوية للعب الهادئ مع الوالد.</div>';
h+='<button class="cr-b" id="cr-story">'+(APP==='buthoor'?'أنشودة اليوم':'قصة اليوم')+'</button>';
h+='<p class="cr-note">إن لم يرغب الطفل اليوم فتوقف، وجرّب غدًا بنشاط أخف. لا عقاب ولا حساب للأخطاء.</p></div>';return h}

function stutHTML(c){
var u6=c.m<72;
var h='<div class="cr-c"><h3>'+(u6?'إرشادات سريعة (دون ٦ سنوات)':'إرشادات سريعة (٦ سنوات فأكثر)')+'</h3><ul>';
(u6?STUT_U6:STUT_O6).forEach(function(t){h+='<li>'+t+'</li>'});
h+='</ul></div><div class="cr-c"><h3>تتبع ٣٠ ثانية يوميًا</h3><p class="cr-note">بعد حديث عادي مع الطفل لنحو نصف دقيقة، سجّل ما لاحظت. لا مؤقت ولا أصوات أخطاء ولا خصم نقاط.</p><p>شدة التلعثم اليوم:</p><div class="cr-row" id="cr-sev">';
['لا شيء','خفيف','متوسط','واضح','شديد'].forEach(function(t,i){h+='<button class="cr-chip" data-sv="'+i+'">'+t+'</button>'});
h+='</div><p>ما الذي سبق التلعثم؟ (اختياري)</p><div class="cr-row" id="cr-tr">';
TRIG.forEach(function(t){h+='<button class="cr-chip" data-tr="'+t+'">'+t+'</button>'});
h+='</div><button class="cr-b" id="cr-ts">حفظ تقييم اليوم</button><div id="cr-tm" class="cr-note"></div></div>';return h}

function artHTML(c){
var snd=S.sound[c.id]||{s:SOUNDS[0],p:0};
var h='<div class="cr-c"><h3>إرشادات وضع الفم</h3>';
LET.forEach(function(l){h+='<div class="cr-chk"><b style="min-width:60px">'+l[0]+'</b><span>'+l[1]+'</span></div>'});
h+='</div><div class="cr-c"><h3>هرم التدريب للصوت المختار</h3><div class="cr-row">';
SOUNDS.forEach(function(s){h+='<button class="cr-chip'+(s===snd.s?' on':'')+'" data-snd="'+s+'">'+s+'</button>'});
h+='</div><ol>';
PYR.forEach(function(p,i){h+='<li style="'+(i<snd.p?'opacity:.55':i===snd.p?'font-weight:bold':'')+'">'+p+(i<snd.p?' (تم)':i===snd.p?' (الآن)':'')+'</li>'});
h+='</ol><div class="cr-row"><button class="cr-b" id="cr-pn">أتقن المستوى الحالي، التالي</button><button class="cr-b s" id="cr-pb">رجوع مستوى</button></div></div>';return h}

function progHTML(c){
var days={},i;S.log.forEach(function(l){if(l.k===c.id)days[l.d]=(days[l.d]||0)+l.m});
var ks=Object.keys(days).sort().slice(-14);
var h='<div class="cr-c"><h3>منحنى الممارسة اليومية (دقائق)</h3>';
if(!ks.length)h+='<p class="cr-note">لا ممارسة مسجلة بعد. عند إتمام خطوات الخطة يظهر المنحنى هنا.</p>';
else{var mx=Math.max.apply(null,ks.map(function(k){return days[k]}))||1,w=300,hh=110,pts=ks.map(function(k,j){return [ks.length>1?10+j*(w-20)/(ks.length-1):w/2,hh-10-(days[k]/mx)*(hh-25)]});
h+='<svg viewBox="0 0 '+w+' '+hh+'" style="width:100%;direction:ltr"><polyline fill="none" stroke="#2f7f79" stroke-width="3" points="'+pts.map(function(p){return p[0]+','+p[1]}).join(' ')+'"/>'+pts.map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#2f7f79"/>'}).join('')+'</svg><p class="cr-note">آخر '+ar(ks.length)+' أيام ممارسة، أعلى يوم '+ar(mx)+' دقيقة.</p>'}
h+='</div>';
if(APP==='taleeq'){var tr=S.track.filter(function(t){return t.k===c.id}).slice(-14);if(tr.length){var w2=300,h2=100,pp=tr.map(function(t,j){return [tr.length>1?10+j*(w2-20)/(tr.length-1):w2/2,h2-10-(t.v/4)*(h2-25)]});h+='<div class="cr-c"><h3>منحنى الشدة (٠ لا شيء، ٤ شديد)</h3><svg viewBox="0 0 '+w2+' '+h2+'" style="width:100%;direction:ltr"><polyline fill="none" stroke="#b5532f" stroke-width="3" points="'+pp.map(function(p){return p[0]+','+p[1]}).join(' ')+'"/></svg></div>'}}
return h}

function setHTML(){
function tg(id,t,on,sub){return '<div class="cr-tog"><div><b>'+t+'</b><div class="cr-note">'+sub+'</div></div><button class="cr-chip'+(on?' on':'')+'" id="'+id+'">'+(on?'مفعّل':'متوقف')+'</button></div>'}
return '<div class="cr-c"><h3>الراحة الحسية</h3>'+tg('cr-sn','وضع حسّي هادئ',S.sensory,'يوقف الحركات والانتقالات ويخفف الألوان')+tg('cr-sl','استماع بطيء',S.slow,'تشغيل الأصوات بسرعة أبطأ قليلًا')+tg('cr-bd2','وضع النوم الهادئ',S.bed,'ألوان خافتة، بدون حركة، وأصوات أبطأ')+tg('cr-mu','كتم المؤثرات',S.mute,'يمنع المؤثرات الصوتية القصيرة، وتبقى أصوات الكلمات')+'</div><div class="cr-c"><h3>المحتوى</h3><p>جميع محتويات هذا التطبيق مجانية بالكامل في هذه النسخة، ولا يُطلب بطاقة بنكية، ولا توجد إعلانات.</p></div>'}

function privHTML(){return '<div class="cr-c"><h3>الخصوصية</h3><ul><li>كل البيانات والتسجيلات تُحفظ على هذا الجهاز فقط.</li><li>لا تُرسل أي بيانات أو أصوات إلى أي خادم، ولا تُباع، ولا تُستعمل لتدريب أي نموذج.</li><li>لا إعلانات ولا أدوات تتبع.</li><li>الميكروفون يُستعمل فقط عند ضغطك على زر التسجيل، والتسجيل يُحفظ على هذا الجهاز فقط حتى تمسحه، ولا يُرسل إلى أي جهة.</li><li>يلزم إذن ولي الأمر قبل أي بيانات للطفل، وهذه المنطقة محمية ببوابة للكبار.</li></ul></div><div class="cr-c"><h3>تنبيه طبي</h3><p>التطبيق لا يغني عن تقييم الدكتور.</p></div><div class="cr-c"><h3>حذف كل البيانات</h3><button class="cr-b w" id="cr-wipe">حذف كل بيانات ركن الأسرة</button></div>'}

function repHTML(c){return '<div class="cr-c"><h3>تقرير للطبيب بضغطة واحدة</h3><p>ينشئ ملخصًا منظمًا لـ'+esc(c.name)+': البيانات الأساسية والممارسة والتقييمات. اختر "حفظ كـ PDF" من نافذة الطباعة.</p><button class="cr-b" id="cr-rep">إنشاء التقرير</button></div>'}

function bind(){
var q=function(s){return ov.querySelector(s)};
ov.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){tab=b.dataset.go;render()}});
ov.querySelectorAll('[data-sel]').forEach(function(b){b.onclick=function(){S.cur=+b.dataset.sel;save();render()}});
ov.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){if(confirm('حذف هذا الطفل وبياناته؟')){var id=S.children[+b.dataset.del].id;S.children.splice(+b.dataset.del,1);S.log=S.log.filter(function(l){return l.k!==id});S.track=S.track.filter(function(l){return l.k!==id});S.cur=0;save();render()}}});
var dsel='eg',gsel=GOALS[APP][0];
ov.querySelectorAll('[data-d]').forEach(function(b){b.onclick=function(){dsel=b.dataset.d;ov.querySelectorAll('[data-d]').forEach(function(x){x.classList.toggle('on',x===b)})}});
ov.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){gsel=b.dataset.g;ov.querySelectorAll('[data-g]').forEach(function(x){x.classList.toggle('on',x===b)})}});
if(q('#cr-add'))q('#cr-add').onclick=function(){var n=q('#cr-n').value.trim(),y=parseInt(q('#cr-ay').value.replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}),10)||0,m=parseInt(q('#cr-am').value.replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}),10)||0,tot=y*12+m;
if(!n||tot<6||tot>144){q('#cr-km').textContent='اكتب الاسم والعمر (من ٦ أشهر إلى ١٢ سنة).';return}
S.children.push({id:'k'+Date.now(),name:n,m:tot,d:dsel,dn:DIAL.filter(function(d){return d[0]===dsel})[0][1],goal:gsel});S.cur=S.children.length-1;save();tab='plan';render()};
ov.querySelectorAll('[data-st]').forEach(function(b){b.onchange=function(){var c=child(),i=+b.dataset.st,d=today();S.log=S.log.filter(function(l){return !(l.k===c.id&&l.d===d&&l.a===APP&&l.i===i)});if(b.checked)S.log.push({k:c.id,d:d,a:APP,i:i,m:+b.dataset.m});save()}});
var sv_=-1,trs=[];
ov.querySelectorAll('[data-sv]').forEach(function(b){b.onclick=function(){sv_=+b.dataset.sv;ov.querySelectorAll('[data-sv]').forEach(function(x){x.classList.toggle('on',x===b)})}});
ov.querySelectorAll('[data-tr]').forEach(function(b){b.onclick=function(){var t=b.dataset.tr,i=trs.indexOf(t);if(i<0)trs.push(t);else trs.splice(i,1);b.classList.toggle('on')}});
if(q('#cr-ts'))q('#cr-ts').onclick=function(){if(sv_<0){q('#cr-tm').textContent='اختر مستوى الشدة أولًا.';return}S.track.push({k:child().id,d:today(),v:sv_,t:trs.slice()});save();q('#cr-tm').textContent='تم الحفظ. شكرًا لك، يومًا هادئًا.'};
ov.querySelectorAll('[data-snd]').forEach(function(b){b.onclick=function(){var id=child().id;S.sound[id]={s:b.dataset.snd,p:(S.sound[id]&&S.sound[id].s===b.dataset.snd?S.sound[id].p:0)};save();render()}});
if(q('#cr-pn'))q('#cr-pn').onclick=function(){var id=child().id,s=S.sound[id]||{s:SOUNDS[0],p:0};s.p=Math.min(PYR.length-1,s.p+1);S.sound[id]=s;save();render()};
if(q('#cr-pb'))q('#cr-pb').onclick=function(){var id=child().id,s=S.sound[id]||{s:SOUNDS[0],p:0};s.p=Math.max(0,s.p-1);S.sound[id]=s;save();render()};
function tgl(id,k){if(q(id))q(id).onclick=function(){S[k]=!S[k];save();applySens();render()}}
if(q('#cr-bd2'))q('#cr-bd2').onclick=function(){S.bed=!S.bed;if(S.bed){S.sensory=true;S.slow=true}save();applySens();render()};
tgl('#cr-sn','sensory');tgl('#cr-sl','slow');tgl('#cr-mu','mute');
if(q('#cr-wipe'))q('#cr-wipe').onclick=function(){if(confirm('سيتم حذف كل البيانات والتسجيلات نهائيًا. متابعة؟')){S={sensory:false,slow:false,mute:false,children:[],cur:0,log:[],track:[],sound:{},flags:{}};save();applySens();recClear(function(){render()})}};
ov.querySelectorAll('[data-u6],[data-lv]').forEach(function(b){b.onclick=function(){playClip(b.dataset.u6||b.dataset.lv)}});
if(q('#cr-story'))q('#cr-story').onclick=function(){close();if(APP==='tawasol'&&window.go)window.go('s15');else location.hash=({iqraa:'#/stories',qamoos:'#/story',taleeq:'#/stories',buthoor:'#/rhymes'})[APP]};
if(q('#cr-rep'))q('#cr-rep').onclick=report;
ov.querySelectorAll('[data-sea]').forEach(function(b){b.onclick=function(){seaSel=b.dataset.sea;render()}});
if(q('#cr-cv'))certBind(child());
if(q('#cr-pa'))q('#cr-pa').onclick=function(){recAll(function(a){var l=a.filter(function(r){return r.k===child().id&&r.kind==='f'}).sort(function(x,y){return x.t-y.t}),i=0;function nx(){if(i>=l.length)return;var au=new Audio(URL.createObjectURL(l[i++].blob));au.__crKeep=1;au.onended=nx;au.play()}nx()})};
if(q('#cr-rs'))recUI();
if(q('#cr-rlist'))recList();}

function recUI(){
var q=function(s){return ov.querySelector(s)};
q('#cr-rs').onclick=function(){
if(!navigator.mediaDevices||!window.MediaRecorder){q('#cr-rm').textContent='التسجيل غير متاح على هذا المتصفح.';return}
navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){chunks=[];mr=new MediaRecorder(s);mr.ondataavailable=function(e){chunks.push(e.data)};
mr.onstop=function(){s.getTracks().forEach(function(t){t.stop()});var bl=new Blob(chunks,{type:mr.mimeType||'audio/webm'});var lbl=(q('#cr-rl')||{}).value||'تسجيل';var kd=q('#cr-rk')?q('#cr-rk').value:'f';if(q('#cr-who')&&q('#cr-who').value)lbl=lbl+' - '+q('#cr-who').value;recPut({id:'r'+Date.now(),k:child().id,lbl:lbl,kind:kd,t:Date.now(),blob:bl},function(){recPrune(null,function(n){q('#cr-rm').textContent=n?('تم الحفظ. وحُذف '+n+' تسجيل قديم تلقائيًا للحفاظ على مساحة التطبيق.'):'تم الحفظ.'});recList()})};
mr.start();q('#cr-rm').textContent='جارٍ التسجيل...';q('#cr-rs').disabled=true;q('#cr-rp').disabled=false}).catch(function(){q('#cr-rm').textContent='لم يُسمح بالميكروفون. يمكنك تفعيله من إعدادات المتصفح ثم المحاولة، والتطبيق يعمل بدونه.'})};
q('#cr-rp').onclick=function(){if(mr&&mr.state==='recording')mr.stop();q('#cr-rs').disabled=false;q('#cr-rp').disabled=true}}
function recList(){recAll(function(a){var el=ov&&ov.querySelector('#cr-rlist');if(!el)return;var c=child();a=a.filter(function(r){return r.k===c.id}).sort(function(x,y){return x.t-y.t});
var h='';var kids=a.filter(function(r){return r.kind==='c'});
if(kids.length>1)h+='<div class="cr-c"><h3>مقارنة قبل وبعد</h3><p class="cr-note">أول تسجيل لصوت الطفل مقابل آخر تسجيل.</p><div class="cr-row"><button class="cr-b s" data-pl="'+kids[0].id+'">أول تسجيل</button><button class="cr-b" data-pl="'+kids[kids.length-1].id+'">آخر تسجيل</button></div></div>';
h+='<div class="cr-c"><h3>الحفظ</h3>';if(!a.length)h+='<p class="cr-note">لا يوجد تسجيل بعد. سجّلي من ركن الأسرة الأول، ثم دعي طفلك يقلّد الكلمات.</p>';
a.forEach(function(r){h+='<div class="cr-row" style="justify-content:space-between"><span>'+esc(r.lbl)+' <span class="cr-note">('+(r.kind==='c'?'الطفل':r.kind==='f'?'العائلة':'الوالد')+' - '+new Date(r.t).toLocaleDateString('ar-EG')+')</span></span><span>'+(r.kind==='c'?'<select class="cr-in" style="width:auto;min-height:44px" data-rt="'+r.id+'"><option value="">تقدير يدوي</option>'+[1,2,3,4,5].map(function(n){return '<option value="'+n+'"'+(S.rate&&S.rate[r.id]==n?' selected':'')+'>'+ar(n)+' من ٥</option>'}).join('')+'</select>':'')+'<button class="cr-b s" data-pl="'+r.id+'">تشغيل</button><button class="cr-b w" data-rd="'+r.id+'">حذف</button></span></div>'});
h+='</div>';el.innerHTML=h;
var by={};a.forEach(function(r){by[r.id]=r});
el.querySelectorAll('[data-pl]').forEach(function(b){b.onclick=function(){var r=by[b.dataset.pl];if(r){var au=new Audio(URL.createObjectURL(r.blob));au.__crKeep=1;au.play()}}});
el.querySelectorAll('[data-rt]').forEach(function(b){b.onchange=function(){S.rate=S.rate||{};if(b.value)S.rate[b.dataset.rt]=+b.value;else delete S.rate[b.dataset.rt];save()}});
el.querySelectorAll('[data-rd]').forEach(function(b){b.onclick=function(){recDel(b.dataset.rd,recList)}})})}

function report(){
var c=child(),w=document.getElementById('cr-print');if(!w){w=document.createElement('div');w.id='cr-print';document.body.appendChild(w)}
var d=new Date().toLocaleDateString('ar-EG'),lg=S.log.filter(function(l){return l.k===c.id}),days={};lg.forEach(function(l){days[l.d]=(days[l.d]||0)+l.m});
var h='<h1>تقرير متابعة - '+NAMES[APP]+'</h1><p>التاريخ: '+d+'</p><h2>بيانات الطفل</h2><p>الاسم: '+esc(c.name)+' | العمر: '+ageTxt(c.m)+' | اللهجة: '+esc(c.dn)+' | الهدف: '+esc(c.goal)+'</p>';
h+='<h2>الممارسة المنزلية</h2><table><tr><th>اليوم</th><th>الدقائق</th></tr>'+Object.keys(days).sort().map(function(k){return '<tr><td>'+k+'</td><td>'+ar(days[k])+'</td></tr>'}).join('')+'</table><p>عدد أيام الممارسة: '+ar(Object.keys(days).length)+'</p>';
if(APP==='taleeq'){var tr=S.track.filter(function(t){return t.k===c.id});h+='<h2>تقييم التلعثم اليومي (٠-٤)</h2><table><tr><th>اليوم</th><th>الشدة</th><th>ما سبق</th></tr>'+tr.map(function(t){return '<tr><td>'+t.d+'</td><td>'+ar(t.v)+'</td><td>'+esc((t.t||[]).join('، '))+'</td></tr>'}).join('')+'</table>'}
var sd=S.sound[c.id];if(sd)h+='<h2>الصوت المستهدف</h2><p>'+sd.s+' - المستوى: '+PYR[sd.p]+'</p>';
h+='<p style="font-size:12px">التطبيق لا يغني عن تقييم الدكتور.</p>';
w.innerHTML=h;window.print()}


/* ---------- gate for the apps' own parent/settings/plans screens ---------- */
function askGate(cb){afterGate=cb;gateOK=false;gate()}
if(APP==='taleeq'||APP==='qamoos'){
 var lastOk=location.hash;
 window.addEventListener('hashchange',function(){var h=location.hash;if(/^#\/par/.test(h)&&!ses){var t=h;location.hash=/^#\/par/.test(lastOk)?'#/':lastOk;askGate(function(){location.hash=t})}else lastOk=h});
 if(/^#\/par/.test(location.hash)){var t0=location.hash;location.hash='#/';lastOk='#/';askGate(function(){location.hash=t0})}
}
if(APP==='tawasol'){
 (function w(){if(typeof window.go!=='function'){return setTimeout(w,400)}if(window.go.__cr)return;var o=window.go;window.go=function(id){if((id==='s11'||id==='s22')&&!ses){askGate(function(){o(id)});return}return o.apply(this,arguments)};window.go.__cr=1})();
}
/* ---------- mute effects ---------- */
try{var _AC=window.AudioContext||window.webkitAudioContext;if(_AC){var _o=_AC.prototype.createOscillator;_AC.prototype.createOscillator=function(){var o=_o.apply(this,arguments);if(S.mute){var _s=o.start;o.start=function(){try{_s.apply(o,[0,0,0])}catch(e){}};}return o}}}catch(e){}

/* ---------- reminder ---------- */
function remind(){var c=child();if(!c)return;var d=today();if(S.log.some(function(l){return l.k===c.id&&l.d===d}))return;if(ld('rem',0)===d)return;sv('rem',d);
var n=document.createElement('div');n.style.cssText='position:fixed;top:66px;left:10px;right:10px;z-index:99980;background:#fff;border:2px solid #2f7f79;border-radius:14px;padding:10px 14px;direction:rtl;font-size:15px;color:#27403d;box-shadow:0 2px 10px rgba(0,0,0,.2)';
n.innerHTML='<span>خطة اليوم لـ'+esc(c.name)+' جاهزة في ركن الأسرة (٥ إلى ١٠ دقائق).</span> <button class="cr-b s" style="min-height:44px">لاحقًا</button>';n.querySelector('button').onclick=function(){n.remove()};document.body.appendChild(n);setTimeout(function(){n.remove()},9000)}

function init(){fab();setTimeout(remind,2500)}
;(function(){try{if(!('serviceWorker' in navigator))return;if(HIT&&(APP==='qamoos'||APP==='taleeq'||APP==='tawasol')){navigator.serviceWorker.register('cr-sw.js').catch(function(){})}}catch(e){}})();
window.__care={open:open,S:function(){return S}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* polish: إتاحة ولمس موحّد — لا اتصال خارجي ولا تسجيلات */
(function(){try{
 var css=':focus-visible{outline:3px solid #1f6b49;outline-offset:2px;border-radius:6px}'
  +'button,a[href],[role="button"],input,select,textarea{min-height:44px}'
  +'@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important}}';
 var st=document.createElement('style');st.id='cr-polish';st.textContent=css;(document.head||document.documentElement).appendChild(st);
 function label(){document.querySelectorAll('button,a').forEach(function(b){
   if(b.getAttribute('aria-label')||(b.textContent||'').trim())return;
   var id=(b.id||'')+' '+(b.className||'');
   if(/back|رجوع/i.test(id))b.setAttribute('aria-label','رجوع');
 });}
 function haptic(e){try{var t=e.target.closest&&e.target.closest('.good,.ok,[data-correct]');if(t&&navigator.vibrate)navigator.vibrate(8);}catch(x){}}
 document.addEventListener('click',haptic,{passive:true});
 [400,1500,3000].forEach(function(ms){setTimeout(label,ms)});
}catch(e){}})();

/* error guard: مفيش شاشة واقفة من غير رسالة */
(function(){try{
 var shown=false;
 function show(){try{if(shown)return;shown=true;var d=document.createElement('div');d.setAttribute('role','alert');
  d.style.cssText='position:fixed;left:50%;bottom:calc(66px + 20px);transform:translateX(-50%);background:#fff;color:#1f2d27;border:1px solid #e2d8c0;border-radius:14px;padding:12px 18px;font:600 14px/1.6 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.14);z-index:9999;max-width:86vw;text-align:center';
  d.textContent='حصل خطأ بسيط. جرّبي تحديث الصفحة لو الشاشة مش بتتحرك. تقدّم طفلك محفوظ.';
  (document.body||document.documentElement).appendChild(d);
  setTimeout(function(){try{d.remove()}catch(e){}},6000)}catch(e){}}
 window.addEventListener('error',show);
 window.addEventListener('unhandledrejection',show);
}catch(e){}})();
