CIRCUIT MASTER V1.6 — Records et aides intelligentes
Installation : extraire le ZIP et déposer tous les fichiers à la racine du dépôt GitHub existant. Commit changes, attendre GitHub Pages et rouvrir l'application. Ne pas supprimer l'application ni effacer ses données.

220 niveaux inchangés : 56 multicolores, 56 monochromes, 108 Wizard bonus. Catalogue et moteur inchangés. Sauvegarde locale circuit-master.v3 ; migration automatique, étoiles et parties conservées. Portefeuille initial : 30 pièces + 5 par étoile déjà gagnée. Ancien meilleur temps sans nom : « Ancien record ».

Récompenses : 5 pièces par nouvelle étoile (uniquement le complément si amélioration) ; 5 pièces pour le premier niveau réellement résolu de la journée ; 5 pièces pour un nouveau meilleur temps, au plus une fois par niveau et par jour. Monnaie uniquement virtuelle.
Podium : 3 meilleurs temps sans aide par niveau. Quand une performance entre au podium, saisir son prénom/pseudo et OK. Le dernier nom est mémorisé. Temps visible dans la liste des niveaux et podium accessible en touchant le chronomètre. Aucun classement partagé entre appareils.
Aides : indice intelligent 3 pièces (position, face et orientation, privilégie les bornes et les circuits actifs), aperçus 2/3/5 secondes à 5/8/12 pièces (plateau préservé), solution complète 25 pièces (niveau terminé sans étoile). 3 étoiles sans aide, 2 avec une aide, 1 avec 2 ou plus. Les aides ne sont pas remboursées à l'annulation ou au replay. Ancien indice en attente effacé lors de la migration, nombre d'aides conservé.
Modèle : bornes reliées lorsque la direction était déjà imposée par un tracé visible ; aucun indice supplémentaire dans les niveaux à bornes seules. Modèle plus grand sur mobile, un bouton Aide dans les commandes du plateau pour libérer de l'espace. Chronomètre suspendu dans les fenêtres et si la page est masquée.
Victoire : bouton Rejouer immédiat ; récompense et podium affichés.
Tests : node test-v16.cjs (112 solutions uniques, placements, sauvegardes, portefeuille, records, aperçus, indice actif, continuité et migration). Rendu physique Safari/iPhone et équilibrage économique à valider par le joueur.
