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

- Héros : un chat noir et blanc qui court au sol et se roule en boule en l'air (`src/cat.js`). Hitbox ronde inchangée, physique identique.
- Récompenses : chaque exploit débloque un pelage (60) ou un costume (45), combinables. Le type vient du motif de l'ancien skin, couleurs conservées.
- Logo : chat roulé en boule (`brand/mark.svg`) + logotype MEOW (rouge #FF3344) BALL (#F4F1EC). La sauvegarde garde la clé `boltball_v2` pour ne perdre aucune progression.
- Police : Exo 2 Black Italic, embarquée en base64 dans index.html au build (`src/fonts/`, licence OFL). Aucune requête externe, compatible Poki.
- Couleurs : Bolt Red #FF3344, Volt Yellow #FFD84A, Ember #FF6A3D, Void #0B0712, Smoke #2E2638, Bone #F4F1EC.

## Dossier de soumission (press/)
Couvertures, icône, captures, vidéos et textes de fiche. Pour tout régénérer après une modification du jeu :
`python3 tools/gen_covers.py` puis `python3 tools/gen_video.py` (trajectoires dans press/paths, produites par `node tools/solve.js path N`).
