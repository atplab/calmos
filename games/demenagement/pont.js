/* Le jeu de déménagement et le reste de Calmos (refait, déc. 2026 ; jeu : DMGO, dans index.src.html).
   - DMG.ouvrir(ecran, demande) : plein écran par-dessus la page. ecran = "" (la ville du Lagon ; tout premier déménagement la première
     fois), "zeni" (décorer sa maison), "amis" (ta ville). DMG.fermer() rend la page. Le bouton retour passe par recul().
   - Images : images.js (DGIM), jamais avant que le joueur ouvre le jeu. La première scène ne prend que les siennes ; si l'attente passe
     0,4 s, Zeni et ses cartons (attente()) ; sans réseau, le même écran le dit et propose de réessayer. Le reste arrive pendant qu'on joue.
   - CAL = ce que le jeu demande à Calmos. Le jeu, lui, ne connaît aucun nom d'ici.
   - Sauvegarde : dg:s (tout le jeu, synchro « d » : le plus avancé), dg:cad (cadeau de voisin du jour), dg:am (derniers amis connus,
     pour voir sa ville sans réseau). L'ancien jeu : ses niveaux c:demenage:<n> restent et comptent toujours pour les tenues.
   - Ville des amis en ligne : VILLE_EN_LIGNE (éteint). Allumé : ma façade dans mon profil (dg = { v, t }, social.js), et ma pièce dans ma
     vitrine (mz, vitrine.js), lue une fois quand un ami entre. Aucune règle Firestore à changer : ces deux documents sont du texte libre
     (profil) et une carte déjà permise (vitrine). */
