import { State } from './utils/state.js';
import { Bus } from './utils/bus.js';
import { initSnow } from './scenes/snow.js';
import { initPresents } from './scenes/presents.js';
import { initReveal } from './scenes/reveal.js';
import { initMusic } from './scenes/music.js';
import { initEggs } from './scenes/eggs.js';
import { initInteractive } from './scenes/interactive.js';
import { initFinale } from './scenes/finale.js';

State.init();
initSnow();
initPresents();
initReveal();
initMusic();
initEggs();
initInteractive();
initFinale();

window.ChristmasApp = window.ChristmasApp || {};
window.ChristmasApp.launchFirework = (x,y) => {};
window.ChristmasApp.setSnowIntensity = (n) => window.dispatchEvent(new CustomEvent('snow:intensity',{detail:n}));
window.ChristmasApp.skipIntro = () => document.getElementById('intro-overlay')?.classList.add('hidden');

document.getElementById('begin-btn')?.addEventListener('click', () => document.getElementById('intro-overlay')?.classList.add('hidden'));

// share
document.getElementById('share-whatsapp')?.addEventListener('click', () => {
  const url = location.href;
  const text = encodeURIComponent('🎄 Merry Christmas! I made a wish on this magical site — open yours: ' + url + ' ✨');
  window.open('https://wa.me/?text=' + text, '_blank');
});
document.getElementById('copy-link')?.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href); alert('Link copied!'); } catch { alert(location.href); }
});
