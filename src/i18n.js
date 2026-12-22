// ════════════════════════════════════════════════════════════════
//  LANGUES : anglais par défaut, français si l'appareil est en français,
//  réglable dans les réglages. T('clé', a, b) remplace {0}, {1}…
// ════════════════════════════════════════════════════════════════
let LANG = 'en';
function detectLang() {
  try { const l = (navigator.languages && navigator.languages[0]) || navigator.language || ''; return /^fr/i.test(l) ? 'fr' : 'en'; } catch (e) { return 'en'; }
}

const STR = {
  // accueil
  play: ['PLAY', 'JOUER'], cont: ['CONTINUE', 'CONTINUER'], storyDone: ['STORY COMPLETE', 'HISTOIRE TERMINÉE'],
  replayFor: ['replay for stars and bolts', 'rejouer pour les étoiles et les éclairs'],
  chapters: ['CHAPTERS', 'CHAPITRES'], endless: ['ENDLESS', 'ENDLESS'], daily: ['DAILY RUN', 'DÉFI DU JOUR'],
  skins: ['SKINS', 'SKINS'], ranking: ['LEADERBOARD', 'CLASSEMENT'], settings: ['SETTINGS', 'RÉGLAGES'],
  tagline: ['DIE · RETRY · DOMINATE', 'DIE · RETRY · DOMINATE'], hello: ['HI {0}', 'SALUT {0}'],
  endRec: ['best {0} m', 'record {0} m'], endNew: ['infinite run', 'course infinie'],
  dailyToday: ['today: {0} m · {1} tries', 'aujourd’hui : {0} m · {1} essais'], dailyToday1: ['today: {0} m · 1 try', 'aujourd’hui : {0} m · 1 essai'],
  dailyNew: ['same track for everyone, every day', 'même parcours pour tous, chaque jour'],
  level: ['LEVEL {0}', 'NIVEAU {0}'], boss: ['BOSS · {0}', 'BOSS · {0}'], recPct: ['best {0} %', 'record {0} %'],
  // histoire
  story: ['STORY', 'HISTOIRE'], back: ['BACK', 'RETOUR'], chapter: ['CHAPTER {0} · {1}', 'CHAPITRE {0} · {1}'],
  noDeath: ['no death', 'sans mort'], deathsN: ['{0} deaths', '{0} morts'], death1: ['1 death', '1 mort'],
  isNew: ['new', 'nouveau'], locked: ['locked', 'verrouillé'],
  starsHint: ['★ cleared · ★★ 5 deaths max · ★★★ no death · ⚡ 3 bolts per level, kept when you finish', '★ fini · ★★ 5 morts max · ★★★ sans mort · ⚡ 3 éclairs par niveau, gardés si tu finis'],
  // jeu
  attempt: ['ATTEMPT {0}', 'ESSAI {0}'], practice: ['PRACTICE', 'ENTRAÎNEMENT'], record: ['BEST', 'RECORD'], recordM: ['BEST {0} m', 'RECORD {0} m'],
  phase2: ['PHASE 2', 'PHASE 2'], faster: ['SPEEDING UP', 'ÇA ACCÉLÈRE'], tapToJump: ['TAP TO JUMP', 'TAPE POUR SAUTER'],
  recBeaten: ['BEST BEATEN', 'RECORD BATTU'], newBestPct: ['NEW BEST {0} %', 'NOUVEAU RECORD {0} %'], newBest: ['NEW BEST!', 'NOUVEAU RECORD !'],
  stuck: ['Stuck? Practice mode is in the pause menu', 'Bloqué ? Mode entraînement dans le menu pause'],
  practiceOk: ['PRACTICE CLEARED · NOW FOR REAL', 'ENTRAÎNEMENT RÉUSSI · MAINTENANT EN VRAI'],
  noDeathUp: ['NO DEATH', 'SANS MORT'], deathsUp: ['{0} DEATHS', '{0} MORTS'], death1Up: ['1 DEATH', '1 MORT'], recUp: ['NEW BEST', 'RECORD'],
  congrats: ['CONGRATULATIONS', 'FÉLICITATIONS'], all100: ['ALL 100 LEVELS CLEARED', 'LES 100 NIVEAUX SONT TERMINÉS'],
  worldRank: ['World rank: #{0}', 'Classement mondial : {0}e'],
  // pause
  pause: ['PAUSE', 'PAUSE'], resume: ['RESUME', 'REPRENDRE'], restart: ['RESTART', 'RECOMMENCER'],
  practiceOn: ['PRACTICE MODE', 'MODE ENTRAÎNEMENT'], practiceOff: ['LEAVE PRACTICE', 'QUITTER L’ENTRAÎNEMENT'],
  share: ['SHARE', 'PARTAGER'], menu: ['MENU', 'MENU'], musicTog: ['MUSIC ', 'MUSIQUE '], sfxTog: ['SOUNDS ', 'SONS '], on: ['ON', 'ON'], off: ['OFF', 'OFF'],
  // skins
  all: ['ALL', 'TOUS'], unlocked: ['UNLOCKED', 'DÉBLOQUÉS'], todo: ['TO DO', 'À FAIRE'], starter: ['Starter coat', 'Pelage de départ'], tutorial: ['TUTORIAL', 'TUTORIEL'], tutSub: ['4 phases, one move at a time', '4 phases, une action à la fois'],
  tTap: ['TAP!', 'TAPE !'], tTapS: ['a quick tap jumps over small spikes', 'un tap rapide passe les petites piques'],
  tHold: ['HOLD!', 'MAINTIENS !'], tHoldS: ['keep your finger down to jump higher', 'garde le doigt appuyé pour sauter plus haut'],
  tKeep: ['KEEP HOLDING…', 'GARDE APPUYÉ…'],
  iTap: ['SMALL SPIKES', 'PETITES PIQUES'], iTapS: ['one quick tap = one jump', 'un tap rapide = un saut'],
  iHold: ['LONG SPIKES', 'LONGUES PIQUES'], iHoldS: ['keep your finger down to jump higher and further', 'garde le doigt appuyé pour sauter plus haut et plus loin'],
  iDj: ['BIG GAP', 'GRAND TROU'], iDjS: ['jump, then tap again in the air: double jump', 'saute, puis re-tape en l’air : double saut'],
  iWait: ['wait for the signal before tapping', 'attends le signal avant de taper'], iGo: ['TAP TO CONTINUE', 'TAPE POUR CONTINUER'], tAir: ['TAP AGAIN!', 'RE-TAPE !'], tAirS: ['in the air: double jump', 'en l’air : double saut'],
  tutDone: ['YOU’RE READY', 'TU ES PRÊT'], tutDoneS: ['now the real thing: level 1-1', 'place au vrai : niveau 1-1'], tutBtn: ['TUTORIAL', 'TUTORIEL'], tutShort: ['4 phases', '4 phases'], tutReplay: ['REPLAY THE TUTORIAL', 'REFAIRE LE TUTORIEL'],
  nameTitle: ['CHOOSE YOUR NAME', 'CHOISIS TON PSEUDO'], nameWhy: ['It will show on the world leaderboard.', 'Il apparaîtra dans le classement mondial.'],
  nameShort: ['3 characters minimum', '3 caractères minimum'], nameBad: ['This name is not allowed, pick another one', 'Ce pseudo n’est pas autorisé, choisis-en un autre'], playOn: ['PLAY', 'JOUER'], noCos: ['No costume', 'Sans costume'], coats: ['COATS', 'PELAGES'], costumes: ['COSTUMES', 'COSTUMES'],
  secret: ['Secret achievement', 'Exploit secret'], achUnlocked: ['ACHIEVEMENT · SKIN UNLOCKED', 'EXPLOIT · SKIN DÉBLOQUÉ'],
  tryAd: ['▶ TRY', '▶ ESSAYER'], trying: ['TRYING', 'À L’ESSAI'], trialOn: ['Skin on trial until you close the game', 'Skin à l’essai jusqu’à la fermeture du jeu'],
  adFail: ['No video available right now', 'Pas de vidéo disponible pour le moment'],
  // classement
  lbStory: ['Rank: levels cleared, then fewest deaths (best try per level).', 'Rang : niveaux terminés, puis le moins de morts (meilleur essai par niveau).'],
  lbDaily: ['Daily run {0}: same track for everyone.', 'Défi du {0} : même parcours pour tout le monde.'],
  lbEndless: ['Longest distance in one run.', 'Plus longue distance en une course.'],
  lbOffline: [' World leaderboard not active yet: your scores only.', ' Classement mondial pas encore activé : tes scores seulement.'],
  lbLoading: [' Loading…', ' Chargement…'], lbError: [' Connection failed.', ' Connexion impossible.'], lbEmpty: [' Nobody yet: your turn.', ' Personne encore : à toi de jouer.'],
  lvls: ['{0} lvl', '{0} niv.'], tries: ['{0} tries', '{0} essais'], runs: ['{0} runs', '{0} parties'], deathsLb: ['{0} deaths', '{0} morts'],
  you: ['YOU', 'TOI'],
  nameAsk: ['Pick a name to appear on the leaderboard', 'Choisis un pseudo pour apparaître au classement'],
  namePh: ['YOUR NAME', 'TON PSEUDO'], ok: ['OK', 'OK'], nameNeeded: ['NAME REQUIRED', 'PSEUDO REQUIS'],
  recNoName: ['New best! Pick a name in Leaderboard to rank worldwide', 'Nouveau record ! Choisis un pseudo dans Classement pour être classé'],
  // réglages
  sName: ['Name', 'Pseudo'], sMusic: ['Music', 'Musique'], sSfx: ['Sound effects', 'Effets sonores'], sVol: ['Volume', 'Volume'],
  sFlash: ['Death flash', 'Flash à la mort'], sShake: ['Screen shake', 'Tremblement d’écran'], sEco: ['Battery saver (smoother on slow phones)', 'Mode éco (plus fluide sur téléphone lent)'], ecoOn: ['Battery saver on: smoother on this phone (Settings)', 'Mode éco activé : plus fluide sur ce téléphone (Réglages)'], sLang: ['Language', 'Langue'],
  controls: ['Jump: tap, click, Space or ↑ · Hold = higher jump · R = restart · Esc = pause', 'Saut : tap, clic, Espace ou ↑ · Maintenir = saut plus haut · R = recommencer · Échap = pause'],
  reset: ['RESET MY PROGRESS', 'EFFACER MA PROGRESSION'], resetSure: ['SURE? TAP AGAIN', 'SÛR ? TAPE ENCORE'], resetDone: ['Progress erased', 'Progression effacée'],
  copied: ['Copied to clipboard', 'Copié dans le presse-papier'],
  // partage
  shareLvl: ['🐾 Meowball: I’m at {0}. Can you beat me?', '🐾 Meowball : je suis au {0}. Tu fais mieux ?'],
  shareEnd: ['🐾 Meowball: {0} m in Endless. Beat that!', '🐾 Meowball : record {0} m en Endless. Bats-moi !'],
  shareDaily: ['🐾 Meowball: {0} m on today’s daily run. Beat that!', '🐾 Meowball : {0} m au défi du jour. Bats-moi !'],
};
function T(k, ...a) {
  const e = STR[k]; if (!e) return k;
  let s = e[LANG === 'fr' ? 1 : 0];
  for (let i = 0; i < a.length; i++) s = s.split('{' + i + '}').join(a[i]);
  return s;
}

