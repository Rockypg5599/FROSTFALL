import { fireConfetti } from './confetti.js';
import { toast } from '../utils/dom.js';
export function initPresents() {
  document.querySelectorAll('.present').forEach((p) => {
    p.addEventListener('click', () => {
      if (p.classList.contains('opened')) return;
      p.classList.add('opened','unwrap');
      // add ribbon element for curl
      if (!p.querySelector('.ribbon')) {
        const r = document.createElement('span'); r.className='ribbon'; r.textContent='🎀'; r.style.cssText='position:absolute;inset:0;pointer-events:none;';
        p.style.position='relative'; p.appendChild(r);
      }
      const msg = p.dataset.msg || 'A gift for you!';
      const m = p.querySelector('.present-msg');
      if (m) { m.textContent = msg; m.classList.add('show'); }
      fireConfetti({ particleCount: 90, origin: { x: 0.5, y: 0.6 } });
    });
    p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.click(); } });
  });
  // shuffle positions every 8s
  const container = document.getElementById('presents');
  if (container) {
    setInterval(() => {
      const items = [...container.children];
      items.sort(() => Math.random() - 0.5);
      items.forEach(i => container.appendChild(i));
    }, 8000);
  }
}
