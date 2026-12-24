export function initSnow() {
  const canvas = document.getElementById('snow');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let flakes = [];
  let intensity = 60;
  let boost = 1;
  function resize(){ canvas.width=innerWidth*devicePixelRatio; canvas.height=innerHeight*devicePixelRatio; ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0); }
  resize(); window.addEventListener('resize', resize);
  function spawn(n){
    flakes = [];
    for(let i=0;i<n;i++){
      flakes.push({ x: Math.random()*innerWidth, y: Math.random()*innerHeight, r: 1+Math.random()*3, v: 0.5+Math.random()*1.5, a: Math.random()*Math.PI*2 });
    }
  }
  spawn(intensity);
  window.addEventListener('snow:intensity', (e)=>{ intensity=e.detail; spawn(Math.round(intensity*boost)); });
  window.addEventListener('snow:boost', (e)=>{ boost=e.detail; spawn(Math.round(intensity*boost)); });
  let paused=false;
  document.addEventListener('visibilitychange', ()=>{ paused=document.hidden; });
  function loop(){
    if(!paused){
      ctx.clearRect(0,0,innerWidth,innerHeight);
      ctx.fillStyle='rgba(255,255,255,0.85)';
      for(const f of flakes){
        f.y += f.v*boost; f.x += Math.sin(f.a)*0.5; f.a += 0.01;
        if(f.y>innerHeight){ f.y=-5; f.x=Math.random()*innerWidth; }
        ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2); ctx.fill();
      }
    }
    requestAnimationFrame(loop);
  }
  loop();
}
