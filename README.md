# La Dernière Quille

Bowling à l'envers, de 2 à 9 joueurs, dans le navigateur (WebGL2).

## Règles

- **La boule** vise à la souris et clique. Plus il y a de quilles, plus elle tire vite.
- **Les quilles** se déplacent et sautent. Franchir la ligne rouge rapporte un point, et la troupe repart du départ avec une quille de plus (2, puis 3, puis 4…). Toute la troupe bouge et saute ensemble.
- Chaque joueur a **3 vies** pour toute sa troupe. Une quille touchée est projetée en arrière et renaît là où elle retombe.
- Une quille qui saute sur une autre s'y perche : là-haut, les boules ne l'atteignent pas, jusqu'à ce que celle du dessous tombe.
- Une manche dure **2 minutes** : le plus de passages gagne. La boule gagne si elle épuise toutes les vies, ou si personne ne passe.
- Toutes les 30 s, des barrières montent pendant 5 s et la boule rebondit au lieu de tomber dans la gouttière.

## Jouer

À l'accueil, trois choix : **En ligne**, **Local à 2** (lanceur + une quille) ou **Local à 3** (lanceur + deux quilles).

- **En ligne** : l'hôte clique sur *En ligne* puis envoie le lien (boutons Copier et Partager). Dans le salon, il touche un nom pour choisir qui fait la boule ; après chaque manche, *Suite* ramène au salon pour changer. Chaque quille entre avec un pseudo (8 caractères au plus), affiché au-dessus d'elle. Plus il y a de quilles, plus le lanceur tire vite (2 boules/s à deux, 4 boules/s à huit). Connexion pair-à-pair via PeerJS.
- **Sur le même écran** : à 2, la quille joue aux flèches ou ZQSD, saut avec Espace ou Ctrl. À 3, Blanche : flèches + Ctrl droit ; Noire : ZQSD + Ctrl gauche. `V` bascule entre écran partagé et vue unique.

Un seul fichier, `index.html`, sans dépendance à installer. Nécessite un navigateur avec WebGL2.

Codé avec Claude (Anthropic).
