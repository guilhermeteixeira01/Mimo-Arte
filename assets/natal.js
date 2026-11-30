// ============================================================
// MIMO & ARTE — NEVE CAINDO (tema de Natal)
// Canvas leve, fixo e sem interação. Pausa com a aba oculta
// e não roda para quem prefere movimento reduzido.
// ============================================================

(function(){

  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.className = 'xmas-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const colors = ['255,255,255', '207,233,250', '232,244,255'];

  let width = 0;
  let height = 0;
  let flakes = [];
  let running = true;
  let last = performance.now();

  function makeFlake(randomY){
    const r = Math.random() * 2.2 + .8;

    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      r: r,
      speed: r * 14 + Math.random() * 10,
      drift: Math.random() * Math.PI * 2,
      sway: Math.random() * .6 + .3,
      alpha: Math.random() * .4 + .55,
      color: colors[Math.floor(Math.random() * colors.length)],
      crystal: Math.random() < .12
    };
  }

  function resize(){
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const target = Math.max(18, Math.min(70, Math.round(width / 22)));

    while(flakes.length < target){
      flakes.push(makeFlake(true));
    }

    flakes.length = target;
  }

  function drawCrystal(f){
    const size = f.r * 2.6;

    ctx.strokeStyle = 'rgba(' + f.color + ',' + f.alpha + ')';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for(let i = 0; i < 3; i++){
      const a = f.drift + i * Math.PI / 3;
      ctx.moveTo(f.x - Math.cos(a) * size, f.y - Math.sin(a) * size);
      ctx.lineTo(f.x + Math.cos(a) * size, f.y + Math.sin(a) * size);
    }

    ctx.stroke();
  }

  function frame(now){
    if(!running){
      return;
    }

    const dt = Math.min((now - last) / 1000, .05);
    last = now;

    ctx.clearRect(0, 0, width, height);

    for(const f of flakes){
      f.drift += dt * f.sway;
      f.y += f.speed * dt;
      f.x += Math.sin(f.drift) * f.sway * 18 * dt;

      if(f.y > height + 10){
        Object.assign(f, makeFlake(false));
      }

      if(f.x > width + 10){ f.x = -10; }
      if(f.x < -10){ f.x = width + 10; }

      if(f.crystal){
        drawCrystal(f);
      }else{
        ctx.fillStyle = 'rgba(' + f.color + ',' + f.alpha + ')';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    requestAnimationFrame(frame);
  }

  document.addEventListener('visibilitychange', function(){
    running = !document.hidden;

    if(running){
      last = performance.now();
      requestAnimationFrame(frame);
    }
  });

  window.addEventListener('resize', resize);

  resize();
  requestAnimationFrame(frame);

})();
