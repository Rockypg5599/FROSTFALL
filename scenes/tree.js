// Canvas Christmas tree scene
export function initTree(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx) { renderSVGFallback(canvas); return null; }

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0;
  function resize() {
    w = canvas.clientWidth || window.innerWidth;
    h = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ornaments
  const ornaments = [];
  for (let i = 0; i < 12; i++) {
    ornaments.push({ x: 0, y: 0, r: 6 + Math.random()*4, color: ['#c41e3a','#ffd700','#1e90ff','#ff69b4','#00ced1','#ffa500'][i%6], phase: Math.random()*Math.PI*2, label: 'Ornament ' + (i+1) });
  }

  // snowflakes dropped on shake
  const flakes = [];

  let hover = null;
  let shake = 0;
  let starAngle = 0;
  let last = performance.now();

  function layout() {
    const cx = w/2;
    const baseY = h*0.85;
    const treeH = Math.min(h*0.6, w*0.8);
    // trunk
    // foliage triangles layers
    ornaments.forEach((o, i) => {
      const layer = Math.floor(i/4);
      const t = (i%4)/4;
      const y = baseY - treeH*(0.25 + layer*0.22 + t*0.05);
      const halfW = treeH*0.15*(layer+1);
      o.x = cx + (Math.random()*2-1)*halfW*0.7;
      o.y = y;
    });
  }
  layout();
  window.addEventListener('resize', layout);

  function drawTrunk() {
    const cx = w/2;
    const baseY = h*0.85;
    const treeH = Math.min(h*0.6, w*0.8);
    const grad = ctx.createLinearGradient(cx-12, baseY-treeH*0.15, cx+12, baseY);
    grad.addColorStop(0, '#4a2c17');
    grad.addColorStop(1, '#2b1810');
    ctx.fillStyle = grad;
    ctx.fillRect(cx-14, baseY-treeH*0.15, 28, treeH*0.15);
  }

  function drawFoliage() {
    const cx = w/2;
    const baseY = h*0.85;
    const treeH = Math.min(h*0.6, w*0.8);
    for (let layer = 0; layer < 3; layer++) {
      const topY = baseY - treeH*(0.15 + layer*0.28);
      const botY = baseY - treeH*(layer*0.28);
      const half = treeH*0.18*(layer+1.2);
      const grad = ctx.createRadialGradient(cx, (topY+botY)/2, 0, cx, (topY+botY)/2, half);
      grad.addColorStop(0, '#2e8b57');
      grad.addColorStop(0.6, '#0b6623');
      grad.addColorStop(1, '#145214');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx-half, botY);
      ctx.lineTo(cx+half, botY);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawOrnaments(ts) {
    ornaments.forEach((o) => {
      const glow = hover === o ? 1.8 : 1;
      ctx.save();
      ctx.shadowColor = o.color;
      ctx.shadowBlur = 12*glow;
      ctx.fillStyle = o.color;
      ctx.beginPath();
      ctx.arc(o.x, o.y + shake*Math.sin(ts/50+o.phase)*0.5, o.r, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
      // blink light
      const alpha = 0.4 + 0.6*Math.abs(Math.sin(ts/600 + o.phase));
      ctx.fillStyle = `rgba(255,255,200,${alpha})`;
      ctx.beginPath();
      ctx.arc(o.x+o.r*0.3, o.y-2, 2, 0, Math.PI*2);
      ctx.fill();
    });
  }

  function drawStar(ts) {
    const cx = w/2;
    const baseY = h*0.85;
    const treeH = Math.min(h*0.6, w*0.8);
    const y = baseY - treeH*0.92;
    const scale = 1 + 0.08*Math.sin(ts/400);
    starAngle += reduced ? 0 : 0.0087; // 0.5 deg/s
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(starAngle);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#ffd700';
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i*Math.PI)/5 - Math.PI/2;
      const r = i%2===0 ? 14 : 6;
      const x = Math.cos(a)*r;
      const y2 = Math.sin(a)*r;
      if (i===0) ctx.moveTo(x,y2); else ctx.lineTo(x,y2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFlakes() {
    flakes.forEach((f) => {
      f.y += f.vy; f.x += f.vx; f.life -= 1;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI*2);
      ctx.fill();
    });
    for (let i = flakes.length-1; i>=0; i--) if (flakes[i].life<=0) flakes.splice(i,1);
  }

  function hitTest(x,y) {
    for (const o of ornaments) {
      if (Math.hypot(x-o.x, y-o.y) < o.r+8) return o;
    }
    return null;
  }

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    hover = hitTest(e.clientX-r.left, e.clientY-r.top);
    canvas.style.cursor = hover ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const o = hitTest(e.clientX-r.left, e.clientY-r.top);
    if (o) {
      // glow intensify handled by hover; show tooltip via title
      canvas.title = o.label;
    } else {
      // shake
      shake = 1;
      const cx = w/2, baseY = h*0.85;
      for (let i=0;i<3;i++) flakes.push({ x: cx+(Math.random()*40-20), y: baseY-200, vx: Math.random()*2-1, vy: 2+Math.random()*2, r: 2+Math.random()*2, life: 60 });
      setTimeout(()=>{ shake=0; }, 300);
    }
  });

  function frame(ts) {
    const dt = ts-last; last=ts;
    ctx.clearRect(0,0,w,h);
    if (shake>0) shake *= 0.9;
    drawTrunk();
    drawFoliage();
    drawOrnaments(ts);
    drawStar(ts);
    drawFlakes();
    if (!reduced) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // expose tooltip element? simple
  return { canvas };
}

function renderSVGFallback(canvas) {
  const parent = canvas.parentNode;
  const svg = document.createElement('div');
  svg.innerHTML = `<svg viewBox="0 0 200 260" width="100%" height="100%" aria-label="Christmas tree">
    <rect x="90" y="220" width="20" height="30" fill="#4a2c17"/>
    <polygon points="100,40 40,180 160,180" fill="#0b6623"/>
    <polygon points="100,80 55,195 145,195" fill="#2e8b57"/>
    <polygon points="100,120 70,210 130,210" fill="#145214"/>
    <circle cx="80" cy="150" r="6" fill="#c41e3a"/><circle cx="120" cy="160" r="6" fill="#ffd700"/>
    <polygon points="100,20 94,38 112,28 88,28 106,38" fill="#ffd700"/>
  </svg>`;
  parent.replaceChild(svg, canvas);
}
