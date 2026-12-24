# Section 3 — Complete Feature & Animation Specifications

## 3.1 Feature 7: Confetti Celebrations

**Trigger:** fires on (a) page load completion, (b) completion of the Merry Christmas reveal, (c) any successful Easter-egg discovery, (d) finale start. Reusable `fireConfetti(opts)` function.

**Implementation:** use a lightweight canvas-based confetti engine (canvas-confetti or custom rAF particle system). Prefer custom to avoid dependency bloat; ~120 lines.

**Burst spec:**
- `particleCount`: 180 (desktop), 90 (mobile, `matchMedia('(max-width:768px)')`).
- `spread`: 70°.
- `startVelocity`: 45 px/frame.
- `decay`: 0.92.
- `gravity`: 0.8.
- `ticks`: 200 (≈3.3s at 60fps).
- `origin`: `{ x: 0.5, y: 0.6 }`.
- Colors: `['#ff2d55','#ffd60a','#34c759','#0a84ff','#bf5af2','#ff9f0a','#ffffff']`.
- Shapes: 60% rect, 25% circle, 15% triangle (random per particle).
- `zIndex`: 9999, pointer-events none, full-viewport canvas fixed.

**Side cannons variant** (reveal moment only): two bursts from `origin.x=0.1` and `0.9`, `angle: 60`/`120`, `particleCount: 120` each, staggered 150ms.

**Confetti cleanup:** particles auto-remove; canvas removed from DOM when `activeCount === 0` for 500ms. Respect `prefers-reduced-motion`: replace with a single static sparkle burst (CSS-only, no rAF loop).

## 3.2 Feature 8: Huge "Merry Christmas" Reveal

**Sequence (total ~4.5s):**
1. 0–800ms: background dims to `rgba(0,0,0,0.55)` overlay fade-in.
2. 300–1100ms: title "Merry Christmas" scales from `0.2` → `1.0` with overshoot to `1.08` then settle; letter stagger 60ms each; font `clamp(3rem, 12vw, 9rem)`, weight 900, gold gradient text.
3. 800–1600ms: subtitle "Wishing you joy, peace & magic" fades + rises 20px.
4. 1200ms: side-cannon confetti.
5. 2000–2600ms: gentle pulse glow on title (box-shadow 0 0 40px gold, 0 0 80px red).
6. 3200ms: overlay fades out over 800ms; title shrinks to corner badge (top-right, 1.2rem) and stays as persistent header.

**Implementation:** fixed overlay `#reveal`, `aria-live="polite"`, `role="dialog"`. Skip button (bottom-right) visible after 1.5s; clicking skips to final badge state. Store `seenReveal` in localStorage to auto-skip on repeat visits (still plays mini badge pulse).

## 3.3 Feature 9: Optional Christmas Music

- Toggle button bottom-left: 🎵/🔇, `aria-pressed`, focusable.
- Audio: royalty-free instrumental loop (Jingle Bells instrumental, ~90s). Load lazily on first toggle-on via `<audio preload="none">`. File: `assets/music/jingle.mp3` + `.ogg` fallback.
- Volume: 0.35 default, fade-in 1.5s on play, fade-out 0.8s on pause.
- Autoplay policy: never autoplay; require user gesture. Persist preference in localStorage `musicOn`.
- Visualizer: 24-bar FFT via Web Audio API AnalyserNode (fftSize 64), bars react to bass/mid, gold→red gradient, height 4–40px, shown only when music on.
- If audio fails to load, button shows "unavailable" tooltip and disables.

## 3.4 Feature 10: Hidden Easter Eggs

Implement at least 5, each triggers confetti + toast notification ("You found a secret! 🎁"):

1. **Konami code** `↑↑↓↓←→←→BA`: spawns a flying Santa sleigh SVG across screen top, dropping gift boxes.
2. **Triple-click the star** on tree: star turns gold, all ornaments spin 360°.
3. **Type "snow"** anywhere (not in input): snowfall intensity ×3 for 8s then reset.
4. **Hover the footer copyright for 3s**: reveals hidden "Made with ❤️ by elves" line.
5. **Click the ornament counter 7 times**: ornaments become emoji (🎄→🎅→🎁→⭐→🔔).
- Track found eggs in localStorage `eggsFound` array; show "X/5 secrets found" in settings panel. Completion of all 5 → special "Master Elf" badge + extra confetti.

## 3.5 Feature 11: Interactive Elements

- **Ornament builder:** drag-and-drop (pointer events, no lib) ornaments from palette (8 colors × 3 shapes = 24 items) onto tree; snap to nearest branch slot (12 slots). Remove via right-click/context menu. Persist layout in localStorage.
- **Wishlist form:** name + up to 5 wishes; submit animates each wish into a floating bubble rising to tree; stores in localStorage; shows count badge.
- **Gift box opener:** 3 wrapped boxes; click → shake → unwrap animation → reveal random compliment/fortune. One open per 24h per box (localStorage timestamp).
- **Countdown timer:** to Dec 25 00:00 local; if past, show "Merry Christmas! 🎄" and switch to days-since counter.
- **Snow intensity slider:** 0–100, live updates particle count target; persists.
- **Theme switcher:** "Classic" (red/gold), "Winter" (blue/white), "Cozy" (warm amber). CSS variables swap via `data-theme`.

## 3.6 Feature 12: Spectacular Finale

**Trigger:** button "Start Finale ✨" in settings or after all eggs found. Duration ~12s, non-interruptible (disable button, show progress).

