// Generates the app icons (PNG) with no dependencies: emerald tile, gold crescent and star.
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const crcTable = [...Array(256)].map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };

function star(x, y, cx, cy, R, r) { // 5-point star test
  const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rad = i % 2 ? r : R; pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]); }
  let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside; }
  return inside;
}

function render(size, { maskable = false } = {}) {
  const S = 4, bg = [15, 61, 52], bg2 = [23, 97, 79], gold = [216, 185, 100];
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const scale = maskable ? 0.72 : 0.86; // keep art inside the safe zone for maskable icons
  for (let py = 0; py < size; py++) {
    raw[py * (size * 4 + 1)] = 0;
    for (let px = 0; px < size; px++) {
      let acc = [0, 0, 0, 0];
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        const x = (px + (sx + 0.5) / S) / size, y = (py + (sy + 0.5) / S) / size; // 0..1
        // tile (rounded square unless maskable = full bleed)
        const rr = 0.22, dx = Math.max(Math.abs(x - 0.5) - (0.5 - rr), 0), dy = Math.max(Math.abs(y - 0.5) - (0.5 - rr), 0);
        if (!maskable && Math.hypot(dx, dy) > rr) continue;
        const t = (x + y) / 2;
        let col = bg.map((v, i) => v + (bg2[i] - v) * t);
        // art coordinates centred
        const u = (x - 0.5) / scale + 0.5, v = (y - 0.5) / scale + 0.5;
        const inA = Math.hypot(u - 0.46, v - 0.5) < 0.30;
        const inB = Math.hypot(u - 0.57, v - 0.44) < 0.25;
        if ((inA && !inB) || star(u, v, 0.66, 0.40, 0.10, 0.042)) col = gold;
        acc[0] += col[0]; acc[1] += col[1]; acc[2] += col[2]; acc[3] += 255;
      }
      const o = py * (size * 4 + 1) + 1 + px * 4, n = S * S;
      const a = acc[3] / n;
      raw[o] = a ? acc[0] / (acc[3] / 255) : 0; raw[o + 1] = a ? acc[1] / (acc[3] / 255) : 0; raw[o + 2] = a ? acc[2] / (acc[3] / 255) : 0; raw[o + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const out = new URL('../icons/', import.meta.url);
writeFileSync(new URL('icon-180.png', out), render(180, { maskable: true })); // iOS adds its own rounding
writeFileSync(new URL('icon-192.png', out), render(192));
writeFileSync(new URL('icon-512.png', out), render(512));
writeFileSync(new URL('icon-maskable-512.png', out), render(512, { maskable: true }));
console.log('icons written');

// Android app icon source (used by @capacitor/assets in the APK build)
try {
  writeFileSync(new URL('../android-app/assets/icon-only.png', import.meta.url), render(1024, { maskable: true }));
  console.log('android icon written');
} catch { /* android-app folder not present */ }
