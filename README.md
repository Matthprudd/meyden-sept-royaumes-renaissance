# MEYDEN · Renaissance V0.4

La Quête des Sept Royaumes — premier chapitre jouable.

Interface sur tout l’écran, commandes tactiles fixes, renard à quatre orientations, Ariane illustrée, éclairage du foyer et du sanctuaire, lucioles, suivi de quête, journal, carte des lieux et menu de pause. Combat avec recul, cristaux animés, épée renforçable et première relique. Sauvegarde automatique locale compatible avec la clé des versions précédentes.

## Jouer

Ouvrir le site servi par un serveur HTTP. Les images doivent être servies depuis `assets/`. Aucun outil de compilation ni dépendance JavaScript n’est nécessaire.

Téléphone : maintenir les directions du pavé à gauche ; Interagir et Attaquer à droite. Deux directions peuvent être maintenues ensemble. L’interface s’adapte au portrait et au paysage. Le plein écran et le son optionnel sont dans le menu.

Clavier : flèches, ZQSD ou WASD ; E pour interagir ; Espace pour attaquer ; J pour le journal ; M pour la carte ; Échap pour mettre en pause.

La progression est conservée uniquement dans le navigateur et à l’adresse où elle a été enregistrée. Un aperçu sur un autre domaine a sa propre sauvegarde.

## Fichiers actifs

- `index.html` : écran du jeu et dialogues accessibles.
- `renaissance-v04.css` : interface adaptative.
- `engine-v04.js` : monde, caméra, règles et progression.
- `assets/*.webp` : ressources graphiques, compression sans perte.
- `qa/check-game.cjs` : vérification des chemins, de la quête complète, du combat, de la pause et des sauvegardes.

Les fichiers V0.2 et V0.3 restent présents pour l’historique.

## Vérifier

`node --check engine-v04.js`

`node qa/check-game.cjs`

Contrôle visuel effectué en 393 × 740, 320 × 568, 740 × 350 et sur ordinateur. Les appareils physiques et les performances propres à chaque téléphone restent à confirmer.
