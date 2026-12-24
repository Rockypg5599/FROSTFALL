// Cinematic 3D intro using Three.js (lazy-loaded from CDN r160).
// Falls back to 2D starfield if WebGL/Three unavailable.

export function initIntro(container, onDone) {
  const overlay = document.getElementById('intro-overlay') || container;
  if (!overlay) { onDone && onDone(); return; }

  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.zIndex = '9999';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // skip button
  let skip = overlay.querySelector('#intro-skip');
  if (!skip) {
    skip = document.createElement('button');
    skip.id = 'intro-skip';
    skip.className = 'btn';
    skip.textContent = 'Skip';
    skip.style.position = 'absolute';
    skip.style.top = '16px';
    skip.style.right = '16px';
    skip.style.zIndex = '10';
    overlay.appendChild(skip);
  }

  // title overlay
  let title = overlay.querySelector('.intro-title-3d');
  if (!title) {
    title = document.createElement('div');
    title.className = 'intro-title-3d';
    title.textContent = 'Merry Christmas';
    title.style.position = 'absolute';
    title.style.left = '50%';
    title.style.top = '8%';
    title.style.transform = 'translate(-50%, 0)';
    title.style.fontSize = 'clamp(2.5rem, 8vw, 6rem)';
    title.style.fontWeight = '700';
    title.style.color = '#fff';
    title.style.textShadow = '0 0 30px rgba(255,215,0,0.8)';
    title.style.opacity = '0';
    title.style.transition = 'opacity 1.6s ease';
    title.style.zIndex = '5';
    title.style.pointerEvents = 'none';
    overlay.appendChild(title);
  }

  let dismissed = false;
  function dismiss() {
    if (dismissed) return; dismissed = true;
    overlay.style.transition = 'opacity 800ms ease-out';
    overlay.style.opacity = '0';
    setTimeout(() => { overlay.classList.add('hidden'); overlay.style.opacity = ''; onDone && onDone(); }, 800);
  }
  skip.addEventListener('click', dismiss);
  const begin = document.getElementById('begin-btn');
  if (begin) begin.addEventListener('click', dismiss);

  const duration = reduced ? 1200 : 6000;
  const timer = setTimeout(dismiss, duration);

  window.ChristmasApp = window.ChristmasApp || {};
  window.ChristmasApp.skipIntro = () => { clearTimeout(timer); dismiss(); };

  // Try Three.js
  (async () => {
    let THREE;
    try {
      THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
    } catch (e) {
      console.warn('Three.js load failed, falling back to 2D', e);
      run2D(); return;
    }
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) { run2D(); return; }

    // canvas
    const glCanvas = document.createElement('canvas');
    glCanvas.style.position = 'absolute';
    glCanvas.style.inset = '0';
    glCanvas.style.width = '100%';
    glCanvas.style.height = '100%';
    glCanvas.style.zIndex = '0';
    overlay.insertBefore(glCanvas, overlay.firstChild);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 100);
    camera.position.set(0, 4, 14);
    const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));

    // aurora-ish background via fog + gradient plane
    scene.fog = new THREE.Fog(0x05081a, 10, 40);
    const planeGeo = new THREE.PlaneGeometry(60, 60);
    const planeMat = new THREE.MeshBasicMaterial({ color: 0x0a1030, transparent: true, opacity: 0.9 });
    const bg = new THREE.Mesh(planeGeo, planeMat);
    bg.position.z = -20;
    scene.add(bg);

    // layered foliage cones
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x0b6623, roughness:0.9, metalness:0.05, emissive:0x052e16, emissiveIntensity:0.3 });
    const layers = [{r:3.2,h:2.6,y:1.3},{r:2.6,h:2.4,y:3.0},{r:2.0,h:2.2,y:4.6},{r:1.4,h:2.0,y:6.0},{r:0.8,h:1.6,y:7.2}];
    layers.forEach(l=>{
      const c = new THREE.Mesh(new THREE.ConeGeometry(l.r,l.h,40), foliageMat);
      c.position.y = l.y; c.castShadow=true; c.receiveShadow=true; scene.add(c);
      // snow cap
      const cap = new THREE.Mesh(new THREE.ConeGeometry(l.r*0.92,0.35,40), new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.6}));
      cap.position.y = l.y + l.h/2 -0.1; scene.add(cap);
    });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.6,1.8,16), new THREE.MeshStandardMaterial({ color: 0x4a2c17, roughness:0.9 }));
    trunk.position.y = -0.9; trunk.castShadow=true; scene.add(trunk);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.7,0), new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xffd700, emissiveIntensity: 2.0, metalness:0.8, roughness:0.2 }));
    star.position.y = 8.2; scene.add(star);

    // lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambient);
    const pl = new THREE.PointLight(0xffd700, 2, 30); pl.position.set(0,6,4); scene.add(pl);
    const pl2 = new THREE.PointLight(0xc41e3a, 1.5, 30); pl2.position.set(-4,2,-2); scene.add(pl2);

    // glowing ornaments
    const ornColors = [0xc41e3a,0xffd700,0xc0c0c0,0x1e90ff];
    const sg = new THREE.SphereGeometry(0.15,12,12);
    for (let i=0;i<120;i++){
      const y = 0.5 + Math.random()*6;
      const r = (3 - y*0.35)*0.8;
      const a = Math.random()*Math.PI*2;
      const m = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: ornColors[i%4], emissive: ornColors[i%4], emissiveIntensity: 0.6 }));
      m.position.set(Math.cos(a)*r, y, Math.sin(a)*r);
      scene.add(m);
    }

    // snow
    const snowCount = 800;
    const snowGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(snowCount*3);
    for (let i=0;i<snowCount;i++){ pos[i*3]=(Math.random()-0.5)*24; pos[i*3+1]=Math.random()*16; pos[i*3+2]=(Math.random()-0.5)*24; }
    snowGeo.setAttribute('position', new THREE.BufferAttribute(pos,3));
    const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color:0xffffff, size:0.08, transparent:true, opacity:0.9 }));
    scene.add(snow);

    // forest: simple cones
    for (let i=0;i<30;i++){
      const x = (Math.random()-0.5)*30;
      const z = -5 - Math.random()*20;
      const h = 2+Math.random()*3;
      const t = new THREE.Mesh(new THREE.ConeGeometry(0.6+Math.random()*0.8, h, 8), new THREE.MeshStandardMaterial({ color: 0x0a3d1a }));
      t.position.set(x, h/2 -1, z);
      scene.add(t);
    }

    // bokeh-ish: use PointsMaterial large
    // camera orbit
    let angle = 0;
    function onResize(){
      camera.aspect = window.innerWidth/window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener('resize', onResize);

    let raf;
    function animate(){
      raf = requestAnimationFrame(animate);
      if (!reduced) angle += 0.003;
      camera.position.x = Math.sin(angle)*14;
      camera.position.z = Math.cos(angle)*14;
      camera.position.y = 4 + Math.sin(angle*0.5)*0.5;
      camera.lookAt(0,3,0);
      star.rotation.y += reduced?0:0.02;
      const arr = snowGeo.attributes.position.array;
      for (let i=0;i<snowCount;i++){ arr[i*3+1]-=0.03; if (arr[i*3+1]<-2) arr[i*3+1]=15; }
      snowGeo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    }
    animate();

    // fade title in
    setTimeout(() => { title.style.opacity = '1'; }, reduced ? 100 : 800);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && raf) cancelAnimationFrame(raf);
      else if (!document.hidden) animate();
    });

    // cleanup on dismiss? keep simple
  })();

  function run2D() {
    // fallback starfield
    const canvas = document.createElement('canvas');
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.zIndex = '0';
    overlay.insertBefore(canvas, overlay.firstChild);
    const ctx = canvas.getContext('2d');
    let w=0,h=0,dpr=Math.min(window.devicePixelRatio||1,2);
    function resize(){ w=canvas.clientWidth||window.innerWidth; h=canvas.clientHeight||window.innerHeight; canvas.width=Math.floor(w*dpr); canvas.height=Math.floor(h*dpr); ctx.setTransform(dpr,0,0,dpr,0,0); }
    resize(); window.addEventListener('resize', resize);
    const stars = Array.from({length:120}, ()=>({ x:Math.random()*w, y:Math.random()*h, r:Math.random()*1.5+0.5, tw:Math.random()*Math.PI*2 }));
    let raf;
    function frame(ts){
      ctx.clearRect(0,0,w,h);
      stars.forEach(s=>{ const a=0.4+0.6*Math.abs(Math.sin(ts/1000+s.tw)); ctx.fillStyle=`rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill(); if(!reduced){s.y+=0.05;if(s.y>h)s.y=0;} });
      raf=requestAnimationFrame(frame);
    }
    if (!reduced) raf=requestAnimationFrame(frame); else frame(0);
    setTimeout(()=>{ title.style.opacity='1'; }, 300);
  }
}