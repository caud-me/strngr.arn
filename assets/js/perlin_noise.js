// usage: pure 2d perlin noise math engine registered on window.StrngrSite.perlin with zero dom dependency
(function () {
  const PERLIN_SEED = 1337;
  const PERM_SIZE = 256;
  const PERM_MASK = 255;

  // params: seed (required)
  function buildPermutationTable(seed) {
    const base = [];

    for (let i = 0; i < PERM_SIZE; i += 1) {
      base.push(i);
    }

    let state = seed >>> 0;

    // shuffle table deterministically without random calls
    for (let j = PERM_SIZE - 1; j > 0; j -= 1) {
      state = (state * 1664525 + 1013904223) >>> 0;
      const swapIndex = state % (j + 1);
      const temp = base[j];
      base[j] = base[swapIndex];
      base[swapIndex] = temp;
    }

    const doubled = [];

    for (let k = 0; k < PERM_SIZE * 2; k += 1) {
      const wrapped = k & PERM_MASK;
      doubled.push(base[wrapped]);
    }

    return doubled;
  }

  // params: t (required)
  function fade(t) {
    const stepA = 6 * t - 15;
    const stepB = t * stepA + 10;
    const stepC = t * t * t * stepB;
    return stepC;
  }

  // params: a (required), b (required), t (required)
  function lerp(a, b, t) {
    const delta = b - a;
    const result = a + t * delta;
    return result;
  }

  // params: hash (required), x (required), y (required)
  function grad(hash, x, y) {
    const selector = hash & 3;

    if (selector === 0) {
      return x + y;
    }

    if (selector === 1) {
      return -x + y;
    }

    if (selector === 2) {
      return x - y;
    }

    return -x - y;
  }

  const PERM_TABLE = buildPermutationTable(PERLIN_SEED);

  // params: x (required), y (required)
  function noise2d(x, y) {
    const floorX = Math.floor(x);
    const floorY = Math.floor(y);
    const cellX = floorX & PERM_MASK;
    const cellY = floorY & PERM_MASK;

    const relX = x - floorX;
    const relY = y - floorY;

    const u = fade(relX);
    const v = fade(relY);

    const aa = PERM_TABLE[PERM_TABLE[cellX] + cellY];
    const ab = PERM_TABLE[PERM_TABLE[cellX] + cellY + 1];
    const ba = PERM_TABLE[PERM_TABLE[cellX + 1] + cellY];
    const bb = PERM_TABLE[PERM_TABLE[cellX + 1] + cellY + 1];

    const gradAA = grad(aa, relX, relY);
    const gradBA = grad(ba, relX - 1, relY);
    const xLerp1 = lerp(gradAA, gradBA, u);

    const gradAB = grad(ab, relX, relY - 1);
    const gradBB = grad(bb, relX - 1, relY - 1);
    const xLerp2 = lerp(gradAB, gradBB, u);

    const combined = lerp(xLerp1, xLerp2, v);
    const normalized = (combined + 1) * 0.5;

    if (normalized < 0) {
      return 0;
    }

    if (normalized > 1) {
      return 1;
    }

    return normalized;
  }

  if (!window.StrngrSite) {
    window.StrngrSite = {};
  }

  window.StrngrSite.perlin = {
    noise2d: noise2d
  };
})();