**Timeline:**
- 0s: music swells (volume 0.35→0.7 over 2s).
- 0–2s: screen flash white→transparent; all ornaments glow.
- 2–5s: fireworks: 6 launches from bottom, each explodes into 80-particle radial burst, staggered 400ms, colors rotating palette.
- 5–7s: text "Merry Christmas & Happy New Year" types in (typewriter, 40ms/char) over center.
- 7–9s: snow intensifies to max, tree sparkles (filter brightness pulse).
- 9–11s: final confetti rain (particleCount 300, gravity 0.4, ticks 300, origin top).
- 11–12s: everything fades to calm; tree + badge remain; music fades out.

**Performance:** disable during finale: easter-egg listeners, ornament dragging, slider. Re-enable after.

## 3.7 Animation Specifications

### Keyframes
```css
@keyframes fall { 0%{transform:translateY(-10vh) rotate(0deg);opacity:1} 100%{transform:translateY(110vh) rotate(360deg);opacity:0} }
@keyframes sway { 0%,100%{transform:translateX(0)} 50%{transform:translateX(12px)} }
@keyframes pulse-glow { 0%,100%{filter:brightness(1)} 50%{filter:brightness(1.25)} }
@keyframes pop { 0%{transform:scale(0)} 60%{transform:scale(1.15)} 100%{transform:scale(1)} }
@keyframes shake { 0%,100%{transform:rotate(0)} 25%{transform:rotate(-8deg)} 75%{transform:rotate(8deg)} }
@keyframes float-up { 0%{transform:translateY(0);opacity:1} 100%{transform:translateY(-120px);opacity:0} }
@keyframes twinkle { 0%,100%{opacity:0.3} 50%{opacity:1} }
@keyframes sleigh-fly { 0%{transform:translateX(-20vw)} 100%{transform:translateX(120vw)} }
```

### Easing
- Reveal scale: `cubic-bezier(0.34, 1.56, 0.64, 1)` (back-out).
- Fades: `cubic-bezier(0.4, 0, 0.2, 1)` (standard).
- Confetti physics: custom (velocity + gravity + decay).
- UI hover: `ease-out` 150ms.
- Modal open: `cubic-bezier(0.16, 1, 0.3, 1)` 300ms.

### Durations
- Snowflake fall: 8–14s (random).
- Sway period: 3–5s.
- Ornament pop: 400ms.
- Toast: 3s visible, 300ms fade.
- Page transitions: 250ms.

### Particle / Element Counts
- Snowflakes: 120 desktop, 50 mobile, 200 max (slider).
- Confetti per burst: 180 desktop / 90 mobile.
- Firework particles: 80 per explosion × 6.
- Visualizer bars: 24.
- Tree ornament slots: 12.
- Palette items: 24.

### Performance Budgets
- Target 60fps; degrade to 30fps acceptable.
- Total JS bundle ≤ 60KB gzipped (no heavy libs; canvas-confetti optional, prefer custom).
- Initial paint ≤ 1.5s on 3G.
- Max concurrent animated elements: 250 (snow 200 + confetti 50).
- Use `will-change: transform` only during active animation; remove after.
- Pause all rAF loops when `document.visibilityState === 'hidden'`.
- Respect `prefers-reduced-motion: reduce`: disable snow, confetti, fireworks, sleigh; keep static festive background.
- Memory: particle pools reused (object pool size 400); no per-frame allocations in hot loops.
- Lighthouse performance ≥ 90.

### Accessibility
- All interactive elements keyboard-focusable with visible focus ring (2px gold outline).
- `aria-live` regions for countdown, egg discoveries, finale progress.
- Color contrast ≥ 4.5:1 for text.
- Skip-to-content link.

## 3.8 Implementation Architecture

**Stack:** vanilla HTML/CSS/JS (no framework), ES modules, single `index.html` entry. Build: Vite for dev + minify; output static. No runtime deps except optional canvas-confetti (tree-shaken). Fonts: `Mountains of Christmas` (Google Fonts, display) + system sans fallback; subset to Latin.

**File layout:**
```
index.html
src/main.js        # bootstrap, feature init
src/confetti.js    # fireConfetti
src/reveal.js      # Feature 8
src/music.js       # Feature 9
src/eggs.js        # Feature 10
src/interactive.js # Feature 11
src/finale.js      # Feature 12
src/snow.js        # particle system
src/state.js       # localStorage wrapper
src/a11y.js        # focus, aria helpers
styles/base.css
styles/themes.css
assets/music/jingle.{mp3,ogg}
assets/img/santa.svg
```

**State:** central `state` object persisted to localStorage under key `frostfall:v1`. Schema: `{ musicOn, eggsFound[], theme, ornamentLayout[], wishlist[], snowIntensity, seenReveal, boxOpenTimestamps{} }`. Migrate on version bump via `state.migrate()`.

**Event bus:** tiny pub/sub (`on/emit`) for cross-feature triggers (e.g. egg found → confetti + toast). No global mutation outside state module.

**Error handling:** wrap audio, localStorage, and canvas init in try/catch; degrade gracefully (disable feature + console.warn). Never block render on asset failure.

**Browser support:** last 2 versions of Chrome/Firefox/Safari/Edge; graceful fallback for no-canvas (show static image). Test via Playwright smoke: load, reveal skip, toggle music, find 1 egg, open 1 gift, run finale.

**Deployment:** static host (Vercel/Netlify/GitHub Pages). Cache assets with hashed filenames; `index.html` no-cache.

---

*End of Section 3.*