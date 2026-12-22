import './style.css';
import { Game } from './game/Game.js';

const app = document.querySelector('#app');

if (!app) {
  throw new Error('Không tìm thấy phần tử gốc #app.');
}

const game = new Game(app);
game.start();

window.addEventListener('beforeunload', () => game.dispose(), { once: true });
