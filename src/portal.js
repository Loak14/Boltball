// ════════════════════════════════════════════════════════════════
//  PORTAIL : SDK CrazyGames v3, chargé uniquement quand le jeu tourne sur CrazyGames
//  (ou avec ?sdk=crazygames pour tester). Ailleurs, tout ici est sans effet.
//  Règles suivies : pub "midgame" seulement entre deux niveaux réussis, jamais après une mort ;
//  vidéo récompensée seulement à la demande du joueur ; son coupé pendant les pubs.
// ════════════════════════════════════════════════════════════════
const Portal = (() => {
  const want = (() => {
    try { return /crazygames/i.test(location.hostname) || /crazygames/i.test(document.referrer) || /[?&]sdk=crazygames\b/i.test(location.search); } catch (e) { return false; }
  })();
  let sdk = null, ready = false, playing = false, inAd = false, lastHappy = 0;

  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  async function init(onUser) {
    if (!want) return;
    try {
      if (!window.CrazyGames) await loadScript('https://sdk.crazygames.com/crazygames-sdk-v3.js');
      sdk = window.CrazyGames && window.CrazyGames.SDK;
      if (!sdk) return;
      await sdk.init();
      ready = sdk.environment !== 'disabled';
      if (!ready) return;
      if (playing) try { sdk.game.gameplayStart(); } catch (e) { }
      try { const u = await sdk.user.getUser(); if (u && u.username && onUser) onUser(u.username); } catch (e) { }
    } catch (e) { sdk = null; ready = false; }
  }
  // Appelé à chaque début ou reprise de partie (true) et à chaque menu, pause ou fin de niveau (false)
  function gameplay(on) {
    if (on === playing) return; playing = on;
    if (ready) try { on ? sdk.game.gameplayStart() : sdk.game.gameplayStop(); } catch (e) { }
  }
  function happy() {
    if (!ready || Date.now() - lastHappy < 30000) return; lastHappy = Date.now();
    try { sdk.game.happytime(); } catch (e) { }
  }
  // type : 'midgame' | 'rewarded'. done(true) quand la pub a été vue jusqu'au bout.
  function ad(type, done) {
    if (!ready || inAd) { done(false); return; }
    inAd = true;
    let fin = false, started = false;
    const end = ok => { if (fin) return; fin = true; inAd = false; Snd.mute(false); done(ok); };
    // Si rien ne démarre (pub non servie sans réponse), on n'attend pas plus de 3 s
    setTimeout(() => { if (!started) end(false); }, 3000);
    try {
      sdk.ad.requestAd(type, { adStarted: () => { started = true; Snd.mute(true); }, adFinished: () => end(true), adError: () => end(false) });
    } catch (e) { end(false); }
  }
  return { init, gameplay, happy, ad, active: () => ready, busy: () => inAd };
})();
