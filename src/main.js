import './styles/reset.css';
import './styles/variables.css';
import './styles/main.css';
import { Game } from './core/Game.js';

const overlay = document.querySelector('#overlay');
const game = new Game(document.querySelector('#viewport'), overlay);
try {
  await game.start();
} catch (error) {
  console.error('No se pudo iniciar JudgeGame.', error);
  const message = document.createElement('p');
  message.className = 'loading';
  message.setAttribute('role', 'alert');
  message.textContent = 'No se pudo iniciar el juego. Comprueba que WebGL está disponible y recarga la página.';
  overlay.replaceChildren(message);
}
