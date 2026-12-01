(() => {
  const canvas = document.getElementById('particle-flow');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const palette = ['#247fc0', '#0d9a83', '#8a61b8'];
  const turn = Math.PI * 2;
  let width, height;
  let time = 0, previous = null, frame = 0;
  let visible = true;

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const spacing = width < 600 ? 6.5 : 8;
    const count = Math.ceil(width / spacing);
    const amplitude = height * .17;
    for (let strand = 0; strand < palette.length; strand++) {
      ctx.fillStyle = palette[strand];
      for (let thread = -4; thread <= 4; thread++) {
        const offset = thread / 4;
        const drift = time * 10 + strand * 11 + thread * 2.7;
        ctx.globalAlpha = .80 - Math.abs(offset) * .27;
        ctx.beginPath();
        for (let i = -1; i <= count; i++) {
          const x = (i * spacing + drift % spacing);
          const u = x / width;
          const phase = turn * (1.35 * u + strand / 3) - time * .16;
          const depth = Math.cos(phase);
          const axis = height * (.52 + .11 * Math.sin(turn * u + .35));
          const spread = height * (.049 + .020 * depth);
          const y = axis + amplitude * Math.sin(phase) + offset * spread
            + 2.5 * Math.sin(u * 28 + time * .2 + thread * .35);
          const radius = (width < 600 ? 1 : 1.32) * (1 + .18 * depth - .14 * Math.abs(offset));
          ctx.moveTo(x + radius, y);
          ctx.arc(x, y, radius, 0, turn);
        }
        ctx.fill();
      }
    }
  }

  function tick(now) {
    if (previous === null || now - previous >= 32) {
      if (previous !== null) time += Math.min(now - previous, 100) / 1000;
      previous = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = null;
    if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (width && height) draw();
  }

  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
