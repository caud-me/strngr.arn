// usage: plug-and-play module that renders cursor-reactive perlin noise ascii inside [data-spotlight-post]
(function () {
  const SPOTLIGHT_SELECTOR = '[data-spotlight-post]';
  const ASCII_RAMP = '  .:-=+*#%@';
  const CELL_WIDTH = 13;
  const CELL_HEIGHT = 17;
  const NOISE_SCALE = 0.085;
  const WARP_STRENGTH = 1.65;
  const TIME_SPEED = 0.00055;
  const CURSOR_RADIUS = 210;
  const CURSOR_STRENGTH = 0.6;
  const CURSOR_EASE = 0.16;
  const RIPPLE_FREQ = 0.065;
  const FONT_SPEC = '600 12px "Google Sans Code", ui-monospace, monospace';
  const DEFAULT_COLOR = '#151515';

  // params: none
  function getPerlinEngine() {
    if (!window.StrngrSite) {
      return null;
    }

    if (!window.StrngrSite.perlin) {
      return null;
    }

    return window.StrngrSite.perlin;
  }

  // params: container (required)
  function getTokenColor(container) {
    if (!window.getComputedStyle) {
      return DEFAULT_COLOR;
    }

    const styles = window.getComputedStyle(container);
    const tokenColor = styles.getPropertyValue('--ink-strong');

    if (!tokenColor) {
      return DEFAULT_COLOR;
    }

    const trimmed = tokenColor.trim();

    if (!trimmed) {
      return DEFAULT_COLOR;
    }

    return trimmed;
  }

  // params: container (required)
  function mountCanvas(container) {
    const canvas = document.createElement('canvas');
    canvas.className = 'spotlight-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const firstChild = container.firstChild;
    container.insertBefore(canvas, firstChild);
    return canvas;
  }

  // params: canvas (required), container (required)
  function syncCanvasSize(canvas, container) {
    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const rawWidth = Math.floor(rect.width);
    const rawHeight = Math.floor(rect.height);
    const width = Math.max(1, rawWidth);
    const height = Math.max(1, rawHeight);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);

    return {
      width: width,
      height: height,
      dpr: dpr
    };
  }

  // params: state (required)
  function stepPointerState(state) {
    const deltaX = state.targetX - state.x;
    const deltaY = state.targetY - state.y;
    state.x = state.x + deltaX * CURSOR_EASE;
    state.y = state.y + deltaY * CURSOR_EASE;

    const targetPower = state.active ? 1 : 0;
    const deltaPower = targetPower - state.power;
    state.power = state.power + deltaPower * CURSOR_EASE;
  }

  // params: value (required)
  function shapeContrast(value) {
    const shifted = (value - 0.5) * 1.8 + 0.5;

    if (shifted < 0) {
      return 0;
    }

    if (shifted > 1) {
      return 1;
    }

    return shifted;
  }

  // params: ctx (required), metrics (required), perlin (required), color (required), phase (required), pointer (required)
  function drawAsciiField(ctx, metrics, perlin, color, phase, pointer) {
    const width = metrics.width;
    const height = metrics.height;
    const dpr = metrics.dpr;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    ctx.font = FONT_SPEC;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const cols = Math.ceil(width / CELL_WIDTH);
    const rows = Math.ceil(height / CELL_HEIGHT);
    const rampMax = ASCII_RAMP.length - 1;

    for (let row = 0; row < rows; row += 1) {
      const posY = row * CELL_HEIGHT + CELL_HEIGHT * 0.5;

      for (let col = 0; col < cols; col += 1) {
        const posX = col * CELL_WIDTH + CELL_WIDTH * 0.5;
        const baseX = col * NOISE_SCALE;
        const baseY = row * NOISE_SCALE;

        // warp coordinates with secondary noise for organic flowing ridges
        const warpX = perlin.noise2d(baseX + phase, baseY - phase * 0.7) * WARP_STRENGTH;
        const warpY = perlin.noise2d(baseX - phase * 0.5 + 17.3, baseY + phase * 0.8) * WARP_STRENGTH;
        const rawNoise = perlin.noise2d(baseX + warpX, baseY + warpY);
        let value = shapeContrast(rawNoise);
        let cursorBoost = 0;

        if (pointer.power > 0.01) {
          const dx = posX - pointer.x;
          const dy = posY - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < CURSOR_RADIUS) {
            const falloff = 1 - dist / CURSOR_RADIUS;
            const wave = Math.sin(dist * RIPPLE_FREQ - phase * 8) * 0.5 + 0.5;
            cursorBoost = falloff * (0.45 + wave * 0.55) * CURSOR_STRENGTH * pointer.power;
            value = value + cursorBoost;
          }
        }

        if (value > 1) {
          value = 1;
        }

        const charIndex = Math.floor(value * rampMax);
        const glyph = ASCII_RAMP.charAt(charIndex);

        if (glyph !== ' ') {
          ctx.globalAlpha = 0.16 + value * 0.34 + cursorBoost * 0.32;
          ctx.fillText(glyph, posX, posY);
        }
      }
    }

    ctx.restore();
  }

  // params: container (required), perlin (required)
  function initContainerFx(container, perlin) {
    const canvas = mountCanvas(container);
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      return;
    }

    const color = getTokenColor(container);
    let metrics = syncCanvasSize(canvas, container);
    let startTime = 0;

    const pointer = {
      x: metrics.width * 0.5,
      y: metrics.height * 0.5,
      targetX: metrics.width * 0.5,
      targetY: metrics.height * 0.5,
      power: 0,
      active: false
    };

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      drawAsciiField(ctx, metrics, perlin, color, 0, pointer);
      return;
    }

    container.addEventListener('pointermove', function (event) {
      const rect = container.getBoundingClientRect();
      pointer.targetX = event.clientX - rect.left;
      pointer.targetY = event.clientY - rect.top;
      pointer.active = true;
    });

    container.addEventListener('pointerleave', function () {
      pointer.active = false;
    });

    window.addEventListener('resize', function () {
      metrics = syncCanvasSize(canvas, container);
    });

    // params: timestamp (required)
    function tick(timestamp) {
      if (startTime === 0) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;
      const phase = elapsed * TIME_SPEED;
      stepPointerState(pointer);
      drawAsciiField(ctx, metrics, perlin, color, phase, pointer);
      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  // params: none
  function initSpotlightFx() {
    const perlin = getPerlinEngine();

    // exit cleanly when perlin_noise.js is absent
    if (!perlin) {
      return;
    }

    const container = document.querySelector(SPOTLIGHT_SELECTOR);

    if (!container) {
      return;
    }

    initContainerFx(container, perlin);
  }

  document.addEventListener('DOMContentLoaded', initSpotlightFx);
})();
