// ════════════════════════════════════════════════════════════════
//  FILTRE À GROSSIERETÉS pour les pseudos (FR, EN, ES, IT, DE)
//  Normalise le leet speak (0→o, 1→i, 3→e, 4→a, 5→s, 7→t, @→a, $→s),
//  les accents et les lettres répétées, puis cherche :
//  - BAD_SUB : mots sans risque de faux positif, cherchés partout
//  - BAD_TOK : mots courts ou ambigus, refusés seulement s'ils forment un mot entier
// ════════════════════════════════════════════════════════════════
const BAD_SUB = [
  // anglais
  'fuck', 'fuk', 'fck', 'phuck', 'shit', 'bitch', 'biatch', 'cunt', 'whore', 'slut', 'dick', 'pussy', 'penis', 'vagin',
  'bastard', 'asshole', 'arsehole', 'wanker', 'twat', 'bollock', 'dildo', 'blowjob', 'handjob', 'cumshot', 'jizz', 'porn',
  'rapist', 'raping', 'molest', 'paedo', 'nigg', 'niga', 'negro', 'faggot', 'fagot', 'tranny', 'spastic',
  'chink', 'gook', 'kike', 'wetback', 'nazi', 'hitler', 'jihad', 'terroris', 'suicid', 'killyou',
  'motherf', 'cocksuck', 'pedophil', 'paedophil', 'milf', 'hentai', 'boobs', 'titties', 'orgasm', 'horny', 'sexy', ,
  // français
  'connard', 'connasse', 'conasse', 'salope', 'salaud', 'putain', 'enculé', 'encule', 'enfoire', 'batard', 'batard',
  'pétasse', 'petasse', 'pouffiasse', 'couille', 'branleur', 'branlette', 'niquer', 'niktamer', 'nikta',
  'ntm', 'fdp', 'filsdepute', 'tafiole', 'tapette', 'tarlouze', 'gouine', 'negre', 'bougnoul', 'bicot', 'youpin', 'chintok',
  'trouduc', 'trouducul', 'zizi', 'teub', 'foutre', 'sodomi', 'merdeux', 'merde',
  // espagnol / italien / allemand
  'pendejo', 'cabron', 'gilipolla', 'maricon', 'coño', 'mierda', 'verga', 'chingad', 'culero',
  'cazzo', 'stronzo', 'vaffancul', 'troia', 'minchia', 'scheiss', 'scheis', 'fotze', 'wichser', 'arschloch', 'hurensohn', 'schwuchtel',
];
const BAD_TOK = ['ass', 'con', 'cul', 'pd', 'bite', 'pute', 'putes', 'sex', 'fag', 'tit', 'tits', 'cum', 'nig', 'rape', 'kys', 'stfu', 'nik', 'nique', 'anal', 'cono', 'puta', 'puto', 'pedo', 'isis', 'heil', 'kkk', 'xxx', 'retard', 'cock', 'chatte', 'pedale', 'cons', 'culs', 'kill', 'mort', 'die', 'baise', 'baiser', 'baiseur'];

function normName(s, keep2) {
  const t = String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[0@4]/g, m => ({ 0: 'o', '@': 'a', 4: 'a' })[m]).replace(/1|!|\|/g, 'i').replace(/3/g, 'e').replace(/[5$]/g, 's').replace(/7/g, 't');
  return keep2 ? t.replace(/(.)\1{2,}/g, '$1$1') : t.replace(/(.)\1+/g, '$1');
}
// deux lectures : lettres répétées réduites à 1 (fuuuck → fuck) et à 2 (ass reste ass)
function isBadName(s) {
  for (const k2 of [false, true]) {
    const n = normName(s, k2), flat = n.replace(/[^a-z]/g, '');
    if (BAD_SUB.some(w => { const x = normName(w, k2).replace(/[^a-z]/g, ''); return x.length >= 3 && flat.includes(x); })) return true;
    const toks = n.split(/[^a-z]+/).filter(Boolean), bt = BAD_TOK.map(w => normName(w, k2));
    if (k2 && (toks.some(t => bt.includes(t)) || bt.includes(flat))) return true;
  }
  return false;
}
if (typeof module !== 'undefined') module.exports = { isBadName, normName };
