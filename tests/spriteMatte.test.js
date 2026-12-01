import { describe, expect, it } from 'vitest';
import { clearOuterWhite } from '../src/utils/spriteMatte.js';

const white = [254, 253, 255, 255];
const ink = [48, 29, 21, 255];
const alpha = [0, 0, 0, 0];
const image = (rows) => ({ width: rows[0].length, height: rows.length, data: Uint8ClampedArray.from(rows.flat(2)) });

describe('clearOuterWhite', () => {
  it('retira el margen exterior sin quitar el blanco dentro de la silueta', () => {
    const pixels = image([
      [white, white, white, white, white],
      [white, ink, ink, ink, white],
      [white, ink, white, ink, white],
      [white, ink, ink, ink, white],
      [white, white, white, white, white],
    ]);
    expect(clearOuterWhite(pixels)).toEqual({ x: 1, y: 1, w: 3, h: 3 });
    expect(pixels.data[3]).toBe(0);
    expect(pixels.data[12 * 4 + 3]).toBe(255);
  });

  it('no altera un PNG que ya tiene transparencia en las esquinas', () => {
    const pixels = image([[alpha, ink, alpha], [alpha, white, alpha], [alpha, alpha, alpha]]);
    const original = pixels.data.slice();
    expect(clearOuterWhite(pixels)).toBeNull();
    expect(pixels.data).toEqual(original);
  });
});
