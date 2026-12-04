import { Game } from './engine/Game.js';

const canvas = document.getElementById('game-canvas');
const game = new Game(canvas);
window.game = game;
game.start();

window.addEventListener('resize', () => game.resize());
window.addEventListener('orientationchange', () => setTimeout(() => game.resize(), 100));

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js').catch(e => console.warn('SW error', e));
  });
  }
