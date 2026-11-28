# MEYDEN · Renaissance V0.5

La Quête des Sept Royaumes — premier chapitre jouable avec artisanat, apprentissages et environnement interactif.

## La progression

Apprendre les bases, récolter les ingrédients, rejoindre le bon atelier, fabriquer et pratiquer. Chaque recette réussie donne de l’expérience à son métier. Le niveau 2 ouvre les recettes avancées; les compétences peuvent progresser jusqu’au niveau 5.

| Savoir | Où apprendre | Où pratiquer |
| --- | --- | --- |
| Artisanat | Cendre, à la forge de Clairbois | À la main, à l’établi ou à la forge selon la recette |
| Couture | Lise, dans la maison à l’ouest du village | Atelier de Lise |
| Cuisine | Recueil de recettes dans la cabane | Foyer de la cabane |
| Alchimie | Brik, dans sa boutique | Chaudron à droite du comptoir |
| Magie | Ariane, près du chemin du village | Dans le monde, puis à l’autel pour le sort de soin |

17 recettes couvrent les outils, armes, vêtements, plats, potions et décorations.

- Bois + pierre + fibres : pioche de pierre, puis extraction du minerai.
- Minerai + bois + fibres : épée de fer. Poussière de cristal et expérience : lame runique.
- Fibres : étoffes, puis tunique, cape ou manteau.
- Herbes + eau : tisane ou potion; champignons et baies : plats cuisinés.
- Lanterne et jardinière : objets à fabriquer puis à installer dans la cabane. Jusqu’à 12 décorations persistantes.

23 points de récolte permettent de trouver les matières. Une récolte a un délai avant de se renouveler. Les cristaux de quête restent dans la progression et déposent aussi une poussière utilisable dans le sac. Le puits et les tonneaux fournissent de l’eau.

L’épée modifie les dégâts. Les vêtements modifient la défense et, pour la cape, la réserve de mana. Les potions et plats sont stockés avant usage et ont des effets précis. La torche éclaire et diminue la distance de détection des animaux. Le repas avancé accélère la régénération de mana.

## Animaux et magie

La forêt abrite des loups, des sangliers et des corbeaux. Le loup poursuit; le sanglier et le corbeau annoncent leur attaque avant de charger ou plonger. Les animaux reviennent après deux minutes; ils ne réapparaissent pas à proximité immédiate du joueur.

Ariane enseigne Étincelle (3 mana, 2 dégâts). Les projectiles suivent la direction du renard et s’arrêtent contre les obstacles. Toucher un adversaire donne de l’expérience en magie. Après la bénédiction et le niveau 2 de magie, l’autel enseigne le Souffle du Renard (6 mana, 2 cœurs). Le mana se régénère et se restaure avec le repos et les préparations.

## Commandes

Téléphone : pavé de déplacement à gauche; interaction, attaque et sort à droite. Le bouton Sac en haut ouvre ressources, recettes et savoirs. La carte reste accessible dans le menu.

Clavier : flèches, ZQSD ou WASD; E interaction; Espace attaque; F sort; B sac; J journal; M carte; Échap pause.

## Sauvegarde et déploiement

Application statique sans compilation ni dépendance JavaScript. Servir `index.html`, `renaissance-v05.css`, `systems-v05.js`, `engine-v05.js` et `assets/` par HTTP. Les fichiers précédents restent présents pour l’historique.

La sauvegarde locale conserve inventaire, recettes apprises, niveaux, vêtements, arme, sorts, récoltes et décorations. Les sauvegardes V0.4 migrent sans perdre les cristaux ni l’épée renforcée. Chaque domaine de déploiement conserve sa propre sauvegarde.

## Vérifications

`node --check systems-v05.js`

`node --check engine-v05.js`

`node qa/check-game-v05.cjs`

`node qa/check-progression-v05.cjs`

Les vérifications couvrent tous les points de récolte et ateliers, le parcours complet de quête, les prérequis de fabrication, la consommation d’ingrédients, les niveaux, l’équipement, la cuisine, les potions, les projectiles et coûts de mana, la défense, la charge du sanglier, la pose de décorations et la migration des sauvegardes. Les vérifications visuelles utilisent aussi des situations de test locales qui ne sont pas publiées.
