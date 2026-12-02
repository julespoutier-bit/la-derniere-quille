# La Dernière Quille

Trois petits jeux en ligne, de 2 à 9 joueurs, dans le navigateur (WebGL2), tout en papier blanc et scotch rouge. L'hôte crée la partie, envoie le lien, puis choisit dans le salon le jeu, les rôles et les réglages (durée, vitesses, cadence de tir, vies…).

- **Bowling** : une boule (un petit bonhomme) lance ; les quilles foncent vers la ligne rouge.
- **Cowboy** : une boule de bowling rouge sur un cheval de papier attrape au lasso les quilles qui fuient dans un labyrinthe, avec un pont (on peut en tomber ou en sauter), des bosses et deux tuyaux dans le mur d'enceinte : on sort d'un côté, on ressort en face avec un petit saut. Flèches pour bouger, souris pour regarder, Espace pour sauter, clic pour lancer le lasso, clic droit pour le ramener. Une quille libre délivre les captives en les touchant. Le cowboy gagne s'il attrape tout le monde avant la fin (5 min par défaut).
- **Bagarre** : le moteur de « Baffes ivres au saloon », repris tel quel (`baffes-moteur.js`) : physique de corps rigides Rapier (`lib/rapier.mjs`), articulations pilotées en PD, marche active à la Raibert, ivresse, muscles, baffes armées, objets à prendre, boire, lancer, traîner, saloon avec balcon et rambardes qui cassent. C'est l'hôte qui fait tourner la physique ; les autres envoient leurs commandes. **G** ouvre le panneau de tous les réglages physiques (gardés dans le navigateur). Commandes : ZQSD/flèches, Maj sprint, souris, clic (maintenir pour armer), clic droit ou E prendre/lâcher (long = agripper), Espace saut, F se relever, B boire, C pousser.
- **Tanks** (en pause, retiré du menu pour l'instant) : chacun son tank de papier, trois bandes rouges pour trois vies. Flèches pour avancer et tourner, souris pour viser, clic pour tirer une quille-roquette. Le dernier debout gagne.

Échap : l'hôte met la partie en pause, pour reprendre ou revenir au menu.

## Le bowling en détail

## Règles

- **La boule** est un petit bonhomme : il vise un point à la souris et lance la boule roulée ; clic droit pour passer en tir en cloche (vers la piste ou les gradins), les pointillés montrent la trajectoire. Plus il y a de quilles, plus il tire vite.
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

**Jouer seul** : « Jouer seul, avec des bots » sur l'accueil ; dans le salon, + bot / − bot (les bots peuvent aussi être la boule ou le cowboy). L'hôte d'une partie en ligne peut aussi compléter avec des bots.

**Sur téléphone** : joystick à gauche, boutons à droite (Saut, Lasso, Ramener, Cloche) ; on glisse le doigt sur l'écran pour regarder, et le tireur glisse pour viser puis lâche pour tirer.

`index.html` (moteur, salon, bowling), `cowboy.js`, `bagarre.js` + `baffes-moteur.js` (bagarre), `tanks.js` et la texture `papier.jpg`, sans dépendance à installer. Nécessite un navigateur avec WebGL2.

Codé avec Claude (Anthropic).
