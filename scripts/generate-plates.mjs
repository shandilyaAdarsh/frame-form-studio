import fs from "fs";
import path from "path";
import zlib from "zlib";

const OUT_DIR = path.join(process.cwd(), "public", "images");
fs.mkdirSync(OUT_DIR, { recursive: true });

// Minimal pure-Node PNG writer (RGBA 8-bit, zero dependencies)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function writePNG(filename, width, height, renderPixel) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  let p = 0;
  for (let y = 0; y < height; y++) {
    raw[p++] = 0; // filter: None
    for (let x = 0; x < width; x++) {
      const [r, g, b] = renderPixel(x, y, width, height);
      raw[p++] = Math.max(0, Math.min(255, Math.round(r)));
      raw[p++] = Math.max(0, Math.min(255, Math.round(g)));
      raw[p++] = Math.max(0, Math.min(255, Math.round(b)));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 6 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
  const outPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(outPath, png);
  console.log(`Generated ${filename} (${width}x${height}, ${(png.length / 1024).toFixed(0)} KB)`);
}

// Fast deterministic hash & smooth noise
function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
function smoothNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function fbm(x, y, oct = 4) {
  let v = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < oct; i++) {
    v += amp * smoothNoise(x * f, y * f);
    f *= 2.02;
    amp *= 0.5;
  }
  return v;
}
function clamp(v, lo = 0, hi = 1) {
  return v < lo ? lo : v > hi ? hi : v;
}
function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}
function grain(x, y, amt = 7) {
  return (hash2(x * 1.13 + 7.1, y * 1.31 + 3.7) - 0.5) * amt;
}
function vignette(u, v, strength = 0.55) {
  const dx = (u - 0.5) * 1.1;
  const dy = (v - 0.5) * 1.1;
  return clamp(1 - (dx * dx + dy * dy) * strength, 0.25, 1);
}

// Color palette helpers
const BG = [8, 8, 8];
const SEC = [21, 21, 21];
const IVORY = [244, 241, 234];
const LIME = [197, 255, 61];

function mixColor(a, b, t) {
  const k = clamp(t);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}
function addColor(a, b, k = 1) {
  return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
}

