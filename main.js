import { State } from './utils/state.js';
import { Bus } from './utils/bus.js';
import { initSnow } from './scenes/snow.js';
import { initIntro } from './scenes/intro.js';
import { initTree3D } from './scenes/tree3d.js';
import { initPresents } from './scenes/presents.js';
import { initReveal } from './scenes/reveal.js';
import { initMusic } from './scenes/music.js';
import { initEggs } from './scenes/eggs.js';
import { initInteractive } from './scenes/interactive.js';
import { initFinale } from './scenes/finale.js';
import { initPolish } from './scenes/polish.js';
import { initShaders, runShaderLoop } from './scenes/shaders.js';

State.init();
initIntro(document.getElementById('intro-overlay'));

const shaders = initShaders();
runShaderLoop(shaders);
initSnow();
initTree3D(document.getElementById('tree')).catch((e) => { console.warn('tree3d failed', e); });
initPresents();
initReveal();
initMusic();
initEggs();
initInteractive();
initFinale();
initPolish();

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
