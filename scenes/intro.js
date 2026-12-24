export function initIntro(container, onDone) {
  const overlay = document.getElementById('intro-overlay');
  if (!overlay) { onDone && onDone(); return; }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // starfield canvas injected
  const canvas = document.createElement('canvas');
  canvas.id = 'intro-starfield';
  canvas.style.position = 'absolute';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.zIndex = '0';
  overlay.style.position = 'fixed';
  overlay.insertBefore(canvas, overlay.firstChild);

  const ctx = canvas.getContext('2d');
  let w=0,h=0,dpr=Math.min(window.devicePixelRatio||1,2);
  function resize(){ w=canvas.clientWidth||window.innerWidth; h=canvas.clientHeight||window.innerHeight; canvas.width=Math.floor(w*dpr); canvas.height=Math.floor(h*dpr); ctx.setTransform(dpr,0,0,dpr,0,0); }
  resize(); window.addEventListener('resize', resize);

  const stars = Array.from({length:120}, ()=>({ x:Math.random()*w, y:Math.random()*h, r:Math.random()*1.5+0.5, tw:Math.random()*Math.PI*2 }));

  // staggered title letters
  const card = overlay.querySelector('.intro-card');
  const h1 = card.querySelector('h1');
  const text = h1.textContent;
  h1.textContent = '';
  [...text].forEach((ch, i) => {
    const span = document.createElement('span');
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    span.style.display = 'inline-block';
    span.style.opacity = '0';
    span.style.transform = 'translateY(20px)';
    span.style.transition = `opacity 400ms ease ${i*60}ms, transform 400ms ease ${i*60}ms`;
    h1.appendChild(span);
    requestAnimationFrame(() => { span.style.opacity='1'; span.style.transform='translateY(0)'; });
  });

  // skip button
  let skip = overlay.querySelector('#intro-skip');
  if (!skip) {
    skip = document.createElement('button');
    skip.id = 'intro-skip';
    skip.className = 'btn';
    skip.textContent = 'Skip';
    skip.style.position = 'absolute';
    skip.style.top = '16px';
    skip.style.right = '16px';
    skip.style.zIndex = '2';
    overlay.appendChild(skip);
  }

  let dismissed = false;
  function dismiss() {
    if (dismissed) return; dismissed = true;
    overlay.style.transition = 'opacity 800ms ease-out';
    overlay.style.opacity = '0';
    setTimeout(() => { overlay.classList.add('hidden'); overlay.style.opacity=''; onDone && onDone(); }, 800);
  }
  skip.addEventListener('click', dismiss);
  const begin = document.getElementById('begin-btn');
  if (begin) begin.addEventListener('click', dismiss);

  const duration = reduced ? 500 : 4500;
  const timer = setTimeout(dismiss, duration);

  // animate starfield
  let raf;
  function frame(ts) {
    ctx.clearRect(0,0,w,h);
    stars.forEach(s => {
      const a = 0.4 + 0.6*Math.abs(Math.sin(ts/1000 + s.tw));
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI*2); ctx.fill();
      if (!reduced) s.y += 0.05; if (s.y>h) s.y=0;
    });
    raf = requestAnimationFrame(frame);
  }
  if (!reduced) raf = requestAnimationFrame(frame); else frame(0);

  window.ChristmasApp = window.ChristmasApp || {};
  window.ChristmasApp.skipIntro = () => { clearTimeout(timer); dismiss(); };

  return { dismiss };
}