window.VILLE_EN_LIGNE = !1;
window.DMG = (() => {
  const ID = "demenage",
    BASSINS = ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aq7", "aqpo"];
  let hote = null, // l'élément posé sur la page, avec sa racine à lui (Shadow DOM)
    M = null, // le jeu, lancé à la première ouverture
    leve = null, // il arrive
    parti = null, // il s'en va : le finir tout de suite
    O = null; // ouvert : { jeu : ouvert depuis la page Jeux, bk, fn }
  const petit = (f, d) => {
    try {
      return f();
    } catch (e) {
      return d;
    }
  };
  const jour = () => new Date().toLocaleDateString("sv");
  const espece = (id) => FISH.find((f) => f.id === id) || (ACHATS_OUVERTS || aLui(id) ? (window.PKFISH || []).find((f) => f.id === id) : null);
  const aLui = (id) => BASSINS.some((k) => ((st.get(k, null) || {}).f || {})[id]);
  /* dessin d'un habitant ou d'un décor, seul dans une image : sans les variables ni les classes de la page */
  const seul = (s, l) =>
    s
      .replace(/(fill|stroke)="var\([^)]*\)"/g, '$1="#888"')
      .replace(/ class="[^"]*"/g, "")
      .replace(/ style="(?!fill|stop)[^"]*"/g, "")
      .replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${l}" `);
  const DES = {};

  /* ---------- niveaux du jeu, pour le profil et les tenues : l'ancien jeu, plus le nouveau ---------- */
  const niveaux = () => {
    const s = st.get("dg:s", null) || {};
    return Math.max(Object.keys(s.ville || {}).length, (s.voy || {}).v | 0, s.fv | 0) + Object.values(s.niv || {}).reduce((a, b) => a + (b | 0), 0) + ((s.pl || {}).fait ? 1 : 0) + ((s.pl2 || {}).fait ? 1 : 0);
  };

  /* deux raisons de faire taire la musique de Calmos : le gramophone de la maison et la musique du jeu ; elle revient quand il n'y en a plus */
  const TU = {},
    tait = (qui, oui) => {
      TU[qui] = oui;
      const v = !!(TU.disque || TU.valse);
      if (!!window.ZNON === v || (!v && !CAL.tu)) return;
      window.ZNON = CAL.tu = v;
      petit(apply);
    };
  /* une autre langue que le français : les mots du jeu (shared/langues/<code>/port-calmos.js). t(phrase) : une phrase entière, balises comprises ;
     t(modèle, valeurs) : ses {x} remplacés. Le reste de l'écran se traduit tout seul (suit) */
  let LJ = null;
  const CAL = {
    t: (s, v) => {
      if ("fr" !== Langue.code && window.LangueJeu) LJ = LJ || window.LangueJeu("portCalmos");
      if (!v) return (LJ && LJ.dit(s)) || s;
      return ((LJ && LJ.mot(s)) || s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
    },
    im: DGIM.url,
    mur: DGIM.mur,
    nom: DGIM.nom,
    avoir: (n) => DGIM.avoir(n),
    scene: DGIM.scene,
    reste: DGIM.reste,
    tient: DGIM.tient,
    /* l'attente d'une scène : suit(faites, total) avance la barre ; patiente(oui) la montre ou la range ; panne() : plus de réseau, jusqu'au prochain essai */
    suit: (n, t) => {
      AV = [n, t];
      const b = W && W.querySelector(".dgb b");
      b && (b.style.width = Math.round((100 * n) / Math.max(1, t)) + "%");
    },
    visible: () => !!(O && O.vu), // faux tant que la première scène n'est pas arrivée (leve)
    patiente: (oui) => (oui ? attente() : O && O.vu && range()),
    panne: () =>
      (enPanne = enPanne || new Promise((ok) => {
        attente(1);
        const va = () => {
          removeEventListener("online", va);
          encore = enPanne = null;
          W && (O && O.vu ? range() : attente(0)); // en pleine partie, l'écran d'attente s'en va ; à l'ouverture, il reste jusqu'à la première scène
          ok();
        };
        encore = va;
        addEventListener("online", va);
      })),
    enPanne: () => !!encore,
    calme: () => (window.CALM && CALM()) || matchMedia("(prefers-reduced-motion:reduce)").matches,
    sons: () => {
      petit(audio);
      return AC && mg && prefs().sfx ? [AC, mg] : null;
    },
    volume: () => (prefs().sfx ? prefs().vol / 100 : 0),
    /* le gramophone joue : la musique de l'app se tait */
    pause: (oui) => tait("disque", oui),
    /* la musique du jeu (musique.js) : même sortie et même volume que celles des aquariums ; une playlist choisie par le joueur passe avant */
    musique: {
      adresse: () => (DGIM.app() ? DGIM.SITE + M.empreinte : "demenage/valse.ogg?v=" + M.empreinte.slice(0, 8)),
      audio: () => {
        petit(audio);
        return AM && mgm ? [AM, mgm] : null;
      },
      permis: () => !!prefs().music && !("undefined" != typeof PLK && PLK && !PLPA),
      niveau: () => (prefs().vol > 0 ? 0.9 : 0),
      taire: (oui) => tait("valse", oui),
    },
    vib,
    lis: () => st.get("dg:s", null) || {},
    garde: (m) => {
      const c = st.get("dg:s", null);
      if (c && c !== m) Object.assign(m, KX.fus("d", m, c, 1, 0)); // reçu d'un autre appareil pendant la partie
      st.set("dg:s", m);
    },
    /* ---------- bulles ---------- */
    compte: () => FLX(),
    bulles: () => T(1 === FLX() ? "{n} bulle" : "{n} bulles", { n: FLX() }),
    gagne: (quoi, n, neuf) => {
      const b = dmR(ID, n);
      fl += b;
      st.set("fl", fl);
      petit(() => styGain(n));
      [523, 659, 784].forEach((f, i) => setTimeout(() => sfx(f, 0.7), 200 * i));
      vib([30, 60, 30]);
      return b;
    },
    /* bulles de temps, comme dans les autres jeux (bulles-temps.js) : comptées pendant qu'on joue, données quand c'est fini */
    temps: (cle) => BTPS.verser(ID + ":" + cle, ID),
    cadeau: (pris) => {
      if (st.get("dg:cad", "") === jour()) return !1;
      if (pris) {
        st.set("dg:cad", jour());
        st.set("fl", (fl += 1));
      }
      return !0;
    },
    /* ---------- Zeni et ses tenues ---------- */
    look: () => ZJ.look(),
    zeni: (l, pose, sans) => ZJ.h(qzGuy0("ok" === pose && (l.h || l.g) ? "" : pose || ""), { look: l, sans }),
    tenue: (id) => {
      const x = ZJ.de(id);
      return { n: T(x.n), k: x.k, t: ZJE.phrase(x), h: ZJE.vignette(x) };
    },
    chapeaux: () => ZJ.LISTE.filter((x) => "a" === x.k && ZJ.a(x.id)).map((x) => x.v),
    neufs: () => (st.get("zj:nw", []) || []).length,
    /* tout ce qui vient d'être gagné, maison et tenues : noté ici, montré une seule fois par le jeu */
    verifie: () => {
      const t = ZJ.verifier();
      t.length && st.set("zj:nw", (st.get("zj:nw", []) || []).concat(t));
      return ZQ.verifier().concat(t.map((id) => "t:" + id));
    },
    /* ---------- aquariums ---------- */
    deco: (id) => {
      const d = DECO.find((x) => x.id === ZQ.deco(id));
      return d && { n: T(d.n), px: d.p };
    },
    aDeco: (id) => UNL() || ZQ.aDeco(id),
    aquariums: () =>
      ["a", "b", "c", "d", "e", "f", "h"].map((v) => ({ id: v, n: T(AQJ.NC[v]), niv: AQJ.ACH.niv[v] || 0, px: AQJ.ACH.prix[v] || 0, ok: "a" === v || UNL() || !!petit(() => AQJ.OK[v]()) })),
    poissons: () => FISH.concat((window.PKFISH || []).filter((f) => !FISH.some((x) => x.id === f.id))).filter((f) => aLui(f.id)).map((f) => [f.id, T(f.n)]),
    poisson: (id) => (DES[id] = DES[id] || petit(() => seul(fishSVG(espece(id) || espece("clown")), 300), "")),
    /* ---------- où aller ---------- */
    chez: (vue, id) => CAL.sort(() => ZJE.ouvrir({ vue, voir: id })),
    /* le jeu n'est pas encore débloqué : ses quêtes le disent au lieu de l'ouvrir */
    ouvert: () => !gLock(ID) || sxOn(),
    versJeuFerme: () => CAL.sort(() => act.open(ID)),
    versAquarium: () => act.tab("aqua"),
    versJeu: (q) => petit(() => ZJE.chemin(q)[1]()),
    sort: (apres) => fermer(apres),
    /* le jeu n'a vraiment pas pu s'ouvrir : la page revient et le dit, jamais un écran invisible par-dessus */
    casse: () => {
      fermer();
      petit(() => gToast(T("Le jeu n’a pas pu s’ouvrir. Réessaie dans un moment.")));
    },
    /* sa première scène est prête : tout l'écran arrive ; la page dessous se cache ensuite, pour ne plus prendre de mémoire */
    leve: (ms) => {
      const o = O;
      if (!o) return Promise.resolve();
      o.vu = 1;
      hote.style.opacity = "";
      /* l'écran d'attente est là, bien opaque : le jeu est déjà entier dessous, il n'a qu'à s'effacer. Sinon les deux se croisent, sans éclair */
      const plein = W && +getComputedStyle(W).opacity > 0.97,
        a = (leve = plein ? null : hote.animate([{ opacity: 0.004 }, { opacity: 1 }], { duration: ms, easing: "ease-in-out" })),
        f = range();
      return Promise.race([a ? a.finished.catch(() => {}) : f, new Promise((r) => setTimeout(r, ms + 400))]).then(() => {
        if (O !== o) return;
        const a = document.getElementById("app");
        a && (a.style.containIntrinsicSize = "auto " + a.clientWidth + "px auto " + a.clientHeight + "px");
        document.body.classList.add("dgOn");
        /* la page Jeux se range dessous une fois cachée : ce travail ne retarde plus l'ouverture */
        o.jeu && setTimeout(() => O === o && page(), 500);
      });
    },
    /* ---------- la ville des amis ---------- */
    jeune: () => !(window.CalmosFamily && petit(() => CalmosFamily.socialAllowed(), !0)),
    amis: () => {
      if (CAL.jeune()) return [];
      const me = st.get("soc:me", null) || {};
      if (!SO.got || !SO.uid) return st.get("dg:am", []).map((a) => ({ id: a.id, n: a.n, f: a.f, l: ZJ.lire(a.l) || ZJ.propre(null), on: !1 }));
      const L = Object.entries(me.fr || {})
        .filter(([f, t]) => t > 0 && f !== SO.uid && SO.P[f] && SO.P[f].fr && SO.P[f].fr[SO.uid] > 0 && !cvBk(f)) // acceptés des deux côtés
        .sort((a, b) => a[1] - b[1]) // le plus ancien ami garde le terrain le plus proche
        .map(([f]) => ({ id: f, n: cvNm(f), f: (SO.P[f].dg || {}).v || "", l: avLook(f, SO.P[f]), on: !!petit(() => PORT.etat(f, SO.P[f]).on) }));
      st.set("dg:am", L.map((a) => ({ id: a.id, n: a.n, f: a.f, l: ZJ.pid(a.l) })));
      return L;
    },
    interieur: async (uid) => (window.VILLE_EN_LIGNE && window.VITRINE ? ((await VITRINE.lire(uid)) || {}).mz : null),
    facade: (code) => {
      const me = st.get("soc:me", null);
      if (!window.VILLE_EN_LIGNE || !me || !me.code || (me.dg && me.dg.v === code)) return;
      st.set("soc:me", Object.assign({}, me, { dg: { v: code, t: Date.now() } }));
      petit(() => socPush());
    },
  };

  function lancer() {
    if (M) return M;
    hote = document.createElement("div");
    hote.id = "dmgo";
    hote.setAttribute("translate", "no");
    const r = hote.attachShadow({ mode: "open" });
    r.append(document.getElementById("dmgt").content.cloneNode(!0));
    hote.hidden = !0;
    DGIM.suis(r);
    document.body.append(hote);
    CAL.racine = r;
    CAL.hote = hote;
    window.GrandEcran && petit(() => GrandEcran.dedans && GrandEcran.dedans(r));
    CAL.t("Port-Calmos");
    LJ && LJ.suit(r); // ce qui s'affiche dans le jeu se traduit au fur et à mesure
    return (M = DMGO(CAL));
  }
  /* la page dessous devient la page Jeux, avec ce jeu comme dernier joué ; le jeu reste ouvert */
  let muet = !1;
  function page() {
    const nav = document.getElementById("nav");
    muet = !0;
    window.__calmosBack = O.bk;
    home();
    cur = ID;
    daily = !1;
    snap = null;
    theme(ID);
    rjAdd(ID);
    muet = !1;
    O.jeu = "page";
    O.bk = window.__calmosBack;
    O.nav = nav && nav.hidden;
    nav && (nav.hidden = !0);
    window.__calmosBack = O.fn;
  }
  function ouvrir(ecran = "", demande) {
    try {
      lancer();
    } catch (e) {
      console.error("Port-Calmos", e);
      hote && hote.remove();
      return CAL.casse();
    }
    const jeu = !ecran;
    const deja = O && O.vu; // un écran du jeu en remplace un autre : pas de retour à la page entre les deux
    O && fin(1);
    parti && parti();
    const nav = document.getElementById("nav");
    O = { jeu, vu: deja, nav: nav && nav.hidden, bk: window.__calmosBack, fn: () => (O && O.vu ? M.recul() : fermer(), !0) };
    nav && (nav.hidden = !0);
    window.__calmosBack = O.fn;
    /* l'écran est là, mais invisible, tant que sa première scène n'est pas entière (CAL.leve) : la page dessous reste jusque-là */
    deja || (hote.style.opacity = 0.004);
    hote.hidden = !1;
    vuA();
    try {
      return M.ouvre(ecran, demande);
    } catch (e) {
      console.error("Port-Calmos", e);
      CAL.casse();
    }
  }
  /* ---------- l'attente, seulement si elle est longue : Zeni déballe ses cartons ---------- */
  let W = null, // l'écran d'attente
    AV = [0, 1], // images reçues, sur combien
    enPanne = null, // en panne de réseau : la promesse du prochain essai
    encore = null; // le lancer
  function attente(non) {
    if (!O) return;
    if (!W) {
      const e = (W = document.createElement("div")),
        ret = T("Retour");
      e.id = "dgatt";
      e.setAttribute("role", "dialog");
      e.setAttribute("aria-modal", "true");
      e.setAttribute("aria-label", T("Port-Calmos"));
      e.innerHTML = `<button type="button" class="dgx" data-k="x" aria-label="${ret}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M20 12H5m6-6-6 6 6 6" fill="none" stroke="#0b2f4a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="dgc"><div class="dgz" aria-hidden="true">${ZJ.h(qzGuy0(""), { look: ZJ.look() })}</div><p aria-live="polite"></p><i class="dgb"><b></b></i><small></small><span class="dgk"><button type="button" data-k="re">${T("Réessayer")}</button></span></div>`;
      e.addEventListener("click", (v) => {
        const b = v.target.closest("[data-k]");
        b && ("x" === b.dataset.k ? fermer() : encore && encore());
      });
      document.body.append(e);
      e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    }
    const q = (s) => W.querySelector(s);
    if (void 0 === non && W.classList.contains("non")) return;
    W.classList.toggle("non", !!non);
    /* on ne parle de réseau que s'il manque vraiment ; sinon, c'est l'envoi des images qui n'a pas marché */
    const hors = !1 === navigator.onLine;
    q("p").textContent = T(!non ? "Zeni déballe les cartons…" : hors ? "Il faut du réseau la première fois, pour recevoir les images du jeu." : "Les images du jeu n’arrivent pas.");
    q("small").textContent = !non ? "" : T(hors ? "Ensuite, il marche aussi sans réseau." : "Réessaie dans un moment.");
    CAL.suit(...AV);
  }
  function range() {
    const e = W;
    if (!e) return Promise.resolve();
    W = null;
    e.style.pointerEvents = "none";
    const a = e.animate([{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], { duration: 240, easing: "ease-in-out", fill: "forwards" });
    return Promise.race([a.finished.catch(() => {}), new Promise((r) => setTimeout(r, 500))]).then(() => e.remove());
  }
  /* range l'écran, sans toucher à la page dessous */
  function fin(suite) {
    const o = O;
    if (!o) return null;
    O = null;
    window.__calmosBack === o.fn && (window.__calmosBack = o.bk);
    CAL.pause(!1);
    encore && encore();
    range();
    M.gele(suite);
    const nav = document.getElementById("nav");
    nav && (nav.hidden = !!o.nav);
    if (suite) return o;
    document.body.classList.remove("dgOn");
    /* la page revient dessous, puis le jeu s'efface ; il ne se vide qu'une fois caché */
    if (hote && !hote.hidden) {
      const a = hote.animate([{ opacity: getComputedStyle(hote).opacity }, { opacity: 0 }], { duration: 200, easing: "ease-out", fill: "forwards" });
      hote.style.pointerEvents = "none";
      const t = setTimeout(() => parti && parti(), 600);
      parti = () => {
        parti = null;
        clearTimeout(t);
        M.arrete();
        hote.hidden = !0;
        hote.style.opacity = hote.style.pointerEvents = "";
        a.cancel();
        leve && leve.cancel();
      };
      const p = parti;
      a.finished.then(() => parti === p && p(), () => {});
    }
    return o;
  }
  /* depuis les quêtes : une partie du jeu, s'il est débloqué (sinon la page Jeux dit comment) */
  function joue(ou) {
    if (gLock(ID) && !sxOn()) return act.open(ID);
    ouvrir("", { ou });
  }
  function fermer(apres) {
    const o = fin();
    if (!o) return;
    !0 === o.jeu && ((cur = ID), rjAdd(ID)); // refermé avant que la page Jeux se range dessous
    o.jeu && ID === cur && home(); // compteurs de bulles et vignettes à jour
    apres && apres();
  }
  /* une clé par déménagement et par jeu seul ; rien en ville, chez Zeni ni en visite */
  BTPS.suivre(() => {
    const c = O && M && M.temps();
    return c ? ID + ":" + c : "";
  });
  const vuA = () => st.get("dg:vu", 0) || st.set("dg:vu", 1);

  /* un autre écran s'ouvre (notification, onglet…) : le jeu se range */
  const _nv = nv;
  nv = function () {
    O && !muet && fin();
    return _nv.apply(this, arguments);
  };
  addEventListener("pagehide", () => O && CAL.pause(!1));

  return { ouvrir, joue, fermer, niveaux, ouvert: () => !!O, image: (g) => lancer().image(g), piece: () => lancer().piece(), suis: DGIM.suis, scene: DGIM.scene, app: DGIM.app, jeu: () => M };
})();