// -----------------------------------------------------------------------------
// 1. hero-cinema.png (1600x900) — Brutalist architectural light shaft & monoliths
// -----------------------------------------------------------------------------
writePNG("hero-cinema.png", 1280, 720, (x, y, w, h) => {
  const u = x / w;
  const v = y / h;
  const aspect = w / h;
  const px = (u - 0.5) * aspect;
  const py = v - 0.5;

  // Atmospheric dark concrete background
  const mist = fbm(u * 4.5 + 1.2, v * 3.8 + 0.4, 4);
  let col = mixColor(BG, [24, 24, 26], mist * 0.65);

  // Diagonal volumetric ivory light beam slicing from upper-right
  const beamDist = Math.abs((u - 0.62) * 0.88 + (v - 0.1) * 0.55);
  const beam = Math.exp(-beamDist * beamDist * 26) * smoothstep(1.05, 0.1, v) * smoothstep(0.15, 0.9, u);
  col = addColor(col, IVORY, beam * 0.24 * (0.7 + 0.3 * mist));

  // Secondary sharper beam core
  const beamCore = Math.exp(-Math.pow((u - 0.66) * 1.15 + (v - 0.08) * 0.42, 2) * 140);
  col = addColor(col, IVORY, beamCore * 0.38 * smoothstep(0.95, 0.02, v));

  // Floor horizon reflection plane
  const horizon = 0.72;
  if (v > horizon) {
    const fDepth = (v - horizon) / (1 - horizon);
    const ripple = (fbm(u * 18, fDepth * 40, 3) - 0.5) * 0.03;
    const floorRef = Math.exp(-Math.pow((u - 0.67 + ripple) * 1.6, 2) * 12) * (1 - fDepth * 0.4);
    col = mixColor(col, [12, 12, 14], 0.55);
    col = addColor(col, IVORY, floorRef * 0.22);
    // faint lime reflection streak
    const limeRef = Math.exp(-Math.pow((u - 0.715 + ripple) * 14, 2) * 18) * (1 - fDepth * 0.65);
    col = addColor(col, LIME, limeRef * 0.22);
  }

  // Towering sculptural monoliths (right asymmetric composition leaving clean left negative space)
  const drawMonolith = (cx, cy, mw, mh, tilt, edgeGlow, limeEdge) => {
    const rx = (u - cx) * Math.cos(tilt) - (v - cy) * Math.sin(tilt);
    const ry = (u - cx) * Math.sin(tilt) + (v - cy) * Math.cos(tilt);
    if (Math.abs(rx) < mw && Math.abs(ry) < mh) {
      const tex = fbm(u * 26, v * 14, 3);
      const shade = 0.45 + 0.55 * clamp((rx + mw) / (2 * mw));
      const base = mixColor([6, 6, 7], [28, 28, 30], shade * 0.75 + tex * 0.22);
      // subtle overhead light falloff on slab
      const topFalloff = smoothstep(mh, -mh, ry) * 0.14;
      col = addColor(base, IVORY, topFalloff * edgeGlow);
      // crisp razor right edge rim
      const rightRim = smoothstep(mw - 0.0045, mw, rx);
      col = addColor(col, IVORY, rightRim * 0.42 * edgeGlow);
      if (limeEdge) {
        const limeRim = smoothstep(mw - 0.0022, mw, rx) * smoothstep(mh, -mh * 0.5, ry);
        col = addColor(col, LIME, limeRim * 0.92);
      }
      // soft left bevel shadow
      const leftRim = smoothstep(-mw + 0.003, -mw, rx);
      col = addColor(col, [45, 45, 50], leftRim * 0.22);
    }
  };

  drawMonolith(0.56, 0.44, 0.07, 0.34, -0.05, 0.55, false);
  drawMonolith(0.71, 0.46, 0.085, 0.38, -0.03, 1.0, true);
  drawMonolith(0.86, 0.50, 0.055, 0.28, 0.02, 0.65, false);

  // Subtle architectural crosshair grid lines
  const grid =
    (Math.abs(px - 0.18) < 0.0012 || Math.abs(py - 0.22) < 0.0012) ? 0.05 : 0;
  col = addColor(col, IVORY, grid);

  // Fine film grain & vignette
  const vig = vignette(u, v, 0.62);
  const g = grain(x, y, 8.5);
  return [col[0] * vig + g, col[1] * vig + g, col[2] * vig + g];
});

