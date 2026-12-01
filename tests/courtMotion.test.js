import { expect, it } from 'vitest';
import { ARRIVAL_MS } from '../src/core/config.js';
import { arrivalPose, FLASH_HOLD_MS, FLASH_IN_MS, FLASH_OUT_MS, flashOpacity } from '../src/utils/courtMotion.js';
import { fitViewport } from '../src/utils/layout.js';

it('hace entrar a los NPC desde ambos lados y termina inmóvil a los cuatro segundos', () => {
  for (const offset of [-250, 250]) {
    expect(arrivalPose(0, ARRIVAL_MS, offset).x).toBe(offset);
    const middle = arrivalPose(2000, ARRIVAL_MS, offset);
    expect(Math.abs(middle.x)).toBeLessThan(Math.abs(offset));
    expect(middle.y).toBeLessThan(0);
    expect(arrivalPose(4000, ARRIVAL_MS, offset)).toEqual({ x: 0, y: 0, angle: 0 });
  }
});

it('sube y baja la opacidad del destello con un segundo entero de blanco', () => {
  expect(FLASH_HOLD_MS).toBe(1000);
  expect(flashOpacity(0)).toBe(0);
  expect(flashOpacity(FLASH_IN_MS / 2)).toBe(0.5);
  expect(flashOpacity(FLASH_IN_MS)).toBe(1);
  expect(flashOpacity(FLASH_IN_MS + FLASH_HOLD_MS)).toBe(1);
  expect(flashOpacity(FLASH_IN_MS + FLASH_HOLD_MS + FLASH_OUT_MS / 2)).toBe(0.5);
  expect(flashOpacity(FLASH_IN_MS + FLASH_HOLD_MS + FLASH_OUT_MS)).toBe(0);
});

it('aprovecha pantallas intermedias sin deformar el juego', () => {
  expect(fitViewport(1280, 720, 640, 360)).toBe(2);
  expect(fitViewport(1000, 900, 640, 360)).toBe(1000 / 640);
});
