import { State } from '../utils/state.js';

export function initMusic() {
  const btn = document.getElementById('music-toggle');
  if (!btn) return;
  let audio = null, ctx = null, analyser = null, source = null, viz = null;
  let available = true;

  function setupAudio() {
    if (audio) return;
    audio = new Audio();
    audio.src = 'assets/music/jingle.mp3';
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0;
    audio.addEventListener('error', () => { available = false; btn.title = 'Audio unavailable'; btn.disabled = true; });
  }

  function toggle() {
    setupAudio();
    if (!available) return;
    const on = !State.get().musicOn;
    State.set({ musicOn: on });
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? '🔊' : '♫';
    if (on) {
      audio.play().then(() => {
        // fade in
        let v = 0; const id = setInterval(() => { v += 0.02; if (v >= 0.35) { v = 0.35; clearInterval(id); } audio.volume = v; }, 50);
        setupViz();
      }).catch(() => { available = false; btn.disabled = true; btn.title='Audio unavailable'; });
    } else {
      // fade out
      let v = audio.volume; const id = setInterval(() => { v -= 0.04; if (v <= 0) { v = 0; clearInterval(id); audio.pause(); } audio.volume = v; }, 50);
      if (viz) viz.style.display = 'none';
    }
  }

  function setupViz() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); analyser = ctx.createAnalyser(); analyser.fftSize = 64; source = ctx.createMediaElementSource(audio); source.connect(analyser); analyser.connect(ctx.destination); } catch (e) { console.warn(e); return; }
    }
    if (!viz) {
      viz = document.createElement('div'); viz.className = 'viz'; viz.style.cssText='position:fixed;bottom:80px;left:16px;display:flex;gap:2px;align-items:flex-end;height:40px;z-index:20;';
      for (let i = 0; i < 24; i++) { const b = document.createElement('div'); b.style.cssText='width:4px;background:linear-gradient(#ffd700,#c41e3a);height:4px;border-radius:2px;'; viz.appendChild(b); }
      document.body.appendChild(viz);
    }
    viz.style.display = 'flex';
    const bars = viz.children;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const loop = () => {
      if (!State.get().musicOn) return;
      analyser.getByteFrequencyData(data);
      for (let i = 0; i < bars.length; i++) {
        const v = data[i] || 0;
        bars[i].style.height = Math.max(4, (v / 255) * 40) + 'px';
      }
      requestAnimationFrame(loop);
    };
    loop();
  }

  btn.addEventListener('click', toggle);
  // restore
  if (State.get().musicOn) toggle();
}