// -----------------------------------------------------------------------------
// 2. monolith-hero.png (1280x720) — Sculptural acoustic monolith under overhead cone
// -----------------------------------------------------------------------------
writePNG("monolith-hero.png", 1280, 720, (x, y, w, h) => {
  const u = x / w;
  const v = y / h;
  const aspect = w / h;
  const dx = (u - 0.54) * aspect;
  const dy = v - 0.46;

  // Dark room atmosphere + overhead spotlight cone
  const cone = Math.exp(-Math.pow((u - 0.54) / (0.14 + v * 0.34), 2) * 2.2) * smoothstep(1.0, 0.0, v);
  const texBg = fbm(u * 6, v * 5, 4);
  let col = mixColor([6, 6, 7], [28, 28, 30], texBg * 0.5);
  col = addColor(col, IVORY, cone * 0.24);

  // Poured concrete floor plane
  if (v > 0.74) {
    const f = (v - 0.74) / 0.26;
    const floorLight = Math.exp(-Math.pow((u - 0.54) * 2.4, 2) * 4.5) * (1 - f * 0.6);
    const fTex = fbm(u * 22, f * 30, 3);
    col = mixColor([9, 9, 10], [32, 31, 29], floorLight * 0.75 + fTex * 0.16);
    // Monolith ground shadow
    const shadow = Math.exp(-Math.pow((u - 0.54) * 7.2, 2) - Math.pow((v - 0.76) * 28, 2));
    col = mixColor(col, [3, 3, 3], shadow * 0.85);
  }

  // Main speaker monolith silhouette (vertical architectural cabinet)
  const mw = 0.145;
  const mh = 0.33;
  if (Math.abs(dx) < mw && Math.abs(dy) < mh) {
    const nx = dx / mw;
    const brushed = fbm(u * 140, v * 12, 2);
    const cylShade = Math.pow(1 - Math.abs(nx), 0.72);
    const rim = smoothstep(0.88, 1.0, Math.abs(nx)) * 0.28;
    const topEdge = smoothstep(-mh + 0.015, -mh, dy) * 0.45;
    col = mixColor([10, 10, 11], [48, 47, 45], cylShade * 0.62 + brushed * 0.18);
    col = addColor(col, IVORY, rim * (nx > 0 ? 1.15 : 0.4) + topEdge);

    // Sculptural concave upper tweeter waveguide
    const d1 = Math.hypot(dx, dy + 0.14);
    if (d1 < 0.075) {
      const r = d1 / 0.075;
      const ring = Math.sin(r * Math.PI * 5) * 0.5 + 0.5;
      const bevel = Math.exp(-Math.pow(r - 0.92, 2) * 220);
      const spec = Math.exp(-Math.pow(dx * 16 + 0.3, 2) - Math.pow((dy + 0.16) * 18, 2));
      col = mixColor([4, 4, 5], [34, 34, 36], r * 0.65 + ring * 0.08);
      col = addColor(col, IVORY, bevel * 0.55 + spec * 0.25);
    }

    // Lower acoustic woofer dish
    const d2 = Math.hypot(dx, dy - 0.07);
    if (d2 < 0.11) {
      const r = d2 / 0.11;
      const coneDepth = Math.pow(r, 1.35);
      const dirLight = clamp((dy - 0.07) / -0.11 * 0.5 + 0.5);
      const ridge = Math.exp(-Math.pow(r - 0.95, 2) * 320);
      const dome = d2 < 0.032 ? (1 - Math.pow(d2 / 0.032, 2)) : 0;
      col = mixColor([5, 5, 6], [42, 42, 44], coneDepth * 0.55 * dirLight + dome * 0.65);
      col = addColor(col, IVORY, ridge * 0.48 + dome * 0.2);
    }

    // Precision horizontal micro-vent slits
    if (dy > 0.22 && dy < 0.28) {
      const slit = Math.abs(((dy - 0.22) * 210) % 1 - 0.5);
      if (slit < 0.18 && Math.abs(dx) < mw * 0.72) {
        col = [4, 4, 4];
      }
    }

    // Pinpoint lime calibration LED
    const led = Math.hypot(dx - mw * 0.62, dy + 0.255);
    if (led < 0.025) {
      col = addColor(col, LIME, Math.exp(-led * led * 9500) * 1.4 + Math.exp(-led * led * 1400) * 0.25);
    }
  }

  // Subtle ambient dust beam sparkle
  const vig = vignette(u, v, 0.58);
  const g = grain(x, y, 8);
  return [col[0] * vig + g, col[1] * vig + g, col[2] * vig + g];
});

