// utils/confetti.js
export function fireConfetti(opts = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    // static sparkle burst CSS-only
    const el = document.createElement('div');
    el.className = 'sparkle-burst';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1200);
    return;
  }
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio||1,2);
  canvas.width = window.innerWidth*dpr; canvas.height = window.innerHeight*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const mobile = window.innerWidth < 768;
  const count = opts.particleCount ?? (mobile ? 90 : 180);
  const particles = [];
  const colors = opts.colors || ['#f43f5e','#f59e0b','#10b981','#3b82f6','#a855f7','#ffffff'];
  function burst(originX, originY, angle, spread) {
    for (let i=0;i<count;i++){
      const a = angle + (Math.random()-0.5)*spread;
      const sp = 4 + Math.random()*6;
      particles.push({ x:originX, y:originY, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, life:1, decay:0.008+Math.random()*0.006, color: colors[Math.floor(Math.random()*colors.length)], size:4+Math.random()*4, rot:Math.random()*Math.PI*2, vr:(Math.random()-0.5)*0.2 });
    }
  }
  const origin = opts.origin || { x:0.5, y:0.4 };
  const ox = origin.x*window.innerWidth, oy = origin.y*window.innerHeight;
  burst(ox, oy, -Math.PI/2, Math.PI/3);
  if (opts.sideCannons) {
    burst(0, window.innerHeight, Math.PI/4, Math.PI/6);
    burst(window.innerWidth, window.innerHeight, (3*Math.PI)/4, Math.PI/6);
  }
  let active = particles.length;
  let idle = 0;
  function frame() {
    ctx.clearRect(0,0,window.innerWidth,window.innerHeight);
    let alive = 0;
    for (const p of particles) {
      if (p.life <= 0) continue;
      p.x += p.vx; p.y += p.vy; p.vy += opts.gravity ?? 0.35; p.vx *= 0.99;
      p.life -= p.decay; p.rot += p.vr;
      alive++;
      ctx.globalAlpha = Math.max(0,p.life);
      ctx.fillStyle = p.color;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*0.6); ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (alive === 0) {
      idle += 16;
      if (idle > 500) { canvas.remove(); return; }
    } else { idle = 0; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}