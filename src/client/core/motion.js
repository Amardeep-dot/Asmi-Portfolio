import { $, $$, clamp } from './dom.js';
import { onScroll } from './scroll.js';
import { createMeadow } from './meadow.js';

// The same clock drives the visible scenes, so a gust keeps its rhythm across sections.
export function initMotion() {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const control = $('.motion-toggle');
  const root = document.documentElement;
  const scenes = new Map();
  const visible = new Set();
  let paused = preference.matches,
    frame = 0,
    previous = 0,
    time = 0;
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    }
    schedule();
  });
  for (const section of $$('main > .section, .landscape')) {
    const landscape = section.classList.contains('landscape');
    const canvas = landscape ? $('.breeze', section) : document.createElement('canvas');
    if (!landscape) {
      canvas.setAttribute('aria-hidden', 'true');
      canvas.className = 'contours';
      section.prepend(canvas);
    }
    const context = canvas.getContext('2d');
    if (!context) continue;
    const pointer = { x: -999, y: -999, dx: 0, dy: 0, active: false };
    const scene = landscape
      ? createMeadow(context, section, pointer)
      : createContours(context, section, pointer);
    scenes.set(section, scene);
    function resize() {
      const width = canvas.clientWidth,
        height = canvas.clientHeight;
      // Cap the backing buffers on wide and high-density displays.
      const scale = Math.min(
        landscape ? 1.5 : 1,
        devicePixelRatio || 1,
        Math.sqrt(2600000 / Math.max(1, width * height)),
      );
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      scene.resize(width, height);
      schedule();
    }
    new ResizeObserver(resize).observe(canvas);
    const move = (event) => {
      if (paused) return;
      const rect = canvas.getBoundingClientRect(),
        x = event.clientX - rect.left,
        y = event.clientY - rect.top;
      pointer.dx = pointer.active ? clamp(x - pointer.x, -48, 48) : 0;
      pointer.dy = pointer.active ? clamp(y - pointer.y, -48, 48) : 0;
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    };
    section.addEventListener('pointermove', move, { passive: true });
    section.addEventListener('pointerdown', (event) => {
      if (paused || event.target.closest('a,button')) return;
      move(event);
      scene.scatter?.();
    });
    const leave = () => {
      pointer.active = false;
    };
    section.addEventListener('pointerleave', leave);
    section.addEventListener('pointercancel', leave);
    section.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch') leave();
    });
    observer.observe(section);
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    if (!visible.size || document.hidden) return;
    if (!paused && now - previous < 1000 / 48) {
      schedule();
      return;
    }
    const dt = paused ? 0 : Math.min(0.05, (now - previous) / 1000);
    previous = now;
    time += dt;
    for (const section of visible) scenes.get(section).draw(time, dt);
    if (!paused) schedule();
  }
  function setMotion(stop) {
    paused = stop;
    root.classList.toggle('paused', stop);
    root.classList.toggle('motion-enabled', !stop);
    control.title = stop ? 'Play motion' : 'Pause motion';
    control.setAttribute('aria-label', control.title);
    schedule();
  }
  control.onclick = () => setMotion(!paused);
  preference.addEventListener('change', () => setMotion(preference.matches));
  document.addEventListener('visibilitychange', schedule);
  onScroll(() => {
    if (!paused) schedule();
  });
  setMotion(paused);
  initMetal();
}

function initMetal() {
  const targets = '.button,.filter,.service-toggle,.motion-toggle';
  let active;
  function release() {
    if (!active) return;
    for (const name of ['--mx', '--my', '--shine', '--shine-y', '--glint'])
      active.style.removeProperty(name);
    active = null;
  }
  document.addEventListener(
    'pointermove',
    (event) => {
      const target = event.target.closest(targets);
      if (active !== target) release();
      if (
        !target ||
        event.pointerType === 'touch' ||
        document.documentElement.classList.contains('paused')
      )
        return;
      active = target;
      const box = target.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width,
        y = (event.clientY - box.top) / box.height;
      target.style.setProperty('--mx', (x - 0.5) * 10 + 'px');
      target.style.setProperty('--my', (y - 0.5) * 8 + 'px');
      target.style.setProperty('--glint', x * 220 + y * 80 + 'deg');
      target.style.setProperty('--shine', x * 100 + '%');
      target.style.setProperty('--shine-y', y * 100 + '%');
    },
    { passive: true },
  );
  document.addEventListener('pointerout', (event) => {
    if (active && !active.contains(event.relatedTarget)) release();
  });
  window.addEventListener('blur', release);
}

function createContours(ctx, section, pointer) {
  const dark = section.matches('#about,#work');
  let width,
    height,
    x = 0.7,
    y = 0.4;
  return {
    resize(w, h) {
      width = w;
      height = h;
    },
    draw(time, dt) {
      if (!width || !height) return;
      const rect = section.getBoundingClientRect();
      const scroll = rect.top / (innerHeight + rect.height);
      const ease = 1 - Math.exp(-dt * 4);
      x += ((pointer.active ? pointer.x / width : 0.7) - x) * ease;
      y += ((pointer.active ? pointer.y / height : 0.4) - y) * ease;
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = dark ? 'rgba(186,222,186,.16)' : 'rgba(64,103,81,.15)';
      ctx.lineWidth = 1;
      const wave = Math.sin(time * 0.36 + scroll * 4) * 0.06;
      for (let i = 0; i < 21; i++) {
        const f = i / 20;
        ctx.beginPath();
        switch (section.id) {
          case 'work':
            ctx.moveTo(width * (0.14 + f * 0.28), 0);
            ctx.bezierCurveTo(
              width * x,
              height * (0.25 + wave),
              width * 0.6,
              height * y,
              width,
              height * (0.2 + f * 0.6 + wave),
            );
            break;
          case 'projects':
            ctx.ellipse(
              width * (0.9 + x * 0.14),
              height * (0.4 + y * 0.24),
              width * (0.1 + f * 0.28 + wave),
              height * (0.19 + f * 0.3),
              0.35 + wave,
              0,
              Math.PI * 2,
            );
            break;
          case 'about':
            ctx.moveTo(0, height * (0.52 + f * 0.52));
            ctx.bezierCurveTo(
              width * x,
              height * (0.95 + wave),
              width * 0.19,
              height * (y + wave),
              width * (0.22 + f * 0.57),
              height,
            );
            break;
          case 'services':
            ctx.moveTo(width * (0.78 + f * 0.28), 0);
            ctx.bezierCurveTo(
              width * (x + 0.2),
              height * 0.28,
              width * (0.54 + f * 0.25 + wave),
              height * y,
              width * (0.75 + f * 0.28),
              height,
            );
            break;
        }
        ctx.stroke();
      }
    },
  };
}