// -----------------------------------------------------------------------------
// 3. monolith-detail.png (960x1200) — Extreme macro knurled dial & acoustic grille
// -----------------------------------------------------------------------------
writePNG("monolith-detail.png", 960, 1200, (x, y, w, h) => {
  const u = x / w;
  const v = y / h;
  const aspect = w / h;
  const dx = (u - 0.5) * aspect;
  const dy = v - 0.5;
  const r = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);

  // Dark anodized perforated acoustic grille background
  const gx = (u * 38) % 1 - 0.5;
  const gy = (v * 47.5) % 1 - 0.5;
  const holeDist = Math.hypot(gx, gy);
  const hole = smoothstep(0.24, 0.19, holeDist);
  const sheetLight = smoothstep(0.95, 0.05, v) * 0.35 + smoothstep(0.0, 1.0, u) * 0.12;
  let col = mixColor([18, 18, 20], [5, 5, 6], hole * 0.9);
  col = addColor(col, IVORY, (1 - hole) * sheetLight * 0.18);

  // Heavy precision-machined cylindrical dial
  if (r < 0.295) {
    const nr = r / 0.295;
    const knurl = Math.sin(ang * 96) * 0.5 + 0.5;
    const sideLight = clamp(Math.cos(ang + 0.72) * 0.5 + 0.5);
    const metallic = mixColor([10, 10, 12], [68, 66, 62], sideLight * 0.75);
    if (nr > 0.80) {
      // Knurled outer ring
      col = addColor(metallic, IVORY, knurl * sideLight * 0.22);
      const edgeBevel = Math.exp(-Math.pow(nr - 0.98, 2) * 800);
      col = addColor(col, IVORY, edgeBevel * 0.48);
    } else if (nr > 0.76) {
      // Recessed trench
      col = [4, 4, 5];
    } else {
      // Radial brushed anodized top face
      const radialBrush = Math.sin(ang * 140) * 0.03 + fbm(Math.cos(ang) * 4, Math.sin(ang) * 4, 2) * 0.08;
      const specSweep = Math.pow(Math.abs(Math.sin(ang + 0.6)), 8) * 0.22;
      col = mixColor([14, 14, 16], [34, 33, 32], (1 - nr * 0.3) * 0.8 + radialBrush);
      col = addColor(col, IVORY, specSweep + Math.exp(-Math.pow(nr - 0.75, 2) * 900) * 0.32);
    }
  } else {
    // Contact shadow cast down-right
    const sDist = Math.hypot(dx - 0.04, dy - 0.055);
    if (sDist < 0.33) {
      col = mixColor(col, [2, 2, 2], smoothstep(0.33, 0.27, sDist) * 0.75);
    }
  }

  // Lime calibration tick dot at top-right of dial
  const dot = Math.hypot(dx - 0.125, dy + 0.165);
  col = addColor(col, LIME, Math.exp(-dot * dot * 14000) * 1.5 + Math.exp(-dot * dot * 1200) * 0.28);

  // Subtle radial outer tick ring
  if (r > 0.33 && r < 0.355) {
    const tick = Math.cos(ang * 48);
    if (tick > 0.96) {
      const topBias = smoothstep(0.2, -0.35, dy);
      col = addColor(col, topBias > 0.75 ? LIME : IVORY, 0.28 + topBias * 0.25);
    }
  }

  const vig = vignette(u, v, 0.52);
  const g = grain(x, y, 7.5);
  return [col[0] * vig + g, col[1] * vig + g, col[2] * vig + g];
});

// -----------------------------------------------------------------------------
// 4. solstice-hero.png (1280x720) — Twilight basalt ridges, mist & lime horizon
// -----------------------------------------------------------------------------
writePNG("solstice-hero.png", 1280, 720, (x, y, w, h) => {
  const u = x / w;
  const v = y / h;

  // Twilight sky gradient
  const sky = smoothstep(0.62, 0.0, v);
  const horizonGlow = Math.exp(-Math.pow((v - 0.53) * 5.2, 2)) * (0.45 + 0.55 * Math.exp(-Math.pow((u - 0.62) * 2.1, 2)));
  let col = mixColor([14, 15, 18], [5, 5, 7], sky);
  col = addColor(col, IVORY, horizonGlow * 0.52);

  // Subtle atmospheric cloud strata
  const clouds = fbm(u * 6.5, v * 12 + 2.1, 4);
  col = addColor(col, [215, 210, 198], clouds * horizonGlow * 0.26);

  // Distant ridge
  const ridge1 = 0.54 + Math.sin(u * 4.4 + 0.5) * 0.035 + fbm(u * 8, 1.3, 3) * 0.06;
  if (v > ridge1) {
    const d = smoothstep(ridge1, ridge1 + 0.2, v);
    col = mixColor([28, 29, 32], [11, 11, 13], d);
  }

  // Mid mist stratum
  const mist1 = Math.exp(-Math.pow((v - 0.61) * 14, 2)) * fbm(u * 5 + 3.0, v * 8, 3);
  col = addColor(col, IVORY, mist1 * 0.16);

  // Foreground volcanic ridge
  const ridge2 = 0.64 + Math.sin(u * 6.1 + 2.1) * 0.028 + fbm(u * 13, 5.2, 4) * 0.075;
  if (v > ridge2) {
    const d = smoothstep(ridge2, ridge2 + 0.16, v);
    col = mixColor([16, 16, 18], [6, 6, 7], d);
    // Razor rim highlight on crest
    const rim = Math.exp(-Math.pow((v - ridge2) * 180, 2));
    col = addColor(col, IVORY, rim * 0.22 * (1 - u * 0.4));
  }

  // Minimalist kinetic motion streak & runner figure abstraction at horizon
  const figX = u - 0.62;
  const figY = v - 0.57;
  const streak = Math.exp(-Math.pow(figY * 140, 2)) * smoothstep(0.62, 0.26, u) * smoothstep(0.63, 0.61, u);
  col = addColor(col, LIME, streak * 0.68);
  const figCore = Math.exp(-Math.pow(figX * 85, 2) - Math.pow((figY - 0.015) * 38, 2));
  col = mixColor(col, [7, 7, 8], clamp(figCore * 1.4));
  const figLimeSeam = Math.exp(-Math.pow((figX - 0.002) * 320, 2) - Math.pow((figY - 0.008) * 58, 2));
  col = addColor(col, LIME, figLimeSeam * 1.15);

  const vig = vignette(u, v, 0.55);
  const g = grain(x, y, 8.5);
  return [col[0] * vig + g, col[1] * vig + g, col[2] * vig + g];
});

