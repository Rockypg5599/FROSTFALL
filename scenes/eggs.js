import { State } from '../utils/state.js';
import { Bus } from '../utils/bus.js';
import { toast } from '../utils/dom.js';
import { fireConfetti } from './confetti.js';

const EGGS = ['konami','triplestar','typesnow','hoverfooter','clickcounter'];

function found(id) {
  const s = State.get();
  if (s.eggsFound.includes(id)) return;
  s.eggsFound.push(id);
  State.set({ eggsFound: s.eggsFound });
  toast('You found a secret! 🎁');
  fireConfetti({ particleCount: 90, origin: { x: 0.5, y: 0.5 } });
  Bus.emit('egg:found', id);
  if (s.eggsFound.length >= 5) { toast('Master Elf badge unlocked!'); fireConfetti({particleCount:180}); }
}

export function initEggs() {
  // konami
  const seq = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let buf = [];
  window.addEventListener('keydown', (e) => {
    buf.push(e.key.toLowerCase() === 'b' ? 'b' : e.key.toLowerCase() === 'a' ? 'a' : e.key);
    if (buf.length > seq.length) buf.shift();
    if (buf.join(',') === seq.join(',')) { found('konami'); buf = []; spawnSleigh(); }
  });
  // type snow
  let typed = '';
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    typed += e.key.toLowerCase();
    if (typed.length > 4) typed = typed.slice(-4);
    if (typed === 'snow') { found('typesnow'); boostSnow(); typed = ''; }
  });
  // hover footer
  const footer = document.querySelector('footer');
  if (footer) {
    let t;
    footer.addEventListener('mouseenter', () => { t = setTimeout(() => { found('hoverfooter'); footer.querySelector('.hidden-elves')?.classList.remove('hidden'); }, 3000); });
    footer.addEventListener('mouseleave', () => clearTimeout(t));
  }
  // triple click star (tree canvas click)
  const tree = document.getElementById('tree');
  if (tree) {
    let clicks = 0, timer;
    tree.addEventListener('click', () => {
      clicks++;
      clearTimeout(timer);
      timer = setTimeout(() => { if (clicks >= 3) found('triplestar'); clicks = 0; }, 400);
    });
  }
  // click counter: ornament counter element 7 times
  const counter = document.getElementById('ornament-counter');
  if (counter) {
    let c = 0;
    counter.addEventListener('click', () => { c++; if (c >= 7) { found('clickcounter'); c = 0; } });
  }
}

function spawnSleigh() {
  const sleigh = document.createElement('div');
  sleigh.className = 'sleigh';
  sleigh.innerHTML = '🛷🎅';
  sleigh.style.cssText = 'position:fixed;top:10%;left:-20vw;font-size:2rem;z-index:999;animation:sleigh-fly 6s linear forwards;';
  document.body.appendChild(sleigh);
  setTimeout(() => sleigh.remove(), 6000);
}

function boostSnow() {
  const ev = new CustomEvent('snow:boost', { detail: 3 });
  window.dispatchEvent(ev);
  setTimeout(() => window.dispatchEvent(new CustomEvent('snow:boost', { detail: 1 })), 8000);
}
