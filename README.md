# La Dernière Quille

Bowling à l'envers pour trois joueurs, dans le navigateur (WebGL2).

- **Lanceur** : vise à la souris et clique, 2 boules par seconde au plus.
- **Noire** et **Blanche** : se déplacent et sautent pour franchir la ligne rouge.

La première quille qui passe la ligne gagne. Chaque quille a 3 vies ; le lanceur gagne s'il les épuise toutes. Toutes les 30 s, des barrières montent pendant 5 s et la boule rebondit au lieu de tomber dans la gouttière.

## Jouer

- **En ligne** : le lanceur clique sur *Jouer* et envoie le lien aux deux quilles (connexion pair-à-pair via PeerJS).
- **Sur le même écran** : *Jouer à trois sur le même écran*. Blanche : flèches + Ctrl droit. Noire : ZQSD + Ctrl gauche. `V` bascule entre écran partagé et vue unique.

Un seul fichier, `index.html`, sans dépendance à installer. Nécessite un navigateur avec WebGL2.

Codé avec Claude (Anthropic).