// -----------------------------------------------------------------------------
// 5. solstice-vertical.png (960x1200) — Sculpted technical fabric wave + lime seam
// -----------------------------------------------------------------------------
writePNG("solstice-vertical.png", 960, 1200, (x, y, w, h) => {
  const u = x / w;
  const v = y / h;

  // Ripstop woven micro-grid
  const ripX = Math.abs(((u * 120) % 1) - 0.5) < 0.08 ? 0.05 : 0;
  const ripY = Math.abs(((v * 150) % 1) - 0.5) < 0.08 ? 0.05 : 0;
  const wave =
    Math.sin(u * 9.5 + v * 3.8 + fbm(u * 3, v * 3, 3) * 1.8) * 0.5 +
    Math.sin(u * 17.0 - v * 2.2) * 0.25;
  const shade = clamp(wave * 0.45 + 0.38);

  let col = mixColor([6, 6, 7], [42, 43, 45], shade);
  col = addColor(col, IVORY, Math.pow(shade, 3.2) * 0.26 + (ripX + ripY) * shade * 0.8);

  // Diagonal bonded technical lime seam
  const seamCurve = 0.52 + Math.sin(v * 3.4 - 0.8) * 0.14;
  const seamDist = Math.abs(u - seamCurve);
  if (seamDist < 0.025) {
    // matte charcoal bonded tape bordering seam
    col = mixColor(col, [10, 10, 11], smoothstep(0.025, 0.015, seamDist) * 0.8);
  }
  const limeZip = Math.exp(-Math.pow(seamDist * 260, 2));
  col = addColor(col, LIME, limeZip * 1.18);

  const vig = vignette(u, v, 0.6);
  const g = grain(x, y, 7.5);
  return [col[0] * vig + g, col[1] * vig + g, col[2] * vig + g];
});

// -----------------------------------------------------------------------------
// 6. kinetik-hero.png (1280x720) — Intersecting spatial light planes in gallery
// -----------------------------------------------------------------------------
writePNG("kinetik-hero.png", 1280, 720, (x, y, w, h) => {
  const u = x / w;
  const v = y / h;
  const mist = fbm(u * 5.2, v * 4.5, 4);
  let col = mixColor([6, 6, 7], [20, 20, 24], mist * 0.55);

  const plane = (x0, y0, ang, width, colRGB, intensity) => {
    const dx = u - x0;
    const dy = v - y0;
    const d = Math.abs(dx * Math.cos(ang) + dy * Math.sin(ang));
    const along = -dx * Math.sin(ang) + dy * Math.cos(ang);
    const fade = smoothstep(0.65, -0.55, along);
    const glow = Math.exp(-Math.pow(d / width, 2) * 3.5);
    const core = Math.exp(-Math.pow(d / (width * 0.14), 2) * 6.0);
    col = addColor(col, colRGB, (glow * 0.35 + core * 0.95) * intensity * (0.4 + 0.6 * fade));
  };

  plane(0.32, 0.36, 0.52, 0.045, IVORY, 0.85);
  plane(0.54, 0.42, -0.44, 0.036, LIME, 0.92);
  plane(0.68, 0.38, 0.78, 0.025, IVORY, 0.65);

  // Mirror-dark poured gallery floor
  const floorY = 0.71;
  if (v > floorY) {
    const fv = (v - floorY) / (1 - floorY);
    const reflNoise = (fbm(u * 30, fv * 24, 3) - 0.5) * 0.02;
    const lGlow = Math.exp(-Math.pow((u - 0.58 + reflNoise) * 6, 2)) * (1 - fv * 0.45);
    const iGlow = Math.exp(-Math.pow((u - 0.36 + reflNoise) * 4.5, 2)) * (1 - fv * 0.4);
    col = mixColor(col, [9, 9, 10], 0.52);
    col = addColor(col, LIME, lGlow * 0.25);
    col = addColor(col, IVORY, iGlow * 0.24);
  }

  // Subtle architectural framing pillar shadows
  if (u < 0.07 || u > 0.93) col = mixColor(col, [4, 4, 4], 0.85);

  const vig = vignette(u, v, 0.56);
  const g = grain(x, y, 7.8);
  return [col[0] * vig + g, col[1] * vig + g, col[2] * vig + g];
});

