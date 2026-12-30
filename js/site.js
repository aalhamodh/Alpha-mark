function AMboot(RAW){
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const RED=[214,54,73],STEEL=[142,138,147],IV=[250,248,245];

const E=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const esc=o=>Array.isArray(o)?o.map(esc):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,esc(v)])):typeof o==='string'?E(o):o;
const SRC=v=>{v=String(v||'');return /^https:\/\/[^\s"'<>()]+$/.test(v)||/^[\w\-./]+$/.test(v)&&!v.includes('..')?v:''};
const U=v=>{const t=document.createElement('textarea');t.innerHTML=v;return t.value};
const SHAPES=['brand','social','ads','code','ai','play','ui','print','screen','booth'];
const C=esc(RAW);
{const hl=document.querySelector('.hlead'),t=hl&&hl.textContent;if(t&&t.includes('|')){const i=t.indexOf('|');hl.innerHTML='<span class="hl1"></span><span class="hl2"></span>';hl.firstChild.textContent=t.slice(0,i).trim();hl.lastChild.textContent=t.slice(i+1).trim()}}
const S=C.services.map(x=>({...x,i:Array.isArray(x.i)?x.i:[],shape:SHAPES.includes(x.shape)?x.shape:'ui'}));


/* ===== hero field: ripples that double ===== */
const fc=document.getElementById('field'),fx=fc.getContext('2d');
const hero=document.querySelector('.hero');
let FW,FH,dots=[],rip=[],mouse={x:-1e4,y:-1e4},total=0,dpr=1;
const GAP=24;
function sizeField(){
  dpr=Math.min(devicePixelRatio||1,2);FW=hero.clientWidth;FH=hero.clientHeight;
  fc.width=FW*dpr;fc.height=FH*dpr;fx.setTransform(dpr,0,0,dpr,0,0);
  dots=[];for(let y=GAP/2;y<FH;y+=GAP)for(let x=GAP/2;x<FW;x+=GAP)dots.push({x,y,e:0});
}
const heroRO=new ResizeObserver(sizeField);heroRO.observe(hero);
function addRipple(x,y,gen){rip.push({x,y,r:0,gen,sp:false});total++;}
hero.addEventListener('pointermove',e=>{const b=hero.getBoundingClientRect();mouse.x=e.clientX-b.left;mouse.y=e.clientY-b.top});
hero.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-1e4});
hero.addEventListener('click',e=>{if(e.target.closest('a,button'))return;const b=hero.getBoundingClientRect();total=0;addRipple(e.clientX-b.left,e.clientY-b.top,0)});
const T0=performance.now();
function drawField(){
  fx.clearRect(0,0,FW,FH);
  const T=(performance.now()-T0)/1000,ocx=FW*.5,ocy=FH*.42,maxD=Math.hypot(FW,FH)*.6;
  for(const r of rip){r.r+=RM?6:3.2;
    if(!r.sp&&r.r>130&&r.gen<3){r.sp=true;for(let k=0;k<2;k++){const a=Math.random()*6.28;addRipple(r.x+Math.cos(a)*r.r,r.y+Math.sin(a)*r.r,r.gen+1)}}}
  rip=rip.filter(r=>r.r<420);
  for(const d of dots){
    for(const r of rip){const dd=Math.hypot(d.x-r.x,d.y-r.y);if(Math.abs(dd-r.r)<10)d.e=Math.max(d.e,1-r.r/460)}
    const mx=d.x-mouse.x,my=d.y-mouse.y,md=Math.hypot(mx,my),inf=md<150?(1-md/150):0;
    const ox=md>0?mx/md*inf*14:0,oy=md>0?my/md*inf*14:0;
    const e=d.e;d.e*=.94;
    const dd0=Math.hypot(d.x-ocx,d.y-ocy)/maxD;
    const ap=RM?1:Math.min(Math.max((T-.15-dd0*1.6)/.7,0),1),apE=1-Math.pow(1-ap,3);
    if(apE<=0)continue;
    const ph=RM?0:d.x*.011-d.y*.007-T*1.15,w=(Math.sin(ph)+1)/2,w2=Math.pow(w,12);
    const fade=1-Math.min(d.y/FH,1)*.45;
    const mixR=Math.min(e>.05?1:w2*.7,1);
    const c=[STEEL[0]+(RED[0]-STEEL[0])*mixR,STEEL[1]+(RED[1]-STEEL[1])*mixR,STEEL[2]+(RED[2]-STEEL[2])*mixR];
    const al=Math.min((.17+w*.12+w2*.26)*fade+inf*.4+e*.78,1)*apE;
    fx.fillStyle=`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${al})`;
    const s=(1.2+w*.6+w2*.8+inf*1.4+e*2.6)*(.4+.6*apE);
    const wy=RM?0:Math.sin(ph+1.2)*2.4;
    fx.beginPath();fx.arc(d.x+ox,d.y+oy+wy+(1-apE)*10,s,0,6.283);fx.fill();
  }
}
/* ===== services morph stage ===== */
const mc=document.getElementById('morph'),mx=mc.getContext('2d'),fig=mc.parentElement;
const N=760,P=[];let MW=1,MH=1,cur=0,auto=true,tSel=0;
for(let i=0;i<N;i++)P.push({x:Math.random(),y:Math.random(),tx:.5,ty:.5,vx:0,vy:0,c:0,tc:0,ph:Math.random()*6.28});
const off=document.createElement('canvas');off.width=off.height=240;const ox=off.getContext('2d');
const W='#fff',R='#f00';
const rr=(x,y,w,h,r)=>{ox.beginPath();ox.roundRect?ox.roundRect(x,y,w,h,r):ox.rect(x,y,w,h)};
const draws={
 brand(){ox.strokeStyle=W;ox.lineWidth=16;ox.beginPath();ox.arc(120,120,92,0,7);ox.stroke();ox.lineWidth=8;ox.beginPath();ox.arc(120,120,58,0,7);ox.stroke();ox.fillStyle=R;ox.beginPath();ox.arc(120,120,28,0,7);ox.fill()},
 social(){ox.strokeStyle=W;ox.lineWidth=14;rr(28,36,184,132,42);ox.stroke();ox.fillStyle=W;ox.beginPath();ox.moveTo(64,160);ox.lineTo(48,208);ox.lineTo(104,166);ox.fill();
   ox.fillStyle=R;ox.beginPath();ox.moveTo(120,138);ox.bezierCurveTo(60,100,86,58,120,84);ox.bezierCurveTo(154,58,180,100,120,138);ox.fill()},
 ads(){ox.fillStyle=W;[[30,150,30],[76,120,60],[122,96,84],[168,66,114]].forEach(([x,y,h])=>ox.fillRect(x,180-h+0,34,h));ox.fillRect(20,188,200,8);
   ox.strokeStyle=R;ox.lineWidth=12;ox.lineCap='round';ox.beginPath();ox.moveTo(30,120);ox.lineTo(92,84);ox.lineTo(130,100);ox.lineTo(196,40);ox.stroke();
   ox.fillStyle=R;ox.beginPath();ox.moveTo(212,24);ox.lineTo(206,64);ox.lineTo(172,40);ox.fill()},
 code(){ox.strokeStyle=W;ox.lineWidth=18;ox.lineCap='round';ox.lineJoin='round';ox.beginPath();ox.moveTo(80,64);ox.lineTo(28,120);ox.lineTo(80,176);ox.moveTo(160,64);ox.lineTo(212,120);ox.lineTo(160,176);ox.stroke();
   ox.strokeStyle=R;ox.beginPath();ox.moveTo(136,48);ox.lineTo(104,192);ox.stroke()},
 ai(){const L=[[40,[60,120,180]],[120,[40,95,145,200]],[200,[90,150]]];ox.strokeStyle=W;ox.lineWidth=4;
   for(let a=0;a<2;a++)for(const y1 of L[a][1])for(const y2 of L[a+1][1]){ox.beginPath();ox.moveTo(L[a][0],y1);ox.lineTo(L[a+1][0],y2);ox.stroke()}
   L.forEach(([x,ys],li)=>ys.forEach((y,k)=>{ox.fillStyle=(li===1&&k===1)||li===2&&k===0?R:W;ox.beginPath();ox.arc(x,y,15,0,7);ox.fill()}))},
 play(){ox.strokeStyle=W;ox.lineWidth=14;ox.beginPath();ox.arc(120,120,94,0,7);ox.stroke();ox.fillStyle=R;ox.beginPath();ox.moveTo(96,74);ox.lineTo(168,120);ox.lineTo(96,166);ox.fill()},
 ui(){ox.strokeStyle=W;ox.lineWidth=12;rr(20,34,200,172,20);ox.stroke();ox.fillStyle=W;ox.fillRect(20,70,200,8);
   ox.fillStyle=R;[46,68,90].forEach(x=>{ox.beginPath();ox.arc(x,52,7,0,7);ox.fill()});
   ox.fillStyle=W;ox.fillRect(40,96,72,90);ox.fillRect(128,96,72,12);ox.fillRect(128,122,52,12);ox.fillStyle=R;ox.fillRect(128,160,60,26)},
 print(){ox.strokeStyle=W;ox.lineWidth=10;rr(64,22,140,170,8);ox.stroke();rr(48,38,140,170,8);ox.stroke();ox.fillStyle='#000';ox.fillRect(36,54,140,170);
   ox.strokeStyle=W;rr(36,54,140,170,8);ox.stroke();
   ox.fillStyle=R;for(let y=0;y<6;y++)for(let x=0;x<5;x++){const r=2+(x+y)*1.1;ox.beginPath();ox.arc(58+x*24,78+y*24,Math.min(r,10),0,7);ox.fill()}},
 screen(){ox.strokeStyle=W;ox.lineWidth=14;rr(16,30,208,132,14);ox.stroke();ox.fillStyle=R;ox.fillRect(36,50,168,92);ox.fillStyle=W;ox.fillRect(110,162,20,36);ox.fillRect(66,198,108,12)},
 booth(){ox.strokeStyle=W;ox.lineWidth=8;ox.lineJoin='round';
   ox.beginPath();ox.moveTo(120,214);ox.lineTo(224,160);ox.lineTo(120,112);ox.lineTo(16,160);ox.closePath();ox.stroke();
   ox.fillStyle=W;ox.beginPath();ox.moveTo(16,160);ox.lineTo(16,58);ox.lineTo(120,10);ox.lineTo(120,112);ox.fill();
   ox.fillStyle='#000';ox.beginPath();ox.moveTo(28,150);ox.lineTo(28,70);ox.lineTo(108,34);ox.lineTo(108,116);ox.fill();
   ox.fillStyle=R;ox.beginPath();ox.moveTo(120,112);ox.lineTo(120,10);ox.lineTo(224,58);ox.lineTo(224,160);ox.fill();
   ox.fillStyle=W;ox.beginPath();ox.moveTo(92,186);ox.lineTo(150,156);ox.lineTo(150,130);ox.lineTo(92,160);ox.fill()}
};
const targets={};
for(const k in draws){ox.fillStyle='#000';ox.fillRect(0,0,240,240);ox.save();draws[k]();ox.restore();
  const im=ox.getImageData(0,0,240,240).data,pts=[];
  for(let y=0;y<240;y+=5)for(let x=0;x<240;x+=5){const i=(y*240+x)*4;if(im[i]>128)pts.push([x/240,y/240,im[i+1]<100?1:0])}
  for(let i=pts.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[pts[i],pts[j]]=[pts[j],pts[i]]}
  targets[k]=pts}
