// Custom minimalist ++ receipt icon for sg-cdc-gst (#fffefb ink & #e0a938 gold dot on #1d5c4f emerald).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function distToPlus(px, py, cx, cy, arm) {
  return Math.min(
    distToSegment(px, py, cx - arm, cy, cx + arm, cy),
    distToSegment(px, py, cx, cy - arm, cx, cy + arm)
  );
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.044;
  const arm = n * 0.11;
  const dotR = n * 0.048;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Clean receipt frame lines
      const dTop = distToSegment(u, v, n * 0.22, n * 0.20, n * 0.78, n * 0.20);
      const dBot = distToSegment(u, v, n * 0.22, n * 0.80, n * 0.78, n * 0.80);
      const dLeft = distToSegment(u, v, n * 0.22, n * 0.20, n * 0.22, n * 0.80);
      const dRight = distToSegment(u, v, n * 0.78, n * 0.20, n * 0.78, n * 0.80);
      // Twin '+' marks for '++' and divider line
      const dPlus1 = distToPlus(u, v, n * 0.39, n * 0.43, arm);
      const dPlus2 = distToPlus(u, v, n * 0.61, n * 0.43, arm);
      const dRule = distToSegment(u, v, n * 0.30, n * 0.65, n * 0.60, n * 0.65);
      const dot = Math.hypot(u - n * 0.69, v - n * 0.65);

      const isFrame = Math.min(dTop, dBot, dLeft, dRight) < stroke * 0.78;
      const isMark = Math.min(dPlus1, dPlus2, dRule) < stroke;
      const isDot = dot < dotR;
      const color = isDot ? 0xe0a938 : (isFrame || isMark) ? 0xfffefb : 0x1d5c4f;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
