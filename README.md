# Projet 1 — Recherche de chemin

Un cercle se déplace dans une grotte générée par un automate cellulaire (B678/S345678).
Clique sur une cellule libre : le cercle la rejoint en évitant les murs.
Un chemin en pointillé montre le trajet.

## Lancer le projet
Dans VS Code : extension **Live Server**, puis clic droit sur `index.html` > "Open with Live Server".
(Les modules JavaScript ne fonctionnent pas en ouvrant directement le fichier.)

## Fichiers
- `main.js` : point d'entrée
- `class/Game.js` : crée les objets, gère le clic, la boucle et le dessin
- `class/terrainGenerator.js` : génération du terrain (automate, 8 générations)
- `class/Automaton.js` : grille, règles, conversions cellule <-> pixels, dessin
- `class/AutomatonWithPathfinding.js` : hérite d'Automaton, ajoute BFS + flowMap
- `class/PathFollower.js` : animation du trajet (tweens + lerp)
- `class/Circle.js` : le cercle
- `class/Vector2D.js`, `class/Tweens.js` : classes fournies (non modifiées)
- `class/MainLoop.js` : boucle de jeu (à remplacer par la tienne si besoin)
