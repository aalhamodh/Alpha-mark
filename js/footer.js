/* footer: dots rise slowly from the bottom */
(function(){
const f=document.querySelector('footer'),c=document.getElementById('fdots');if(!f||!c)return;
const x=c.getContext('2d'),RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL=['214,54,73','142,138,147','250,248,245'];let W=0,H=0,P=[],on=false,last=0;
const mk=(y)=>({x:Math.random()*W,y:y??H+Math.random()*40,r:.8+Math.random()*2.2,v:.12+Math.random()*.32,sw:Math.random()*6.28,ss:.004+Math.random()*.008,a:.25+Math.random()*.6,c:Math.random()<.32?0:Math.random()<.6?1:2});
function size(){const d=Math.min(devicePixelRatio||1,2);W=f.clientWidth;H=f.clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);const n=Math.round(W*H/9000);P=Array.from({length:n},()=>mk(Math.random()*H));if(RM)draw(0)}
function draw(dt){x.clearRect(0,0,W,H);
  for(const p of P){if(!RM){p.y-=p.v*dt;p.sw+=p.ss*dt;if(p.y<-10)Object.assign(p,mk())}
    const px=p.x+Math.sin(p.sw)*8,t=Math.max(0,Math.min(1,p.y/H)),al=p.a*Math.min(1,t*1.6)*Math.min(1,(1-t)*6+.2);
    x.fillStyle=`rgba(${COL[p.c]},${al.toFixed(3)})`;x.beginPath();x.arc(px,p.y,p.r,0,6.283);x.fill()}}
function loop(t){if(!on)return;const dt=last?Math.min((t-last)/16.7,3):1;last=t;draw(dt);requestAnimationFrame(loop)}
const fRO=new ResizeObserver(size);fRO.observe(f);
if(!RM){const fIO=new IntersectionObserver(es=>es.forEach(e=>{on=e.isIntersecting;if(on){last=0;requestAnimationFrame(loop)}}));fIO.observe(f)}
})();
