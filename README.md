# La Dernière Quille

Bowling à l'envers, de 2 à 9 joueurs, dans le navigateur (WebGL2).

- **Lanceur** : vise à la souris et clique, 2 boules par seconde au plus.
- **Les quilles** (jusqu'à 8 en ligne) : se déplacent et sautent pour franchir la ligne rouge.

La première quille qui passe la ligne gagne. Chaque quille a 3 vies ; le lanceur gagne s'il les épuise toutes. Toutes les 30 s, des barrières montent pendant 5 s et la boule rebondit au lieu de tomber dans la gouttière.

## Jouer

À l'accueil, trois choix : **En ligne**, **Local à 2** (lanceur + une quille) ou **Local à 3** (lanceur + deux quilles).

- **En ligne** : le lanceur clique sur *En ligne* puis envoie le lien (boutons Copier et Partager). Chaque quille entre avec un pseudo (8 caractères au plus), affiché au-dessus d'elle. Plus il y a de quilles, plus le lanceur tire vite (2 boules/s à deux, 4 boules/s à huit). Connexion pair-à-pair via PeerJS.
- **Sur le même écran** : à 2, la quille joue aux flèches ou ZQSD, saut avec Espace ou Ctrl. À 3, Blanche : flèches + Ctrl droit ; Noire : ZQSD + Ctrl gauche. `V` bascule entre écran partagé et vue unique.

Un seul fichier, `index.html`, sans dépendance à installer. Nécessite un navigateur avec WebGL2.

Codé avec Claude (Anthropic).
