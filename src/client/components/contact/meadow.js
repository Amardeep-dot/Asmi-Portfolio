import { $ } from '../../core/dom.js';
export function initMeadow() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The footer has drifting petals, responsive blooms and subtle landscape parallax.
  const footer = $('#contact'),
    canvas = $('#flowerCanvas'),
    ctx = canvas.getContext('2d');
  let W = 0,
    H = 0,
    petals = [],
    blooms = [],
    lastSpawn = 0,
    anim = 0,
    visible = false,
    prev = 0;
  const random = (a, b) => a + Math.random() * (b - a),
    colors = ['#f6e8a8', '#e8d3f5', '#ffd7d7', '#f6f9c8', '#d5e9ab'];
  function resizeCanvas() {
    let r = footer.getBoundingClientRect(),
      dpr = Math.min(devicePixelRatio || 1, 1.6);
    W = r.width;
    H = r.height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  new ResizeObserver(resizeCanvas).observe(footer);
  resizeCanvas();
  function petal(x, y, burst = false) {
    if (petals.length > 120) petals.shift();
    petals.push({
      x,
      y,
      vx: random(-0.4, 1.6) * (burst ? 2 : 1),
      vy: random(-0.65, -0.18),
      s: random(2.2, 5),
      a: random(0, Math.PI * 2),
      spin: random(-0.035, 0.035),
      life: burst ? random(75, 155) : random(130, 280),
      max: 280,
      c: colors[Math.floor(Math.random() * colors.length)],
    });
  }
  function bloom(x, y) {
    if (blooms.length > 20) blooms.shift();
    blooms.push({ x, y, t: 0, c: colors[Math.floor(Math.random() * colors.length)] });
    for (let i = 0; i < 9; i++) petal(x + random(-9, 9), y + random(-6, 6), true);
  }
  function frame(t) {
    if (!visible || reduced) {
      anim = 0;
      return;
    }
    ctx.clearRect(0, 0, W, H);
    const dt = Math.min(2, prev ? (t - prev) / 16.7 : 1);
    prev = t;
    if (Math.random() < 0.08 && petals.length < 35) petal(random(0, W), random(H * 0.55, H));
    petals = petals.filter((p) => p.life > 0);
    for (const p of petals) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.spin * dt;
      p.life -= dt;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.globalAlpha = Math.min(0.78, p.life / 35);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.s, p.s * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    blooms = blooms.filter((b) => b.t < 100);
    for (const b of blooms) {
      b.t += dt;
      const s = Math.min(1, b.t / 12) * 11;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.globalAlpha = Math.min(1, (100 - b.t) / 45) * 0.9;
      ctx.fillStyle = b.c;
      for (let i = 0; i < 5; i++) {
        ctx.rotate((Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.8, s * 0.54, s * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e9c367';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.43, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    anim = requestAnimationFrame(frame);
  }
  new IntersectionObserver(
    (e) => {
      visible = e[0].isIntersecting;
      if (visible && !anim && !reduced) anim = requestAnimationFrame(frame);
      else if (!visible && anim) {
        cancelAnimationFrame(anim);
        anim = 0;
        prev = 0;
      }
    },
    { threshold: 0 },
  ).observe(footer);
  footer.addEventListener('pointermove', (e) => {
    if (reduced || e.pointerType === 'touch') return;
    const r = footer.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    $('.flower-bg').style.transform =
      'scale(1.05) translate(' + (x / W - 0.5) * -13 + 'px,' + (y / H - 0.5) * -9 + 'px)';
    if (performance.now() - lastSpawn > 75 && y > H * 0.48) {
      petal(x, y, true);
      lastSpawn = performance.now();
    }
  });
  footer.addEventListener('pointerdown', (e) => {
    if (reduced || e.target.closest('a,button')) return;
    const r = footer.getBoundingClientRect();
    bloom(e.clientX - r.left, e.clientY - r.top);
  });
}
