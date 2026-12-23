{
/* never run inside another site's frame (clickjacking) */
if(window.top!==window.self){document.body.replaceChildren();throw new Error('framed')}
const $=id=>document.getElementById(id);
const CFG=window.AM_CONFIG||{},D=window.AM_DEFAULT;
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
/* DOM helper: every value from the database goes in as text, never as markup */
function h(tag,props,...kids){const el=document.createElement(tag);for(const [k,v] of Object.entries(props||{})){if(v==null||v===false)continue;
  if(k==='text')el.textContent=v;else if(k.startsWith('on'))el.addEventListener(k.slice(2),v);else if(k==='value')el.value=v;else el.setAttribute(k,v===true?'':v)}
  for(const c of kids.flat())if(c!=null&&c!==false)el.append(c.nodeType?c:document.createTextNode(c));return el}
const toast=t=>{const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,2600)};
const say=(t,ok)=>{$('msg').textContent=t;$('msg').className='msg'+(ok?' ok':'')};
const SAFE=v=>/^https:\/\/[^\s"'<>()]+$/.test(v)||/^[\w\-./]+$/.test(v)&&!v.includes('..');
const pvSrc=v=>!v?'':/^https:/.test(v)?v:'../'+v;

/* server details go to the console, never to the screen */
const fail=(t,error)=>{console.error('[panel]',error);toast(t)};

/* the session lives in this tab only: closing it ends the session. It also ends after IDLE without activity
   and MAXAGE after signing in (the database enforces the same 12 hours in is_admin()). */
const IDLE=30*60e3,MAXAGE=12*3600e3,SS=window.sessionStorage;
try{localStorage.removeItem('am-panel')}catch(e){}
const RECOVERY=/[#&]type=recovery(&|$)/.test(location.hash);
const sb=CFG.url&&CFG.anonKey&&window.supabase?window.supabase.createClient(CFG.url,CFG.anonKey,{auth:{persistSession:true,storageKey:'am-panel',storage:SS}}):null;
const touch=()=>SS.setItem('am-last',Date.now());
const expired=()=>{const n=Date.now();return n-(+SS.getItem('am-last')||0)>IDLE||n-(+SS.getItem('am-start')||0)>MAXAGE};
const startClock=()=>{SS.setItem('am-start',Date.now());touch()};
async function endSession(){const {error}=await sb.auth.signOut();if(error)await sb.auth.signOut({scope:'local'});SS.removeItem('am-last');SS.removeItem('am-start')}
let warned=false;
async function watch(){if($('app').hidden)return;
  if(expired()){dirty.clear();await endSession();SS.setItem('am-msg','1');return location.reload()}
  const left=IDLE-(Date.now()-(+SS.getItem('am-last')||0));
  if(left<2*60e3&&!warned){warned=true;toast('ستُغلق اللوحة بعد دقيقتين لعدم النشاط. احفظ تعديلاتك.')}else if(left>=2*60e3)warned=false}
['pointerdown','keydown','input'].forEach(t=>addEventListener(t,()=>{if(!$('app').hidden&&!expired())touch()},{passive:true}));
setInterval(watch,20e3);document.addEventListener('visibilitychange',()=>{if(!document.hidden)watch()});

/* ---------- gate ---------- */
$('eye').addEventListener('click',e=>{const p=$('pw'),s=p.type==='password';p.type=s?'text':'password';e.currentTarget.textContent=s?'إخفاء':'إظهار';e.currentTarget.setAttribute('aria-pressed',s)});
$('frm').addEventListener('submit',async e=>{e.preventDefault();const em=$('em').value.trim(),pw=$('pw').value;
  if(!/^\S+@\S+\.\S+$/.test(em))return say('اكتب بريداً إلكترونياً صحيحاً.');
  if(pw.length<8)return say('كلمة المرور ثمانية أحرف على الأقل.');
  if(!sb)return say('هذه المساحة لم تُربط بقاعدة البيانات بعد. راجع ملف SETUP.md.');
  $('go').disabled=true;say('');
  const {error}=await sb.auth.signInWithPassword({email:em,password:pw});
  $('go').disabled=false;$('pw').value='';
  if(error)return say(/rate|many/i.test(error.message)?'محاولات كثيرة. انتظر قليلاً ثم حاول.':'البيانات غير صحيحة.');
  startClock();enter()});
$('fg').addEventListener('click',async()=>{const em=$('em').value.trim();
  if(!sb)return say('الاستعادة تعمل بعد ربط قاعدة البيانات.',true);
  if(!/^\S+@\S+\.\S+$/.test(em))return say('اكتب بريدك أولاً، ثم اضغط «نسيت كلمة المرور؟».');
  await sb.auth.resetPasswordForEmail(em,{redirectTo:location.href.split('#')[0]});
  say('إن كان البريد من الفريق فسيصله رابط لتعيين كلمة مرور جديدة.',true)});
$('out').addEventListener('click',async()=>{await endSession();location.reload()});

/* shows one form in the gate card in place of the current one; resolves when onsubmit returns true */
const step=(title,sub,kids,btn,onsubmit)=>new Promise(res=>{$('frm').hidden=true;$('fg').hidden=true;document.querySelector('.card .stp')?.remove();
  document.querySelector('.card h1').textContent=title;document.querySelector('.card .sub').textContent=sub;say('');
  const b=h('button',{class:'btn red go',type:'submit'},btn);
  const f=h('form',{class:'stp',onsubmit:async e=>{e.preventDefault();b.disabled=true;const ok=await onsubmit();b.disabled=false;if(ok){f.remove();res()}}},...kids,b);
  $('frm').after(f);f.querySelector('input')?.focus()});
const codeInput=()=>h('input',{id:'otp',inputmode:'numeric',autocomplete:'one-time-code',maxlength:'6',required:true});
const verify=(factorId,inp)=>async()=>{const code=inp.value.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'');
  if(code.length!==6){say('اكتب الرمز المكوّن من ستة أرقام.');return false}
  const {error}=await sb.auth.mfa.challengeAndVerify({factorId,code});
  if(error){console.error('[panel]',error);inp.value='';say(/rate|many/i.test(error.message)?'محاولات كثيرة. انتظر دقيقة ثم حاول.':'الرمز غير صحيح أو انتهت مدته.');return false}
  return true};
/* second step: ask for the code, or set up an authenticator app on first use. True once the session is aal2. */
async function secondStep(){
  const {data:lv,error}=await sb.auth.mfa.getAuthenticatorAssuranceLevel();if(error){fail('تعذّر التحقق. أعد المحاولة.',error);return false}
  if(lv.currentLevel==='aal2')return true;
  const {data:fs,error:fe}=await sb.auth.mfa.listFactors();if(fe){fail('تعذّر التحقق. أعد المحاولة.',fe);return false}
  const inp=codeInput(),fld=h('div',{class:'fld'},h('label',{for:'otp'},'رمز التحقق'),inp);
  if(fs.totp.length){await step('رمز التحقق.','افتح تطبيق المصادقة واكتب الرمز الحالي.',[fld],'تحقّق',verify(fs.totp[0].id,inp));return true}
  for(const f of fs.all.filter(f=>f.status!=='verified'))await sb.auth.mfa.unenroll({factorId:f.id});
  const {data:en,error:ee}=await sb.auth.mfa.enroll({factorType:'totp',friendlyName:'panel-'+Date.now()});
  if(ee){console.error('[panel]',ee);say('تعذّر إعداد التحقق الثنائي. راجع ملف SETUP.md.');return false}
  await step('فعّل التحقق الثنائي.','امسح الرمز بتطبيق مصادقة مثل Google Authenticator، ثم اكتب الأرقام الستة. يُطلب هذا مرة واحدة.',
    [h('img',{class:'qr',src:en.totp.qr_code,alt:'رمز QR لتطبيق المصادقة'}),h('p',{class:'sub'},'أو أدخل المفتاح يدوياً: ',h('code',{dir:'ltr',text:en.totp.secret})),fld],'تفعيل',verify(en.id,inp));
  return true}

async function enter(){
  const {data:{user}}=await sb.auth.getUser();if(!user)return;
  const {data:row,error}=await sb.from('admins').select('user_id').eq('user_id',user.id).maybeSingle();
  if(error)return fail('تعذّر الاتصال. أعد المحاولة.',error);
  if(!row){await endSession();return say('هذا الحساب ليس ضمن فريق اللوحة.')}
  if(!await secondStep())return;
  const {data:ok}=await sb.rpc('is_admin');
  if(!ok){await endSession();SS.setItem('am-msg','1');return location.reload()}
  $('who').textContent=user.email;$('gate').hidden=true;$('app').hidden=false;$('f').hidden=true;
  await loadContent();buildTabs();show(location.hash.slice(1)||'requests')}

/* ---------- content state ---------- */
let CT=JSON.parse(JSON.stringify(D));const dirty=new Set();
async function loadContent(){const {data,error}=await sb.from('site_content').select('key,value');if(error)return toast('تعذّر تحميل المحتوى.');
  for(const r of data||[]){if(r.key==='texts')Object.assign(CT.texts,r.value||{});else if(Array.isArray(r.value)&&r.value.length)CT[r.key]=r.value}}
async function save(key,btn){btn.disabled=true;
  const {error}=await sb.from('site_content').upsert({key,value:CT[key],updated_at:new Date().toISOString()});
  btn.disabled=false;if(error)return fail('لم يُحفظ. أعد المحاولة.',error);
  dirty.delete(key);toast('حُفظ. سيظهر على الموقع عند تحديث الصفحة.');show(cur)}
const mark=key=>{dirty.add(key);document.querySelectorAll('.dirty').forEach(d=>{if(d.dataset.k===key)d.hidden=false})};
addEventListener('beforeunload',e=>{if(dirty.size){e.preventDefault();e.returnValue=''}});

/* ---------- tabs ---------- */
const TABS=[['requests','الطلبات'],['texts','نصوص الموقع'],['services','الخدمات'],['goals','مسارات الأهداف'],['works','الأعمال'],['clients','العملاء'],['method','المنهج والقيم']];
let cur='requests',newCount=0;
function buildTabs(){$('tabs').replaceChildren(...TABS.map(([k,t])=>h('button',{class:'tab',role:'tab',id:'t-'+k,'aria-selected':k===cur,onclick:()=>show(k)},t,k==='requests'&&newCount?h('b',{text:AR(newCount)}):null)))}
function show(k){if(!TABS.some(t=>t[0]===k))k='requests';cur=k;history.replaceState(null,'','#'+k);buildTabs();
  const v=$('view');v.replaceChildren();({requests:viewRequests,texts:viewTexts,services:()=>viewList(LISTS.services),goals:()=>viewList(LISTS.goals),works:()=>viewList(LISTS.works),clients:()=>viewList(LISTS.clients),method:viewMethod})[k](v)}
function header(title,sub,key){return h('div',{class:'head'},h('div',null,h('h2',{text:title}),h('p',{text:sub})),
  key?h('div',{class:'acts'},h('span',{class:'dirty','data-k':key,hidden:!dirty.has(key)},'تعديلات غير محفوظة'),h('button',{class:'btn red',type:'button',onclick:e=>save(key,e.currentTarget)},'حفظ ونشر')):null)}

/* ---------- requests ---------- */
let RQ=[],rf='new';
const STL={new:'جديد',in_progress:'قيد المتابعة',closed:'مغلق'};
async function viewRequests(v){v.append(header('الطلبات','طلبات «ابدأ مشروعك» الواصلة من الموقع.'));
  const list=h('div',{class:'items'},h('p',{class:'empty',text:'جارٍ التحميل…'}));
  const fl=h('div',{class:'filters'},...[['new','الجديدة'],['in_progress','قيد المتابعة'],['closed','المغلقة'],['all','الكل']].map(([k,t])=>h('button',{class:'chip',type:'button','aria-pressed':rf===k,onclick:()=>{rf=k;show('requests')}},t)),h('button',{class:'chip',type:'button',onclick:()=>show('requests')},'تحديث'));
  v.append(h('div',{style:'margin-bottom:16px'},fl),list);
  const {data,error}=await sb.from('requests').select('*').order('created_at',{ascending:false}).limit(300);
  if(error){list.replaceChildren(h('p',{class:'empty',text:'تعذّر تحميل الطلبات.'}));return}
  RQ=data;newCount=RQ.filter(r=>r.status==='new').length;buildTabs();
  const rows=RQ.filter(r=>rf==='all'||r.status===rf);
  list.replaceChildren(...(rows.length?rows.map(reqCard):[h('p',{class:'empty',text:'لا طلبات هنا.'})]))}
function reqCard(r){const st=h('select',{'aria-label':'الحالة'},...Object.entries(STL).map(([k,t])=>h('option',{value:k,selected:r.status===k},t)));
  const nt=h('textarea',{placeholder:'ملاحظات الفريق',value:r.notes||''});
  const del=h('button',{class:'btn sm',type:'button',onclick:async e=>{const b=e.currentTarget;if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='اضغط مرة ثانية للحذف';return}
      const {error}=await sb.from('requests').delete().eq('id',r.id);if(error)return toast('تعذّر الحذف.');toast('حُذف الطلب.');show('requests')}},'حذف');
  const d=new Date(r.created_at);
  return h('article',{class:'item req'},
    h('div',null,h('h4',null,r.name,h('span',{class:'st '+r.status,text:STL[r.status]})),
      h('p',{class:'meta',text:d.toLocaleDateString('ar-SA',{day:'numeric',month:'long',year:'numeric'})+' · '+d.toLocaleTimeString('ar-SA',{hour:'numeric',minute:'2-digit'})}),
      h('dl',null,h('dt',null,'التواصل'),h('dd',null,r.contact||'—'),h('dt',null,'الجهة'),h('dd',null,r.org||'—'),h('dt',null,'المدينة'),h('dd',null,r.city||'—'),
        h('dt',null,'الإطلاق'),h('dd',null,r.timeline||'—'),h('dt',null,'الخدمات'),h('dd',null,(r.services||[]).join('، ')||'—'),h('dt',null,'الهدف'),h('dd',null,r.goal||'—'))),
    h('div',{style:'display:grid;gap:10px;align-content:start'},h('label',null,'الحالة'),st,nt,
      h('div',{class:'acts'},h('button',{class:'btn red sm',type:'button',onclick:async e=>{e.currentTarget.disabled=true;
        const {error}=await sb.from('requests').update({status:st.value,notes:nt.value.slice(0,4000)||null}).eq('id',r.id);
        if(error){e.currentTarget.disabled=false;return toast('لم يُحفظ.')}toast('حُفظ.');show('requests')}},'حفظ'),
        h('button',{class:'btn sm',type:'button',onclick:()=>navigator.clipboard.writeText(r.contact||'').then(()=>toast('نُسخت وسيلة التواصل.'),()=>toast('تعذّر النسخ.'))},'نسخ التواصل'),del)))}