// Mondes, boss et panneaux (les noms français restent dans core.js, utilisés par le solveur)
const WORLD_EN = ['THE ROOFTOPS', 'THE FOREST', 'THE HARBOR', 'THE DESERT', 'THE SUMMITS', 'THE KIBBLE FACTORY', 'THE FUNFAIR', 'OUTER SPACE', 'THE VOLCANO', 'THE STORM'];
const BOSS_EN = ['THE BIG TOM', 'THE OWL', 'THE TEMPEST', 'THE SPHINX', 'THE AVALANCHE', 'THE PRESS', 'THE BIG LOOP', 'THE BLACK HOLE', 'THE ERUPTION', 'THE BOLT'];
const worldName = w => LANG === 'fr' ? WORLDS[w].n : WORLD_EN[w];
const bossName = w => LANG === 'fr' ? BOSS[w] : BOSS_EN[w];
const SIGN = {
  tut1: ['PHASE 1 · TAP TO JUMP', 'PHASE 1 · TAPE POUR SAUTER'], tut2: ['PHASE 2 · HOLD = HIGHER JUMP', 'PHASE 2 · MAINTIENS = PLUS HAUT'],
  tut3: ['PHASE 3 · DOUBLE JUMP', 'PHASE 3 · DOUBLE SAUT'], tut4: ['PHASE 4 · CHAIN IT ALL', 'PHASE 4 · ENCHAÎNE TOUT'], solo: ['YOUR TURN', 'À TOI'],
  tap: ['TAP OR SPACE: JUMP', 'TAPE OU ESPACE : SAUT'], hold: ['HOLD: HIGHER JUMP', 'MAINTIENS : SAUT PLUS HAUT'], double: ['TAP AGAIN IN THE AIR: DOUBLE JUMP', 'RE-TAPE EN L’AIR : DOUBLE SAUT'],
  spkL: ['LONG SPIKES: DOUBLE JUMP', 'LONGUES PIQUES : DOUBLE SAUT'], sawrow: ['SAWS IN A ROW', 'SCIES EN SÉRIE'], plt: ['PLATFORM: LAND ON IT', 'PLATEFORME : POSE-TOI DESSUS'],
  saw: ['SAW: JUMP OVER IT', 'SCIE : SAUTE PAR-DESSUS'], gap2: ['BIG GAP: DOUBLE JUMP', 'GRAND TROU : DOUBLE SAUT'], islands: ['ISLANDS: LAND PRECISELY', 'ÎLOTS : ATTERRIS PILE'],
  wal: ['WALL: GO THROUGH THE GAP', 'MUR : PASSE PAR L’OUVERTURE'], stairs: ['STAIRS', 'ESCALIER'], wal2: ['DOUBLE WALL', 'DOUBLE MUR'], mpl: ['MOVING PLATFORM', 'PLATEFORME MOBILE'],
  fsaw: ['HIGH SAW: DON’T JUMP', 'SCIE HAUTE : NE SAUTE PAS'], pad: ['JUMP PAD: LET IT LAUNCH YOU', 'TREMPLIN : LAISSE-TOI PORTER'], orb: ['ORB: REFILLS YOUR DOUBLE JUMP', 'ORBE : RECHARGE TON DOUBLE SAUT'],
  msaw: ['MOVING SAW: FIND THE TIMING', 'SCIE MOBILE : TROUVE LE TEMPO'], ceil: ['LOW CEILING: STAY DOWN', 'PLAFOND BAS : RESTE AU SOL'], zig: ['CEILING + SPIKES', 'PLAFOND + PIQUES'], bed: ['SPIKE BED', 'LIT DE PIQUES'],
};
const signText = o => o.key && SIGN[o.key] ? SIGN[o.key][LANG === 'fr' ? 1 : 0] : o.txt;