// -----------------------------------------------------------------------------
// 7. verve-editorial.png (960x1200) — Brutalist cantilevered concrete pavilion
// -----------------------------------------------------------------------------
writePNG("verve-editorial.png", 960, 1200, (x, y, w, h) => {
  const u = x / w;
  const v = y / h;

  // Blue-hour slate dusk gradient
  const skyGrad = smoothstep(0.75, 0.0, v);
  const cloud = fbm(u * 4.2, v * 5.0 + 1.1, 4);
  let col = mixColor([42, 46, 52], [11, 13, 17], skyGrad * 0.9);
  col = addColor(col, [180, 175, 165], cloud * (1 - skyGrad) * 0.14);

  // Concrete board-form texture helper
  const concrete = (baseRGB) => {
    const boards = Math.sin(v * 210) * 0.04;
    const grainTex = fbm(u * 18, v * 26, 3) * 0.14;
    return [
      baseRGB[0] * (1 + boards + grainTex),
      baseRGB[1] * (1 + boards + grainTex),
      baseRGB[2] * (1 + boards + grainTex),
    ];
  };

  // Lower ground courtyard
  if (v > 0.78) {
    col = mixColor([10, 10, 11], [22, 22, 24], (1 - (v - 0.78) / 0.22) * 0.6);
  }

  // Structural recessed base tower
  if (u > 0.44 && u < 0.88 && v > 0.46 && v < 0.79) {
    col = concrete([14, 14, 15]);
    // Warm recessed window slits
    if (v > 0.56 && v < 0.76 && u > 0.50 && u < 0.78) {
      const slit = Math.abs(((u - 0.50) * 14) % 1 - 0.5);
      if (slit < 0.14) {
        const warmth = smoothstep(0.76, 0.56, v);
        col = addColor([20, 16, 12], [244, 214, 162], 0.55 + warmth * 0.35);
      }
    }
  }

  // Dramatic cantilevered upper concrete volume
  if (u > 0.10 && u < 0.92 && v > 0.25 && v < 0.47) {
    const face = smoothstep(0.1, 0.92, u);
    const base = mixColor([15, 15, 17], [36, 36, 38], face * 0.65);
    col = concrete(base);
    // Razor thin glowing horizontal skylight slit
    if (v > 0.415 && v < 0.432 && u > 0.18 && u < 0.76) {
      col = mixColor([244, 224, 180], IVORY, smoothstep(0.18, 0.7, u));
    }
    // Crisp top bevel catching dusk light
    if (v < 0.256) {
      col = addColor(col, IVORY, 0.25);
    }
    // Underside shadow
    if (v > 0.458) {
      col = [5, 5, 6];
    }
  }

  // Tiny exterior lime architectural beacon marker on wall
  const beacon = Math.hypot((u - 0.48) * 0.8, v - 0.51);
  col = addColor(col, LIME, Math.exp(-beacon * beacon * 22000) * 1.1 + Math.exp(-beacon * beacon * 2000) * 0.2);

  // Reflection of warm slits in dark plaza basin
  if (v > 0.79) {
    const rv = (v - 0.79) / 0.21;
    const warmRef = Math.exp(-Math.pow((u - 0.62) * 5, 2)) * (1 - rv * 0.65);
    col = addColor(col, [238, 208, 158], warmRef * 0.18);
  }

  const vig = vignette(u, v, 0.54);
  const g = grain(x, y, 8);
  return [col[0] * vig + g, col[1] * vig + g, col[2] * vig + g];
});

