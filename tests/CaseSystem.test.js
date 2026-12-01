import { describe, expect, it } from 'vitest';
import cases from '../src/data/cases.json';
import characters from '../src/data/characters.json';
import laws from '../src/data/laws.json';
import assets from '../src/data/assets.json';
import { CaseSystem } from '../src/systems/CaseSystem.js';
import { SaveSystem } from '../src/systems/SaveSystem.js';
import { LawSystem } from '../src/systems/LawSystem.js';

describe('CaseSystem', () => {
  it('avanza sin repetir y no suma puntos dos veces', () => {
    const system = new CaseSystem(cases, characters, {}, () => 0.999);
    for (const entry of [...cases].reverse()) {
      expect(system.next()).toBe(entry);
      expect(system.complete(entry.id, { correct: true, points: 100 })).toBe(true);
      expect(system.complete(entry.id, { correct: true, points: 100 })).toBe(false);
    }
    expect(system.next()).toBeNull();
    expect(system.score).toBe(cases.length * 100);
  });

  it('rehidrata una ronda y empieza otra sólo al reiniciar', () => {
    let raw;
    const storage = new SaveSystem({ getItem: () => raw, setItem: (_, value) => { raw = value; } });
    const system = new CaseSystem(cases, characters);
    system.complete(cases[0].id, { correct: false, points: 0 });
    expect(storage.save(system.snapshot())).toBe(true);
    const restored = new CaseSystem(cases, characters, storage.load(), () => 0);
    expect(restored.next()).toBe(cases[1]);
    expect(restored.lastResult.correct).toBe(false);
    restored.reset();
    expect(restored.next()).toBe(cases[0]);
    expect(restored.lastResult).toBeNull();
  });

  it('conserva el expediente sorteado hasta resolverlo, incluso al reanudar', () => {
    const system = new CaseSystem(cases, characters, {}, () => 0.999);
    const active = system.next();
    const restored = new CaseSystem(cases, characters, system.snapshot(), () => 0);
    expect(restored.next()).toBe(active);
    expect(restored.next()).toBe(active);
  });

  it('tolera almacenamiento corrupto o bloqueado', () => {
    expect(new SaveSystem({ getItem: () => '{' }).load()).toEqual({});
    expect(new SaveSystem({ setItem() { throw new Error('bloqueado'); } }).save({})).toBe(false);
  });

  it('resuelve las referencias del catálogo y los lados de los participantes', () => {
    const system = new CaseSystem(cases, characters);
    expect(new Set(cases.map(({ id }) => id)).size).toBe(cases.length);
    for (const entry of cases) {
      expect(system.participants(entry).map(({ side }) => side).sort()).toEqual(['left', 'right']);
      for (const { name, sprite, testimony } of system.participants(entry)) {
        expect(name).toBeTruthy();
        expect(assets[sprite]).toBeTruthy();
        expect(testimony.length).toBeGreaterThan(0);
      }
      const law = new LawSystem(laws).get(entry.lawId);
      expect(law?.prison).toBeGreaterThanOrEqual(0);
      expect(law?.fine.mxn).toBeGreaterThanOrEqual(0);
      expect(entry.responsibleIds.length).toBeGreaterThan(0);
      for (const id of entry.responsibleIds) expect(entry.participants.some(({ characterId }) => characterId === id)).toBe(true);
    }
  });
});
