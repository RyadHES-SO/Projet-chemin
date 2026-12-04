// Automate cellulaire : une grille de cellules vivantes (1) ou mortes (0).
// Dans ce projet : 1 = cellule LIBRE, 0 = MUR.
import Vector2D from './Vector2D.js';

const FREE_COLOR = '#d9d9d9';                // cellule libre : gris clair
const WALL_COLOR = '#000000';                // mur : noir
const GRID_COLOR = 'rgba(0, 0, 0, 0.15)';    // quadrillage discret

export default class Automaton {
  // birth / survive : règle de l'automate (par défaut Conway, B3/S23)
  constructor(rows, cols, cellSize, birth = [3], survive = [2, 3]) {
    this.rows = rows;           // nombre de lignes
    this.cols = cols;           // nombre de colonnes
    this.cellSize = cellSize;   // taille d'une cellule en pixels
    this.birth = birth;         // nombre de voisins qui font naître une cellule
    this.survive = survive;     // nombre de voisins qui la font survivre
    this.grid = this.createEmptyGrid();
  }

  // Crée une grille remplie de 0 (rows lignes, cols colonnes)
  createEmptyGrid() {
    const grid = [];
    for (let row = 0; row < this.rows; row++) {
      grid[row] = new Array(this.cols).fill(0);
    }
    return grid;
  }

  // Remplit la grille au hasard : chaque cellule est vivante avec la probabilité "density"
  randomize(density = 0.5) {
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        this.grid[row][col] = Math.random() < density ? 1 : 0;
      }
    }
  }

  // Compte les 8 voisins vivants d'une cellule (voisinage de Moore).
  // La grille est un tore ici : le modulo (%) relie un bord à l'autre.
  countNeighbors(row, col) {
    let count = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;   // on ne compte pas la cellule elle-même
        const r = (row + dr + this.rows) % this.rows;
        const c = (col + dc + this.cols) % this.cols;
        count += this.grid[r][c];
      }
    }
    return count;
  }

  // Calcule la génération suivante selon la règle (birth / survive)
  nextGeneration() {
    const next = this.createEmptyGrid();   // on écrit dans une nouvelle grille
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const neighbors = this.countNeighbors(row, col);
        const rule = this.grid[row][col] === 1 ? this.survive : this.birth;
        next[row][col] = rule.includes(neighbors) ? 1 : 0;
      }
    }
    this.grid = next;
  }

  // Vrai si la cellule est dans la grille ET libre (pas un mur)
  isFree(row, col) {
    return row >= 0 && row < this.rows && col >= 0 && col < this.cols
      && this.grid[row][col] === 1;
  }

  // Retourne une cellule libre au hasard { row, col }, ou null s'il n'y en a aucune
  getRandomFreeCell() {
    const freeCells = [];
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        if (this.grid[row][col] === 1) freeCells.push({ row, col });
      }
    }
    if (freeCells.length === 0) return null;
    return freeCells[Math.floor(Math.random() * freeCells.length)];
  }

  // Cellule -> position en pixels de son CENTRE
  cellToPosition({ row, col }) {
    return new Vector2D({
      x: (col + 0.5) * this.cellSize,
      y: (row + 0.5) * this.cellSize,
    });
  }

  // Position en pixels -> cellule qui contient ce point
  positionToCell(x, y) {
    return {
      row: Math.floor(y / this.cellSize),
      col: Math.floor(x / this.cellSize),
    };
  }

  // Dessine le terrain : fond de chaque cellule, puis son contour (quadrillage)
  draw(ctx) {
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const x = col * this.cellSize;
        const y = row * this.cellSize;
        ctx.fillStyle = this.grid[row][col] === 1 ? FREE_COLOR : WALL_COLOR;
        ctx.fillRect(x, y, this.cellSize, this.cellSize);
        ctx.strokeStyle = GRID_COLOR;
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, this.cellSize, this.cellSize);
      }
    }
  }
}
