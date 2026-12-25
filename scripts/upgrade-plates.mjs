import fs from "fs";
import path from "path";
import zlib from "zlib";

const OUT_DIR = path.join(process.cwd(), "public", "images");
fs.mkdirSync(OUT_DIR, { recursive: true });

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
    raw[p++] = 0;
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
  ihdr[8] = 8;
  ihdr[9] = 2;
  const compressed = zlib.deflateSync(raw, { level: 6 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([sig, pngChunk("IHDR", ihdr), pngChunk("IDAT", compressed), pngChunk("IEND", Buffer.alloc(0))]);
  fs.writeFileSync(path.join(OUT_DIR, filename), png);
  console.log(`Upgraded ${filename} (${width}x${height}, ${(png.length / 1024).toFixed(0)} KB)`);
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
function smoothNoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return hash2(ix, iy) * (1 - ux) * (1 - uy) + hash2(ix + 1, iy) * ux * (1 - uy) +
    hash2(ix, iy + 1) * (1 - ux) * uy + hash2(ix + 1, iy + 1) * ux * uy;
}
function fbm(x, y, oct = 4) {
  let v = 0, amp = 0.5, f = 1;
  for (let i = 0; i < oct; i++) {
    v += amp * smoothNoise(x * f, y * f);
    f *= 2.04; amp *= 0.5;
  }
  return v;
}
const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const ss = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => { const k = clamp(t); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const vig = (u, v, s = 0.55) => clamp(1 - (Math.pow((u - 0.5) * 1.12, 2) + Math.pow((v - 0.5) * 1.12, 2)) * s, 0.22, 1);
const grn = (x, y, a = 8) => (hash2(x * 1.17 + 4.3, y * 1.29 + 8.1) - 0.5) * a;

const IVORY = [244, 241, 234];
const LIME = [197, 255, 61];

// 1. hero-cinema.png — Sculptural fluted glass & architectural light curtains (asymmetric right glow)
writePNG("hero-cinema.png", 1280, 720, (x, y, w, h) => {
  const u = x / w, v = y / h;
  const warp = fbm(u * 3.5 + 0.5, v * 2.5, 4);
  const flute = Math.sin((u * 42 + warp * 2.2) * Math.PI) * 0.5 + 0.5;
  const fluteSharp = Math.pow(flute, 2.8);

  // Diagonal volumetric warm light emerging from upper-right
  const sweep = Math.exp(-Math.pow((u - 0.72) * 1.55 + (v - 0.34) * 0.8, 2) * 3.2);
  const sweep2 = Math.exp(-Math.pow((u - 0.84) * 2.6 - (v - 0.55) * 1.0, 2) * 4.5);

  let col = mix([7, 7, 8], [26, 26, 28], warp * 0.45);
  col = add(col, IVORY, fluteSharp * sweep * 0.62 + sweep * 0.14);
  col = add(col, [210, 206, 198], Math.pow(flute, 6) * sweep2 * 0.36);

  // Whisper-thin electric-lime refractive edge line across one vertical glass reed
  const limeBand = Math.exp(-Math.pow((u - 0.718 - Math.sin(v * 2.1) * 0.015) * 180, 2)) * ss(1.0, 0.08, v) * ss(0.0, 0.35, v);
  const limeBloom = Math.exp(-Math.pow((u - 0.718 - Math.sin(v * 2.1) * 0.015) * 28, 2)) * sweep;
  col = add(col, LIME, limeBand * 0.92 + limeBloom * 0.18);

  // Soft left darkness so oversized hero typography pops crisply
  const leftMask = ss(0.0, 0.62, u);
  col = mix([8, 8, 8], col, 0.28 + 0.72 * leftMask);

  const vg = vig(u, v, 0.58), g = grn(x, y, 7.8);
  return [col[0] * vg + g, col[1] * vg + g, col[2] * vg + g];
});

// 2. monolith-hero.png — Acoustic standing-wave interference relief & radial metal ripples
writePNG("monolith-hero.png", 1280, 720, (x, y, w, h) => {
  const u = x / w, v = y / h, asp = w / h;
  const dx = (u - 0.56) * asp, dy = v - 0.5;
  const r = Math.hypot(dx, dy);
  const r2 = Math.hypot(dx + 0.34, dy - 0.12);

  // Standing acoustic wave interference topography
  const wave1 = Math.sin(r * 58 - fbm(u * 4, v * 4, 3) * 1.4);
  const wave2 = Math.sin(r2 * 44) * 0.45;
  const hField = wave1 * Math.exp(-r * 1.4) + wave2 * Math.exp(-r2 * 2.1);

  // Grazing studio key-light gradient across relief ridges
  const deriv = Math.cos(r * 58) * Math.exp(-r * 1.4);
  const lit = clamp(0.5 + deriv * 0.55) * Math.exp(-Math.pow(r * 0.85, 2) * 1.2);
  let col = mix([8, 8, 9], [46, 45, 42], clamp(hField * 0.4 + 0.42));
  col = add(col, IVORY, Math.pow(lit, 2.2) * 0.52);

  // Crisp anodized lime frequency ring at harmonic node
  const nodeRing = Math.exp(-Math.pow((r - 0.26) * 240, 2));
  const nodeFade = ss(-0.15, 0.22, dy);
  col = add(col, LIME, nodeRing * (0.45 + 0.55 * nodeFade) * 0.85);
  col = add(col, LIME, Math.exp(-Math.pow((r - 0.26) * 28, 2)) * 0.09);

  // Subtle horizontal oscilloscope scanline across center
  const scan = Math.exp(-Math.pow(dy * 260, 2)) * Math.exp(-Math.pow(dx * 1.4, 2));
  col = add(col, IVORY, scan * 0.16);

  const vg = vig(u, v, 0.6), g = grn(x, y, 7.6);
  return [col[0] * vg + g, col[1] * vg + g, col[2] * vg + g];
});

// 3. solstice-hero.png — Topographic twilight mist contour flow lines & atmospheric light
writePNG("solstice-hero.png", 1280, 720, (x, y, w, h) => {
  const u = x / w, v = y / h;
  const n = fbm(u * 3.8 + 1.4, v * 3.4 + 0.6, 5);
  const elev = n * 0.65 + (1 - Math.abs(v - 0.52) * 1.55) * 0.35;

  // Fine topographic contour isolines reminiscent of Nordic elevation maps
  const contour = Math.abs(((elev * 22) % 1) - 0.5);
  const line = ss(0.055, 0.015, contour);

  const dawn = Math.exp(-Math.pow((v - 0.52) * 3.6, 2)) * (0.4 + 0.6 * Math.exp(-Math.pow((u - 0.64) * 1.9, 2)));
  let col = mix([8, 9, 12], [28, 30, 34], n * 0.72);
  col = add(col, IVORY, dawn * 0.36);
  col = add(col, [222, 218, 208], line * (0.14 + dawn * 0.42));

  // Sweeping kinetic velocity curve rendered in acid-lime
  const curveY = 0.56 - Math.sin(u * 3.2 - 0.35) * 0.12 - (u - 0.5) * 0.06;
  const cDist = Math.abs(v - curveY);
  col = add(col, LIME, Math.exp(-Math.pow(cDist * 190, 2)) * 0.88 * ss(0.06, 0.25, u) * ss(0.95, 0.72, u));
  col = add(col, LIME, Math.exp(-Math.pow(cDist * 26, 2)) * 0.12 * dawn);

  const vg = vig(u, v, 0.56), g = grn(x, y, 8.2);
  return [col[0] * vg + g, col[1] * vg + g, col[2] * vg + g];
});

// 4. verve-editorial.png — Brutalist ribbed concrete sunlight & architectural shadow louvers
writePNG("verve-editorial.png", 960, 1200, (x, y, w, h) => {
  const u = x / w, v = y / h;
  const concreteNoise = fbm(u * 18, v * 28, 4);
  const concreteMicro = fbm(u * 90, v * 120, 2);

  // Diagonal architectural louver shadows cutting across raw board-formed wall
  const diag = u * 0.85 + v * 0.55;
  const shadowWave = Math.sin(diag * 26);
  const sunlit = ss(-0.18, 0.32, shadowWave);

  // Smooth architectural daylight gradient falling from upper-right
  const falloff = ss(1.15, 0.08, u * -0.45 + v * 0.85 + 0.35);
  let col = mix([12, 12, 13], [46, 45, 43], concreteNoise * 0.45 + concreteMicro * 0.14);
  col = add(col, IVORY, sunlit * falloff * 0.56);

  // Deep vertical architectural joint seam revealing subtle lime interior edge light
  const jointDist = Math.abs(u - 0.58);
  if (jointDist < 0.012) {
    col = mix([4, 4, 5], col, ss(0.004, 0.012, jointDist));
  }
  const innerLime = Math.exp(-Math.pow((u - 0.58) * 320, 2)) * ss(0.86, 0.28, v) * ss(0.14, 0.45, v);
  col = add(col, LIME, innerLime * 0.78);

  // Subtle horizontal concrete formwork tie lines
  const tie = Math.abs(((v * 8) % 1) - 0.5) < 0.004 ? 0.25 : 0;
  col = mix(col, [7, 7, 8], tie);

  const vg = vig(u, v, 0.52), g = grn(x, y, 8.6);
  return [col[0] * vg + g, col[1] * vg + g, col[2] * vg + g];
});

// 5. nocturne-hero.png — Macro editorial paper folds & crisp raking studio shadows
writePNG("nocturne-hero.png", 1280, 720, (x, y, w, h) => {
  const u = x / w, v = y / h;
  const fiber = fbm(u * 65, v * 40, 3);
  const bigNoise = fbm(u * 3.5, v * 3.0, 3);

  // Stacked overlapping architectural folio planes with diagonal shadow gradient
  const fold1 = ss(-0.02, 0.02, (u * 0.8 + v * 0.35) - 0.42);
  const fold2 = ss(-0.015, 0.015, (u * 0.78 + v * 0.32) - 0.68);
  const foldShadow1 = Math.exp(-Math.pow(((u * 0.8 + v * 0.35) - 0.415) * 18, 2)) * (1 - fold1);
  const foldShadow2 = Math.exp(-Math.pow(((u * 0.78 + v * 0.32) - 0.675) * 18, 2)) * (1 - fold2);

  // Layer 1: obsidian charcoal linen cover stock
  let col = mix([14, 14, 15], [32, 31, 30], bigNoise * 0.55 + fiber * 0.22);
  col = mix(col, [4, 4, 4], foldShadow1 * 0.78);

  // Layer 2: warm bone cotton uncoated paper leaf
  const cotton = mix([218, 213, 203], [244, 241, 234], ss(0.9, 0.2, v) * 0.6 + fiber * 0.35);
  col = mix(col, cotton, fold1);
  col = mix(col, [18, 17, 16], foldShadow2 * 0.28 * fold1);

  // Layer 3: matte anthracite endpaper
  const anthracite = mix([16, 16, 17], [38, 38, 40], fiber * 0.25 + (1 - v) * 0.2);
  col = mix(col, anthracite, fold2);

  // Razor-thin lime archival ribbon edge between cotton & anthracite sheets
  const ribbon = Math.exp(-Math.pow(((u * 0.78 + v * 0.32) - 0.68) * 340, 2));
  col = mix(col, LIME, clamp(ribbon * 0.96));

  const vg = vig(u, v, 0.54), g = grn(x, y, 6.8);
  return [col[0] * vg + g, col[1] * vg + g, col[2] * vg + g];
});

// 6. studio-craft.png — Optical glass caustic refraction & dark brushed aluminum plates
writePNG("studio-craft.png", 960, 1200, (x, y, w, h) => {
  const u = x / w, v = y / h;
  const n1 = fbm(u * 4.2, v * 4.8, 4);
  const n2 = fbm(u * 9.0 + n1 * 1.6, v * 7.5 - n1 * 1.2, 3);

  // Optical caustic interference web sweeping diagonally
  const ridge = Math.pow(1 - Math.abs(Math.sin((u * 5.2 + v * 3.8 + n2 * 2.1) * Math.PI)), 6);
  const beam = Math.exp(-Math.pow((u * 0.72 + v * 0.68 - 0.72) * 3.4, 2));

  let col = mix([9, 9, 10], [28, 28, 30], n1 * 0.65);
  col = add(col, IVORY, ridge * beam * 0.72 + beam * 0.14);
  col = add(col, LIME, Math.pow(ridge, 2.2) * Math.exp(-Math.pow((u - 0.52) * 4.5, 2)) * 0.58);

  // Precision hairline rule markings like a Swiss studio loupe
  if (Math.abs(v - 0.5) < 0.0009 && u > 0.18 && u < 0.82) col = add(col, IVORY, 0.28);
  if (Math.abs(u - 0.5) < 0.0009 && v > 0.25 && v < 0.75) col = add(col, IVORY, 0.28);

  const vg = vig(u, v, 0.54), g = grn(x, y, 7.6);
  return [col[0] * vg + g, col[1] * vg + g, col[2] * vg + g];
});