/* ---------- texts ---------- */
const TL=[['الواجهة',[['hero.kicker','السطر الصغير فوق العنوان'],['hero.t1','العنوان: السطر الأول'],['hero.t2','العنوان: السطر الثاني'],['hero.lead','النص',1],['hero.cta1','الزر الأول'],['hero.cta2','الزر الثاني']]],
 ['من نحن',[['about.title','العنوان'],['about.lead','النص',1],['story.title','عنوان القصة'],['story.lead','نص القصة',1],['story.vision','الرؤية',1],['story.mission','الرسالة',1],['story.quote','كلمة المؤسس',1],['story.quoteBy','اسم المؤسس'],['why.title','عنوان «لماذا ألفا مارك»']]],
 ['ابدأ من هدفك',[['route.title','العنوان'],['route.lead','الوصف',1],['route.cta','نص الزر'],['route.note','الملاحظة']]],
 ['الخدمات والقطاعات والمنهجية',[['svc.title','عنوان الخدمات'],['svc.lead','وصف الخدمات',1],['sectors.title','عنوان القطاعات'],['sectors.lead','وصف القطاعات',1],['method.title','عنوان المنهجية']]],
 ['الأعمال والعملاء',[['works.title','عنوان الأعمال'],['works.lead','وصف الأعمال',1],['clients.title','عنوان العملاء'],['clients.lead','وصف العملاء',1]]],
 ['الدعوة والتواصل',[['cta.title','عنوان الدعوة'],['cta.lead','نص الدعوة',1],['cta.btn','زر الدعوة'],['contact.title','عنوان التواصل'],['contact.lead','نص التواصل',1],['contact.phone','الجوال'],['contact.address','العنوان'],['contact.site','الموقع'],['contact.thanks','رسالة بعد الإرسال',1]]],
 ['التذييل',[['footer.name','الاسم'],['footer.desc','الوصف'],['footer.tag','العبارة'],['footer.copy','الحقوق']]]];
