# La Dernière Quille

Bowling à l'envers, de 2 à 9 joueurs, dans le navigateur (WebGL2).

## Règles

- **La boule** est un petit bonhomme : il vise un point à la souris (piste ou gradins) et lance en cloche ; l'arc en pointillés montre où la boule tombera. Plus il y a de quilles, plus il tire vite.
- **Les quilles** se déplacent et sautent. Franchir la ligne rouge rapporte un point, et la troupe repart du départ avec une remorque de plus, qui a ses propres 3 vies. Les remorques suivent la tête ; on saute quand on veut.
- Chaque quille a **3 vies**. Touchée, elle est projetée en arrière et renaît là où elle retombe. Éliminé, on regarde la suite depuis les gradins.
- Le public saute de joie à chaque quille touchée, et la boule peut l'abattre.
- Une quille qui saute sur une autre s'y perche : là-haut, les boules ne l'atteignent pas, jusqu'à ce que celle du dessous tombe.
- Une manche dure **2 minutes** : le plus de passages gagne. La boule gagne si elle épuise toutes les vies, ou si personne ne passe.
- Toutes les 30 s, des barrières montent pendant 5 s et la boule rebondit au lieu de tomber dans la gouttière.

## Jouer

Pour essayer seul sur un écran, ajouter `?local` à l'adresse : les boutons *Local à 2* et *Local à 3* apparaissent.

- **En ligne** : l'hôte clique sur *En ligne* puis envoie le lien (boutons Copier et Partager). Dans le salon, il touche un nom pour choisir qui fait la boule ; après chaque manche, *Suite* ramène au salon pour changer. Chaque quille entre avec un pseudo (8 caractères au plus), affiché au-dessus d'elle. Plus il y a de quilles, plus le lanceur tire vite (2 boules/s à deux, 4 boules/s à huit). Connexion pair-à-pair via PeerJS.
- **En local (essai)** : à 2, la quille joue aux flèches ou ZQSD, saut avec Espace ou Ctrl. À 3, Blanche : flèches + Ctrl droit ; Noire : ZQSD + Ctrl gauche. `V` bascule entre écran partagé et vue unique.

`index.html` et la texture `papier.jpg`, sans dépendance à installer. Nécessite un navigateur avec WebGL2.

Codé avec Claude (Anthropic).
