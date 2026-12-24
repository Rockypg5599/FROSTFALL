import { State } from '../utils/state.js';
import { Bus } from '../utils/bus.js';
import { toast } from '../utils/dom.js';
import { fireConfetti } from './confetti.js';

export function initFinale() {
  const btn = document.getElementById('finale-btn');
  if (!btn) return;
  btn.addEventListener('click', runFinale);
}

async function runFinale() {
  const btn = document.getElementById('finale-btn');
  if (!btn || btn.disabled) return;
  btn.disabled = true;
  toast('Finale started!');
  // 0s music swell (skip if unavailable)
  // 0-2s flash
  const flash = document.createElement('div');
  flash.style.cssText='position:fixed;inset:0;background:#fff;opacity:0;z-index:9998;pointer-events:none;transition:opacity .4s;';
  document.body.appendChild(flash);
  requestAnimationFrame(()=>{ flash.style.opacity='0.8'; setTimeout(()=>{flash.style.opacity='0';},400); });
  setTimeout(()=>flash.remove(),900);
  // 2-5s fireworks
  for (let i=0;i<6;i++){
    setTimeout(()=> {
      const x = 0.15 + i*0.14;
      firework(x, 0.3);
    }, 2000 + i*400);
  }
  // 5-7s typewriter
  setTimeout(() => {
    const t = document.createElement('div');
    t.className='finale-text';
    t.style.cssText='position:fixed;inset:0;display:flex;align-items:center;justify-content:center;z-index:9997;pointer-events:none;font-size:clamp(1.5rem,5vw,3rem);font-weight:900;color:#ffd700;text-shadow:0 0 24px #ffd70066;';
    document.body.appendChild(t);
    const msg = 'Merry Christmas & Happy New Year';
    let i=0;
    const id=setInterval(()=>{ t.textContent = msg.slice(0,i+1); i++; if(i>=msg.length) clearInterval(id); },40);
    setTimeout(()=>{ t.style.transition='opacity 1s'; t.style.opacity='0'; setTimeout(()=>t.remove(),1000); }, 4000);
  }, 5000);
  // 9-11s confetti rain
  setTimeout(() => fireConfetti({ particleCount: 300, origin: { x: 0.5, y: 0 }, gravity: 0.4, ticks: 300 }), 9000);
  // end
  setTimeout(() => { btn.disabled = false; toast('Finale complete!'); }, 12000);
}

function firework(x, y) {
  // reuse confetti as radial burst
  fireConfetti({ particleCount: 80, origin: { x, y }, startVelocity: 35, spread: 360, gravity: 0.6, ticks: 120 });
}
