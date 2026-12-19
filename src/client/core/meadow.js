import { $, clamp } from './dom.js';
const random = (low, high) => low + Math.random() * (high - low);
const colors = ['#ffe7a7', '#fff9de', '#ffcab2', '#ffdfda', '#c1cf6c'];
const tau = Math.PI * 2;

export function createMeadow(ctx, section, pointer) {
  const scenery = $('.scenery', section);
  const footer = section.id === 'contact';
  let width,
    height,
    pan = 0,
    lift = 0;
  let petals = [],
    grass = [];
  function petal(x, y, burst = false) {
    const depth = random(0.3, 1);
    return {
      x,
      y,
      depth,
      vx: burst ? random(-135, 135) : 0,
      vy: burst ? random(-130, 20) : 0,
      phase: random(0, tau),
      color: colors[Math.floor(Math.random() * colors.length)],
      age: burst ? 0 : 1,
    };
  }
  function resize(w, h) {
    width = w;
    height = h;
    petals = Array.from({ length: Math.round(clamp(w / 36, 16, 44) * (footer ? 1.6 : 1)) }, () =>
      petal(random(0, w), random(0.1, 0.99) * h),
    );
    grass = Array.from({ length: Math.round(w * 0.72) }, () => {
      const x = random(-15, w + 15);
      const depth = random(0.1, 1);
      const edge = Math.abs(x / w - 0.5) * 2;
      return {
        x,
        length: (0.35 + edge ** 2) * random(26, Math.min(125, height * 0.16)) * depth,
        tilt: random(-0.48, 0.55),
        depth,
        seed: Math.random() < 0.14,
        color: ['#243b18', '#4f651f', '#a4a240', '#e0b85f', '#799135'][Math.floor(random(0, 5))],
      };
    });
  }
  const blooms = [];
  function scatter() {
    if (footer) {
      if (blooms.length === 8) blooms.shift();
      blooms.push({ x: pointer.x, y: pointer.y, age: 0 });
    }
    for (let i = 0; i < 12; i++) petals.push(petal(pointer.x, pointer.y, true));
    if (petals.length > 90) petals.splice(0, 12);
  }
  // A few short, tapering slipstreams cross the grass, lifted by the pointer.
  function drawWind(time) {
    const span = Math.min(width * 0.28, 290);
    for (let i = 0; i < 4; i++) {
      const phase = (time * (0.075 + i * 0.009) + i * 0.31) % 1;
      const x = phase * (width + span) - span;
      const y = height * (0.66 + i * 0.072) + Math.sin(phase * tau) * 15;
      const pull = pointer.active
        ? clamp(1 - Math.hypot(pointer.x - x - span / 2, pointer.y - y) / 250)
        : 0;
      ctx.globalAlpha = 0.23 * Math.sin(phase * Math.PI);
      const stroke = ctx.createLinearGradient(x, y, x + span, y);
      stroke.addColorStop(0, 'transparent');
      stroke.addColorStop(0.6, '#fff9db');
      stroke.addColorStop(1, 'transparent');
      ctx.strokeStyle = stroke;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(
        x + span * 0.36,
        y - 10,
        x + span * 0.58,
        y + 10 + pull * (pointer.y - y),
        x + span,
        y - 9,
      );
      ctx.stroke();
    }
  }
  function drawGrass(time, gust) {
    for (const blade of grass) {
      const { x, length, tilt, depth } = blade;
      const sweep = Math.sin(time * 1.9 - x * 0.016) + 0.38 * Math.sin(x * 0.042 - time * 2.8);
      const distance = Math.hypot(pointer.x - x, pointer.y - height + length);
      const influence = pointer.active ? clamp(1 - distance / 156) ** 2 : 0;
      const bend =
        tilt +
        0.21 +
        gust * 0.16 +
        sweep * 0.18 +
        influence * (clamp((x - pointer.x) / 45, -1, 1) + pointer.dx * 0.035);
      const dx = Math.sin(bend) * length,
        tip = height - length * (0.6 + 0.4 * Math.cos(bend));
      ctx.globalAlpha = 0.42 + depth * 0.5;
      ctx.fillStyle = blade.color;
      ctx.beginPath();
      ctx.moveTo(x - 1, height);
      ctx.quadraticCurveTo(x + dx * 0.2, height - length * 0.55, x + dx, tip);
      ctx.quadraticCurveTo(x + dx * 0.28, height - length * 0.5, x + 1.4 * depth, height);
      ctx.fill();
      if (blade.seed) {
        ctx.fillStyle = '#eed384';
        ctx.beginPath();
        ctx.ellipse(x + dx, tip, 1.2, depth * 6, bend, 0, tau);
        ctx.fill();
      }
    }
  }
  function drawPetals(time, dt, gust) {
    for (const p of petals) {
      const dx = p.x - pointer.x,
        dy = p.y - pointer.y;
      const distance = Math.max(1, Math.hypot(dx, dy));
      const force = pointer.active ? clamp(1 - distance / 180) ** 2 : 0;
      const flutter = time * 1.8 + p.phase;
      p.vx += ((dx / distance) * 880 + pointer.dx * 50) * force * dt;
      p.vy += ((dy / distance) * 880 + pointer.dy * 50) * force * dt;
      p.vx *= Math.exp(-2.6 * dt);
      p.vy *= Math.exp(-2.6 * dt);
      p.x += dt * (p.vx + (33 + gust * 15 + 11 * Math.cos(flutter)) * p.depth);
      p.y += dt * (p.vy + (14 * Math.sin(flutter) - 11 + gust * 6) * p.depth);
      p.age += dt;
      if (p.x > width + 20 || p.y < -20 || p.y > height + 20 || p.x < -30) {
        Object.assign(
          p,
          Math.random() < 0.55
            ? petal(-12, random(0.12, 0.96) * height)
            : petal(random(0, width), height + 8),
        );
      }
      const size = 2 + 8 * p.depth ** 2;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(flutter * 0.7 + 0.6 * Math.sin(flutter));
      ctx.scale(size, size * (0.12 + 0.72 * Math.abs(Math.sin(flutter))));
      ctx.globalAlpha =
        (0.38 + 0.57 * p.depth) * clamp(p.age * 4) * clamp((p.y / height - 0.02) * 6);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(-1, 0);
      ctx.bezierCurveTo(-0.2, -0.86, 1, -0.64, 1, 0.05);
      ctx.quadraticCurveTo(0.46, 0.78, -1, 0);
      ctx.fill();
      ctx.fillStyle = '#c8804c77';
      ctx.beginPath();
      ctx.moveTo(-1, 0);
      ctx.quadraticCurveTo(0.2, 0.08, 0.88, 0);
      ctx.quadraticCurveTo(0.35, 0.64, -1, 0);
      ctx.fill();
      ctx.restore();
    }
  }
  function drawBlooms(dt) {
    for (const bloom of blooms) {
      bloom.age += dt;
      const radius = Math.min(1, bloom.age * 4) * 12;
      ctx.save();
      ctx.translate(bloom.x, bloom.y);
      ctx.rotate(bloom.age * 0.4);
      ctx.globalAlpha = clamp((1.6 - bloom.age) * 1.5);
      ctx.fillStyle = '#fff7db';
      for (let j = 0; j < 8; j++) {
        ctx.rotate(tau / 8);
        ctx.beginPath();
        ctx.ellipse(0, radius, radius * 0.42, radius * 0.88, 0, 0, tau);
        ctx.fill();
      }
      ctx.fillStyle = '#edba42';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.5, 0, tau);
      ctx.fill();
      ctx.restore();
    }
    while (blooms[0]?.age > 1.6) blooms.shift();
  }
  function draw(time, dt) {
    if (!width || !height) return;
    const ease = 1 - Math.exp(-dt * 3);
    pan += ((pointer.active ? pointer.x / width - 0.5 : 0) - pan) * ease;
    lift += ((pointer.active ? pointer.y / height - 0.5 : 0) - lift) * ease;
    const scroll = clamp(section.getBoundingClientRect().top / height, -1, 1);
    const gust = Math.sin(time * 0.91) + pan * 0.85;
    // Keep each sky band inside the overscan even on narrow phones.
    const span = Math.min(1, width / 900);
    scenery.style.setProperty('--pan', -pan * 12 * span + 'px');
    scenery.style.setProperty('--rise', -lift * 10 - scroll * height * 0.022 + 'px');
    scenery.style.setProperty('--far', (Math.sin(time * 0.115) * 21 + pan * 12) * span + 'px');
    scenery.style.setProperty('--near', (Math.sin(time * 0.19 + 1) * 24 + pan * 16) * span + 'px');
    ctx.clearRect(0, 0, width, height);
    drawWind(time);
    drawGrass(time, gust);
    ctx.globalAlpha = 1;
    drawPetals(time, dt, gust);
    drawBlooms(dt);
    pointer.dx *= 0.68;
    pointer.dy *= 0.68;
  }
  return { resize, scatter, draw };
}
