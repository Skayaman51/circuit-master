CIRCUIT MASTER – V1.1 / Digital Tools BB

Installation GitHub Pages
1. Créer un dépôt GitHub (par ex. circuit-master).
2. Extraire cette archive et placer index.html, style.css, app.js, engine.js,
   levels.js, manifest.webmanifest, sw.js et les deux icônes PNG à la racine.
3. Dans Settings > Pages, choisir Deploy from a branch, main, / (root).
4. Ouvrir le lien GitHub Pages en HTTPS sur Safari iPhone. Partager > Sur l’écran d’accueil.
5. Ouvrir l’app une première fois avec Internet pour mettre les fichiers en cache.
   La sauvegarde reste locale au navigateur/appareil ; pas de synchronisation.

Jeu : choisir un module puis toucher une case libre ; on peut aussi le glisser.
Tourner (R), retourner (F), désactiver les modules droits (N), retirer ou annuler.
La face B inverse la géométrie et les couleurs par paires (vert/orange, bleu/rose).
Remplir le plateau et connecter exactement les deux bornes de chaque canal.
Le plateau est toujours vide au début. Le modèle séparé décrit les tracés complets, contours, tracés partiels ou bornes à reproduire selon le niveau. Les pièces peuvent être placées ou retirées librement. La sélection montre les faces disponibles.
Les niveaux sont originaux, au nombre de huit. Tous ont une solution vérifiée.
L'unicité de solution et le classement de difficulté ne sont pas certifiés.

Sources : index.html / style.css / app.js / engine.js / levels.js.
Générateur reproductible : python generate.py (Python 3).
Tests de logique : node test-engine.cjs ; node test-app.cjs.
Les tests ne substituent pas un test tactile Safari réel.

Étoiles : 3 sans indice, 2 avec un indice, 1 avec deux indices ou plus.
La solution complète donne 0 étoile. Le meilleur score est conservé par niveau.
Les indices consommés ne sont pas remboursés par Annuler. Refaire réinitialise la tentative.
Les anciens scores V2 dont le nombre d'indices est inconnu ne reçoivent pas de note rétroactive.
Les emplacements de réserve et les aperçus ont une taille fixe pour éviter les décalages.

V1.1 : interface mobile portrait sans défilement, plateau dimensionné en pixels,
modèle agrandissable, réserve compacte et capture du pointeur tactile.
Sauvegarde V1 conservée (même clé de stockage).
Mise à jour : remplacer les fichiers du ZIP dans le dépôt existant, puis attendre
GitHub Pages. Fermer puis rouvrir l’application iPhone après la publication.
La version 1.1 apparaît à côté du titre en portrait. Ne pas supprimer l’app ou
effacer les données Safari pour actualiser : cela peut effacer la progression.
Les tests de dimensions sont algorithmiques, le test Safari sur iPhone reste nécessaire.
