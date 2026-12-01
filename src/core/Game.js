import { Application } from 'pixi.js';
import cases from '../data/cases.json';
import characters from '../data/characters.json';
import laws from '../data/laws.json';
import { BootScene } from '../scenes/BootScene.js';
import { CourtScene } from '../scenes/CourtScene.js';
import { MenuScene } from '../scenes/MenuScene.js';
import { ResultScene } from '../scenes/ResultScene.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { CaseSystem } from '../systems/CaseSystem.js';
import { LawSystem } from '../systems/LawSystem.js';
import { PhysicsSystem } from '../systems/PhysicsSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { VerdictSystem } from '../systems/VerdictSystem.js';
import { States as S } from '../utils/constants.js';
import { fitViewport } from '../utils/layout.js';
import { FLASH_IN_MS, FLASH_HOLD_MS, FLASH_OUT_MS, flashOpacity } from '../utils/courtMotion.js';
import { AssetManager } from './AssetManager.js';
import { HEIGHT, PHYSICS_ENABLED, WIDTH } from './config.js';
import { GameState } from './GameState.js';
import { SceneManager } from './SceneManager.js';

export class Game {
  constructor(viewport, overlay, { physicsEnabled = PHYSICS_ENABLED } = {}) {
    this.viewport = viewport;
    this.overlay = overlay;
    this.app = new Application();
    this.state = new GameState();
    this.assets = new AssetManager();
    this.audio = new AudioSystem(new URL(`${import.meta.env.BASE_URL}assets/audio/`, document.baseURI));
    this.save = new SaveSystem();
    this.cases = new CaseSystem(cases, characters, this.save.load());
    this.laws = new LawSystem(laws);
    this.verdicts = new VerdictSystem();
    this.physics = new PhysicsSystem(physicsEnabled);
  }

  /** Inicializa Pixi y conecta un solo ticker al ciclo de vida del juego. */
  async start() {
    await this.app.init({ width: WIDTH, height: HEIGHT, resolution: 1, antialias: false,
      roundPixels: true, background: 0x231b29, preference: 'webgl', sharedTicker: false });
    const canvas = this.app.canvas;
    canvas.setAttribute('aria-hidden', 'true');
    this.viewport.prepend(canvas);
    this.resize = () => {
      const scale = fitViewport(Math.max(1, innerWidth - 16), Math.max(1, innerHeight - 16), WIDTH, HEIGHT);
      this.viewport.style.width = `${WIDTH * scale}px`;
      this.viewport.style.height = `${HEIGHT * scale}px`;
    };
    this.resize();
    window.addEventListener('resize', this.resize);

    this.scenes = new SceneManager(this.app.stage, this.overlay, this.physics);
    this.scenes.show(new BootScene());
    this.app.ticker.add(({ elapsedMS }) => {
      this.physics.update(elapsedMS);
      this.scenes.current?.update?.(elapsedMS);
      this.updateFlash(elapsedMS);
    });
    await this.assets.load();
    if (!this.destroyed) this.toMenu();
  }

  toMenu() {
    if (this.state.transition(S.MENU)) this.scenes.show(new MenuScene(this));
  }

  begin() {
    if (this.state.current !== S.MENU) return;
    this.audio.play('music');
    if (!this.cases.hasPending()) this.cases.reset();
    this.startCase();
  }

  startCase() {
    if (!this.cases.hasPending() || !this.state.transition(S.INTRO)) return;
    const caseData = this.cases.next();
    this.activeCase = caseData;
    this.save.save(this.cases.snapshot());
    this.scenes.show(new CourtScene(this, caseData));
  }

  /** Bloquea la sentencia antes de escribir en el historial o cambiar de escena. */
  resolve(sentence) {
    if (this.state.current !== S.VERDICT) return;
    const result = this.verdicts.evaluate(this.activeCase, this.laws.get(this.activeCase.lawId), sentence);
    if (!result || !this.state.transition(S.EVALUATION)) return false;
    if (this.cases.complete(this.activeCase.id, result)) this.save.save(this.cases.snapshot());
    this.scenes.current.prepareResult();
    const reveal = () => {
      if (this.state.transition(S.RESULT)) this.scenes.show(new ResultScene(this, this.activeCase, result));
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) reveal();
    else {
      const view = document.createElement('div');
      view.className = 'verdict-flash';
      view.setAttribute('aria-hidden', 'true');
      document.body.append(view);
      this.overlay.inert = true;
      this.flash = { view, reveal, elapsed: 0 };
    }
    return true;
  }

  updateFlash(ms) {
    const flash = this.flash;
    if (!flash) return;
    flash.elapsed += ms;
    const peakEnd = FLASH_IN_MS + FLASH_HOLD_MS;
    if (flash.reveal && flash.elapsed >= peakEnd) {
      flash.view.style.opacity = '1';
      flash.reveal();
      flash.reveal = null;
      // Garantiza un cuadro cubierto incluso si el navegador no dibujó durante el pico.
      flash.elapsed = peakEnd;
    }
    flash.view.style.opacity = flashOpacity(flash.elapsed);
    if (flash.elapsed >= peakEnd + FLASH_OUT_MS) {
      this.clearFlash();
      this.scenes.current?.focus?.();
    }
  }

  clearFlash() {
    this.flash?.view.remove();
    this.flash = null;
    this.overlay.inert = false;
  }

  destroy() {
    this.destroyed = true;
    this.audio.destroy();
    if (!this.scenes) return;
    window.removeEventListener('resize', this.resize);
    this.clearFlash();
    this.scenes.clear();
    this.app.destroy({ removeView: true }, { children: true });
  }
}
