CIRCUIT MASTER – V1.2 / Digital Tools BB

Mise à jour GitHub : décompresser l'archive et importer les fichiers à la racine
du dépôt existant, sans supprimer les autres fichiers. Commit, puis attendre
GitHub Pages. Fermer et rouvrir l'application sur iPhone avec Internet.
Vérifier le numéro 1.2. Ne pas supprimer l'application ni effacer Safari.

Deux modes indépendants accessibles dans Niveaux :
- Multicolore : 10 défis originaux, 30 étoiles.
- Monochrome : 10 défis originaux, 30 étoiles.
- Anciens défis : 8 niveaux V1 conservés, progression comprise.
Les 20 nouveaux niveaux ont exactement une solution selon le solveur exhaustif.
Les symétries d'une même pièce donnant exactement le même état sont dédupliquées.
Les anciens défis ne bénéficient pas de cette certification et conservent leurs
anciennes faces pour préserver les parties enregistrées.
Le classement de difficulté est indicatif, à confirmer en jouant.

Chaque mode comporte 2 niveaux par difficulté : initiation, facile,
intermédiaire, difficile, expert. Les pièces peuvent varier d'un niveau à l'autre.
Il faut toutes les utiliser, remplir le plateau, relier les bornes par paires
sans fuite ni boucle isolée et respecter les indices du modèle.
En multicolore, les bornes de même couleur doivent être reliées.
En monochrome, aucune paire n'est imposée par une couleur cachée.
Les nouvelles pièces ont deux faces distinctes avec des tracés différents
(après déduplication des rotations), une face neutre est parfois disponible.
Aucune piste des nouveaux défis ne porte une couleur absente de leur modèle.

Sur mobile : réserve agrandie avec taille automatique des dessins, bouton
Agrandir pour examiner les faces du module actif, modèle zoomable, plateau
dimensionné explicitement, commandes fixes, écran portrait sans défilement conçu
pour l'iPhone. Test physique Safari encore nécessaire.

Étoiles : 3 sans indice, 2 avec un indice, 1 avec 2 ou plus, 0 solution affichée.
Le meilleur score est conservé. Refaire remet les compteurs de la tentative à zéro.
Les indices consommés ne sont pas remboursés par Annuler.
Conservation de la sauvegarde locale (clé identique à V1.1).

Développement :
- node test-engine.cjs (tous les niveaux)
- node test-app.cjs (logique d'interface, sauvegardes et dimensions)
- node test-unique.cjs (unicité exhaustive des 20 nouveaux niveaux)
- verification.json : mesures de la recherche (pas un temps de résolution humain).
- python generate_v12.py puis node select-levels.cjs : régénérer les candidats,
  filtrer les niveaux uniques et sélectionner une progression.
- generate.py et legacy-levels.js sont les sources historiques utilisées.
Ne pas lancer generate.py seul pour reconstruire une version V1.2.
