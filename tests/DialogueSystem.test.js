import { expect, it } from 'vitest';
import { DialogueSystem } from '../src/systems/DialogueSystem.js';

it('sortea cada frase una vez y no repite inmediatamente al reiniciar el repertorio', () => {
  const dialogue = new DialogueSystem(['a', 'b', 'c'], () => 0.999);
  expect([dialogue.next(), dialogue.next(), dialogue.next()]).toEqual(['c', 'b', 'a']);
  const next = new DialogueSystem(['a', 'b'], () => 0);
  expect([next.next(), next.next(), next.next()]).toEqual(['a', 'b', 'a']);
});
