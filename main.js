// Point d'entrée : on crée le jeu avec le canvas de la page, puis on le lance.
import Game from './class/Game.js';

const canvas = document.getElementById('canvas');
const game = new Game(canvas);
game.start();
