import jsQR from 'jsqr';
import { describe, it, expect } from 'vitest';
import { QRCode } from '../src';
import { QRCodeLimitLength } from '../src/QRCodeLimitLength';

const SCALE = 4;
const QUIET_ZONE = 4;
const LEVELS = ['L', 'M', 'Q', 'H'] as const;

const decode = ({ matrix, size }: QRCode) => {
  const width = (size + QUIET_ZONE * 2) * SCALE;
  const pixels = new Uint8ClampedArray(width * width * 4).fill(255);

  for (let y = 0; y < width; y++) {
    for (let x = 0; x < width; x++) {
      const row = matrix[Math.floor(y / SCALE) - QUIET_ZONE];
      if (row?.[Math.floor(x / SCALE) - QUIET_ZONE]) {
        pixels.fill(0, (y * width + x) * 4, (y * width + x) * 4 + 3);
      }
    }
  }

  return jsQR(pixels, width, width, { inversionAttempts: 'dontInvert' });
};

describe('content encoding', () => {
  it.each([
    ['ASCII', 'https://avin.github.io/sexy-qr'],
    ['Latin-1', 'é'],
    ['Cyrillic', 'Привет, мир'],
    ['CJK', '日本'],
    ['emoji', '👋'],
    ['mixed text with emoji', 'Привет, мир 👋'],
    ['joined emoji', '👨‍👩‍👧'],
    ['UTF-8 length boundaries', '\u007f\u0080\u07ff\u0800\uffff\u{10000}'],
  ])('encodes %s as plain UTF-8 without a BOM', (_name, content) => {
    const result = decode(new QRCode({ content }));

    expect(result?.binaryData).toEqual([...new TextEncoder().encode(content)]);
  });

  it.each(LEVELS)('fits content of the maximum length for level %s', (ecl) => {
    QRCodeLimitLength.forEach((limits, index) => {
      const limit = limits[LEVELS.indexOf(ecl)];

      expect(new QRCode({ content: 'a'.repeat(limit), ecl }).size).toBe(21 + index * 4);
    });
  });

  it('counts bytes, not characters, when checking the capacity', () => {
    expect(new QRCode({ content: 'я'.repeat(1476), ecl: 'L' }).size).toBe(177);
    expect(() => new QRCode({ content: 'я'.repeat(1477), ecl: 'L' })).toThrow(/Content too long/);
  });
});
