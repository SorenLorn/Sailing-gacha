/**
 * Pixel Snow 背景叠加层（参考 React Bits Pixel Snow 的视觉特征复现）。
 *
 * 特征：像素化雪花、多层深度、缓慢飘落、横向摇摆，鼠标经过时被拨开。
 * 实现为纯 Canvas + requestAnimationFrame，不依赖第三方库。
 */

const CONFIG = {
  count: 180,
  pixelSize: 3,
  speed: [0.25, 1.25],
  size: [1, 3],
  depth: [0.35, 1],
  colors: ['#ffffff', '#dbeafe', '#bfe4ff'],
  drift: 0.18,
  repelRadius: 100,
  repelForce: 2.2,
};

const random = (min, max) => min + Math.random() * (max - min);
const coarsePointer = window.matchMedia('(pointer: coarse)').matches;

export function createPixelSnow(canvas) {
  if (!canvas) return { setEnabled() {}, destroy() {} };

  const ctx = canvas.getContext('2d');
  if (!ctx) return { setEnabled() {}, destroy() {} };

  const pointer = { x: -9999, y: -9999, active: false };

  let width = 0;
  let height = 0;
  let flakes = [];
  let frameId = null;
  let enabled = false;
  let pageVisible = !document.hidden;

  function targetCount() {
    const area = Math.max(1, width * height);
    const maxCount = coarsePointer ? 120 : 260;
    const minCount = coarsePointer ? 32 : 48;
    return Math.max(minCount, Math.min(maxCount, Math.round((CONFIG.count * area) / (1440 * 900))));
  }

  function createFlake(initial = true) {
    const depth = random(CONFIG.depth[0], CONFIG.depth[1]);

    return {
      x: random(0, width),
      y: initial ? random(0, height) : random(-48, -8),
      depth,
      cells: Math.round(random(CONFIG.size[0], CONFIG.size[1])),
      speed: random(CONFIG.speed[0], CONFIG.speed[1]) * (0.55 + depth * 0.7),
      color: CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)],
      phase: random(0, Math.PI * 2),
    };
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width || window.innerWidth);
    height = Math.max(1, rect.height || window.innerHeight);

    const dpr = Math.min(window.devicePixelRatio || 1, coarsePointer ? 1.25 : 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    flakes = Array.from({ length: targetCount() }, () => createFlake(true));
  }

  function drawFlake(flake) {
    const p = CONFIG.pixelSize;
    const gx = Math.round(flake.x / p) * p;
    const gy = Math.round(flake.y / p) * p;

    ctx.globalAlpha = 0.2 + flake.depth * 0.58;
    ctx.fillStyle = flake.color;
    ctx.fillRect(gx, gy, p, p);

    if (flake.cells >= 2) {
      ctx.fillRect(gx - p, gy, p, p);
      ctx.fillRect(gx + p, gy, p, p);
      ctx.fillRect(gx, gy - p, p, p);
      ctx.fillRect(gx, gy + p, p, p);
    }

    if (flake.cells >= 3) {
      ctx.fillRect(gx - p * 2, gy, p, p);
      ctx.fillRect(gx + p * 2, gy, p, p);
      ctx.fillRect(gx, gy - p * 2, p, p);
      ctx.fillRect(gx, gy + p * 2, p, p);
      ctx.fillRect(gx - p, gy - p, p, p);
      ctx.fillRect(gx + p, gy + p, p, p);
      ctx.fillRect(gx + p, gy - p, p, p);
      ctx.fillRect(gx - p, gy + p, p, p);
    }
  }

  function updateFlake(flake) {
    flake.y += flake.speed;
    flake.x += Math.sin((flake.y + flake.phase) * 0.012) * CONFIG.drift * flake.depth;

    if (pointer.active) {
      const dx = flake.x - pointer.x;
      const dy = flake.y - pointer.y;
      const distance = Math.hypot(dx, dy);

      if (distance > 0 && distance < CONFIG.repelRadius) {
        const force = (1 - distance / CONFIG.repelRadius) * CONFIG.repelForce * flake.depth;
        flake.x += (dx / distance) * force;
        flake.y += (dy / distance) * force;
      }
    }

    if (
      flake.y > height + CONFIG.pixelSize * 10 ||
      flake.x < -80 ||
      flake.x > width + 80
    ) {
      Object.assign(flake, createFlake(false));
      flake.x = random(0, width);
    }
  }

  function renderFrame() {
    if (!enabled || !pageVisible) {
      frameId = null;
      return;
    }

    ctx.clearRect(0, 0, width, height);

    for (const flake of flakes) {
      updateFlake(flake);
      drawFlake(flake);
    }

    ctx.globalAlpha = 1;
    frameId = requestAnimationFrame(renderFrame);
  }

  function stop() {
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
    ctx.clearRect(0, 0, width, height);
  }

  function start() {
    if (frameId !== null || !enabled || !pageVisible) return;
    frameId = requestAnimationFrame(renderFrame);
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    if (enabled) start();
    else stop();
  }

  function handlePointerMove(event) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  }

  function handlePointerLeave() {
    pointer.active = false;
  }

  function handleVisibility() {
    pageVisible = !document.hidden;
    if (pageVisible) start();
    else stop();
  }

  function destroy() {
    stop();
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerleave', handlePointerLeave);
    document.removeEventListener('visibilitychange', handleVisibility);
  }

  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerleave', handlePointerLeave);
  document.addEventListener('visibilitychange', handleVisibility);

  return { setEnabled, destroy };
}
