// Real 3D Christmas tree using Three.js (lazy-loaded from CDN r160).
// Falls back to 2D canvas tree if WebGL/Three unavailable.

export async function initTree3D(canvas) {
  if (!canvas) canvas = document.getElementById('tree');
  const parent = canvas?.parentNode || document.body;

  // Create a dedicated canvas for three.js
  const glCanvas = document.createElement('canvas');
  glCanvas.id = 'tree3d';
  glCanvas.style.position = 'fixed';
  glCanvas.style.inset = '0';
  glCanvas.style.width = '100%';
  glCanvas.style.height = '100%';
  glCanvas.style.zIndex = '2';
  glCanvas.style.pointerEvents = 'auto';
  parent.insertBefore(glCanvas, canvas);

  // Hide original 2D canvas (keep as fallback target)
  if (canvas) canvas.style.display = 'none';

  let THREE, OrbitControls;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
    const oc = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js');
    OrbitControls = oc.OrbitControls;
  } catch (e) {
    console.warn('Three.js load failed, falling back to 2D', e);
    glCanvas.remove();
    if (canvas) canvas.style.display = '';
    const { initTree } = await import('./tree.js');
    initTree(canvas);
    return null;
  }

  // WebGL support check
  const testCanvas = document.createElement('canvas');
  const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
  if (!gl) {
    glCanvas.remove();
    if (canvas) canvas.style.display = '';
    const { initTree } = await import('./tree.js');
    initTree(canvas);
    return null;
  }

  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = new THREE.Fog(0x0b1020, 8, 30);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 4, 12);

  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambient);
  const point1 = new THREE.PointLight(0xffd700, 1.5, 20);
  point1.position.set(0, 6, 4);
  scene.add(point1);
  const point2 = new THREE.PointLight(0xc41e3a, 1.2, 20);
  point2.position.set(-4, 2, -2);
  scene.add(point2);
  const point3 = new THREE.PointLight(0x1e90ff, 1.0, 20);
  point3.position.set(4, 3, -3);
  scene.add(point3);

  // layered foliage cones
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x0b6623, roughness:0.9, metalness:0.05, emissive:0x052e16, emissiveIntensity:0.25 });
  const layers = [{r:3.4,h:2.4,y:1.2},{r:2.8,h:2.3,y:2.9},{r:2.2,h:2.2,y:4.5},{r:1.6,h:2.0,y:6.0},{r:1.0,h:1.8,y:7.3}];
  layers.forEach(l=>{
    const c = new THREE.Mesh(new THREE.ConeGeometry(l.r,l.h,48), foliageMat);
    c.position.y = l.y; c.castShadow=true; c.receiveShadow=true; scene.add(c);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(l.r*0.9,0.3,48), new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.5,metalness:0.0}));
    cap.position.y = l.y + l.h/2 -0.05; scene.add(cap);
  });
  // trunk
  const trunkGeo = new THREE.CylinderGeometry(0.4, 0.6, 1.6, 16);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2c17, roughness:0.9 });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = -0.8; trunk.castShadow=true; scene.add(trunk);
  // star
  const starGeo = new THREE.OctahedronGeometry(0.6, 0);
  const starMat = new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xffd700, emissiveIntensity: 2.0, metalness:0.8, roughness:0.2 });
  const star = new THREE.Mesh(starGeo, starMat);
  star.position.y = 8.4; scene.add(star);

  // ornaments InstancedMesh
  const ornColors = [0xc41e3a, 0xffd700, 0xc0c0c0, 0x1e90ff, 0x228b22, 0x6b21a8, 0xff9f0a, 0xffffff];
  const sphereGeo = new THREE.SphereGeometry(0.18, 16, 16);
  const ornMat = new THREE.MeshStandardMaterial({ metalness: 0.6, roughness: 0.3 });
  const count = 150;
  const instanced = new THREE.InstancedMesh(sphereGeo, ornMat, count);
  instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const layer = Math.floor(i / 20);
    const t = (i % 20) / 20;
    const y = 1 + layer * 1.8 + t * 0.6;
    const radius = (3.2 - y * 0.38) * 0.85;
    const angle = t * Math.PI * 2 + layer * 0.7 + Math.random() * 0.5;
    dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    dummy.scale.setScalar(0.8 + Math.random() * 0.6);
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
    color.setHex(ornColors[i % ornColors.length]);
    instanced.setColorAt(i, color);
  }
  instanced.instanceColor.needsUpdate = true;
  scene.add(instanced);

  // snow particles
  const snowCount = 1200;
  const snowGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = Math.random() * 15;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const snowMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, transparent: true, opacity: 0.85 });
  const snow = new THREE.Points(snowGeo, snowMat);
  scene.add(snow);

  // orbit controls
  const controls = new OrbitControls(camera, glCanvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 6;
  controls.maxDistance = 22;
  controls.target.set(0, 3, 0);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.6;

  // 3D ornament carousel (ring of ornaments around base)
  const carouselGroup = new THREE.Group();
  carouselGroup.position.y = 0.2;
  scene.add(carouselGroup);
  const carouselCount = 12;
  for (let i = 0; i < carouselCount; i++) {
    const a = (i / carouselCount) * Math.PI * 2;
    const r = 5.5;
    const m = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({ color: ornColors[i % ornColors.length], metalness: 0.7, roughness: 0.25 }));
    m.position.set(Math.cos(a) * r, 0.3, Math.sin(a) * r);
    m.scale.setScalar(1.6);
    carouselGroup.add(m);
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', onResize);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf;
  function animate() {
    raf = requestAnimationFrame(animate);
    const t = performance.now() * 0.001;
    star.rotation.y += reduced ? 0 : 0.02;
    star.position.y = 8.4 + Math.sin(t * 2) * 0.1;
    // snow fall
    const arr = snowGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      arr[i * 3 + 1] -= 0.02;
      if (arr[i * 3 + 1] < -2) arr[i * 3 + 1] = 14;
    }
    snowGeo.attributes.position.needsUpdate = true;
    carouselGroup.rotation.y += reduced ? 0 : 0.005;
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  // cleanup on page hide
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && raf) cancelAnimationFrame(raf);
    else if (!document.hidden) animate();
  });

  window.ChristmasApp = window.ChristmasApp || {};
  window.ChristmasApp.tree3d = { scene, camera, renderer, controls };

  return { scene, renderer };
}