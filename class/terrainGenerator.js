// Génération du terrain (une grotte) avec l'automate.
// Ce fichier ne fait QUE générer : pas de chemin, pas d'animation, pas de dessin.
import AutomatonWithPathfinding from './AutomatonWithPathfinding.js';

const DENSITY = 0.55;                  // proportion de cellules libres au départ
const GENERATIONS = 8;                 // nombre de générations calculées
const BIRTH = [6, 7, 8];               // règle B678 ...
const SURVIVE = [3, 4, 5, 6, 7, 8];    // ... /S345678 : donne un effet "cavernes"

export function createCaveTerrain(rows, cols, cellSize) {
  let terrain;
  do {
    terrain = new AutomatonWithPathfinding(rows, cols, cellSize, BIRTH, SURVIVE);
    terrain.randomize(DENSITY);
    for (let i = 0; i < GENERATIONS; i++) {
      terrain.nextGeneration();        // calculé UNE seule fois : le terrain reste fixe ensuite
    }
  } while (terrain.getRandomFreeCell() === null);   // aucune cellule libre ? on recommence
  return terrain;
}
