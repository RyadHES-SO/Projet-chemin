// Chef d'orchestre : crée les objets, gère le clic, la boucle et le dessin.
import MainLoop from './MainLoop.js';
import Tweens from './Tweens.js';
import Circle from './Circle.js';
import PathFollower from './PathFollower.js';
import { createCaveTerrain } from './terrainGenerator.js';

const CELL_SIZE = 20;                  // taille d'une cellule en pixels
const REACHABLE_COLOR = '#3012c6';     // destination atteignable : vert
const UNREACHABLE_COLOR = '#e74c3c';   // destination inaccessible : rouge

export default class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.tweens = new Tweens();
    this.loop = new MainLoop();

    // 1. Terrain : grille adaptée à la taille du canvas
    const rows = Math.floor(canvas.height / CELL_SIZE);
    const cols = Math.floor(canvas.width / CELL_SIZE);
    this.terrain = createCaveTerrain(rows, cols, CELL_SIZE);

    // 2. Cercle placé au centre d'une cellule libre
    const startCell = this.terrain.getRandomFreeCell();
    this.circle = new Circle(
      this.terrain.cellToPosition(startCell),
      CELL_SIZE * 0.35,    // rayon : tient dans une cellule
      '#1e66f5',           // bleu
      startCell
    );

    // 3. Animation du trajet
    this.follower = new PathFollower(this.circle, this.terrain, this.tweens);

    // 4. Destination choisie : { row, col, reachable }, ou null au début
    this.destination = null;

    // 5. Clic ou toucher
    canvas.addEventListener('pointerdown', (event) => this.onPointerDown(event));
  }

  start() {
    // update : seules les tweens font évoluer le cercle (dt = temps écoulé en ms)
    this.loop.setUpdate((dt) => this.tweens.update(dt));
    this.loop.setDraw(() => this.draw());
    this.loop.start();   // pas de simulation par défaut : animation fluide
  }

  // Quand l'utilisateur clique ou touche le canvas
  onPointerDown(event) {
    if (this.follower.isMoving) return;   // pendant le trajet : on ignore

    // Position du clic en coordonnées du canvas
    // (le canvas peut être affiché plus petit que sa taille réelle)
    const rect = this.canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (this.canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (this.canvas.height / rect.height);

    const { row, col } = this.terrain.positionToCell(x, y);
    if (!this.terrain.isFree(row, col)) return;   // hors grille ou mur : on ignore

    // On calcule le chemin et on lance le déplacement
    const reachable = this.follower.goTo(row, col);
    this.destination = { row, col, reachable };
  }

  // Dessine tout, du fond vers le devant
  draw() {
    this.terrain.draw(this.ctx);
    this.drawPath();
    this.drawDestination();
    this.circle.draw(this.ctx);
  }

  // Chemin en pointillé : du cercle jusqu'à la destination.
  // On suit la flowMap de cellule en cellule jusqu'à tomber sur false.
  drawPath() {
    if (!this.destination) return;   // pas encore de destination choisie

    const { ctx, circle, terrain } = this;
    ctx.beginPath();
    ctx.moveTo(circle.position.x, circle.position.y);   // on part du cercle

    let cell = terrain.flowMap[circle.cell.row][circle.cell.col];
    while (cell !== false) {
      const point = terrain.cellToPosition(cell);
      ctx.lineTo(point.x, point.y);
      cell = terrain.flowMap[cell.row][cell.col];       // cellule suivante du chemin
    }

    ctx.setLineDash([4, 6]);   // 4 px de trait, 6 px de vide = pointillés
    ctx.strokeStyle = '#555555';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);       // on remet un trait plein pour les dessins suivants
  }

  // Destination : carré plein vert, ou rouge avec une croix si inaccessible
  drawDestination() {
    if (!this.destination) return;

    const { ctx } = this;
    const { row, col, reachable } = this.destination;
    const x = col * CELL_SIZE;
    const y = row * CELL_SIZE;

    ctx.fillStyle = reachable ? REACHABLE_COLOR : UNREACHABLE_COLOR;
    ctx.fillRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);

    if (!reachable) {
      // Croix blanche par-dessus : indique clairement "inaccessible"
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 6);
      ctx.lineTo(x + CELL_SIZE - 6, y + CELL_SIZE - 6);
      ctx.moveTo(x + CELL_SIZE - 6, y + 6);
      ctx.lineTo(x + 6, y + CELL_SIZE - 6);
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}