function viewTexts(v){v.append(header('نصوص الموقع','كل نص ظاهر في الصفحة الرئيسية. التنوين يُكتب على الألف: «أثراً».','texts'));
  for(const [g,fields] of TL)v.append(h('section',{class:'group box'},h('h3',{text:g}),h('div',{class:'grid2'},...fields.map(([k,l,long])=>{const id='x-'+k.replace('.','-');
    const inp=h(long?'textarea':'input',{id,value:CT.texts[k]??'',oninput:e=>{CT.texts[k]=e.target.value;mark('texts')}});
    return h('div',{class:long?'full':''},h('label',{for:id},l),inp)}))))}

/* ---------- generic list editor ---------- */
const SHAPES=[['brand','دوائر العلامة'],['social','فقاعة محادثة'],['ads','رسم بياني صاعد'],['code','رموز برمجة'],['ai','شبكة ذكاء اصطناعي'],['play','زر تشغيل'],['ui','نافذة موقع'],['print','أوراق مطبوعة'],['screen','شاشة'],['booth','جناح معرض']];
const LISTS={
 services:{key:'services',title:'الخدمات',sub:'رتّب بالسحب. «المجموعة» تظهر عنواناً فوق الخدمات في القائمة.',label:x=>x.t,
   fields:[['t','اسم الخدمة'],['g','المجموعة'],['d','الوصف','textarea'],['i','البنود (بند في كل سطر)','lines'],['shape','شكل النقاط','select',SHAPES],['id','المعرّف (حروف إنجليزية، لا تغيّره بعد الربط)']],
   blank:()=>({id:'svc'+Date.now().toString(36),g:'العلامة والتصميم',t:'خدمة جديدة',d:'',i:[],shape:'ui'})},
 goals:{key:'goals',title:'مسارات الأهداف',sub:'كل هدف يرسم مساراً من خدماتك بالترتيب.',label:x=>x.t,
   fields:[['t','الهدف كما يختاره الزائر'],['steps','الخطوات','steps']],blank:()=>({t:'هدف جديد',steps:[]})},
 works:{key:'works',title:'الأعمال',sub:'الصورة مربعة في البطاقة، وتظهر كاملة عند فتحها.',label:x=>x.t,
   fields:[['img','الصورة','image','works'],['k','نوع المنتج'],['t','الاسم'],['d','وصف الجودة','textarea']],blank:()=>({k:'',t:'عمل جديد',d:'',img:''})},
 clients:{key:'clients',title:'العملاء',sub:'شعارات بخلفية شفافة (PNG) تظهر أوضح.',label:x=>x.name,
   fields:[['img','الشعار','image','clients'],['name','اسم الجهة']],blank:()=>({name:'جهة جديدة',img:''})}
};
function viewList(L,v=$('view'),inline){if(!inline)v.append(header(L.title,L.sub,L.key));
  const arr=CT[L.key],wrap=h('div',{class:'items'});let dragI=-1;
  const rerender=()=>{wrap.replaceChildren(...arr.map(card))};
  const move=(a,b)=>{if(b<0||b>=arr.length)return;arr.splice(b,0,arr.splice(a,1)[0]);mark(L.key);rerender()};
  function card(x,i){const title=h('strong',{text:L.label(x)||'—'});
    const el=h('div',{class:'item',draggable:'true',
      ondragstart:e=>{if(!e.target.classList||!e.target.classList.contains('item'))return;dragI=i;el.classList.add('drag');e.dataTransfer.effectAllowed='move'},
      ondragend:()=>el.classList.remove('drag'),ondragover:e=>{e.preventDefault();el.classList.add('over')},ondragleave:()=>el.classList.remove('over'),
      ondrop:e=>{e.preventDefault();el.classList.remove('over');if(dragI>=0&&dragI!==i)move(dragI,i);dragI=-1}},
      h('div',{class:'ihead'},h('span',{class:'grip','aria-hidden':'true',title:'اسحب لإعادة الترتيب'},'⋮⋮'),title,
        h('button',{class:'ib',type:'button','aria-label':'تحريك للأعلى',onclick:()=>move(i,i-1)},'↑'),
        h('button',{class:'ib',type:'button','aria-label':'تحريك للأسفل',onclick:()=>move(i,i+1)},'↓'),
        h('button',{class:'ib del',type:'button','aria-label':'حذف',onclick:e=>{const b=e.currentTarget;if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='؟';toast('اضغط مرة ثانية للحذف.');return}arr.splice(i,1);mark(L.key);rerender()}},'×')),
      h('div',{class:'grid2'},...L.fields.map(f=>field(x,f,()=>{title.textContent=L.label(x)||'—';mark(L.key)}))));
    el.addEventListener('mousedown',e=>{el.draggable=!!e.target.closest('.grip,.ihead strong')});
    return el}
  rerender();v.append(wrap,h('div',{style:'margin-top:14px'},h('button',{class:'btn',type:'button',onclick:()=>{arr.push(L.blank());mark(L.key);rerender();wrap.lastChild.scrollIntoView({behavior:'smooth',block:'center'})}},'+ إضافة')))}
