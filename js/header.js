/* header, menu, active section */
(function(){
const hdr=document.getElementById('hdr'),mb=document.getElementById('menuBtn'),sn=document.getElementById('sheetnav');
const onS=()=>hdr.classList.toggle('scrolled',scrollY>24);onS();addEventListener('scroll',onS,{passive:true});
const setM=o=>{mb.setAttribute('aria-expanded',o);sn.classList.toggle('open',o);document.documentElement.style.overflow=o?'hidden':'';mb.setAttribute('aria-label',o?'إغلاق القائمة':'القائمة')};
mb.addEventListener('click',()=>setM(mb.getAttribute('aria-expanded')!=='true'));
sn.addEventListener('click',e=>{if(e.target.closest('a'))setM(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&sn.classList.contains('open')){setM(false);mb.focus()}});
addEventListener('resize',()=>{if(innerWidth>900&&sn.classList.contains('open'))setM(false)});
const links=[...document.querySelectorAll('nav.main a[href^="#"]:not(.btn)')];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+e.target.id))}}),{rootMargin:'-45% 0px -50% 0px'});
['top','about','services','sectors','works','contact'].forEach(id=>{const s=document.getElementById(id);s&&io.observe(s)});
requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add('ready')));
})();
