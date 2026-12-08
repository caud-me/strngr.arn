// usage: plug-and-play module that renders stable advected water-flow ascii with cursor wakes inside [data-spotlight-post]
(function () {
  const SPOTLIGHT_SELECTOR = '[data-spotlight-post]';
  const ASCII_RAMP = ' .:-=+*#%@';
  const CELL_WIDTH = 9;
  const CELL_HEIGHT = 12;
  const NOISE_SCALE = 0.055;

  // master timing variable and derived stable fluid math
  const RIPPLE_DURATION_SECONDS = 3.5;
  const SIM_FPS = 60;
  const DECAY_FLOOR = 0.02;
  const TOTAL_RIPPLE_FRAMES = RIPPLE_DURATION_SECONDS * SIM_FPS;
  const DECAY_EXPONENT = 1 / TOTAL_RIPPLE_FRAMES;
  const HEIGHT_DAMPING = Math.pow(DECAY_FLOOR, DECAY_EXPONENT);
  const VEL_DAMPING = HEIGHT_DAMPING * 0.985;
  const WAVE_STIFFNESS = 0.34;
  const STREAM_DRIFT_X = 0.12;
  const STREAM_DRIFT_Y = 0.025;
  const RIPPLE_DURATION_MS = RIPPLE_DURATION_SECONDS * 1000;
  const AMBIENT_DROP_INTERVAL_MS = RIPPLE_DURATION_MS * 0.45;
  const AMBIENT_DROP_STRENGTH = 0.45;
  const FLOW_SPEED_X = 0.0022 / RIPPLE_DURATION_SECONDS;
  const FLOW_SPEED_Y = FLOW_SPEED_X * 0.35;

  const DROP_RADIUS = 6.5;
  const MAX_DROP_IMPULSE = 3.2;
  const SPEED_DIVISOR = 12;
  const BASE_ALPHA = 0.08;
  const AMBIENT_ALPHA = 0.28;
  const FLOW_ALPHA_GAIN = 0.82;
  const FONT_SPEC = '500 11px "Google Sans Code", ui-monospace, monospace';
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

    const cols = Math.ceil(width / CELL_WIDTH);
    const rows = Math.ceil(height / CELL_HEIGHT);
    const total = cols * rows;

    return {
      width: width,
      height: height,
      dpr: dpr,
      cols: cols,
      rows: rows,
      heightA: new Float32Array(total),
      heightB: new Float32Array(total),
      velA: new Float32Array(total),
      velB: new Float32Array(total)
    };
  }

  // params: buffer (required), cols (required), rows (required), x (required), y (required)
  function sampleBilinear(buffer, cols, rows, x, y) {
    if (x < 0 || y < 0 || x >= cols - 1 || y >= rows - 1) {
      return 0;
    }

    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;

    const row0 = y0 * cols;
    const row1 = (y0 + 1) * cols;

    const v00 = buffer[row0 + x0];
    const v10 = buffer[row0 + x0 + 1];
    const v01 = buffer[row1 + x0];
    const v11 = buffer[row1 + x0 + 1];

    const top = v00 + (v10 - v00) * fx;
    const bottom = v01 + (v11 - v01) * fx;
    const result = top + (bottom - top) * fy;
    return result;
  }

  // params: value (required), limit (required)
  function clampSymmetric(value, limit) {
    if (value > limit) {
      return limit;
    }

    if (value < -limit) {
      return -limit;
    }

    return value;
  }

  // params: sim (required), cellX (required), cellY (required), strength (required)
  function injectWaterImpulse(sim, cellX, cellY, strength) {
    const cols = sim.cols;
    const rows = sim.rows;
    const heightA = sim.heightA;
    const radiusInt = Math.ceil(DROP_RADIUS);

    for (let dy = -radiusInt; dy <= radiusInt; dy += 1) {
      const row = cellY + dy;

      if (row <= 1 || row >= rows - 2) {
        continue;
      }

      for (let dx = -radiusInt; dx <= radiusInt; dx += 1) {
        const col = cellX + dx;

        if (col <= 1 || col >= cols - 2) {
          continue;
        }

        const dist = Math.hypot(dx, dy);

        if (dist <= DROP_RADIUS) {
          const falloff = 1 - dist / (DROP_RADIUS + 0.5);
          const smooth = falloff * falloff;
          const idx = row * cols + col;
          const nextVal = heightA[idx] + strength * smooth;
          heightA[idx] = clampSymmetric(nextVal, MAX_DROP_IMPULSE);
        }
      }
    }
  }

  // params: sim (required), perlin (required), dropIndex (required)
  function spawnAmbientDrop(sim, perlin, dropIndex) {
    const seedX = dropIndex * 1.73 + 0.4;
    const seedY = dropIndex * 2.31 + 3.1;
    const normX = perlin.noise2d(seedX, 1.25);
    const normY = perlin.noise2d(2.75, seedY);

    const usableCols = Math.max(2, sim.cols - 6);
    const usableRows = Math.max(2, sim.rows - 6);
    const cellX = 3 + Math.floor(normX * usableCols);
    const cellY = 3 + Math.floor(normY * usableRows);

    injectWaterImpulse(sim, cellX, cellY, AMBIENT_DROP_STRENGTH);
  }

  // params: sim (required)
  function stepWaterSimulation(sim) {
    const cols = sim.cols;
    const rows = sim.rows;
    const heightA = sim.heightA;
    const heightB = sim.heightB;
    const velA = sim.velA;
    const velB = sim.velB;

    // step 1: symmetric wave update on interior cells
    for (let row = 1; row < rows - 1; row += 1) {
      const rowOffset = row * cols;

      for (let col = 1; col < cols - 1; col += 1) {
        const idx = rowOffset + col;
        const avgNeighbors = (heightA[idx - 1] + heightA[idx + 1] + heightA[idx - cols] + heightA[idx + cols]) * 0.25;
        const laplacian = avgNeighbors - heightA[idx];
        const nextVel = (velA[idx] + laplacian * WAVE_STIFFNESS) * VEL_DAMPING;
        const nextHeight = (heightA[idx] + nextVel) * HEIGHT_DAMPING;

        velB[idx] = clampSymmetric(nextVel, MAX_DROP_IMPULSE);
        heightB[idx] = clampSymmetric(nextHeight, MAX_DROP_IMPULSE);
      }
    }

    // step 2: convex bilinear advection downstream so waves decay cleanly without blowup
    for (let row = 0; row < rows; row += 1) {
      const rowOffset = row * cols;

      for (let col = 0; col < cols; col += 1) {
        const idx = rowOffset + col;

        if (row === 0 || row === rows - 1 || col === 0 || col === cols - 1) {
          heightA[idx] = 0;
          velA[idx] = 0;
        } else {
          const srcX = col - STREAM_DRIFT_X;
          const srcY = row - STREAM_DRIFT_Y;
          heightA[idx] = sampleBilinear(heightB, cols, rows, srcX, srcY);
          velA[idx] = sampleBilinear(velB, cols, rows, srcX, srcY);
        }
      }
    }
  }

  // params: ctx (required), sim (required), perlin (required), color (required), elapsed (required)
  function drawWaterAscii(ctx, sim, perlin, color, elapsed) {
    const width = sim.width;
    const height = sim.height;
    const dpr = sim.dpr;
    const cols = sim.cols;
    const rows = sim.rows;
    const heightA = sim.heightA;

    const flowX = elapsed * FLOW_SPEED_X;
    const flowY = elapsed * FLOW_SPEED_Y;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    ctx.font = FONT_SPEC;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const rampMax = ASCII_RAMP.length - 1;

    for (let row = 0; row < rows; row += 1) {
      const posY = row * CELL_HEIGHT + CELL_HEIGHT * 0.5;
      const rowOffset = row * cols;

      for (let col = 0; col < cols; col += 1) {
        const posX = col * CELL_WIDTH + CELL_WIDTH * 0.5;
        const idx = rowOffset + col;

        // flow ambient perlin current visibly from left to right with gentle vertical warp
        const baseX = col * NOISE_SCALE - flowX;
        const baseY = row * NOISE_SCALE - flowY;
        const warp = perlin.noise2d(baseX * 0.6 + 9.2, baseY * 0.6 + flowY) * 1.4;
        const stream = perlin.noise2d(baseX + warp * 0.4, baseY + warp);

        let flowEnergy = Math.abs(heightA[idx]);

        if (row > 0 && row < rows - 1 && col > 0 && col < cols - 1) {
          const slopeX = Math.abs(heightA[idx + 1] - heightA[idx - 1]);
          const slopeY = Math.abs(heightA[idx + cols] - heightA[idx - cols]);
          flowEnergy = flowEnergy + (slopeX + slopeY) * 0.5;
        }

        if (flowEnergy > 1) {
          flowEnergy = 1;
        }

        const ambientShape = Math.max(0, (stream - 0.25) * 1.65);
        let density = ambientShape * 0.55 + flowEnergy * 0.85;

        if (density > 1) {
          density = 1;
        }

        const charIndex = Math.floor(density * rampMax);
        const glyph = ASCII_RAMP.charAt(charIndex);

        if (glyph !== ' ') {
          let alpha = BASE_ALPHA + ambientShape * AMBIENT_ALPHA + flowEnergy * FLOW_ALPHA_GAIN;

          if (alpha > 0.85) {
            alpha = 0.85;
          }

          ctx.globalAlpha = alpha;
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
    let sim = syncCanvasSize(canvas, container);
    let startTime = 0;
    let lastAmbientTime = 0;
    let ambientDropCount = 0;
    let lastX = -1;
    let lastY = -1;

    spawnAmbientDrop(sim, perlin, 1);
    spawnAmbientDrop(sim, perlin, 2);
    ambientDropCount = 2;

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      drawWaterAscii(ctx, sim, perlin, color, 0);
      return;
    }

    container.addEventListener('pointermove', function (event) {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      let speed = 10;

      if (lastX >= 0 && lastY >= 0) {
        speed = Math.hypot(x - lastX, y - lastY);
      }

      lastX = x;
      lastY = y;

      const normalizedSpeed = speed / SPEED_DIVISOR;
      const strength = Math.min(MAX_DROP_IMPULSE, 0.85 + normalizedSpeed);
      const cellX = Math.floor(x / CELL_WIDTH);
      const cellY = Math.floor(y / CELL_HEIGHT);
      injectWaterImpulse(sim, cellX, cellY, strength);
    });

    container.addEventListener('pointerleave', function () {
      lastX = -1;
      lastY = -1;
    });

    window.addEventListener('resize', function () {
      sim = syncCanvasSize(canvas, container);
      lastX = -1;
      lastY = -1;
    });

    // params: timestamp (required)
    function tick(timestamp) {
      if (startTime === 0) {
        startTime = timestamp;
        lastAmbientTime = timestamp;
      }

      const elapsed = timestamp - startTime;
      const sinceAmbient = timestamp - lastAmbientTime;

      if (sinceAmbient >= AMBIENT_DROP_INTERVAL_MS) {
        ambientDropCount = ambientDropCount + 1;
        spawnAmbientDrop(sim, perlin, ambientDropCount);
        lastAmbientTime = timestamp;
      }

      stepWaterSimulation(sim);
      drawWaterAscii(ctx, sim, perlin, color, elapsed);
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
