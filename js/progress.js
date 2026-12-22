/* scroll progress */
(function(){const r=document.documentElement;let q=0;const u=()=>{q=0;const m=r.scrollHeight-innerHeight;r.style.setProperty('--sp',m>0?Math.min(1,Math.max(0,scrollY/m)).toFixed(4):0)};
addEventListener('scroll',()=>{if(!q){q=1;requestAnimationFrame(u)}},{passive:true});addEventListener('resize',u);u()})();