function setShape(k){const pts=targets[k];P.forEach((p,i)=>{if(i<pts.length){p.tx=pts[i][0];p.ty=pts[i][1];p.tc=pts[i][2];p.free=false}else{p.free=true;p.tc=0;const a=Math.random()*6.28,r=.62+Math.random()*.4;p.tx=.5+Math.cos(a)*r;p.ty=.5+Math.sin(a)*r*.8}})}
function sizeM(){dprM=Math.min(devicePixelRatio||1,2);MW=fig.clientWidth;MH=fig.clientHeight;mc.width=MW*dprM;mc.height=MH*dprM;mx.setTransform(dprM,0,0,dprM,0,0)}
let dprM=1;const mRO=new ResizeObserver(sizeM);mRO.observe(fig);
let mm={x:-1e4,y:-1e4};
fig.addEventListener('pointermove',e=>{const b=fig.getBoundingClientRect();mm.x=e.clientX-b.left;mm.y=e.clientY-b.top});
fig.addEventListener('pointerleave',()=>{mm.x=mm.y=-1e4});
fig.addEventListener('click',()=>{P.forEach(p=>{p.vx+=(Math.random()-.5)*.06;p.vy+=(Math.random()-.5)*.06})});
function drawM(t){
  mx.clearRect(0,0,MW,MH);const sz=Math.min(MW,MH)*.74,x0=(MW-sz)/2,y0=(MH-sz)/2+6;
  for(const p of P){
    const wob=p.free?.012:.0025;
    const tx=p.tx+Math.sin(t/900+p.ph)*wob,ty=p.ty+Math.cos(t/1100+p.ph)*wob;
    p.vx+=(tx-p.x)*.045;p.vy+=(ty-p.y)*.045;
    const px=x0+p.x*sz,py=y0+p.y*sz,dx=px-mm.x,dy=py-mm.y,d=Math.hypot(dx,dy);
    if(d<80&&d>0){p.vx+=dx/d*(1-d/80)*.012;p.vy+=dy/d*(1-d/80)*.012}
    p.vx*=.82;p.vy*=.82;p.x+=p.vx;p.y+=p.vy;p.c+=(p.tc-p.c)*.08;
    const c=p.c>.5?RED:(p.free?STEEL:IV),al=p.free?.28:.92;
    mx.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${al})`;
    mx.beginPath();mx.arc(px,py,p.free?1.4:2.3,0,6.283);mx.fill();
  }
}
/* method */
const stL=document.getElementById('stepsList'),stW=document.getElementById('steps');
stL.innerHTML=C.steps.map((x,k)=>`<div class="step"><small>${AR(k+1).padStart(2,'٠')}</small><h3>${x.t}</h3><p>${x.d}</p></div>`).join('');
if(innerWidth>700)stW.style.gridTemplateColumns=`repeat(${Math.max(C.steps.length,1)},minmax(0,1fr))`;
document.getElementById('valuesList').innerHTML=C.values.map(x=>`<div><h4>${x.t}</h4></div>`).join('');
const N2=k=>AR(k+1).padStart(2,'٠');
const PL=C.pillars||[];document.getElementById('pillars').innerHTML=PL.map((x,k)=>`<div class="pillar"><span class="dots" aria-hidden="true">${PL.map((_,j)=>`<i${j===k?' class="on"':''}></i>`).join('')}</span><b>${x.t}</b><p>${x.d}</p></div>`).join('');
(document.getElementById('whyList')||{}).innerHTML=(C.why||[]).map((x,k)=>`<div><small>${N2(k)}</small><h3>${x.t}</h3><p>${x.d}</p></div>`).join('');
const secL=document.getElementById('sectorsList'),secLead=document.querySelector('#sectors .lead'),SEC=C.sectors||[],secBase=secLead.innerHTML;secLead.setAttribute('aria-live','polite');
secL.innerHTML=SEC.map((x,k)=>`<button type="button" class="sbtn" aria-pressed="false" data-k="${k}"><small>${N2(k)}</small><span>${x.t}</span><i class="sx" aria-hidden="true"></i></button>`).join('');
let secT;const secSet=h=>{secLead.classList.add('swap');clearTimeout(secT);secT=setTimeout(()=>{secLead.innerHTML=h;secLead.classList.remove('swap')},RM?0:180)};
secL.addEventListener('click',e=>{const b=e.target.closest('.sbtn');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';
  secL.querySelectorAll('.sbtn').forEach(x=>x.setAttribute('aria-pressed',x===b&&on));
  secSet(on?`<b>${SEC[+b.dataset.k].t}:</b> ${SEC[+b.dataset.k].d}`:secBase)});
/* list */
const list=document.getElementById('list'),det=document.getElementById('detail');
let lastG='';
list.innerHTML=S.map((s,i)=>{const g=s.g!==lastG?`<div class="grp">${s.g}</div>`:'';lastG=s.g;return g+`<button class="svcbtn" role="tab" id="sv${i}" aria-selected="false" data-i="${i}"><em>${AR(i+1).padStart(2,'٠')}</em><span>${s.t}</span></button>`}).join('');
const btns=[...list.querySelectorAll('.svcbtn')];
function select(i,user){cur=i;tSel=performance.now();if(user)auto=false;setShape(S[i].shape);
  btns.forEach((b,k)=>b.setAttribute('aria-selected',k===i));
  const s=S[i];det.innerHTML=`<h3>${s.t}</h3><p>${s.d}</p><ul>${s.i.map(x=>`<li>${x}</li>`).join('')}</ul>`;
  document.getElementById('pn').textContent=`${AR(i+1)} / ${AR(S.length)}`;
  if(user&&innerWidth<=900)btns[i].scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}
list.addEventListener('click',e=>{const b=e.target.closest('.svcbtn');if(b)select(+b.dataset.i,true)});
list.addEventListener('keydown',e=>{const k={ArrowDown:1,ArrowLeft:1,ArrowUp:-1,ArrowRight:-1}[e.key];if(k){e.preventDefault();const n=(cur+k+S.length)%S.length;select(n,true);btns[n].focus()}});
let route=[];
select(0,false);
const pb=document.getElementById('pb');
/* visibility gating */
const vis={hero:true,stage:false};
const visIO=new IntersectionObserver(es=>es.forEach(e=>vis[e.target===hero?'hero':'stage']=e.isIntersecting));
visIO.observe(hero);visIO.observe(fig);
function loop(t){
  if(vis.hero)drawField();
  if(vis.stage){drawM(t);
    const el=t-tSel;pb.style.width=auto?Math.min(el/4200*100,100)+'%':'100%';
    if(auto&&el>4200){const k=route.indexOf(cur);select(route.length?route[(k+1)%route.length]:(cur+1)%S.length,false)}}
  requestAnimationFrame(loop)}
requestAnimationFrame(loop);
setTimeout(()=>{if(FW){total=0;addRipple(FW*.3,FH*.42,0)}},700);

/* reveal + track */
const steps=document.getElementById('steps');
addEventListener('scroll',()=>{const b=steps.getBoundingClientRect(),p=Math.min(Math.max((innerHeight*.85-b.top)/(b.height+innerHeight*.35),0),1);steps.style.setProperty('--p',p.toFixed(3))},{passive:true});

/* contact form */
const fSvc=document.getElementById('fSvc'),F={n:document.getElementById('fName'),o:document.getElementById('fOrg'),p:document.getElementById('fPhone'),s:fSvc,g:document.getElementById('fGoal')};
fSvc.innerHTML='<option value="">اختر الخدمة</option>'+S.map((s,i)=>`<option value="${i}">${s.t}</option>`).join('')+'<option value="x">أكثر من خدمة</option>';
const note=document.getElementById('sendNote'),sendB=document.getElementById('send'),wa=document.getElementById('wa'),hp=document.getElementById('fSite');
const CFG=window.AM_CONFIG||{},LIVE=!!(CFG.url&&CFG.anonKey);
const val=()=>({n:F.n.value.trim(),o:F.o.value.trim(),p:F.p.value.trim(),s:fSvc.value===''?'':fSvc.value==='x'?'أكثر من خدمة':U(S[+fSvc.value].t),g:F.g.value.trim()});
const msg=v=>`طلب عرض سعر — ألفا مارك\nالاسم: ${v.n||'—'}${v.o?'\nالجهة: '+v.o:''}${v.p?'\nالجوال: '+v.p:''}${v.s?'\nالخدمة: '+v.s:''}${v.g?'\n\nتفاصيل المشروع:\n'+v.g:''}`;
const syncWa=()=>{wa.href='https://wa.me/966597971286?text='+encodeURIComponent(msg(val()))};
Object.values(F).forEach(f=>f.addEventListener('input',()=>{syncWa();if(f.getAttribute('aria-invalid')){f.removeAttribute('aria-invalid');const e=document.getElementById(f===F.n?'eName':'ePhone');if(e)e.textContent=''}}));
fSvc.addEventListener('change',syncWa);syncWa();
const check=v=>{let ok=true;const set=(f,e,t)=>{document.getElementById(e).textContent=t;t?f.setAttribute('aria-invalid','true'):f.removeAttribute('aria-invalid');if(t)ok=false};
  set(F.n,'eName',v.n?'':'اكتب اسمك.');set(F.p,'ePhone',/^[+\d\s\-()]{9,20}$/.test(v.p)?'':'اكتب رقم جوال صحيحاً.');
  if(!ok)(v.n?F.p:F.n).focus();return ok};
if(!LIVE){sendB.hidden=true;wa.classList.add('solid')}
document.getElementById('form').addEventListener('submit',async e=>{e.preventDefault();if(!LIVE||hp.value)return;const v=val();if(!check(v))return;
  sendB.disabled=true;note.className='note';note.textContent='جارٍ الإرسال…';
  try{const r=await fetch(CFG.url.replace(/\/$/,'')+'/rest/v1/requests',{method:'POST',headers:{apikey:CFG.anonKey,Authorization:'Bearer '+CFG.anonKey,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify({name:v.n.slice(0,120),org:v.o.slice(0,160),contact:v.p.slice(0,160),goal:v.g.slice(0,2000),services:v.s?[v.s]:[]})});
    if(!r.ok)throw 0;note.className='note ok';note.textContent=U(C.texts['contact.thanks']||'شكراً لك، وصلنا طلبك وبنتواصل معك قريباً.');sendB.textContent='تم الإرسال'}
  catch(err){note.textContent='تعذّر الإرسال الآن. أرسل طلبك عبر واتساب، أو حاول بعد قليل.';sendB.disabled=false}});
/* goal route */
const GO=C.goals.map(g=>({t:g.t,r:(g.steps||[]).map(([id,v])=>[S.findIndex(x=>x.id===id),v]).filter(x=>x[0]>=0)})).filter(g=>g.r.length);
const goals=document.getElementById('goals'),path=document.getElementById('path');let gi=-1;
if(goals){
goals.innerHTML=GO.map((g,i)=>`<button type="button" class="goal" data-g="${i}" aria-pressed="false">${g.t}</button>`).join('');
function pickGoal(i){gi=i;const g=GO[i];route=g.r.map(x=>x[0]);
  goals.querySelectorAll('.goal').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  path.classList.remove('on');path.style.setProperty('--n',g.r.length);
  path.innerHTML='<i class="ln"></i>'+g.r.map(([s,v],k)=>`<button type="button" class="node" data-s="${s}" style="transition-delay:${RM?0:.25+k*.22}s"><small>الخطوة ${AR(k+1)}</small><b>${S[s].t}</b><span>${v}</span></button>`).join('');
  requestAnimationFrame(()=>requestAnimationFrame(()=>path.classList.add('on')));
  btns.forEach((b,k)=>b.classList.toggle('rec',route.includes(k)));
  auto=true;select(route[0],false)}
goals.addEventListener('click',e=>{const b=e.target.closest('.goal');if(b)pickGoal(+b.dataset.g)});
path.addEventListener('click',e=>{const b=e.target.closest('.node');if(!b)return;select(+b.dataset.s,true);document.getElementById('services').scrollIntoView({behavior:RM?'auto':'smooth'})});
pickGoal(0);}

/* clients: logos assemble from dots */
const CL=RAW.clients.map(c=>[SRC(c.img),E(c.name)]).filter(c=>c[0]);
const logos=document.getElementById('logos');

logos.innerHTML=CL.map(([k,n])=>`<div class="lg"><canvas aria-hidden="true"></canvas><img src="${E(k)}" alt="${n}" loading="lazy"${/^https:/.test(k)?' crossorigin="anonymous"':''}><span>${n}</span></div>`).join('')+'<a class="lg-cta" href="#contact"><span><small>شراكة</small><b>كن شريكنا القادم</b></span><span class="go" aria-hidden="true">←</span></a>';
function assemble(tile){
  const img=tile.querySelector('img'),cv=tile.querySelector('canvas'),cx=cv.getContext('2d');
  const go=()=>{
    const W=tile.clientWidth,H=tile.clientHeight,d=Math.min(devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
    const pad=parseFloat(getComputedStyle(tile).paddingTop)||20,bw=W-pad*2,bh=H-pad*2,sc=Math.min(bw/img.naturalWidth,bh/img.naturalHeight);
    const iw=img.naturalWidth*sc,ih=img.naturalHeight*sc,ix=(W-iw)/2,iy=(H-ih)/2;
    const o=document.createElement('canvas');o.width=W;o.height=H;const oc=o.getContext('2d');oc.drawImage(img,ix,iy,iw,ih);
    let px;try{px=oc.getImageData(0,0,W,H).data}catch(e){tile.classList.add('done');return}
    const st=Math.max(3,Math.round(Math.sqrt(iw*ih/1100))),pts=[];
    for(let y=0;y<H;y+=st)for(let x=0;x<W;x+=st){if(px[(y*W+x)*4+3]>110)pts.push({tx:x,ty:y,x:W/2+(Math.random()-.5)*W*1.4,y:H/2+(Math.random()-.5)*H*1.4,r:Math.random()<.12})}
    if(RM||!pts.length){tile.classList.add('done');return}
    const t0=performance.now();
    const step=t=>{const k=Math.min((t-t0)/1300,1),e=1-Math.pow(1-k,3);cx.clearRect(0,0,W,H);
      for(const p of pts){cx.fillStyle=p.r?'#D63649':'#45424C';cx.beginPath();cx.arc(p.x+(p.tx-p.x)*e,p.y+(p.ty-p.y)*e,st*.32,0,6.283);cx.fill()}
      if(k<1)requestAnimationFrame(step);else setTimeout(()=>tile.classList.add('done'),250)};
    requestAnimationFrame(step)};
  img.complete&&img.naturalWidth?go():img.addEventListener('load',go,{once:true});
  img.addEventListener('error',()=>tile.classList.add('done'),{once:true});
  img.loading='eager'}
const lgIO=new IntersectionObserver(es=>es.forEach((e,i)=>{if(e.isIntersecting){lgIO.unobserve(e.target);setTimeout(()=>assemble(e.target),i*90)}}),{threshold:.35});
logos.querySelectorAll('.lg').forEach(t=>lgIO.observe(t));

/* snow over the logo */
(()=>{const cv=document.getElementById('snow');if(!cv||RM)return;const brand=cv.parentElement,logo=brand.querySelector('img'),cx=cv.getContext('2d');
  let W=0,H=0,dp=1,mask=null,mw=0,lx=0,ly=0,fl=[],st=[],px=-1e4,py=-1e4,gust=0,run=true;
  const fit=()=>{dp=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dp;cv.height=H*dp;cx.setTransform(dp,0,0,dp,0,0);
    const lb=logo.getBoundingClientRect(),cb=cv.getBoundingClientRect();lx=lb.left-cb.left;ly=lb.top-cb.top;mw=Math.round(lb.width);const mh=Math.round(lb.height);
    if(!mw||!mh||!logo.naturalWidth){mask=null;return}const o=document.createElement('canvas');o.width=mw;o.height=mh;const oc=o.getContext('2d');oc.drawImage(logo,0,0,mw,mh);
    try{const d=oc.getImageData(0,0,mw,mh).data;mask=new Uint8Array(mw*mh);for(let i=0;i<mw*mh;i++)mask[i]=d[i*4+3]>140?1:0;mask.h=mh}catch(e){mask=null}};
  const solid=(x,y)=>{if(!mask)return false;const a=Math.round(x-lx),b=Math.round(y-ly);return a>=0&&b>=0&&a<mw&&b<mask.h&&mask[b*mw+a]===1};
  const spawn=top=>({x:Math.random()*W,y:top?-4:Math.random()*H,r:.6+Math.random()*1.5,vy:.25+Math.random()*.45,ph:Math.random()*6.28,vx:0});
  const ro=new ResizeObserver(fit);ro.observe(brand);logo.complete?fit():logo.addEventListener('load',fit,{once:true});
  for(let i=0;i<46;i++)fl.push(spawn(false));
  const hdr=document.getElementById('hdr');
  hdr.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();px=e.clientX-b.left;py=e.clientY-b.top});
  hdr.addEventListener('pointerleave',()=>{px=py=-1e4});
  brand.addEventListener('pointerenter',()=>{gust=1});
  new IntersectionObserver(es=>{run=es[0].isIntersecting}).observe(brand);
  let t0=0;const tick=t=>{requestAnimationFrame(tick);if(!run||!W)return;const dt=Math.min((t-(t0||t))/16.7,3);t0=t;cx.clearRect(0,0,W,H);gust*=.97;
    for(const f of fl){f.ph+=.02*dt;const dx=f.x-px,dy=f.y-py,d=Math.hypot(dx,dy);
      if(d<46&&d>0){f.vx+=dx/d*.35*(1-d/46)*dt;f.y+=dy/d*.6*(1-d/46)*dt}
      f.vx*=.95;f.x+=(Math.sin(f.ph)*.25+f.vx+gust*.6)*dt;f.y+=f.vy*(1+gust*.8)*dt;
      if(solid(f.x,f.y+f.r)&&Math.random()<.55){st.push({x:f.x,y:f.y,r:f.r,l:1});Object.assign(f,spawn(true));continue}
      if(f.y>H+4||f.x<-6||f.x>W+6)Object.assign(f,spawn(true));
      const a=Math.min(1,(H-f.y)/18)*.85;cx.fillStyle=`rgba(250,248,245,${Math.max(a,0)})`;cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill()}
    if(st.length>140)st.splice(0,st.length-140);
    for(let i=st.length-1;i>=0;i--){const s=st[i];s.l-=.0022*dt;const near=Math.hypot(s.x-px,s.y-py)<30;if(near)s.l-=.05*dt;if(s.l<=0){st.splice(i,1);continue}
      cx.fillStyle=`rgba(255,255,255,${(s.l*.95).toFixed(3)})`;cx.beginPath();cx.arc(s.x,s.y,s.r*.9+.3,0,6.283);cx.fill()}};
  requestAnimationFrame(tick)})();

/* works */
const WK=RAW.works.map(w=>({k:E(w.k),t:E(w.t),d:E(w.d),src:E(SRC(w.img)),p:!!w.p,u:/^works\/[\w\-]+\/$/.test(w.u||'')?w.u:''}));
const TAG='<span class="tag">تصور مقترح</span>';
const wgrid=document.getElementById('wgrid');
wgrid.innerHTML=WK.map((w,i)=>`<div class="wc${i?'':' on'}" data-i="${i}" role="button" tabindex="0" aria-expanded="${!i}"><img src="${w.src}" alt="${w.k}: ${w.t}" loading="lazy">${w.p?TAG:''}<span class="num">${AR(String(i+1).padStart(2,'0'))}</span><span class="side"><span>${w.t}</span><i aria-hidden="true">+</i></span><span class="cap"><div><small>${w.k}</small><h3>${w.t}</h3><p>${w.d}</p>${w.u?`<a class="btn solid" href="${w.u}">شاهد المشروع كاملاً</a>`:''}</div></span></div>`).join('');
const dlg=document.getElementById('wdlg'),wb=document.getElementById('wdBody');let lastWc=null;
const closeW=()=>{dlg.classList.remove('open');setTimeout(()=>{dlg.hidden=true},RM?0:200);document.documentElement.style.overflow='';lastWc&&lastWc.focus()};
const openW=c=>{if(c.classList.contains('on'))return;wgrid.querySelectorAll('.wc').forEach(x=>{const on=x===c;x.classList.toggle('on',on);x.setAttribute('aria-expanded',on)});
  if(innerWidth<=760)setTimeout(()=>c.scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'}),320)};
wgrid.addEventListener('click',e=>{if(e.target.closest('a'))return;const c=e.target.closest('.wc');c&&openW(c)});
wgrid.addEventListener('keydown',e=>{const c=e.target.closest('.wc');if(c&&(e.key==='Enter'||e.key===' ')&&e.target===c){e.preventDefault();openW(c)}});
document.getElementById('wx').addEventListener('click',closeW);
dlg.addEventListener('click',e=>{if(e.target===dlg)closeW()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.hidden)closeW()});
document.getElementById('toBrief')&&document.getElementById('toBrief').addEventListener('click',()=>{fSvc.value=route.length>1?'x':String(route[0]);if(!F.g.value.trim())F.g.value=U(GO[gi].t)+'.\nالخدمات: '+route.map(i=>U(S[i].t)).join('، ');syncWa();document.getElementById('contact').scrollIntoView({behavior:RM?'auto':'smooth'})});
}
AMload(AMboot);