function field(x,[k,label,type,opt],changed){const id='f'+Math.random().toString(36).slice(2,8);
  if(type==='textarea'||type==='lines')return h('div',{class:'full'},h('label',{for:id},label),h('textarea',{id,value:type==='lines'?(x[k]||[]).join('\n'):x[k]||'',oninput:e=>{x[k]=type==='lines'?e.target.value.split('\n').map(s=>s.trim()).filter(Boolean):e.target.value;changed()}}));
  if(type==='select')return h('div',null,h('label',{for:id},label),h('select',{id,onchange:e=>{x[k]=e.target.value;changed()}},...opt.map(([v,t])=>h('option',{value:v,selected:x[k]===v},t))));
  if(type==='image'){const pv=h('div',{class:'pv'});const path=h('input',{id,dir:'ltr',value:x[k]||'',placeholder:'works/photo.jpg',oninput:e=>{x[k]=e.target.value.trim();paint();changed()}});
    const paint=()=>{pv.style.backgroundImage=SAFE(x[k]||'')?`url("${pvSrc(x[k]).replace(/"/g,'')}")`:'none'};paint();
    const up=h('input',{type:'file',class:'file',accept:'image/png,image/jpeg,image/webp','aria-label':'رفع صورة',onchange:async e=>{const fl=e.target.files[0];if(!fl)return;
      if(fl.size>5*1024*1024)return toast('الحد الأقصى ٥ ميجابايت.');
      const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'}[fl.type];if(!ext)return toast('الصيغ المقبولة: PNG وJPG وWebP.');
      const p=`${opt}/${Date.now()}-${crypto.randomUUID().slice(0,8)}.${ext}`;
      toast('جارٍ رفع الصورة…');const {error}=await sb.storage.from('media').upload(p,fl,{contentType:fl.type,upsert:false});
      if(error)return fail('تعذّر الرفع. تأكد أن الصورة PNG أو JPG أو WebP.',error);
      x[k]=sb.storage.from('media').getPublicUrl(p).data.publicUrl;path.value=x[k];paint();changed();toast('رُفعت الصورة. لا تنسَ الحفظ.')}});
    return h('div',{class:'full'},h('label',{for:id},label),h('div',{class:'img'},pv,h('div',{class:'col'},up,path)))}
  if(type==='steps'){const box=h('div',{class:'steps'});x.steps=x.steps||[];
    const draw=()=>box.replaceChildren(...x.steps.map((s,i)=>h('div',{class:'srow'},
      h('select',{'aria-label':'الخدمة',onchange:e=>{s[0]=e.target.value;changed()}},...CT.services.map(sv=>h('option',{value:sv.id,selected:s[0]===sv.id},sv.t))),
      h('input',{'aria-label':'ماذا نفعل فيها',value:s[1]||'',oninput:e=>{s[1]=e.target.value;changed()}}),
      h('button',{class:'ib del',type:'button','aria-label':'حذف الخطوة',onclick:()=>{x.steps.splice(i,1);draw();changed()}},'×'))),
      h('button',{class:'btn sm',type:'button',onclick:()=>{x.steps.push([CT.services[0]?.id||'','']);draw();changed()}},'+ خطوة'));
    draw();return h('div',{class:'full'},h('label',null,label),box)}
  return h('div',null,h('label',{for:id},label),h('input',{id,value:x[k]||'',oninput:e=>{x[k]=e.target.value;changed()}}))}