// -----------------------------------------------------------------------------
// 8. nocturne-hero.png (1280x720) — Overhead art monographs casting raking shadows
// -----------------------------------------------------------------------------
writePNG("nocturne-hero.png", 1280, 720, (x, y, w, h) => {
  const u = x / w;
  const v = y / h;
  const aspect = w / h;

  // Slate table surface with raking warm sunlight from upper-left
  const slateTex = fbm(u * 14, v * 12, 4);
  const rake = smoothstep(1.15, 0.05, u * 0.75 + v * 0.55);
  let col = mixColor([11, 11, 12], [32, 31, 30], slateTex * 0.4 + rake * 0.6);

  const drawSlab = (cx, cy, sw, sh, ang, colorRGB, isPaper, limeEdge = false) => {
    const px = (u - cx) * aspect;
    const py = v - cy;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const rx = px * ca - py * sa;
    const ry = px * sa + py * ca;

    // Long raking shadow offset down-right
    const srx = (px - 0.065) * ca - (py - 0.075) * sa;
    const sry = (px - 0.065) * sa + (py - 0.075) * ca;
    if (Math.abs(srx) < sw && Math.abs(sry) < sh) {
      col = mixColor(col, [3, 3, 4], 0.74);
    }

    if (Math.abs(rx) < sw && Math.abs(ry) < sh) {
      const grainP = fbm(u * 80, v * 80, 2) * 0.06;
      const topLight = smoothstep(sw, -sw, rx) * 0.16;
      col = [
        colorRGB[0] * (0.94 + grainP + topLight),
        colorRGB[1] * (0.94 + grainP + topLight),
        colorRGB[2] * (0.94 + grainP + topLight),
      ];
      // Subtle blind deboss frame line on hardcover monographs
      const edgeD = Math.min(sw - Math.abs(rx), sh - Math.abs(ry));
      if (Math.abs(edgeD - 0.032) < 0.0022) {
        col = mixColor(col, isPaper ? [190, 185, 174] : [6, 6, 7], 0.55);
      }
      // Spine edge highlight
      if (rx < -sw + 0.012) {
        col = addColor(col, IVORY, isPaper ? 0.08 : 0.14);
      }
      if (limeEdge && ry > sh - 0.007) {
        col = mixColor(col, LIME, 0.92);
      }
    }
  };

  drawSlab(0.32, 0.52, 0.19, 0.25, -0.14, [24, 24, 26], false, false);
  drawSlab(0.54, 0.45, 0.175, 0.23, 0.09, [236, 232, 222], true, false);
  drawSlab(0.68, 0.58, 0.14, 0.18, -0.05, [18, 18, 20], false, true);

  // Slim anodized bookmark rod
  const bx = (u - 0.78) * aspect;
  const by = v - 0.40;
  if (Math.abs(bx * 0.9 + by * 0.44) < 0.008 && Math.abs(-bx * 0.44 + by * 0.9) < 0.21) {
    col = mixColor(LIME, [140, 190, 42], 0.25);
  }

  const vig = vignette(u, v, 0.52);
  const g = grain(x, y, 7.2);
  return [col[0] * vig + g, col[1] * vig + g, col[2] * vig + g];
});

