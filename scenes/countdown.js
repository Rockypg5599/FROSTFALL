export function initCountdown(container) {
  const root = container || document.getElementById('app') || document.body;
  const wrap = document.createElement('div');
  wrap.className = 'countdown';
  wrap.setAttribute('aria-live', 'polite');
  wrap.innerHTML = `
    <div class="flip-group" data-unit="days"><span class="flip-val">00</span><span class="flip-label">Days</span></div>
    <div class="flip-group" data-unit="hours"><span class="flip-val">00</span><span class="flip-label">Hours</span></div>
    <div class="flip-group" data-unit="mins"><span class="flip-val">00</span><span class="flip-label">Mins</span></div>
    <div class="flip-group" data-unit="secs"><span class="flip-val">00</span><span class="flip-label">Secs</span></div>
  `;
  root.appendChild(wrap);

  function targetDate() {
    const now = new Date();
    let y = now.getFullYear();
    let t = new Date(y, 11, 25, 0, 0, 0);
    if (now > t) t = new Date(y+1, 11, 25, 0, 0, 0);
    return t;
  }
  const target = targetDate();
  let arrived = false;

  function pad(n){ return String(n).padStart(2,'0'); }

  function tick() {
    const now = new Date();
    const diff = target - now;
    if (diff <= 0) {
      if (!arrived) {
        arrived = true;
        wrap.innerHTML = '<div class="arrived">Merry Christmas! 🎄</div>';
        document.dispatchEvent(new CustomEvent('christmas:arrived'));
      }
      return;
    }
    const days = Math.floor(diff/86400000);
    const hours = Math.floor((diff%86400000)/3600000);
    const mins = Math.floor((diff%3600000)/60000);
    const secs = Math.floor((diff%60000)/1000);
    wrap.querySelector('[data-unit="days"] .flip-val').textContent = pad(days);
    wrap.querySelector('[data-unit="hours"] .flip-val').textContent = pad(hours);
    wrap.querySelector('[data-unit="mins"] .flip-val').textContent = pad(mins);
    wrap.querySelector('[data-unit="secs"] .flip-val').textContent = pad(secs);
  }
  tick();
  const iv = setInterval(tick, 1000);
  return { stop: () => clearInterval(iv) };
}
