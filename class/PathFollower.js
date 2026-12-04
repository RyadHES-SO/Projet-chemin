// Fait avancer le cercle le long du chemin, cellule par cellule,
// avec des tweens et lerp. Responsabilité unique : l'ANIMATION du trajet.
export default class PathFollower {
  constructor(circle, terrain, tweens, speed = 0.15) {
    this.circle = circle;     // le cercle à déplacer
    this.terrain = terrain;   // sert à lire la flowMap et à convertir les cellules
    this.tweens = tweens;     // gestionnaire d'animations
    this.speed = speed;       // vitesse en pixels par milliseconde
    this.isMoving = false;    // vrai pendant le trajet (donc une seule tween active)
  }

  // Calcule le chemin vers (row, col) et démarre le trajet.
  // Retourne true si la destination est atteignable (ou déjà atteinte), false sinon.
  goTo(row, col) {
    this.terrain.flowFieldTo(row, col);          // calcule la flowMap vers la destination

    const { row: r, col: c } = this.circle.cell;
    if (r === row && c === col) return true;     // déjà à destination : rien à faire
    if (this.terrain.flowMap[r][c] === false) return false;   // aucun chemin possible

    this.isMoving = true;
    this.moveToNextCell();
    return true;
  }

  // Anime le cercle jusqu'à la prochaine cellule, puis enchaîne avec la suivante
  moveToNextCell() {
    const { row, col } = this.circle.cell;
    const next = this.terrain.flowMap[row][col];   // prochaine cellule à rejoindre

    // false : plus de prochaine cellule, on est arrivé -> on arrête l'enchaînement
    if (next === false) {
      this.isMoving = false;
      return;
    }

    // Départ FIXE pour tout ce segment (copie de la position actuelle)
    const start = this.circle.position.clone();
    // Arrivée : centre de la cellule suivante
    const end = this.terrain.cellToPosition(next);
    // durée = distance / vitesse (une diagonale est plus longue, donc dure plus)
    const distance = Math.hypot(end.x - start.x, end.y - start.y);

    this.tweens.create({
      from: 0,
      to: 1,
      dur: distance / this.speed,
      ease: 'linear',                              // vitesse constante
      // progress va de 0 à 1 : lerp place le cercle entre start et end
      animate: (progress) => {
        this.circle.position = start.clone().lerp(end, progress);
      },
      // Segment terminé : on mémorise la nouvelle cellule et on continue
      onComplete: () => {
        this.circle.cell = next;
        this.moveToNextCell();
      },
    });
  }
}