// -----------------------------------------------------------------------------
// 9. studio-direction.png (1120x840) — Dark soundstage Fresnel lens light rays
// -----------------------------------------------------------------------------
writePNG("studio-direction.png", 1120, 840, (x, y, w, h) => {
  const u = x / w;
  const v = y / h;
  const aspect = w / h;
  const dx = (u - 0.5) * aspect;
  const dy = v - 0.48;
  const r = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);

  let col = mixColor([6, 6, 7], [18, 18, 20], fbm(u * 5, v * 5, 3) * 0.5);

  // Volumetric warm lens rays
  const ray = Math.exp(-Math.pow(v - 0.48, 2) * 14) * Math.exp(-Math.pow(dx * 0.9, 2));
  col = addColor(col, IVORY, ray * 0.16);

  // Concentric anodized cinema lens barrel & Fresnel rings
  const ringPattern =
    Math.exp(-Math.pow(r - 0.36, 2) * 4200) * 0.45 +
    Math.exp(-Math.pow(r - 0.29, 2) * 5200) * 0.32 +
    Math.exp(-Math.pow(r - 0.22, 2) * 6500) * 0.28 +
    Math.exp(-Math.pow(r - 0.15, 2) * 7800) * 0.22;
  col = addColor(col, IVORY, ringPattern);

  // Optical glass inner sheen
  if (r < 0.215) {
    const innerGlow = Math.exp(-r * r * 35);
    const flare = Math.pow(Math.abs(Math.cos(ang + 0.65)), 12) * Math.exp(-Math.pow(r - 0.11, 2) * 380);
    col = addColor(col, [212, 218, 214], innerGlow * 0.24 + flare * 0.45);
    // delicate acid-lime optical coating reflection
    const limeCoat = Math.exp(-Math.pow(r - 0.16, 2) * 900) * smoothstep(0.0, 0.9, Math.sin(ang - 1.2));
    col = addColor(col, LIME, limeCoat * 0.42);
  }

  // Focus distance tick marks on outer ring
  if (r > 0.37 && r < 0.39) {
    if (Math.cos(ang * 36) > 0.97) {
      col = addColor(col, dy < -0.1 && Math.abs(dx) < 0.08 ? LIME : IVORY, 0.52);
    }
  }

  const vig = vignette(u, v, 0.62);
  const g = grain(x, y, 8.2);
  return [col[0] * vig + g, col[1] * vig + g, col[2] * vig + g];
});

// -----------------------------------------------------------------------------
// 10. studio-craft.png (960x1200) — Editorial swatch grid + glass prism caustic
// -----------------------------------------------------------------------------
writePNG("studio-craft.png", 960, 1200, (x, y, w, h) => {
  const u = x / w;
  const v = y / h;
  const aspect = w / h;

  const baseTex = fbm(u * 12, v * 15, 4);
  const lightDir = smoothstep(1.2, 0.0, u * 0.65 + v * 0.7);
  let col = mixColor([10, 10, 11], [30, 30, 31], lightDir * 0.65 + baseTex * 0.3);

  const rectSwatch = (cx, cy, sw, sh, rgb, topGlow = 0.15) => {
    const px = (u - cx) * aspect;
    const py = v - cy;
    // shadow
    if (Math.abs(px - 0.025) < sw && Math.abs(py - 0.03) < sh) {
      col = mixColor(col, [3, 3, 3], 0.72);
    }
    if (Math.abs(px) < sw && Math.abs(py) < sh) {
      const tex = fbm(u * 70, v * 70, 2) * 0.06;
      const shade = smoothstep(sw, -sw, px) * topGlow;
      col = [
        rgb[0] * (0.94 + tex + shade),
        rgb[1] * (0.94 + tex + shade),
        rgb[2] * (0.94 + tex + shade),
      ];
    }
  };

  // Cotton paper, anodized dark slate, brushed steel, lime marker strip
  rectSwatch(0.32, 0.34, 0.13, 0.16, [238, 234, 224], 0.12);
  rectSwatch(0.62, 0.39, 0.12, 0.14, [24, 24, 26], 0.22);
  rectSwatch(0.45, 0.66, 0.18, 0.11, [74, 74, 78], 0.26);
  rectSwatch(0.66, 0.69, 0.022, 0.16, LIME, 0.14);

  // Diagonal caustic prism refraction beam across the center
  const causticD = Math.abs((u - 0.45) * 0.78 + (v - 0.52) * 0.62);
  const caustic = Math.exp(-Math.pow(causticD * 22, 2)) * smoothstep(0.15, 0.5, u) * smoothstep(0.9, 0.5, u);
  col = addColor(col, IVORY, caustic * 0.22);
  col = addColor(col, LIME, Math.exp(-Math.pow((causticD - 0.012) * 55, 2)) * 0.22);

  // Film contact strip perforations at bottom edge
  if (v > 0.87 && v < 0.94) {
    col = mixColor(col, [12, 12, 13], 0.85);
    const holeX = (u * 20) % 1;
    if (holeX > 0.28 && holeX < 0.65 && (v < 0.892 || v > 0.918)) {
      col = [38, 37, 35];
    }
  }

  const vig = vignette(u, v, 0.52);
  const g = grain(x, y, 7.6);
  return [col[0] * vig + g, col[1] * vig + g, col[2] * vig + g];
});
