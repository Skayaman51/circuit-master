STAR LANE RACING — V1.7

INSTALLATION GITHUB PAGES
1. Crée un dépôt GitHub (par exemple star-lane-racing).
2. Extrais le ZIP et dépose TOUS les fichiers à la racine du dépôt.
3. Commit : V1.7 - Initial release Star Lane Racing
4. Settings > Pages > Deploy from a branch > main > / (root) > Save.
5. Ouvre l'adresse GitHub Pages dans Safari sur l'iPhone.
6. Partager > Sur l'écran d'accueil > Ajouter.

JOUER
• Crée un pilote avec un prénom ou pseudo et un avatar. Chaque pilote a sa propre progression, garage et réglages.
• Change de pilote depuis l’accueil ; reprise au niveau débloqué.
• Niveau 1 sans obstacles, niveau 2 avec cônes dès le début.
• Deux grandes flèches pour changer de voie. Sur PC : flèches clavier.
• Klaxon : bouton au milieu ou barre d'espace.
• Pause : bouton II ou Échap.
• Les étoiles sont cumulatives (elles ne sont pas dépensées).
• Les niveaux suivants se débloquent à l'arrivée avec au moins une vie, même sans étoile.
• 3 vies par niveau : un obstacle retire une vie et ralentit ; à zéro, recommence le niveau.
• La balade est illimitée et sans perte de vie.
• 100 niveaux, profils conservés.
• 24 véhicules, dont le tracteur accessible dès le départ.
• Rejouer un niveau permet de récolter de nouvelles étoiles.
• Vitesse lente : 1,25× ; moyenne : 1,65× ; rapide : 2,10× (par rapport à la base du moteur).
• Les réglages permettent de modifier la vitesse et couper les sons.
• Progression stockée sur l'appareil dans le navigateur.
• Après le premier chargement en ligne, le service worker permet de jouer hors connexion.
• La voix « Bravo + prénom » est de retour et peut être réglée indépendamment des bruitages.
• 40 avatars, modifiables depuis les réglages.
• Utilise Vérifier la mise à jour, sans désinstaller. Tu peux aussi exporter/importer les profils (fichier JSON) dans les réglages.

• Flèche de retour fixe dans le garage, les niveaux et les réglages, même en défilant.

V1.7 — ALBUM ET BONUS
• 100 cartes, une par niveau classé 3 étoiles. Les anciens résultats sont automatiquement reconnus. Aucun doublon, aucun achat.
• Les cartes sont attribuées par une permutation fixe des niveaux, ce qui protège les collections lors de la restauration de sauvegardes.
• 7 trophées calculés depuis la progression existante.
• Caisses mystères à partir du niveau 2 et en balade. Bonus automatiques ; le HUD indique les effets actifs.
• Double étoiles : double le gain du garage, pas le nombre d'étoiles physiques utilisées pour le classement du circuit.
• Sauvegarder les profils avant mise à jour ; ne pas désinstaller l'application.

V1.8 : 100 illustrations originales WebP intégrées, fiches, effet holographique et animation. Identifiants et sauvegardes inchangés.

V1.8.1 — CORRECTIF DE MISE À JOUR
• Déposez les sept fichiers à la racine du dépôt, notamment sw.js et version.json.
• Commit : V1.8.1 - Fix automatic PWA updates
• Ne désinstallez pas le jeu. Depuis l'ancienne version, exportez une sauvegarde, puis utilisez « Vérifier la mise à jour » dans les réglages ou l'écran des profils après le déploiement.
• Les nouvelles versions vérifient version.json au démarrage, au retour au premier plan et périodiquement. Actualisation automatique à l'accueil ou à l'écran des profils, jamais pendant une course.
• Pour les versions suivantes : modifier APP_VERSION, l'affichage, version.json et CACHE dans sw.js.
• La clé de stockage, l'identité PWA et les cartes restent inchangées.
