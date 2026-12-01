import { describe, expect, it } from 'vitest';
import { GameState } from '../src/core/GameState.js';
import { States as S } from '../src/utils/constants.js';

function investigation() {
  const state = new GameState();
  expect(state.current).toBe(S.BOOT);
  expect(state.transition(S.INVESTIGATION)).toBe(false);
  for (const next of [S.MENU, S.INTRO, S.INVESTIGATION]) expect(state.transition(next)).toBe(true);
  return state;
}

describe('GameState', () => {
  it('permite abrir la libreta o el mazo sin pasar por la carta', () => {
    expect(investigation().transition(S.BOOK_OPEN)).toBe(true);
    expect(investigation().transition(S.VERDICT)).toBe(true);
  });
  it.each([S.BOOK_OPEN, S.LETTER_OPEN, S.VERDICT])('bloquea otros paneles mientras %s está activo', (panel) => {
    const state = investigation();
    expect(state.transition(panel)).toBe(true);
    for (const next of [S.BOOK_OPEN, S.LETTER_OPEN, S.VERDICT, S.MENU]) {
      expect(state.transition(next)).toBe(false);
    }
    expect(state.current).toBe(panel);
    expect(state.transition(S.INVESTIGATION)).toBe(true);
  });

  it('emite una sola vez y enlaza el siguiente caso', () => {
    const state = investigation();
    expect(state.transition(S.EVALUATION)).toBe(false);
    expect(state.transition(S.VERDICT)).toBe(true);
    expect(state.transition(S.EVALUATION)).toBe(true);
    expect(state.transition(S.EVALUATION)).toBe(false);
    expect(state.transition(S.INVESTIGATION)).toBe(false);
    expect(state.transition(S.RESULT)).toBe(true);
    expect(state.transition(S.INTRO)).toBe(true);
  });
});
