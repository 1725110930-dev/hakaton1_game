import { describe, expect, it } from 'vitest';
import cases from '../src/data/cases.json';
import laws from '../src/data/laws.json';
import { LawSystem } from '../src/systems/LawSystem.js';
import { VerdictSystem, parseAmount } from '../src/systems/VerdictSystem.js';

const catalog = new LawSystem(laws);
const system = new VerdictSystem();
const [occupation, fraud, theft, damage, rental] = cases;
const answer = (entry, categoryId, months, fine) => ({ responsibleIds: [...entry.responsibleIds].reverse(), categoryId, months, fine });
const evaluate = (entry, input) => system.evaluate(entry, catalog.get(entry.lawId), input);
const fraudAnswer = answer(fraud, 'fraud-deceit', '90', '29327.50');

describe('VerdictSystem', () => {
  it.each([
    [occupation, 'property-possession', '24', '11731'],
    [fraud, 'fraud-deceit', '90', '29327.50'],
    [theft, 'theft-appropriation', '12', '8798.25'],
    [damage, 'property-damages', '12', '8798.25'],
    [rental, 'leases-contracts', '0', '0'],
  ])('acepta la clave de Hidalgo para $title', (entry, category, months, fine) => {
    expect(evaluate(entry, answer(entry, category, months, fine))).toMatchObject({ correct: true, points: 100 });
  });

  it.each([
    ['responsibility', { responsibleIds: ['miguel', 'carlos'] }],
    ['category', { categoryId: 'theft-appropriation' }],
    ['prison', { months: '89' }],
    ['fine', { fine: '29327.49' }],
  ])('pierde si falla sólo %s', (criterion, mistake) => {
    const result = evaluate(fraud, { ...fraudAnswer, ...mistake });
    expect(result).toMatchObject({ correct: false, points: 0 });
    expect(Object.keys(result.checks).filter((key) => !result.checks[key])).toEqual([criterion]);
  });

  it('acepta coma decimal y evalúa infinito como incorrecto', () => {
    expect(evaluate(fraud, { ...fraudAnswer, fine: '29327,50' }).correct).toBe(true);
    expect(evaluate(fraud, { ...fraudAnswer, months: '∞', fine: 'infinito' }).checks)
      .toEqual({ responsibility: true, category: true, prison: false, fine: false });
  });

  it('rechaza entradas inválidas y conserva los centavos exactos', () => {
    for (const value of ['-1', '1.2', '1e2', '']) expect(evaluate(fraud, { ...fraudAnswer, months: value })).toBeNull();
    expect(evaluate(fraud, { ...fraudAnswer, categoryId: '' })).toBeNull();
    expect(evaluate(fraud, { ...fraudAnswer, responsibleIds: [] })).toBeNull();
    expect(parseAmount('99999999999999999999999999,01', true)).toBe(9999999999999999999999999901n);
  });
});
