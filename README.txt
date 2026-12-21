CIRCUIT MASTER – V1.3 / Digital Tools BB

MISE À JOUR
Extraire cette archive, importer tous ses fichiers à la racine du dépôt
circuit-master existant (Add file > Upload files), puis Commit changes.
Attendre GitHub Pages et fermer/rouvrir l'application sur iPhone avec Internet.
Vérifier V1.3. Ne pas supprimer l'application ni effacer les données Safari.

100 défis de campagne : 50 multicolores et 50 monochromes, 300 étoiles.
10 défis à chaque difficulté (initiation, facile, intermédiaire, difficile, expert).
8 anciens défis supplémentaires, conservés à part.
Les 20 défis V1.2 et leurs ID sont conservés : certains changent de numéro
affiché pour s'intégrer dans les 5 paliers. La sauvegarde reste compatible.
Chaque défi des campagnes a une solution unique selon le solveur exhaustif,
avec déduplication des rotations de pièces qui produisent le même état.
Les 8 défis historiques ne sont pas certifiés uniques.
Difficulté indicative à confirmer par les joueurs.

Accueil : touche l'éclair pour y revenir et reprendre ta partie.
Les campagnes et les paliers sont accessibles librement, sans verrouillage.
Choisis une pièce, retouche-la dans la réserve pour tourner, ou utilise Tourner.
Le raccourci A/B change la face active. Neutre reste disponible selon la pièce.
Place par glisser-déposer ou en touchant une case. Glisse une pièce du plateau
vers la réserve pour la retirer, ou utilise le bouton Retirer.
Agrandir permet d'examiner les faces ou le modèle.
Toutes les pièces doivent être utilisées et le plateau rempli. Aucun circuit
ouvert ni boucle isolée. Respecte les indices du modèle. En monochrome,
les paires ne sont pas imposées par une couleur cachée.
3 étoiles sans indice, 2 avec un indice, 1 avec 2 ou plus, 0 solution affichée.
Le meilleur score est conservé. Annuler ne rembourse pas les indices.
Le chronomètre est suspendu à l'accueil et pendant les dialogues.
Aucun défilement prévu pendant le jeu en portrait ; tests réels iPhone à faire.

DÉVELOPPEMENT
node test-engine.cjs : validation des 108 défis
node test-app.cjs : logique UI, sauvegarde, étoiles, placement, dimensions
node test-unique.cjs : unicité des 100 défis de campagne
verification.json : mesures de recherche pour les 80 ajouts.
python generate_v13.py puis node select_v13.cjs : régénérer les ajouts
à partir de levels_v12.js. generate_v12.py et generate.py sont des dépendances.
Ne pas lancer generate.py seul pour reconstruire le jeu.