// Exploits : [nom, description] en anglais (le français est dans achievements.js)
const ACH_EN = {
  h1: ['SPARK', 'Clear level 1'], h10: ['ALLEY CAT', 'Clear chapter 1 (THE ROOFTOPS)'], h20: ['FOREST CAT', 'Clear chapter 2 (THE FOREST)'],
  h30: ['SEA CAT', 'Clear chapter 3 (THE HARBOR)'], h40: ['SACRED CAT', 'Clear chapter 4 (THE DESERT)'], h50: ['SUMMIT SUN', 'Clear chapter 5 (THE SUMMITS)'],
  h60: ['COG', 'Clear chapter 6 (THE KIBBLE FACTORY)'], h70: ['FIREWORK', 'Clear chapter 7 (THE FUNFAIR)'], h80: ['ASTROCAT', 'Clear chapter 8 (OUTER SPACE)'],
  h90: ['INFERNAL', 'Clear chapter 9 (THE VOLCANO)'], h100: ['ABSOLUTE THUNDER', 'Clear all 100 levels'],
  leg: ['LEGEND', 'Clear all 100 levels with under 500 deaths (best tries)'],
  f1: ['UNTOUCHED', 'Clear a level without dying'], f10: ['FLAWLESS', 'Clear 10 levels without dying'], f25: ['SURGEON', 'Clear 25 levels without dying'],
  f50: ['MACHINE', 'Clear 50 levels without dying'], f100: ['PERFECT', 'Clear all 100 levels without dying'], fb: ['BOSS SLAYER', 'Clear a boss level without dying'],
  s30: ['CONSTELLATION', 'Earn 30 stars'], s90: ['NOVA', 'Earn 90 stars'], s150: ['PULSAR', 'Earn 150 stars'], s225: ['SUPERNOVA', 'Earn 225 stars'], s300: ['BLACK HOLE', 'Earn all 300 stars'],
  d1: ['BAPTISM', 'Die for the first time'], d10: ['DENTED', 'Die 10 times'], d50: ['PATCHED UP', 'Die 50 times'], d100: ['UNDEAD', 'Die 100 times'],
  d500: ['SPECTER', 'Die 500 times'], d1000: ['POLTERGEIST', 'Die 1,000 times'], d2500: ['PHOENIX', 'Die 2,500 times'], d5000: ['IMMORTAL', 'Die 5,000 times'], d10000: ['ETERNAL', 'Die 10,000 times'],
  dsaw: ['SAWN IN HALF', 'Die 25 times in a saw'], dspk: ['HEDGEHOG', 'Die 50 times on spikes'], dgap: ['GRAVITY', 'Fall into a gap 25 times'],
  dwal: ['HARD HEAD', 'Crash into 25 walls'], dceil: ['CEILING HIT', 'Bump into a ceiling 15 times'], dfast: ['FALSE START', 'Die 10 times within the first second'],
  per50: ['RELENTLESS', 'Clear a level after 50 deaths on it'], ex13: ['THIRTEEN', 'Clear a level with exactly 13 deaths'], d99: ['SO CLOSE', 'Die at 99% of a level'],
  nodj: ['SOBER', 'Clear a chapter 2+ level without double jumping'], pr1: ['APPRENTICE', 'Clear a level in practice mode'], pr10: ['STUDIOUS', 'Clear 10 levels in practice mode'],
  rst: ['IMPATIENT', 'Restart 50 times with R'], pau: ['CAPPUCCINO', 'Pause 50 times'], fas: ['FASHION', 'Change skin 25 times'],
  night: ['NIGHT OWL', 'Play between midnight and 4 am'], dawn: ['EARLY BIRD', 'Play between 5 and 7 am'], day7: ['LOYAL', 'Play on 7 different days'], day30: ['HOOKED', 'Play on 30 different days'],
  h1h: ['DEVOTED', 'Play for 1 hour in total'], h10h: ['VETERAN', 'Play for 10 hours in total'],
  j100: ['GRASSHOPPER', 'Jump 100 times'], j1k: ['SPRING', 'Jump 1,000 times'], j10k: ['KANGAROO', 'Jump 10,000 times'], j50k: ['ZERO G', 'Jump 50,000 times'], dj1k: ['DOUBLE DOSE', 'Do 1,000 double jumps'],
  o10: ['CATCHER', 'Grab 10 orbs'], o100: ['MAGNET', 'Grab 100 orbs'], o1000: ['COLLECTOR', 'Grab 1,000 orbs'], p25: ['JUMP PAD', 'Use 25 jump pads'], p250: ['CATAPULT', 'Use 250 jump pads'],
  e100: ['LIFTOFF', 'Run 100 m in Endless'], e250: ['RUNNER', 'Run 250 m in Endless'], e500: ['SPRINTER', 'Run 500 m in Endless'], e1000: ['KILOMETER', 'Run 1,000 m in Endless'],
  e1500: ['TURBO', 'Run 1,500 m in Endless'], e2000: ['SUPERSONIC', 'Run 2,000 m in Endless'], e3000: ['HYPERSPACE', 'Run 3,000 m in Endless'], e4000: ['WARP', 'Run 4,000 m in Endless'],
  e5000: ['LIGHT SPEED', 'Run 5,000 m in Endless'], e7500: ['TACHYON', 'Run 7,500 m in Endless'], e10000: ['SINGULARITY', 'Run 10,000 m in Endless'],
  er1: ['FIRST RUN', 'Play an Endless run'], er50: ['REGULAR', 'Play 50 Endless runs'], er250: ['TIRELESS', 'Play 250 Endless runs'],
  ed10: ['GLOBETROTTER', 'Run 10 km in total in Endless'], ed50: ['ORBITAL', 'Run 50 km in total in Endless'], ed200: ['GALACTIC', 'Run 200 km in total in Endless'],
  dc1: ['CHALLENGE ACCEPTED', 'Play a daily run'], dc7: ['WEEKLY', 'Play the daily run on 7 different days'], dc30: ['MONTHLY', 'Play the daily run on 30 different days'],
  dc1k: ['DAILY CHAMPION', 'Run 1,000 m on a daily run'], sh: ['MESSENGER', 'Share a score'],
  top100: ['RANKED', 'Reach the Endless world top 100'], top10: ['ELITE', 'Reach the Endless world top 10'],
  c3a: ['ROOFTOP GEM', '3 stars on all of chapter 1'], c3c: ['HARBOR SILVER', '3 stars on all of chapter 3'], c3e: ['SNOW ROSE', '3 stars on all of chapter 5'],
  c3g: ['CAROUSEL', '3 stars on all of chapter 7'], c3j: ['PURE BOLT', '3 stars on all of chapter 10'],
  col10: ['SHOWCASE', 'Unlock 10 skins'], col25: ['MUSEUM', 'Unlock 25 skins'], col50: ['TREASURE', 'Unlock 50 skins'], col75: ['RELIC', 'Unlock 75 skins'],
  logo: ['HIDDEN BOLT', 'Secret: the title hides something'], silent: ['MIME', 'Secret: clear a level in complete silence'], god: ['GOD OF THUNDER', 'Clear level 100 without dying'],
  b10: ['ELECTRICIAN', 'Collect 10 bolts'], b50: ['HIGH VOLTAGE', 'Collect 50 bolts'], b100: ['SUPERCHARGED', 'Collect 100 bolts'], b200: ['THUNDERSTRUCK', 'Collect 200 bolts'],
  b300: ['ZEUS', 'Collect all 300 bolts'], all: ['OMEGA', 'Unlock every other achievement'],
};
const achName = a => LANG === 'fr' || !ACH_EN[a.id] ? a.n : ACH_EN[a.id][0];
const achDesc = a => LANG === 'fr' || !ACH_EN[a.id] ? a.d : ACH_EN[a.id][1];
const skinName = sk => sk.id === 'base' ? 'MEOW' : sk.id === 'tux' ? (LANG === 'fr' ? 'SMOKING' : 'TUXEDO') : sk.id === 'none' ? (LANG === 'fr' ? 'AUCUN' : 'NONE') : (LANG === 'fr' || !ACH_EN[sk.id] ? sk.n : ACH_EN[sk.id][0]);

// Textes fixes de la page : <… data-t="clé"> et <input data-tp="clé"> pour le texte indicatif
function applyLang() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-t]').forEach(el => {
    const sm = el.querySelector('small'), txt = T(el.dataset.t);
    if (sm) { if (el.firstChild && el.firstChild.nodeType === 3) el.firstChild.textContent = txt; else el.insertBefore(document.createTextNode(txt), sm); }
    else el.textContent = txt;
  });
  document.querySelectorAll('[data-tp]').forEach(el => el.placeholder = T(el.dataset.tp));
}
