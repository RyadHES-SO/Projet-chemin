// Automate qui sait aussi chercher un chemin : il HÉRITE de Automaton.
// Il réutilise la grille et le dessin, et ajoute le BFS et la flowMap.
import Automaton from './Automaton.js';

export default class AutomatonWithPathfinding extends Automaton {
  constructor(rows, cols, cellSize, birth, survive) {
    super(rows, cols, cellSize, birth, survive);   // on reprend tout Automaton
    // flowMap[row][col] = prochaine cellule { row, col } à rejoindre pour
    // se rapprocher de la destination, ou false s'il n'y en a pas.
    this.flowMap = [];
  }

  // Retourne les voisins sur lesquels on peut marcher : tableau de { row, col }
  getWalkableNeighbors({ row, col }) {
    const neighbors = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;   // pas la cellule elle-même

        // Hors grille ou mur : on ignore (pas de tore pour se déplacer)
        if (!this.isFree(row + dr, col + dc)) continue;

        // Diagonale : les deux cellules qui bordent le coin doivent être libres,
        // sinon le cercle couperait le coin d'un mur
        const isDiagonal = dr !== 0 && dc !== 0;
        if (isDiagonal && (!this.isFree(row + dr, col) || !this.isFree(row, col + dc))) continue;

        neighbors.push({ row: row + dr, col: col + dc });
      }
    }
    return neighbors;
  }

  // Remplit la flowMap avec false partout
  initFlowMap() {
    this.flowMap = [];
    for (let row = 0; row < this.rows; row++) {
      this.flowMap[row] = [];
      for (let col = 0; col < this.cols; col++) {
        this.flowMap[row][col] = false;
      }
    }
  }

  // Parcours en largeur (BFS) qui PART de la destination.
  // Chaque cellule atteinte mémorise la cellule d'où on est venu :
  // c'est son prochain pas pour retourner vers la destination.
  flowFieldTo(row, col) {
    this.initFlowMap();
    const frontier = [];                     // cellules à explorer
    frontier.push({ row, col });
    this.flowMap[row][col] = { row, col };   // la destination compte comme "visitée"

    while (frontier.length > 0) {
      const cell = frontier.shift();         // on prend la plus ancienne cellule

      this.getWalkableNeighbors(cell).forEach((next) => {
        if (this.flowMap[next.row][next.col] === false) {   // jamais visitée
          frontier.push(next);
          this.flowMap[next.row][next.col] = cell;          // son prochain pas = cell
        }
      });
    }
    this.flowMap[row][col] = false;          // la destination n'a pas de prochain pas
  }
}
