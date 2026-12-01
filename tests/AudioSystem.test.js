import { expect, it, vi } from 'vitest';
import { AudioSystem } from '../src/systems/AudioSystem.js';

function setup() {
  const create = vi.fn((url) => ({ url, paused: true, currentTime: 0,
    play: vi.fn(function () { this.paused = false; return Promise.resolve(); }),
    pause: vi.fn(function () { this.paused = true; }),
    removeAttribute: vi.fn(), load: vi.fn(),
  }));
  const audio = new AudioSystem(new URL('https://example.test/judge/assets/audio/'), create);
  return { audio, create, music: audio.players.get('music'), audience: audio.players.get('audience'), talk: audio.players.get('talk') };
}

it('mantiene un solo reproductor por pista y no reinicia la música al volver a comenzar', () => {
  const { audio, create, music, audience, talk } = setup();
  expect(create).toHaveBeenCalledTimes(3);
  expect(music).toMatchObject({ url: 'https://example.test/judge/assets/audio/music/soundtrack.mp3', loop: true });
  expect(audience.url).toMatch(/sfx\/audience\.mp3$/);
  expect(talk).toMatchObject({ loop: true, preload: 'auto' });
  audio.play('music');
  music.currentTime = 7;
  audio.play('music');
  expect(music.play).toHaveBeenCalledTimes(1);
  expect(music.currentTime).toBe(7);
});

it('detiene y reinicia los efectos sin cortar la música', () => {
  const { audio, music, audience, talk } = setup();
  audio.play('music');
  audio.play('audience');
  audio.play('talk');
  audio.play('talk');
  expect(talk.play).toHaveBeenCalledTimes(1);
  talk.currentTime = 0.05;
  audio.stop('talk');
  audio.stop('audience');
  expect(talk).toMatchObject({ paused: true, currentTime: 0 });
  expect(audience.paused).toBe(true);
  expect(music.paused).toBe(false);
  audio.play('talk');
  expect(talk.play).toHaveBeenCalledTimes(2);
});
