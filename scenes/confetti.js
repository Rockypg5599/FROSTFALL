let canvas, ctx, particles=[], active=false, raf=null;
function ensure() {
  if (canvas) return;
  canvas = document.createElement('canvas');
  canvas.id='confetti-canvas';
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
  document.body.appendChild(canvas);
  ctx = canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize);
}
function resize(){ if(canvas){ canvas.width=innerWidth*devicePixelRatio; canvas.height=innerHeight*devicePixelRatio; ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);} }
const COLORS=['#ff2d55','#ffd60a','#34c759','#0a84ff','#bf5af2','#ff9f0a','#ffffff'];
const shapes=['rect','circle','tri'];
function spawn(opts){
  const n = opts.particleCount||180;
  const mobile = matchMedia('(max-width:768px)').matches;
  const count = mobile ? Math.round(n/2) : n;
  for(let i=0;i<count;i++){
    const angle = (opts.angle||90) * Math.PI/180 + (Math.random()-0.5)* (opts.spread||70)*Math.PI/180;
    const v = (opts.startVelocity||45)*(0.6+Math.random()*0.4);
    particles.push({
      x: (opts.origin?.x??0.5)*innerWidth,
      y: (opts.origin?.y??0.6)*innerHeight,
      vx: Math.cos(angle)*v*0.5,
      vy: -Math.sin(angle)*v,
      g: opts.gravity||0.8,
      decay: opts.decay||0.92,
      life: opts.ticks||200,
      maxLife: opts.ticks||200,
      color: COLORS[Math.floor(Math.random()*COLORS.length)],
      shape: shapes[Math.random()<0.6?0:Math.random()<0.83?1:2],
      size: 4+Math.random()*6,
      rot: Math.random()*Math.PI*2,
      vr: (Math.random()-0.5)*0.3,
    });
  }
  if(!active){ active=true; loop(); }
}
function loop(){
  ctx.clearRect(0,0,innerWidth,innerHeight);
  let alive=0;
  for(const p of particles){
    if(p.life<=0) continue;
    p.vx*=p.decay; p.vy=p.vy*p.decay + p.g*0.5;
    p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr; p.life--;
    const a=p.life/p.maxLife;
    ctx.globalAlpha=a;
    ctx.fillStyle=p.color;
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot);
    if(p.shape==='rect') ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);
    else if(p.shape==='circle'){ ctx.beginPath(); ctx.arc(0,0,p.size/2,0,Math.PI*2); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(0,-p.size/2); ctx.lineTo(p.size/2,p.size/2); ctx.lineTo(-p.size/2,p.size/2); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    alive++;
  }
  ctx.globalAlpha=1;
  if(alive>0) raf=requestAnimationFrame(loop);
  else { active=false; if(canvas){ canvas.remove(); canvas=null; ctx=null; } }
}
export function fireConfetti(opts={}){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ensure(); spawn(opts);
}
export function fireConfettiSide(){
  fireConfetti({particleCount:120,origin:{x:0.1,y:0.6},angle:60,spread:55});
  setTimeout(()=>fireConfetti({particleCount:120,origin:{x:0.9,y:0.6},angle:120,spread:55}),150);
}
