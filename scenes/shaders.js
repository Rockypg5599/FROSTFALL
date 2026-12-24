// scenes/shaders.js — magical WebGL background: aurora, bokeh, starfield, frost glass
// Raw WebGL, no Three.js. Falls back to canvas 2D / CSS if unavailable.

const VERT = `attribute vec2 a_pos; void main(){ gl_Position = vec4(a_pos,0.0,1.0); }`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_mobile;

// hash
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  float a=hash(i), b=hash(i+vec2(1,0)), c=hash(i+vec2(0,1)), d=hash(i+vec2(1,1));
  vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(a,b,u.x),mix(c,d,u.x),u.y);
}

void main(){
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float t = u_time * 0.35;
  // aurora
  float n = noise(vec2(uv.x*3.0 + t, uv.y*2.0));
  float aurora = smoothstep(0.3,0.8, n + uv.y*0.4) * (1.0 - uv.y);
  vec3 col = vec3(0.05,0.1,0.2);
  col += vec3(0.15,0.6,0.4) * aurora * 0.6;
  col += vec3(0.3,0.2,0.7) * aurora * 0.35;

  // starfield twinkle
  float stars = 0.0;
  float density = u_mobile < 0.5 ? 120.0 : 60.0;
  vec2 g = floor(uv * density);
  float h = hash(g);
  if (h > 0.97) {
    float tw = 0.5 + 0.5*sin(u_time*2.0 + h*100.0);
    stars = tw * (h-0.97)*33.0;
  }
  col += vec3(1.0) * stars;

  // bokeh particles
  float bokeh = 0.0;
  for (int i=0;i<12;i++){
    if (u_mobile > 0.5 && i > 6) break;
    float fi = float(i);
    vec2 center = vec2(0.1+fi*0.075, 0.2 + sin(t+fi)*0.3);
    center.x = fract(center.x + t*0.05*fi);
    float d = distance(uv, center);
    float r = 0.03 + fi*0.005;
    bokeh += smoothstep(r, r*0.3, d) * 0.25;
  }
  col += vec3(0.9,0.95,1.0) * bokeh;

  // frost glass overlay
  float frost = noise(uv*8.0 + t*0.5)*0.15;
  col += vec3(0.6,0.7,0.9)*frost;

  gl_FragColor = vec4(col, 1.0);
}
`;

export function initShaders() {
  const canvas = document.createElement('canvas');
  canvas.id = 'aurora';
  canvas.style.cssText = 'position:fixed;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none;';
  document.body.prepend(canvas);

  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.innerWidth < 768 || (navigator.hardwareConcurrency||4) <= 4;

  if (!gl) {
    // fallback CSS
    canvas.style.background = 'linear-gradient(180deg,#0b1020,#1a2a4a)';
    document.body.classList.add('no-webgl');
    return { update(){}, draw(){}, resize(){} };
  }

  function compile(type, src){ const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){ console.warn(gl.getShaderInfoLog(s)); } return s; }
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog,'a_pos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);

  const uRes = gl.getUniformLocation(prog,'u_res');
  const uTime = gl.getUniformLocation(prog,'u_time');
  const uMobile = gl.getUniformLocation(prog,'u_mobile');

  let start = performance.now();
  function resize(){
    const dpr = mobile ? 1 : Math.min(window.devicePixelRatio||1,2);
    canvas.width = Math.floor(window.innerWidth*dpr);
    canvas.height = Math.floor(window.innerHeight*dpr);
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  resize();
  window.addEventListener('resize', resize);

  const api = {
    update(_dt){},
    draw(){
      if (reduced) return;
      gl.useProgram(prog);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (performance.now()-start)/1000);
      gl.uniform1f(uMobile, mobile?1:0);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    },
    resize
  };
  return api;
}

// main.js rAF wiring helper
export function runShaderLoop(api) {
  let last = performance.now();
  function frame(now){
    const dt = now - last; last = now;
    api.update(dt);
    api.draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
