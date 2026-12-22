# Meowball

Die and retry à une touche. Fichier à déployer : `index.html` (autonome).

## Structure
- `src/core.js` : physique (pas fixe 60 Hz), génération des 100 niveaux et de l'Endless
- `src/audio.js` : musique procédurale calée sur les obstacles + effets
- `src/skins.js` : rendu des skins
- `src/achievements.js` : les 105 exploits et leurs skins
- `src/coins.js` : 3 éclairs par niveau, générés par le solveur sur une trajectoire gagnante
- `src/save.js` : sauvegarde locale + classement Supabase (LB_URL / LB_KEY)
- `src/i18n.js` : textes anglais et français (anglais par défaut, français si l'appareil est en français)
- `src/portal.js` : SDK CrazyGames, chargé seulement sur CrazyGames ou avec `?sdk=crazygames`
- `src/game.js` : boucle, rendu, écrans
- `tools/solve.js` : solveur qui vérifie que chaque niveau est faisable
- `tools/build.py` : assemble `src/` en `index.html`

## Commandes
- `node tools/solve.js` : valide les 100 niveaux, réécrit `src/seedfix.js` et `src/coins.js`
- `node tools/solve.js respawn` : vérifie les niveaux depuis le départ rapproché des essais suivants
- `node tools/solve.js endless 12` : teste 12 parcours Endless sur 3 000 m
- `python3 tools/build.py` : reconstruit `index.html`

## Classement mondial
Exécuter `supabase-setup.sql` dans un projet Supabase, puis renseigner `LB_URL` et `LB_KEY` dans `src/save.js` (ou directement en haut du script de `index.html`).

## Identité visuelle

- Logo : chat endormi en boule (`brand/mark.svg`) + logotype meow (pêche) ball (crème).
- Police : Baloo 2 ExtraBold, embarquée en base64 au build (`src/fonts/`, licence OFL). Aucune requête externe.
- Couleurs : indigo #2C2A5C, pêche #FFC79A, corail doux #F7A8A0, crème #FFF3E2. Danger en jeu : corail #FF7D6B (framboise dans le désert, flammes dorées dans le volcan).
- Héros : chat roux du logo (`src/cat.js`), le noir et blanc est offert à tous, plus 60 pelages et 45 costumes à gagner. La sauvegarde garde la clé `boltball_v2`.

## Univers (`src/worlds.js`)

Un par chapitre : ciel, astres, plan lointain, plan proche, sol, piques, scies, murs, trous et ambiance animée. Chaque plan est dessiné une fois dans une image puis recopié (deux univers gardés en mémoire au plus). Purement visuel : physique, hitbox et niveaux inchangés. Si un décor gagne en hauteur, mettre `TOPS` à jour.

## Musiques (`src/music.js`)

Un thème original par univers (32 mesures en boucle) et une version boss. Écrits en notes et synthétisés par le jeu dans un Worker : aucun fichier audio. Les tempos viennent de WORLDS et calent les niveaux, ne pas les changer. Après une mort, le morceau continue à la mesure suivante. Après avoir modifié un thème, relancer `python3 tools/mix.py` pour équilibrer les pistes.

## Dossier de soumission (press/)
Couvertures, icône, captures, vidéos et textes de fiche. Pour tout régénérer après une modification du jeu :
`python3 tools/gen_covers.py` puis `python3 tools/gen_video.py` (trajectoires dans press/paths, produites par `node tools/solve.js path N`).
