// Generates the app icons with no dependencies: emerald tile with a gold masjid
// (onion dome with crescent finial, two minarets, arched door).
// One scene in a 100x100 space drives both icons/icon.svg and every PNG, so they always match.
// Run: node tools/make-icons.mjs
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const BG = '#0f3d34', BG2 = '#17614f', GOLD = '#d8b964';

// Cubic bezier sampled to points.
function cubic(p0, p1, p2, p3, n = 40) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
  return pts;
}
const dome = [...cubic([36, 61], [27, 52], [39, 41], [50, 31]), ...cubic([50, 31], [61, 41], [73, 52], [64, 61]).slice(1)];

// Scene, painted in order (later shapes cover earlier ones). 'bg' = the tile colour (cut-outs).
const SCENE = [
  { t: 'poly', pts: dome, fill: GOLD, svg: '<path d="M36 61 C27 52 39 41 50 31 C61 41 73 52 64 61 Z" fill="GOLD"/>' },
  { t: 'rect', x: 48.8, y: 24, w: 2.4, h: 8, fill: GOLD },
  { t: 'circle', cx: 50, cy: 20, r: 4.6, fill: GOLD },
  { t: 'circle', cx: 52.2, cy: 18.6, r: 3.8, fill: 'bg' },
  { t: 'rect', x: 29, y: 60, w: 42, h: 17, fill: GOLD },
  { t: 'rect', x: 45.5, y: 69.5, w: 9, h: 7.6, fill: 'bg', svg: '<path d="M45.5 77.1 V69.5 A4.5 4.5 0 0 1 54.5 69.5 V77.1 Z" fill="BG"/>' },
  { t: 'circle', cx: 50, cy: 69.5, r: 4.5, fill: 'bg', svg: '' },
  { t: 'rect', x: 19, y: 42, w: 7, h: 35, fill: GOLD },
  { t: 'poly', pts: [[18.2, 42.5], [22.5, 31], [26.8, 42.5]], fill: GOLD },
  { t: 'rect', x: 17.5, y: 50, w: 10, h: 2.2, fill: GOLD },
  { t: 'rect', x: 74, y: 42, w: 7, h: 35, fill: GOLD },
  { t: 'poly', pts: [[73.2, 42.5], [77.5, 31], [81.8, 42.5]], fill: GOLD },
  { t: 'rect', x: 72.5, y: 50, w: 10, h: 2.2, fill: GOLD },
  { t: 'rect', x: 15, y: 77, w: 70, h: 3, fill: GOLD },
];

function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const inside = (s, x, y) =>
  s.t === 'rect' ? x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h
  : s.t === 'circle' ? (x - s.cx) ** 2 + (y - s.cy) ** 2 <= s.r * s.r
  : inPoly(x, y, s.pts);

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const [bgA, bgB, gold] = [hex(BG), hex(BG2), hex(GOLD)];

// ---- SVG ----
function svg() {
  const parts = SCENE.map((s) => {
    if (s.svg !== undefined) return s.svg.replace('GOLD', GOLD).replace('BG', 'url(#g)');
    const f = s.fill === 'bg' ? 'url(#g)' : s.fill;
    if (s.t === 'rect') return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="${f}"/>`;
    if (s.t === 'circle') return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${f}"/>`;
    return `<polygon points="${s.pts.map((p) => p.join(',')).join(' ')}" fill="${f}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop offset="0" stop-color="${BG}"/><stop offset="1" stop-color="${BG2}"/></linearGradient></defs><rect width="100" height="100" rx="22" fill="url(#g)"/>${parts}</svg>`;
}

// ---- PNG ----
const crcTable = [...Array(256)].map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };

/**
 * full: true = square full-bleed background (maskable / Android, the OS applies its own shape).
 * scale: how much of the tile the 100x100 artwork occupies (smaller keeps it inside safe zones).
 */
// layer: 'all' = tile + art, 'fg' = art only on transparent, 'bg' = tile only.
function render(size, { full = false, scale = 1, layer = 'all' } = {}) {
  const S = 4;
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let py = 0; py < size; py++) {
    raw[py * (size * 4 + 1)] = 0;
    for (let px = 0; px < size; px++) {
      const acc = [0, 0, 0, 0];
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        const x = (px + (sx + 0.5) / S) / size, y = (py + (sy + 0.5) / S) / size;
        const rr = 0.22, dx = Math.max(Math.abs(x - 0.5) - (0.5 - rr), 0), dy = Math.max(Math.abs(y - 0.5) - (0.5 - rr), 0);
        if (!full && Math.hypot(dx, dy) > rr) continue;
        const t = (x + y) / 2;
        const bgc = bgA.map((v, i) => v + (bgB[i] - v) * t);
        let col = layer === 'fg' ? null : bgc;
        if (layer !== 'bg') {
          const ax = ((x - 0.5) / scale + 0.5) * 100, ay = ((y - 0.5) / scale + 0.5) * 100;
          for (const s of SCENE) if (inside(s, ax, ay)) col = s.fill === 'bg' ? (layer === 'fg' ? null : bgc) : gold;
        }
        if (!col) continue; // transparent sample
        acc[0] += col[0]; acc[1] += col[1]; acc[2] += col[2]; acc[3] += 255;
      }
      const o = py * (size * 4 + 1) + 1 + px * 4, n = S * S, a = acc[3] / n;
      raw[o] = a ? acc[0] / (acc[3] / 255) : 0; raw[o + 1] = a ? acc[1] / (acc[3] / 255) : 0; raw[o + 2] = a ? acc[2] / (acc[3] / 255) : 0; raw[o + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const androidOnly = process.argv.includes('--android');
if (!androidOnly) {
  const out = new URL('../icons/', import.meta.url);
  writeFileSync(new URL('icon.svg', out), svg());
  writeFileSync(new URL('icon-180.png', out), render(180, { full: true, scale: 0.92 })); // iOS rounds it itself
  writeFileSync(new URL('icon-192.png', out), render(192));
  writeFileSync(new URL('icon-512.png', out), render(512));
  writeFileSync(new URL('icon-maskable-512.png', out), render(512, { full: true, scale: 0.78 })); // inside the 80% safe circle
  console.log('icons written');
}

// Android launcher icon sources for @capacitor/assets.
// icon-only.png -> legacy icons (old Android, padded by the tool). icon-foreground.png + icon-background.png
// -> the adaptive icon modern Android actually shows; without them the template's Capacitor logo stays.
// Adaptive layers are 108dp with only the middle ~66dp always visible, so the masjid is kept inside that.
try {
  const dir = new URL('../android-app/assets/', import.meta.url);
  writeFileSync(new URL('icon-only.png', dir), render(1024, { full: true, scale: 0.96 }));
  writeFileSync(new URL('icon-foreground.png', dir), render(1024, { full: true, scale: 0.68, layer: 'fg' }));
  writeFileSync(new URL('icon-background.png', dir), render(1024, { full: true, layer: 'bg' }));
  console.log('android icons written');
} catch (e) { console.log('android icons skipped:', e.message); }
