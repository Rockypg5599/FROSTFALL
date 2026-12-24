import { State } from '../utils/state.js';
import { toast } from '../utils/dom.js';
import { fireConfetti } from './confetti.js';

export function initInteractive() {
  initTheme();
  initSnowSlider();
  initWishlist();
  initGiftBoxes();
  initOrnamentBuilder();
}

function initTheme() {
  const sel = document.getElementById('theme-switcher');
  if (!sel) return;
  sel.value = State.get().theme;
  document.documentElement.setAttribute('data-theme', sel.value);
  sel.addEventListener('change', () => {
    State.set({ theme: sel.value });
    document.documentElement.setAttribute('data-theme', sel.value);
  });
}

function initSnowSlider() {
  const slider = document.getElementById('snow-slider');
  if (!slider) return;
  slider.value = State.get().snowIntensity;
  slider.addEventListener('input', () => {
    State.set({ snowIntensity: Number(slider.value) });
    window.dispatchEvent(new CustomEvent('snow:intensity', { detail: Number(slider.value) }));
  });
}

function initWishlist() {
  const form = document.getElementById('wishlist-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('[name=name]').value.trim();
    const wishes = [...form.querySelectorAll('[name=wish]')].map(i=>i.value.trim()).filter(Boolean).slice(0,5);
    const list = State.get().wishlist;
    list.push({ name, wishes, t: Date.now() });
    State.set({ wishlist: list });
    toast(`Wish sent for ${name}!`);
    fireConfetti({ particleCount: 60, origin: { x: 0.5, y: 0.7 } });
    form.reset();
  });
}

function initGiftBoxes() {
  document.querySelectorAll('.gift-box').forEach((box, idx) => {
    box.addEventListener('click', () => {
      const ts = State.get().boxOpenTimestamps || {};
      const last = ts[idx] || 0;
      if (Date.now() - last < 24*3600*1000) { toast('Try again tomorrow!'); return; }
      box.classList.add('shaking');
      setTimeout(() => {
        box.classList.remove('shaking');
        box.classList.add('opened');
        const fortunes = ['You bring warmth to every room.','A surprise awaits you.','Your kindness shines.','Magic finds you.','Joy is yours today.'];
        box.querySelector('.fortune').textContent = fortunes[Math.floor(Math.random()*fortunes.length)];
        ts[idx] = Date.now();
        State.set({ boxOpenTimestamps: ts });
        fireConfetti({ particleCount: 80, origin: { x: 0.5, y: 0.6 } });
      }, 600);
    });
  });
}

function initOrnamentBuilder() {
  const palette = document.getElementById('ornament-palette');
  const treeSlots = document.getElementById('ornament-slots');
  if (!palette || !treeSlots) return;
  const colors = ['#c41e3a','#ffd700','#c0c0c0','#1e90ff','#228b22','#6b21a8','#ff9f0a','#ffffff'];
  const shapes = ['circle','diamond','star'];
  colors.forEach(c => shapes.forEach(sh => {
    const o = document.createElement('div');
    o.className = 'ornament-item';
    o.draggable = true;
    o.dataset.color = c; o.dataset.shape = sh;
    o.style.background = c;
    o.textContent = sh === 'star' ? '★' : '';
    o.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', JSON.stringify({c,sh})); });
    palette.appendChild(o);
  }));
  treeSlots.addEventListener('dragover', (e) => e.preventDefault());
  treeSlots.addEventListener('drop', (e) => {
    e.preventDefault();
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    const slot = document.createElement('div');
    slot.className = 'placed-ornament';
    slot.style.background = data.c;
    slot.textContent = data.sh==='star'?'★':'';
    treeSlots.appendChild(slot);
    const layout = State.get().ornamentLayout;
    layout.push(data);
    State.set({ ornamentLayout: layout });
  });
}
