// Le cercle qui se déplace dans le terrain.
// Il stocke son état et sait se dessiner. Il ne se déplace pas tout seul :
// c'est PathFollower qui modifie sa position (avec les tweens).
import Vector2D from './Vector2D.js';

export default class Circle {
  constructor(position, radius, color, cell) {
    this.position = position;         // Vector2D : centre du cercle (en pixels)
    this.radius = radius;             // rayon en pixels
    this.color = color;               // couleur de remplissage
    this.velocity = new Vector2D();   // vélocité du TP1 (pas utilisée ici : les tweens déplacent le cercle)
    this.cell = cell;                 // { row, col } : cellule actuelle dans la grille
  }

  // Dessine le cercle sur le canvas (ctx = contexte 2D du canvas)
  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.strokeStyle = 'white';   // contour blanc pour bien le voir
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
