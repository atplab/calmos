/* Images par seconde (v1789, demandé : « le jeu fait chauffer mon téléphone »).
   Les écrans à 120 Hz (Galaxy S25 Ultra…) appellent requestAnimationFrame 120 fois par seconde : tout ce qui
   s'anime (aquarium 3D, Ricochets, jeux) travaillait deux fois plus que sur un écran à 60 Hz, sans différence
   visible dans des jeux calmes. Ce module remplace requestAnimationFrame (avant pause.js, qui l'enrobe à son tour) :
   les rappels sont gardés et rendus ensemble, au plus IPS fois par seconde (30, 45, 60, 90 ou 120 ; 60 par défaut).
   Réglage propre à l'appareil (clé calmos-ips, non synchronisée), choisi dans Réglages > Son et affichage.
   window.CalmosIPS = { get(), set(v), CH, net() = netteté maximale (× pixels CSS) des scènes 3D }.
   Événement « calmos-ips » sur window quand le réglage change. Dans l'app Android (nouvel AAB), le plugin natif
   CalmosEcran baisse aussi la fréquence de l'écran à 60 Hz pour 30, 45 et 60 (les animations CSS suivent). */
(() => {
  const K = "calmos-ips",
    CH = [30, 45, 60, 90, 120];
  let IPS = 60;
  try {
    const v = +localStorage.getItem(K);
    CH.includes(v) && (IPS = v);
  } catch (e) {}
  const raw = window.requestAnimationFrame.bind(window),
    rawC = window.cancelAnimationFrame.bind(window);
  let F = new Map(),
    cours = null,
    n = 0,
    tick = 0,
    dern = 0;
  const signaler = (e) => (window.reportError ? window.reportError(e) : setTimeout(() => { throw e; }));
  function boucle(now) {
    tick = 0;
    if (!F.size) return;
    if (IPS < 120 && dern) {
      const iv = 1000 / IPS,
        e = now - dern;
      // 2 ms de marge : l'horloge des images tremble un peu
      if (e < iv - 2) return void (tick = raw(boucle));
      dern = e > 2 * iv ? now : dern + iv;
    } else dern = now;
    const L = (cours = F);
    F = new Map();
    for (const [id, cb] of L) {
      if (!L.has(id)) continue;
      L.delete(id);
      try {
        cb(now);
      } catch (e) {
        signaler(e);
      }
    }
    cours = null;
  }
  window.requestAnimationFrame = (cb) => {
    F.set(++n, cb);
    tick || (tick = raw(boucle));
    return n;
  };
  window.cancelAnimationFrame = (id) => {
    F.delete(id);
    cours && cours.delete(id);
    if (!F.size && tick && !cours) rawC(tick), (tick = 0);
  };
  function natif() {
    try {
      const C = window.Capacitor,
        P = C && C.Plugins && C.Plugins.CalmosEcran;
      if (P && P.frequence) {
        const r = P.frequence({ hz: IPS });
        r && r.catch && r.catch(() => {});
      }
    } catch (e) {}
  }
  window.CalmosIPS = {
    CH,
    get: () => IPS,
    // netteté des grandes scènes 3D : 1,5 × suffit à 60 i/s et moins (invisible sur un téléphone), 2 au-delà
    net: () => (IPS <= 60 ? 1.5 : 2),
    set(v) {
      v = +v;
      if (!CH.includes(v) || v === IPS) return;
      IPS = v;
      dern = 0;
      try {
        localStorage.setItem(K, String(v));
      } catch (e) {}
      natif();
      try {
        window.dispatchEvent(new Event("calmos-ips"));
      } catch (e) {}
    },
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", natif) : natif();
})();