/* ---------- method & values ---------- */
function viewMethod(v){
  const L1={key:'steps',title:'خطوات المنهج',label:x=>x.t,fields:[['t','الخطوة'],['d','الوصف','textarea']],blank:()=>({t:'خطوة جديدة',d:''})};
  const L2={key:'values',title:'القيم',label:x=>x.t,fields:[['t','القيمة'],['d','الوصف','textarea']],blank:()=>({t:'قيمة جديدة',d:''})};
  for(const L of [L1,L2]){v.append(header(L.title,L===L1?'الخطوات التي يمر بها الشريط الأحمر في قسم «منهجنا».':'البطاقات الداكنة أسفل المنهج.',L.key));viewList(L,v,true);v.append(h('div',{style:'height:36px'}))}}

/* ---------- start ---------- */
if(sb){
  if(SS.getItem('am-msg')){SS.removeItem('am-msg');say('انتهت الجلسة. اكتب بياناتك من جديد.')}
  if(!RECOVERY)sb.auth.getSession().then(async({data})=>{if(!data.session)return;if(expired())return endSession();enter()});
  /* a reset link opens only the new-password form, and asks for the code first when two-step is on */
  let recovering=false;
  sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY'&&!recovering){recovering=true;setTimeout(recover,0)}})}
async function recover(){startClock();
  const {data:fs}=await sb.auth.mfa.listFactors();
  if(fs?.totp.length&&!await secondStep())return;
  const np=h('input',{id:'np',type:'password',autocomplete:'new-password',placeholder:'١٢ حرفاً أو أكثر'});
  await step('كلمة مرور جديدة.','بعد الحفظ تُغلق كل الجلسات الأخرى لهذا الحساب.',[h('div',{class:'fld'},h('label',{for:'np'},'كلمة المرور الجديدة'),np)],'حفظ',async()=>{
    if(np.value.length<12){say('اختر كلمة مرور من ١٢ حرفاً أو أكثر.');return false}
    const {error}=await sb.auth.updateUser({password:np.value});
    if(error){console.error('[panel]',error);say('تعذّر التغيير. جرّب كلمة مرور أقوى ومختلفة عن السابقة.');return false}
    await sb.auth.signOut({scope:'others'});return true});
  enter()}

/* quiet dot field behind the gate */
const c=$('f'),x=c.getContext('2d');let W,H,m={x:-1e4,y:-1e4};
const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0)};
size();addEventListener('resize',size);addEventListener('pointermove',e=>{m.x=e.clientX;m.y=e.clientY});
const draw=()=>{if(c.hidden)return;x.clearRect(0,0,W,H);for(let y=14;y<H;y+=28)for(let i=14;i<W;i+=28){const d=Math.hypot(i-m.x,y-m.y),k=d<180?1-d/180:0;
  x.fillStyle=k>.55?`rgba(214,54,73,${.3+k*.6})`:`rgba(142,138,147,${.18+k*.4})`;x.beginPath();x.arc(i,y,1.2+k*1.8,0,6.283);x.fill()}requestAnimationFrame(draw)};
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)draw();
}
