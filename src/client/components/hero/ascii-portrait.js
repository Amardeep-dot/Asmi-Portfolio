import { clamp, reducedMotion } from '../../core/dom.js';

const GLYPHS = '*#%@&0$+=';
const GLITCH_GLYPHS = ['0', '1', '+', '#', ':', '=', '%'];
const TICK = 1000 / 27;
function pseudoRandom(n) {
  const v = Math.sin(n * 13.713 + 3.37) * 41371.7;
  return v - Math.floor(v);
}
function color(r, g, b, luminosity) {
  // Dark clothing remains readable against the landscape, while the original
  // image colors retain facial and garment details.
  const mix = 0.17 + (1 - luminosity) * 0.09;
  const quantize = (value) => Math.round(clamp(value, 0, 255) / 8) * 8;
  return (
    'rgb(' +
    [
      quantize(r + (77 - r) * mix + 5),
      quantize(g + (170 - g) * mix + 12),
      quantize(b + (242 - b) * mix + 15),
    ]
      .map((v) => Math.min(v, 255))
      .join(',') +
    ')'
  );
}

/**
 * Independently implemented living portrait. Samples an alpha-masked source image
 * into colored monospace cells, then layers reveal, movement and chromatic glitch.
 * No third-party portrait data or source code is used.
 */
export function initLivingPortrait(canvas, image, stage) {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  const sampler = document.createElement('canvas');
  const sampleCtx = sampler.getContext('2d', { willReadFrequently: true });
  if (!sampleCtx) return;

  const reduced = reducedMotion();
  let cells = [],
    width = 0,
    height = 0,
    cellW,
    cellH,
    frameId = 0;
  let visible = true,
    pointer = null,
    start = 0,
    previous = 0;
  let frameCount = 0;
  function resize() {
    if (!image.naturalWidth) return;
    const rect = stage.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ratio = image.naturalWidth / image.naturalHeight;
    const fitW = Math.min(width, height * ratio);
    const fitH = fitW / ratio;
    const xOrigin = (width - fitW) / 2;
    const yOrigin = height - fitH;
    // Bound glyph count on mobile and on high-DPI displays.
    const cols = Math.min(150, Math.max(65, Math.floor(fitW / (width < 430 ? 3.8 : 4.7))));
    cellW = fitW / cols;
    cellH = cellW * 1.55;
    const rows = Math.max(1, Math.round(fitH / cellH));
    sampler.width = cols;
    sampler.height = rows;
    sampleCtx.drawImage(image, 0, 0, cols, rows);
    const data = sampleCtx.getImageData(0, 0, cols, rows).data;
    cells = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const i = (row * cols + col) * 4;
        const alpha = data[i + 3] / 255;
        if (alpha < 0.19) continue;
        const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
        const lum = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 255;
        const seed = pseudoRandom(i);
        const glyph =
          GLYPHS[Math.min(GLYPHS.length - 1, Math.floor((0.28 + lum * 0.65) * GLYPHS.length))];
        cells.push({
          x: xOrigin + (col + 0.5) * cellW,
          y: yOrigin + (row + 0.5) * cellH,
          row,
          col,
          lum,
          glyph,
          alpha: Math.min(1, alpha * 1.12),
          color: color(r, g, b, lum),
          seed,
          reveal: (row / rows) * 1.4 + seed * 0.37,
        });
      }
    }
    draw(performance.now(), true);
    stage.classList.add('rendered');
  }
  function draw(now, force = false) {
    if (!cells.length || (!force && now - previous < TICK)) return;
    if (!start) start = now;
    previous = now;
    frameCount++;
    const elapsed = (now - start) / 1000;
    const breathing = reduced ? 0 : Math.sin(elapsed * 1.55) * 0.85;
    const glitch = !reduced && elapsed > 1.9 && (elapsed + 1.1) % 6.7 < 0.23;
    const glitchRow = Math.floor((elapsed * 26) % 62);
    ctx.clearRect(0, 0, width, height);
    ctx.font =
      '600 ' + (cellH * 1.07).toFixed(2) + 'px ui-monospace, SFMono-Regular, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const cell of cells) {
      const materialization = reduced ? 1 : clamp((elapsed - cell.reveal + 0.65) * 2.6);
      if (materialization <= 0) continue;
      let x = cell.x,
        y = cell.y - breathing * (0.35 + cell.seed * 0.65);
      const revealDrop = (1 - materialization) * (8 + cell.seed * 32);
      y -= revealDrop;
      if (pointer && !reduced) {
        const dx = x - pointer.x,
          dy = y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 95 * 95) {
          const distance = Math.sqrt(d2);
          const wave = Math.sin(distance * 0.12 - elapsed * 10) * (1 - distance / 95) * 4;
          x += (dx / Math.max(distance, 1)) * wave;
          y += (dy / Math.max(distance, 1)) * wave;
        }
      }
      const displaced = glitch && (cell.row % 62 === glitchRow || cell.row % 62 === glitchRow + 1);
      let glyph = cell.glyph;
      if (displaced) {
        x += Math.sin(cell.row) * 9;
        glyph = GLITCH_GLYPHS[(cell.col + frameCount) % GLITCH_GLYPHS.length];
      }
      if (!reduced && cell.seed > 0.985 && Math.sin(elapsed * 3 + cell.seed * 100) > 0.97)
        glyph = '+';
      ctx.globalAlpha = cell.alpha * materialization * (0.92 + cell.lum * 0.08);
      if (displaced) {
        ctx.fillStyle = '#e174fb';
        ctx.fillText(glyph, x + 2, y);
        ctx.fillStyle = '#7df9ed';
      } else ctx.fillStyle = cell.color;
      ctx.fillText(glyph, x, y);
    }
    ctx.globalAlpha = 1;
  }
  function animate(now) {
    if (!visible || document.hidden) {
      frameId = 0;
      return;
    }
    draw(now);
    frameId = requestAnimationFrame(animate);
  }
  function startAnimation() {
    if (!reduced && visible && !frameId && !document.hidden)
      frameId = requestAnimationFrame(animate);
  }
  function ready() {
    resize();
    startAnimation();
  }
  if (image.complete && image.naturalWidth) ready();
  else image.addEventListener('load', ready, { once: true });
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) startAnimation();
    else if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  }).observe(stage);
  document.addEventListener('visibilitychange', startAnimation);
  if (!reduced) {
    stage.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const box = stage.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
    });
    stage.addEventListener('pointerleave', () => {
      pointer = null;
    });
  }
}
