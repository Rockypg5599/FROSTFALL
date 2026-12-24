// scenes/fx.js — fireworks
export function createFx(canvas) {
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.innerWidth < 768;
  let rockets = [];
  let particles = [];
  let autoTimer = 0;
  let auto = false;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio||1,2);
    canvas.width = window.innerWidth*dpr;
    canvas.height = window.innerHeight*dpr;
    canvas.style.width = window.innerWidth+'px';
    canvas.style.height = window.innerHeight+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize();
  window.addEventListener('resize', resize);

  function launch(x, y) {
    if (reduced) return;
    const sx = x ?? (Math.random()*window.innerWidth*0.6 + window.innerWidth*0.2);
    const sy = window.innerHeight;
    const tx = x ?? sx;
    const ty = y ?? (Math.random()*window.innerHeight*0.4 + 40);
    rockets.push({ x:sx, y:sy, tx, ty, vx:(tx-sx)*0.02, vy:-8 - Math.random()*3, exploded:false, hue: Math.random()*360 });
  }
  function explode(r) {
    const count = mobile ? 40 : (60 + Math.floor(Math.random()*30));
    for (let i=0;i<count;i++){
      const a = (Math.PI*2*i)/count + Math.random()*0.2;
      const sp = 2 + Math.random()*4;
      particles.push({ x:r.x, y:r.y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, life:1, decay:0.012+Math.random()*0.01, hue:r.hue, size:2+Math.random()*2 });
    }
  }
  canvas.addEventListener('click', (e) => launch(e.clientX, e.clientY));
  canvas.addEventListener('pointerdown', (e) => launch(e.clientX, e.clientY));

  function setAuto(on){ auto = on; }
  function update(dt) {
    if (reduced) return;
    if (auto) { autoTimer += dt; if (autoTimer > 1200){ autoTimer=0; launch(); } }
    for (let i=rockets.length-1;i>=0;i--){
      const r = rockets[i];
      r.x += r.vx; r.y += r.vy; r.vy += 0.15;
      if (!r.exploded && (r.vy >= 0 || r.y <= r.ty)) { r.exploded = true; explode(r); rockets.splice(i,1); }
    }
    for (let i=particles.length-1;i>=0;i--){
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.vx *= 0.98;
      p.life -= p.decay;
      if (p.life <= 0) particles.splice(i,1);
    }
  }
  function draw() {
    ctx.clearRect(0,0,window.innerWidth,window.innerHeight);
    if (reduced) return;
    for (const r of rockets){ ctx.fillStyle = `hsl(${r.hue},100%,70%)`; ctx.beginPath(); ctx.arc(r.x,r.y,3,0,Math.PI*2); ctx.fill(); }
    for (const p of particles){
      ctx.globalAlpha = Math.max(0,p.life);
      ctx.fillStyle = `hsl(${p.hue},100%,60%)`;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  return { update, draw, launch, setAuto };
}