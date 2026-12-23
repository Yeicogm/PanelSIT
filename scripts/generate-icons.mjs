import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', 'public', 'icons');
mkdirSync(outDir, { recursive: true });

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, pixels) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(pixels.buffer, pixels.byteOffset + y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

function drawIcon(size, glyphScale) {
  const px = new Uint8Array(size * size * 4);
  const bg = [17, 24, 39, 255];
  const white = [255, 255, 255, 255];
  const accent = [56, 189, 248, 255];

  const set = (x, y, color) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    px[i] = color[0]; px[i + 1] = color[1]; px[i + 2] = color[2]; px[i + 3] = color[3];
  };

  const radius = Math.round(size * 0.22);
  const inRoundRect = (x, y, x0, y0, x1, y1, r) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const cx = Math.min(Math.max(x, x0 + r), x1 - r);
    const cy = Math.min(Math.max(y, y0 + r), y1 - r);
    const dx = x - cx;
    const dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (inRoundRect(x, y, 0, 0, size - 1, size - 1, radius)) set(x, y, bg);
    }
  }

  const unit = size * glyphScale;
  const off = (size - unit) / 2;
  const at = (v) => off + v * unit;
  const barTop = at(0.18);
  const barBottom = at(0.34);
  const stemLeft = at(0.43);
  const stemRight = at(0.57);
  const stemBottom = at(0.72);
  const lineTop = at(0.80);
  const lineBottom = at(0.88);

  for (let y = Math.floor(barTop); y <= Math.ceil(barBottom); y++) {
    for (let x = Math.floor(at(0.16)); x <= Math.ceil(at(0.84)); x++) set(x, y, white);
  }
  for (let y = Math.floor(barTop); y <= Math.ceil(stemBottom); y++) {
    for (let x = Math.floor(stemLeft); x <= Math.ceil(stemRight); x++) set(x, y, white);
  }
  const lineRadius = Math.max(1, Math.round(unit * 0.04));
  for (let y = Math.floor(lineTop); y <= Math.ceil(lineBottom); y++) {
    for (let x = Math.floor(at(0.22)); x <= Math.ceil(at(0.78)); x++) {
      if (inRoundRect(x, y, at(0.22), lineTop, at(0.78), lineBottom, lineRadius)) set(x, y, accent);
    }
  }

  return encodePng(size, size, px);
}

const targets = [
  { name: 'icon-192.png', size: 192, glyphScale: 0.78 },
  { name: 'icon-512.png', size: 512, glyphScale: 0.78 },
  { name: 'maskable-512.png', size: 512, glyphScale: 0.58 },
  { name: 'apple-touch-icon.png', size: 180, glyphScale: 0.78 }
];

for (const t of targets) {
  writeFileSync(join(outDir, t.name), drawIcon(t.size, t.glyphScale));
  process.stdout.write('escrito ' + t.name + '\n');
}
