import { inflateSync } from 'node:zlib';

export interface DecodedImage {
  width: number;
  height: number;
  data: Uint8Array;
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) {
    return a;
  }
  if (pb <= pc) {
    return b;
  }
  return c;
}

export function decodePng(buffer: Buffer): DecodedImage {
  if (buffer.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    throw new Error('El archivo no es un PNG');
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  const chunks: Buffer[] = [];

  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === 'IDAT') {
      chunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }

  if (bitDepth !== 8) {
    throw new Error('Profundidad de bits no soportada: ' + bitDepth);
  }
  if (interlace !== 0) {
    throw new Error('PNG entrelazado no soportado');
  }
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : 0;
  if (channels === 0) {
    throw new Error('Tipo de color no soportado: ' + colorType);
  }

  const raw = inflateSync(Buffer.concat(chunks));
  const stride = width * channels;
  const out = new Uint8Array(width * height * 4);
  let previous = new Uint8Array(stride);
  let position = 0;

  for (let y = 0; y < height; y += 1) {
    const filter = raw[position];
    position += 1;
    const line = raw.subarray(position, position + stride);
    position += stride;
    const current = new Uint8Array(stride);

    for (let x = 0; x < stride; x += 1) {
      const a = x >= channels ? current[x - channels] : 0;
      const b = previous[x];
      const c = x >= channels ? previous[x - channels] : 0;
      const value = line[x];
      let result: number;
      if (filter === 0) {
        result = value;
      } else if (filter === 1) {
        result = value + a;
      } else if (filter === 2) {
        result = value + b;
      } else if (filter === 3) {
        result = value + ((a + b) >> 1);
      } else if (filter === 4) {
        result = value + paeth(a, b, c);
      } else {
        throw new Error('Filtro PNG desconocido: ' + filter);
      }
      current[x] = result & 0xff;
    }

    for (let x = 0; x < width; x += 1) {
      const source = x * channels;
      const target = (y * width + x) * 4;
      out[target] = current[source];
      out[target + 1] = current[source + 1];
      out[target + 2] = current[source + 2];
      out[target + 3] = channels === 4 ? current[source + 3] : 255;
    }

    previous = current;
  }

  return { width, height, data: out };
}

export function pixelAt(image: DecodedImage, x: number, y: number): [number, number, number, number] {
  const index = (y * image.width + x) * 4;
  return [image.data[index], image.data[index + 1], image.data[index + 2], image.data[index + 3]];
}

export function containsColor(
  image: DecodedImage,
  rgb: [number, number, number],
  tolerance = 16
): boolean {
  for (let index = 0; index < image.data.length; index += 4) {
    const deltaR = Math.abs(image.data[index] - rgb[0]);
    const deltaG = Math.abs(image.data[index + 1] - rgb[1]);
    const deltaB = Math.abs(image.data[index + 2] - rgb[2]);
    if (deltaR <= tolerance && deltaG <= tolerance && deltaB <= tolerance) {
      return true;
    }
  }
  return false;
}
