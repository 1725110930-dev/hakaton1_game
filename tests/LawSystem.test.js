import { expect, it } from 'vitest';
import laws from '../src/data/laws.json';
import { LawSystem } from '../src/systems/LawSystem.js';
import cases from '../src/data/cases.json';

it('conserva el índice, las veinte fichas y sus referencias cruzadas', () => {
  const catalog = new LawSystem(laws);
  const groups = catalog.categories();
  expect(groups.map(({ id }) => id)).toEqual(['property-possession', 'fraud-deceit', 'theft-appropriation', 'property-damages', 'leases-contracts']);
  expect(groups.map(({ entries }) => entries.length)).toEqual([4, 4, 4, 4, 4]);
  const entries = groups.flatMap(({ entries }) => entries);
  expect(new Set(entries.map(({ id }) => id)).size).toBe(20);
  expect(catalog.get('fraud')).toMatchObject({ articles: 'Art. 213', prison: 90 });
  expect(catalog.get('theft-fraud')).toMatchObject({ articles: 'Art. 213', prison: 9 });
  expect(catalog.get('breach-of-contract').code).toContain('Civil');
});

it.each(cases)('incluye cuatro combinaciones distintas y la correcta para $title', (entry) => {
  const catalog = new LawSystem(laws);
  const law = catalog.get(entry.lawId);
  const options = catalog.sentenceChoices(law.categoryId, () => 0.75);
  expect(options).toHaveLength(4);
  expect(new Set(options.map(({ key }) => key)).size).toBe(4);
  expect(options).toContainEqual(expect.objectContaining({ months: law.prison, fine: law.fine.mxn }));
});
