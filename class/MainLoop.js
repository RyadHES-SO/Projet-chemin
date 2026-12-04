// Boucle principale : appelle update() à pas fixe, puis draw() à chaque image.
// (Version minimale. Si tu as ton MainLoop.js du cours, remplace ce fichier.)
export default class MainLoop {
  constructor() {
    this.step = 1000 / 60;      // pas de simulation par défaut (~16,7 ms)
    this.updateFn = () => {};   // fonction appelée à chaque pas
    this.drawFn = () => {};     // fonction appelée à chaque image
    this.lastTime = 0;
    this.accumulator = 0;       // temps écoulé pas encore simulé
  }

  setUpdate(fn) { this.updateFn = fn; }
  setDraw(fn) { this.drawFn = fn; }

  start() {
    requestAnimationFrame((time) => {
      this.lastTime = time;
      this.loop(time);
    });
  }

  loop(now) {
    // On plafonne le temps écoulé (cas d'un onglet resté en pause)
    this.accumulator += Math.min(now - this.lastTime, 250);
    this.lastTime = now;

    // On simule autant de pas fixes que nécessaire
    while (this.accumulator >= this.step) {
      this.updateFn(this.step);
      this.accumulator -= this.step;
    }

    this.drawFn();
    requestAnimationFrame((time) => this.loop(time));
  }
}
