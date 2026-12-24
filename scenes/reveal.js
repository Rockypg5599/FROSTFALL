import { State } from '../utils/state.js';
import { Bus } from '../utils/bus.js';
import { fireConfetti, fireConfettiSide } from './confetti.js';

export function initReveal() {
  const overlay = document.getElementById('reveal-overlay');
  const btn = document.getElementById('reveal-btn');
  if (!overlay) return;
  const run = () => {
    if (State.get().seenReveal) { badge(); return; }
    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div class="reveal-card">
        <h2 class="reveal-title">Merry Christmas</h2>
        <p class="reveal-sub">Wishing you joy, peace & magic</p>
        <button id="reveal-skip" class="btn">Skip</button>
      </div>`;
    const skip = document.getElementById('reveal-skip');
    const doSkip = () => finish();
    skip.addEventListener('click', doSkip);
    setTimeout(fireConfettiSide, 1200);
    setTimeout(finish, 4000);
  };
  function finish() {
    State.set({ seenReveal: true });
    overlay.classList.add('hidden');
    badge();
    Bus.emit('reveal:complete');
    fireConfetti({ particleCount: 180, origin: { x: 0.5, y: 0.5 } });
  }
  function badge() {
    let b = document.getElementById('reveal-badge');
    if (!b) { b = document.createElement('div'); b.id='reveal-badge'; b.className='badge'; b.textContent='Merry Christmas 🎄'; document.body.appendChild(b); }
  }
  btn?.addEventListener('click', run);
  // auto run on first load after short delay
  setTimeout(() => { if (!State.get().seenReveal) run(); else badge(); }, 600);
  window.ChristmasApp = window.ChristmasApp || {};
  window.ChristmasApp.skipIntro = () => { overlay.classList.add('hidden'); };
}
