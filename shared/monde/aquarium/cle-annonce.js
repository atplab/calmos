/* La clé de Zeni montrée à l'ouverture de l'app (demandé le 30 déc. 2026 : « un pop up quand les joueurs ouvres l'application, aux
   joueurs plus haut que niveau 5 de l'aquarium ») : la fenêtre de la clé elle-même (CLEZ.pop), une seule fois par joueur.
   Pour qui : palier 6 et plus, là où l'achat est possible (app Android, achats ouverts, prix donné par Google, pas de compte de
   moins de 14 ans ni de 14–17 ans sans accord), sans la clé et sans achat en attente.
   Quand : dans les 3 minutes d'une ouverture (ou d'un retour après 10 minutes), sur une page principale, après 4 s sans aucune
   autre fenêtre ; dès qu'un jeu est lancé, on attend la prochaine ouverture.
   cle:of = 1 une fois vue, partagé entre les appareils (synchro-cles.js, deja-vu.js) ; ouvrir soi-même la fenêtre compte aussi. */
const CLEAN = (() => {
  const PALIER = 6,
    PAS = 1e3,
    CALME = 4e3,
    DUREE = 18e4;
  let t0 = Date.now(),
    libre = 0,
    cache = 0,
    mt = 0,
    demande = 0;
  const age = () => {
    try {
      const f = JSON.parse(localStorage.getItem("calmos-family-v1") || "null") || {};
      return "child" !== f.band && ("teen" !== f.band || !0 === f.parent);
    } catch (x) {
      return !1;
    }
  };
  /* « déjà vu ailleurs ? » et « déjà la clé ? » : la synchro et, avec un compte, ses achats ont répondu */
  const su = () => DVU.pret() && !1 !== navigator.onLine && !!window.__fb && __fb.ready && (!__fb.id || null !== pkSrv);
  const pour = () =>
    !st.get("cle:of", 0) &&
    inStore() &&
    !!window.CalmosBilling &&
    shopOn() &&
    AQXP.niveau().L >= PALIER &&
    !CLEZ.aLui() &&
    !LIV.attente("cle_zeni") &&
    age();
  const arreter = () => (clearInterval(mt), (mt = 0));
  async function tour() {
    try {
      if (playing || Date.now() - t0 > DUREE || st.get("cle:of", 0)) return arreter();
      if (!ANNONCE.libre()) return void (libre = 0);
      libre = libre || Date.now();
      if (demande || Date.now() - libre < CALME || !su() || !pour()) return;
      demande = 1;
      /* Google répond avec un prix : l'achat est possible sur ce téléphone */
      const L = await CalmosBilling.prix("cle_zeni");
      demande = 0;
      if (!L || !L.length) return arreter();
      if (mt && !playing && ANNONCE.libre() && su() && pour()) (arreter(), CLEZ.pop(!1, !0));
    } catch (x) {
      arreter();
    }
  }
  const debut = () => {
    t0 = Date.now();
    libre = demande = 0;
    mt = mt || setInterval(tour, PAS);
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return void (cache = Date.now());
    cache && Date.now() - cache > 6e5 && debut();
    cache = 0;
  });
  /* hors de l'app Android, il n'y a rien à vendre : rien ne tourne */
  window.CalmosBilling && !st.get("cle:of", 0) && debut();
  return { pour, su, debut };
})();
