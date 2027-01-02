/* Social, refonte « Le port des amis » — étape 9 : la déco de la semaine (décision 10).
   - Une déco commune à tous les joueurs par semaine, du samedi 10 h au samedi suivant 9 h 59 (heure de l'Est).
     Les décors sont dans shared/monde/aquarium/decors-semaine.js (DECO avec sem = date du samedi) ; une semaine
     sans décor = « bientôt ».
   - Chaque niveau fini compte (même total que « niveaux terminés » du profil : pjJeux). Ma part = total − total
     au début de la semaine (ds:b {w, t0, lt, f, p}) ; un saut de plus de SAUT niveaux d'un coup (synchro, nouvel
     appareil) n'est pas compté, ni les niveaux finis sans accès au port (moins de 14 ans, 14–17 sans accord).
     Les niveaux de l'histoire comptent aussi (« Oui, juste après », 27 déc. 2026) : av:b, la liste de ceux déjà réussis
     une fois (aventure/gains.js). Un niveau refait ou l'histoire recommencée n'ajoutent rien. pjJeux n'en sait rien :
     le profil et le reste ne changent pas.
   - Compteur commun : un document deco/<samedi> = {n niveaux, p joueurs} (firebase.js dsLire/dsAjout : increment,
     au plus 500 par écriture ; sur l'artifact, repli lecture-écriture dans la base de l'artifact). Écritures
     groupées : au plus toutes les 10 min (ou à l'ouverture de la page, ou quand l'appli passe en arrière-plan
     après 3 min). Lecture mise en cache 10 min (2 min sur la page).
   - Objectif = obj du décor (corailae : 200 niveaux au total, 350 pour la boule à neige du 19 déc., 800 depuis le 26 déc. 2026), sinon max(OMIN, PAR niveaux par joueur), arrondi
     à la dizaine. Fin de semaine (30 min de grâce pour les derniers envois) : si n ≥ objectif, la déco va dans
     l'onglet Spécial de l'inventaire (tous mes aquariums) de ceux qui ont fini au moins MINP niveau ; eux seuls
     peuvent ensuite en racheter en boutique (300 bulles, gagne()). Objectif raté ou aucun niveau : pas de déco.
   - Ma part est publiée dans mon profil (dk = {w, n}, champ court) : mes amis la voient sans lecture de plus.
     Historique de mes parts sur l'appareil (ds:h), résultats des semaines passées (ds:r), coucous (ds:cc).
   - Affichage : carte de l'accueil (« Pour toi »), « Ma part de la déco » sur mon profil, page SO.vw = "deco"
     (progression, toi et tes amis + bouton coucou, règles, semaines précédentes avec ma part). */
(() => {
  const JOUR = 864e5,
    MIN = 6e4,
    OMIN = 300,
    PAR = 12,
    SAUT = 40,
    MINP = 1 /* niveaux finis au minimum pour participer et recevoir la déco */,
    TZ = "America/New_York",
    AQK = ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aq7", "aqpo"];

  /* ---------- semaines (heure de l'Est) ---------- */
  let FMT = null;
  try {
    FMT = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" });
  } catch (e) {}
  /* heure murale de l'Est − UTC, en ms */
  const decal = (t) => {
    if (FMT)
      try {
        const o = {};
        FMT.formatToParts(new Date(t)).forEach((p) => (o[p.type] = +p.value));
        if (o.year) return Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute) - Math.floor(t / MIN) * MIN;
      } catch (e) {}
    return -5 * 36e5;
  };
  const instant = (mur) => mur - decal(mur - decal(mur));
  const iso = (mur) => new Date(mur).toISOString().slice(0, 10);
  function semaine(t = Date.now()) {
    const mur = t + decal(t),
      D = new Date(mur);
    let m0 = Date.UTC(D.getUTCFullYear(), D.getUTCMonth(), D.getUTCDate() - ((D.getUTCDay() + 1) % 7), 10, 0);
    m0 > mur && (m0 -= 7 * JOUR);
    return { w: iso(m0), d: instant(m0), f: instant(m0 + 7 * JOUR) };
  }
  const bornes = (w) => {
    const m0 = Date.parse(w + "T10:00:00Z");
    return { w, d: instant(m0), f: instant(m0 + 7 * JOUR) };
  };
  const decos = () => ("undefined" != typeof DECO ? DECO.filter((d) => d.sem) : []);
  const decoDe = (w) => decos().find((d) => d.sem === w) || null;
  /* objectif : fixé par le décor (obj, ex. 200 niveaux au total) sinon PAR niveaux par joueur, au moins OMIN */
  const objectif = (p, w) => {
    const d = w && decoDe(w);
    return d && d.obj > 0 ? d.obj : Math.max(OMIN, Math.ceil(((+p || 0) * PAR) / 10) * 10);
  };
  /* ---------- ma part ---------- */
  /* v1974 : compte par jeu, avec le plus haut atteint cette semaine (b.g) : un compteur qui baisse puis remonte
     (données relues, synchro) n'est plus recompté ; ce qui arrive d'un autre appareil (synchro) ou d'un poisson
     ajouté à l'almanach sans être pêché (panier, aquarium) ne compte pas (recaler). */
  /* sans regarder si l'histoire est ouverte : fermée, la liste ne bouge pas. Ainsi la base est déjà prise quand elle s'ouvre,
     même dans une app restée ouverte, et le premier niveau compte. */
  const aventure = () => {
    const h = st.get("av:b", null);
    return Array.isArray(h) ? h.length : 0;
  };
  const jeux = () => {
    try {
      const m = {};
      pjJeux().forEach((x) => x && x[0] && (m[x[0]] = Math.max(0, Math.floor(+x[1]) || 0)));
      m.aventure = aventure();
      return m;
    } catch (e) {
      return null;
    }
  };
  const ouvert = () => {
    try {
      return !(window.PORT && PORT.ferme());
    } catch (e) {
      return !1;
    }
  };
  const base = () => st.get("ds:b", null);
  const hist = () => st.get("ds:h", {}) || {};
  const compte = (b) => (b ? Math.max(0, b.g ? +b.n || 0 : (b.lt || 0) - (b.t0 || 0)) : 0);
  function finir(b) {
    const ici = Math.max(b.f || 0, compte(b)),
      part = Math.max(ici, total(b.w, 0)),
      H = Object.assign({}, hist(), { [b.w]: Math.max(part, hist()[b.w] || 0) });
    st.set("ds:h", Object.fromEntries(Object.entries(H).sort().slice(-60)));
    const reste = ici - (b.f || 0);
    reste > 0 && st.set("ds:po", (st.get("ds:po", []) || []).concat([{ w: b.w, n: reste, p: b.p ? 0 : 1 }]).slice(-6));
  }
  function calculer(sans) {
    const J = jeux();
    if (!J) return;
    const S = semaine();
    let b = base();
    if (!b || b.w !== S.w) {
      b && b.w < S.w && finir(b);
      st.set("ds:b", { w: S.w, n: 0, g: J, f: 0, p: 0 });
      publier(0);
      return;
    }
    /* ancienne forme {t0, lt} : on garde la part déjà comptée et on part des compteurs actuels */
    b.g || ((b.n = compte(b)), (b.g = J), delete b.t0, delete b.lt, st.set("ds:b", b));
    let k = 0;
    const g = Object.assign({}, b.g),
      /* premier passage avec l'histoire : ce qui est déjà réussi sert de base. Compté d'un coup, il le serait une fois par
         appareil du même compte */
      neuf = "aventure" in J && !("aventure" in g);
    neuf && (g.aventure = J.aventure);
    for (const id in J) J[id] > (g[id] || 0) && ((k += J[id] - (g[id] || 0)), (g[id] = J[id]));
    if (!k) return void (neuf && ((b.g = g), st.set("ds:b", b)));
    /* saut (synchro, nouvel appareil), port fermé, semaine sans déco, ou recalage : pas compté */
    !sans && k <= SAUT && ouvert() && decoDe(S.w) && (b.n = (+b.n || 0) + k);
    b.g = g;
    st.set("ds:b", b);
    publier(part());
  }
  /* prend les compteurs actuels comme base sans les compter */
  const recaler = () => calculer(1);
  const part = () => {
    const b = base();
    return b && b.w === semaine().w ? compte(b) : 0;
  };
  /* dk = ma part dans mon profil (envoyée avec le reste du profil).
     v1999 : le profil est commun à tous les appareils du compte ; chacun y met sa part sous son identifiant (dk.a)
     et dk.n = la somme (socMerge). Avant, l'appareil qui publiait en dernier écrasait la part des autres. */
  const appareil = () => {
    let d = st.get("ds:dev", "");
    /^[a-z0-9]{4,12}$/.test(d) || ((d = (Math.random().toString(36).slice(2) + "000000").slice(0, 8)), st.set("ds:dev", d));
    return d;
  };
  function publier(n) {
    try {
      const me = st.get("soc:me", null);
      if (!me || !me.code) return;
      const w = semaine().w,
        D = appareil(),
        o = me.dk && me.dk.w === w ? me.dk : null,
        A = Object.assign({}, o && o.a);
      if (o && D in A && A[D] >= n) return;
      A[D] = Math.max(A[D] || 0, n);
      const s = Object.values(A).reduce((x, y) => x + (+y || 0), 0);
      ((me.dk = { w, n: Math.min(1e5, Math.max((o && +o.n) || 0, s)), a: A }), st.set("soc:me", me));
    } catch (e) {}
  }
  /* ma part de la semaine w, tous mes appareils (profil) : au moins la part de cet appareil */
  const total = (w = semaine().w, ici = part()) => {
    try {
      const me = st.get("soc:me", null),
        k = me && me.dk && me.dk.w === w ? Math.floor(+me.dk.n) || 0 : 0;
      return Math.max(ici, k);
    } catch (e) {
      return ici;
    }
  };

  /* ---------- compteur commun ---------- */
  const co = () => {
    try {
      return !!(SO.uid && SO.got && SO.can);
    } catch (e) {
      return !1;
    }
  };
  let bdd = null;
  const artifact = async () => bdd || (bdd = await window.claude.use("db"));
  async function lireDoc(w) {
    if (window.DSEM && DSEM.test) return DSEM.test(w);
    if (window.__fb && __fb.dsLire) return __fb.dsLire(w);
    if (!window.claude) return null;
    const b = await artifact(),
      r = b && (await b.collection("deco").doc(w).get()),
      d = (r && r.exists && r.data()) || {};
    return b ? { n: Math.max(0, +d.n || 0), p: Math.max(0, +d.p || 0) } : null;
  }
  async function ajouter(w, n, p) {
    if (window.DSEM && DSEM.test) return;
    if (window.__fb && __fb.dsAjout) return __fb.dsAjout(w, n, p);
    if (!window.claude) throw new Error("x");
    const b = await artifact(),
      c = b.collection("deco").doc(w),
      r = await c.get(),
      d = (r && r.exists && r.data()) || {};
    await c.set({ n: (+d.n || 0) + n, p: (+d.p || 0) + (p ? 1 : 0) });
  }
  let envoi = 0;
  async function envoyer(force) {
    if (envoi || !co()) return;
    const now = Date.now();
    envoi = 1;
    try {
      /* restes des semaines finies (3 h au plus après la fin) */
      let po = st.get("ds:po", []) || [];
      for (const x of po.slice()) {
        po = po.filter((y) => y !== x);
        st.set("ds:po", po);
        if (now - bornes(x.w).f < 3 * 36e5)
          try {
            await ajouter(x.w, Math.min(500, x.n), x.p);
          } catch (e) {
            st.set("ds:po", (st.get("ds:po", []) || []).concat([x]));
            throw e;
          }
      }
      const b = base(),
        n = Math.min(500, part() - ((b && b.f) || 0));
      if (!b || n <= 0 || !decoDe(b.w)) return;
      if (now - (+st.get("ds:t", 0) || 0) < (force ? 30e3 : 10 * MIN)) return;
      const nouveau = !b.p;
      /* v1974 : noté envoyé AVANT l'écriture. Hors ligne, Firestore garde l'ajout en attente et l'envoie plus tard,
         même après la fermeture de l'appli : avant, ces niveaux étaient renvoyés une 2e fois au démarrage suivant. */
      ((b.f = (b.f || 0) + n), (b.p = 1), st.set("ds:b", b), st.set("ds:t", now));
      try {
        await ajouter(b.w, n, nouveau);
      } catch (x) {
        const b2 = base();
        b2 && b2.w === b.w && ((b2.f = Math.max(0, (b2.f || 0) - n)), nouveau && (b2.p = 0), st.set("ds:b", b2));
        throw x;
      }
      const c = st.get("ds:c", null);
      c && c.w === b.w && ((c.n += n), nouveau && c.p++, st.set("ds:c", c));
    } catch (e) {
    } finally {
      envoi = 0;
    }
  }
  /* lecture du compteur de la semaine (cache) */
  let lec = 0;
  async function lire(age = 10 * MIN) {
    const S = semaine(),
      c = st.get("ds:c", null);
    if (lec || !co() || !decoDe(S.w) || (c && c.w === S.w && Date.now() - c.t < age)) return;
    lec = 1;
    try {
      const r = await lireDoc(S.w);
      if (r) {
        st.set("ds:c", { w: S.w, n: r.n, p: r.p, t: Date.now() });
        vue() && ((SO.h = ""), socRefresh());
      }
    } catch (e) {
    } finally {
      lec = 0;
    }
  }
  const compteur = () => {
    const S = semaine(),
      c = st.get("ds:c", null);
    return c && c.w === S.w ? c : null;
  };
  const vue = () => !!document.querySelector("#soc .port");

  /* ---------- fin de semaine : résultat et déco offerte ---------- */
  const resultats = () => st.get("ds:r", {}) || {};
  let ver = 0,
    verT = 0;
  async function verifier(toutes) {
    if (ver || !co() || !DVU.debut() || Date.now() - verT < 6e4) return;
    ((ver = 1), (verT = Date.now()));
    try {
      const now = Date.now(),
        H = hist();
      let ch = 0;
      for (const d of decos()) {
        const w = d.sem,
          R = resultats();
        if (R[w] || now < bornes(w).f + 30 * MIN || !(toutes || (H[w] || 0) >= MINP)) continue;
        const r = await lireDoc(w);
        if (!r) continue;
        const o = objectif(r.p, w),
          ok = r.n >= o;
        st.set("ds:r", Object.assign({}, resultats(), { [w]: { n: r.n, p: r.p, o, ok: ok ? 1 : 0 } }));
        ok && (H[w] || 0) >= MINP && donner(d);
        ch = 1;
      }
      ch && vue() && ((SO.h = ""), socRefresh());
    } catch (e) {
    } finally {
      ver = 0;
    }
  }
  const possedes = () => st.get("ds:own", []) || [];
  function remplir(e) {
    if (!e || !e.d) return e;
    possedes().forEach((id) => void 0 === e.d[id] && DECO.some((x) => x.id === id) && (e.d[id] = 0));
    return e;
  }
  function donner(d) {
    if (possedes().includes(d.id)) return;
    st.set("ds:own", possedes().concat([d.id]));
    AQK.forEach((K) => {
      const e = st.get(K, null);
      e && e.f && e.d && void 0 === e.d[d.id] && ((e.d[d.id] = 0), st.set(K, e));
    });
    try {
      document.getElementById("tank") && aquaRefresh();
    } catch (e) {}
    /* v1972 : au lieu d'un toast, la fenêtre « Bravo » (une fois par déco reçue, ds:bv = décos pas encore annoncées) */
    st.set("ds:bv", (st.get("ds:bv", []) || []).filter((x) => x !== d.id).concat([d.id]));
    bravo();
  }

  /* ---------- fenêtre « Bravo, tu as eu la déco de la semaine » (v1972, demandé) ----------
     Affichée à l'ouverture de l'app (ou dès que la déco arrive) une seule fois par déco, seulement quand rien d'autre
     n'est à l'écran : pas en jeu, aucune fenêtre de démarrage (langue, prologue, visite, tutoriel, verrou parental…).
     « La voir » ouvre l'inventaire de l'aquarium sur l'onglet Spécial. */
  const ATT = ".sfr, #sfr, #lgdep, #famlock, #apsc, #ntt, #apm, #db, #gd.on, #semo, #dsbv, [aria-modal=true], .pv-ov, #ptleg, .aqnv, .clz-nv, .clz-vo, .clz, .pou-cad, .bqkpop";
  const libre = () => {
    const n = document.getElementById("nav");
    return !("undefined" != typeof playing && playing) && !!n && !n.hidden && !document.querySelector(ATT);
  };
  let bvT = 0;
  function bravo() {
    clearTimeout(bvT);
    const L = [].concat(st.get("ds:bv", []) || []).filter((id) => possedes().includes(id));
    const d = L.length && decos().find((x) => x.id === L[0]);
    if (!d) return void (L.length || st.set("ds:bv", []));
    if (!libre()) return void (bvT = setTimeout(bravo, 2e3));
    st.set("ds:bv", L.slice(1));
    const o = document.createElement("div");
    o.className = "sfr";
    o.id = "dsbv";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.innerHTML = `<div class="glass sfc dsbv"><i class="dsbv-fd" aria-hidden="true"><i class="dsbv-r"></i><i class="dsbv-b"></i><i class="dsbv-b"></i><i class="dsbv-b"></i><i class="dsbv-b"></i><i class="dsbv-b"></i><svg class="dsbv-sol" viewBox="0 0 340 70" preserveAspectRatio="none"><path d="M46 70c-4-14 6-22 0-36s6-20 2-30" fill="none" stroke="#2f9a7a" stroke-width="5" stroke-linecap="round" opacity=".75"/><path d="M58 70c3-12-5-18 1-30s-3-16 2-24" fill="none" stroke="#3fb08c" stroke-width="4" stroke-linecap="round" opacity=".6"/><path d="M292 70c4-12-4-20 2-32s-2-16 3-24" fill="none" stroke="#2f9a7a" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M0 46c40-12 80 8 120-2s70-14 110-4 80 10 110-2v32H0z" fill="#d9c48f" opacity=".9"/><path d="M0 56c50-8 90 6 140 0s90-10 130-2 50 6 70 2v14H0z" fill="#c4ad74"/><ellipse cx="96" cy="60" rx="7" ry="4" fill="#f4d6c6"/><path d="M250 58l5-9 5 9z" fill="#f2a07a" opacity=".9"/><circle cx="182" cy="62" r="2.6" fill="#fff6e0" opacity=".8"/></svg></i><span class="dsbv-i">${art(d)}</span><h2>${T("Bravo !")}</h2><p>${T("Tu as eu la déco de la semaine")}</p><p class="dsbv-n"><b>${esc3(d.n)}</b></p><p class="note">${T("Elle t’attend dans l’onglet Spécial de ton inventaire.")}</p><button class="btn" data-a="dsbvVoir">${T("La voir")}</button>${decoDe(semaine().w) && decoDe(semaine().w).id !== d.id ? `<button class="btn dsbv-p" data-a="dsbvProch">${T("Voir la prochaine déco")}</button>` : ""}<button class="lnk" data-a="dsbvX">${T("Plus tard")}</button></div>`;
    o.addEventListener("click", (e) => e.target === o && act.dsbvX());
    document.body.appendChild(o);
  }
  setTimeout(bravo, 2500);
  /* mes aquariums reçoivent les décos gagnées (comme les packs : aussi les aquariums ouverts plus tard) */
  if ("function" == typeof aqRead) {
    const _rd = aqRead;
    aqRead = function () {
      const e = _rd.apply(this, arguments);
      try {
        remplir(e);
      } catch (x) {}
      return e;
    };
  }
  /* gagnée = objectif atteint et au moins MINP niveau(x) fini(s) : seuls ces joueurs peuvent en racheter en boutique */
  const gagne = (x) => {
    if (!x || !x.sem) return !1;
    if (possedes().includes(x.id)) return !0;
    const r = resultats()[x.sem];
    return !!(r && r.ok && (hist()[x.sem] || 0) >= MINP);
  };
  const possede = (id) => {
    try {
      return void 0 !== aqRead().d[id] || possedes().includes(id);
    } catch (e) {
      return possedes().includes(id);
    }
  };

  /* ---------- branchements ---------- */
  if ("function" == typeof socMine) {
    const _mine = socMine;
    socMine = function () {
      try {
        calculer();
        envoyer(0);
        verifier(0); /* le total commun n'est lu que quand le port l'affiche (carte(), page()) */
      } catch (e) {}
      return _mine.apply(this, arguments);
    };
  }
  /* synchro (autre appareil, code de sauvegarde) et poissons ajoutés à l'almanach sans pêche : recalés, pas comptés */
  [
    [window, "applyState"],
    [window, "lxApply"],
    ["undefined" != typeof KX ? KX : {}, "apply"], // niveaux propres aux jeux (synchro-cles.js)
  ].forEach(([ou, nom]) => {
    const f = ou[nom];
    if ("function" != typeof f) return;
    ou[nom] = function () {
      try {
        calculer();
      } catch (e) {}
      try {
        return f.apply(this, arguments);
      } finally {
        try {
          recaler();
        } catch (e) {}
      }
    };
  });
  /* Pêche : peSn() met dans l'almanach les espèces du panier ou de l'aquarium (pas pêchées) ; appelé souvent, donc
     on ajoute juste ces espèces à la base de la Pêche sans relire tous les jeux */
  if ("function" == typeof window.peSn) {
    const f = window.peSn,
      nb = () => {
        const a = st.get("pe:seen", []);
        return Array.isArray(a) ? a.length : 0;
      };
    window.peSn = function () {
      const n0 = nb(),
        r = f.apply(this, arguments);
      try {
        const d = nb() - n0,
          b = base();
        d > 0 && b && b.g && b.w === semaine().w && ((b.g.peche = (b.g.peche || 0) + d), st.set("ds:b", b));
      } catch (e) {}
      return r;
    };
  }
  setTimeout(() => {
    try {
      calculer();
    } catch (e) {}
  }, 1500);
  setInterval(() => {
    try {
      calculer();
    } catch (e) {}
  }, MIN);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    try {
      calculer();
      Date.now() - (+st.get("ds:t", 0) || 0) > 3 * MIN && envoyer(1);
    } catch (e) {}
  });

  /* ---------- affichage ---------- */
  const P = () => window.PORT || {};
  const esc3 = (s) => (P().esc2 ? P().esc2(s) : String(s || "").replace(/[&<>"]/g, (c) => "&#" + c.charCodeAt(0) + ";"));
  const nb = (n) => String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  /* cadre de la déco = ce qu'on voit du dessin (sans l'ombre au sol, les bulles ni les étincelles), mesuré une fois :
     chaque déco, passée ou à venir, se montre en entier et posée sur le sable, sans réglage. b = basse et large */
  const CADRE = {};
  function cadre(d) {
    if (CADRE[d.id]) return CADRE[d.id];
    const v = d.vb || "0 0 100 100",
      h = document.createElement("div");
    h.style.cssText = "position:fixed;left:0;top:0;width:100px;height:100px;visibility:hidden;pointer-events:none;contain:strict";
    h.innerHTML = `<svg viewBox="${v}" width="100" height="100">${d.svg}</svg>`;
    h.querySelectorAll('.dpt-s,.dpt-b,.dpr-b,.dpt-p,[fill="#0e1f2c"],[fill="#06111b"]').forEach((e) => e.remove());
    let r = null;
    try {
      document.body.appendChild(h);
      const b = h.firstChild.getBBox();
      b.width > 5 && b.height > 5 && (r = { v: [b.x, b.y, b.width, b.height].map((n) => Math.round(n * 10) / 10).join(" "), b: b.width > 2 * b.height });
    } catch (e) {}
    h.remove();
    return r ? (CADRE[d.id] = r) : { v, b: !1 };
  }
  /* la déco dans sa petite vitrine d'eau : cls = "" (accueil), " ds-pt" (petite), " ds-gr" (grande) */
  const art = (d, cls = "") => {
    if (!d) return "";
    const c = cadre(d);
    return `<span class="ds-vit${cls}${c.b ? " ds-bas" : ""}"><svg viewBox="${c.v}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${d.svg}</svg></span>`;
  };
  const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
    MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  /* « Fin samedi à 9 h 59 » (heure de l'appareil) */
  function fin(f) {
    const d = new Date(f - MIN),
      a = new Date(),
      j0 = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime(),
      jd = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - j0) / JOUR),
      h = d.getHours() + " h " + String(d.getMinutes()).padStart(2, "0");
    /* v1974 : le samedi de la fin porte aussi sa date (« Fin samedi 26 déc. »), sinon on croit que c'est aujourd'hui */
    return "Fin " + (jd === 0 ? "aujourd'hui" : jd === 1 ? "demain" : JOURS[d.getDay()] + (jd >= 7 ? " " + d.getDate() + " " + MOIS[d.getMonth()] : "")) + " à " + h;
  }
  /* « 29 nov. – 6 déc. » / « 22 – 29 nov. » (dates de l'Est) */
  function periode(w) {
    const a = new Date(Date.parse(w + "T12:00:00Z")),
      b = new Date(a.getTime() + 7 * JOUR),
      ma = a.getUTCMonth(),
      mb = b.getUTCMonth();
    return ma === mb ? `${a.getUTCDate()} – ${b.getUTCDate()} ${MOIS[mb]}` : `${a.getUTCDate()} ${MOIS[ma]} – ${b.getUTCDate()} ${MOIS[mb]}`;
  }
  const IC = {
    coucou: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#ffd16a" stroke="#4a2210" stroke-width="1.4"/><circle cx="9" cy="10" r="1.2" fill="#4a2210"/><circle cx="15" cy="10" r="1.2" fill="#4a2210"/><path d="M8 14c2.2 2.6 5.8 2.6 8 0" stroke="#4a2210" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg>`,
  };
  const barre = (q) => `<div class="ds-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${q}"><i style="width:${q}%"></i></div>`;
  function etat() {
    const S = semaine(),
      d = decoDe(S.w),
      c0 = compteur(),
      b = base(),
      /* ma part pas encore envoyée compte déjà à l'écran */
      c = c0 && { n: c0.n + Math.max(0, part() - ((b && b.w === S.w && b.f) || 0)), p: c0.p + (b && b.w === S.w && !b.p && part() > 0 ? 1 : 0) },
      o = c ? objectif(c.p, S.w) : 0,
      q = c ? Math.min(100, Math.floor((100 * c.n) / o)) : 0;
    return { S, d, c, o, q, ok: !!c && c.n >= o };
  }
  /* carte de l'accueil (« Pour toi ») */
  function carte() {
    try {
      calculer();
    } catch (e) {}
    lire();
    const { S, d, c, q, ok } = etat();
    if (!d)
      return `<button class="pt-btn soon pt-deco ds-c" data-a="dsOpen">${P().ci ? P().ci(P().IC.deco, 44) : ""}<span><b>La déco de la semaine</b><small>La prochaine arrive bientôt</small></span></button>`;
    return `<button class="pt-btn ver pt-deco ds-c" data-a="dsOpen" aria-label="La déco de la semaine : ${esc3(d.n)}">${art(d)}<span class="ds-ct"><span class="ds-l"><b>La déco de la semaine</b><b class="ds-pc">${c ? (ok ? "✓" : q + " %") : ""}</b></span>${barre(c ? q : 0)}<small>${esc3(d.n)} · ${ok ? "objectif atteint" : fin(S.f).replace(/^Fin/, "fin")}</small></span></button>`;
  }
  /* « Ma part de la déco » sur mon profil */
  function profil() {
    const { d } = etat(),
      n = total();
    return `<button class="pt-btn ver ds-pf" data-a="dsOpen">${d ? art(d, " ds-pt") : P().ci ? P().ci(P().IC.deco, 44) : ""}<span><b>Ma part de la déco</b><small>${d ? (n ? n + (n > 1 ? " niveaux" : " niveau") + " cette semaine" : "Finis un niveau pour participer") : "La prochaine déco arrive bientôt"}</small></span></button>`;
  }
  /* amis visibles (non bloqués) et leur part de la semaine */
  function amis(me) {
    const w = semaine().w;
    return Object.keys((me && me.fr) || {})
      .filter((f) => me.fr[f] > 0 && SO.P[f] && !(() => {
        try {
          return cvBk(f);
        } catch (e) {
          return !1;
        }
      })())
      .map((f) => {
        const p = SO.P[f],
          k = p.dk && p.dk.w === w ? Math.max(0, Math.min(1e5, Math.floor(+p.dk.n) || 0)) : 0;
        return { f, p, n: k, nom: (() => {
          try {
            return cvNm(f);
          } catch (e) {
            return p.name || "Ami";
          }
        })() };
      });
  }
  function page(me) {
    try {
      calculer();
    } catch (e) {}
    lire(2 * MIN);
    envoyer(1);
    verifier(1);
    const { S, d, c, o, q, ok } = etat(),
      moi = total();
    let h = `<div class="pt-corps ds">`;
    /* la déco en cours */
    h += d
      ? `<section class="pt-btn ver ds-big">${art(d, " ds-gr")}<div class="ds-bt"><b class="ds-nm">${esc3(d.n)}</b><p class="ds-ch">${c ? `${nb(c.n)} / ${nb(o)} niveaux` : co() ? "Chargement…" : "Connexion au port nécessaire"}</p>${barre(c ? q : 0)}<p class="ds-fin">${ok ? (moi ? "Objectif atteint ! Elle sera dans ton inventaire samedi." : "Objectif atteint ! Finis un niveau avant samedi pour la recevoir.") : fin(S.f)}</p></div></section>`
      : `<section class="pt-btn soon ds-big ds-vide">${P().ci ? P().ci(P().IC.deco, 64) : ""}<div class="ds-bt"><b class="ds-nm">Bientôt</b><p class="ds-fin">La prochaine déco de la semaine arrive bientôt.</p></div></section>`;
    /* toi et tes amis */
    if (d) {
      const A = amis(me).sort((x, y) => y.n - x.n || x.nom.localeCompare(y.nom)),
        cc = st.get("ds:cc", null),
        deja = cc && cc.w === S.w ? cc.l : [],
        zero = A.find((x) => !x.n && !deja.includes(x.f));
      const pers = [{ f: SO.uid, p: me, n: moi, nom: "Toi" }].concat(A);
      h += `<section class="pt-gl ds-am"><div class="ds-amh"><h2 class="pt-h2 ds-h3">Toi et tes amis</h2>${zero ? `<button class="ds-re" data-a="dsCoucou" data-v="${esc3(zero.f)}">${IC.coucou}Coucou à ${esc3(zero.nom)}</button>` : ""}</div><div class="ds-pers">${pers
        .map((x) => `<div class="ds-p${x.n ? "" : " z"}">${P().avatar ? P().avatar(x.f, x.p || {}, " ds-av") : ""}<b>${esc3(x.nom)}</b><span class="ds-n">${nb(x.n)}</span></div>`)
        .join("")}</div>${A.length ? "" : `<p class="mu ds-seul">Ajoute des amis pour voir leur part ici.</p>`}</section>`;
    }
    /* règles */
    h += `<section class="pt-dp ds-rg"><div class="ds-st"><b>1</b><span>Une nouvelle déco chaque semaine, du samedi 10 h au samedi suivant 9 h 59 (heure de l'Est). Rien à activer.</span></div><div class="ds-st"><b>2</b><span>${T("Chaque niveau fini par un joueur la fait avancer.")} ${window.HISTOIRE_OUVERTE || aventure() ? T("Ceux de l'histoire comptent aussi, la première fois.") + " " : ""}${d && d.obj > 0 ? T("Objectif de la semaine : {n} niveaux, tous ensemble.", { n: nb(d.obj) }) : `L'objectif grandit avec le nombre de joueurs (${PAR} niveaux chacun).`}</span></div><div class="ds-st"><b>3</b><span>Objectif atteint et au moins ${MINP} niveau fini : elle arrive dans l'onglet Spécial de ton inventaire, et tu pourras en racheter dans la boutique (Spécial, 300 bulles). Sinon, pas de déco.</span></div></section>`;
    /* semaines précédentes */
    const H = hist(),
      R = resultats(),
      L = decos()
        .filter((x) => x.sem < S.w)
        .sort((a, b) => (a.sem < b.sem ? 1 : -1))
        .slice(0, 8);
    h += `<div class="ds-ph"><h2 class="pt-h2 pt-h2s">Semaines précédentes</h2><small class="mu">ma part</small></div>`;
    h += L.length
      ? `<div class="pt-gl ds-pr">${L.map((x) => {
          const r = R[x.sem],
            a = possede(x.id),
            pill = a ? `<span class="ds-pil ok">obtenue</span>` : r ? (r.ok ? `<span class="ds-pil">atteinte</span>` : `<span class="ds-pil">pas atteinte</span>`) : "";
          return `<div class="pt-rw ds-rw">${art(x, " ds-pt")}<span class="ds-rt"><b>${esc3(x.n)}</b><br><small class="mu">${periode(x.sem)}</small> ${pill}</span><b class="ds-mp">${nb(H[x.sem] || 0)} niv.</b></div>`;
        }).join("")}</div>`
      : `<p class="pt-vide">Les semaines passées apparaîtront ici, avec ta part.</p>`;
    return h + `</div>`;
  }

  /* ---------- coucou : un petit message à un ami qui n'a pas encore participé ---------- */
  async function coucou(f) {
    const me = st.get("soc:me", null);
    if (!me || !me.fr || !(me.fr[f] > 0) || !co()) {
      try {
        shToast("Connexion au port nécessaire.");
      } catch (e) {}
      return;
    }
    const w = semaine().w,
      cc = st.get("ds:cc", null),
      l = cc && cc.w === w ? cc.l : [];
    if (l.includes(f)) return;
    st.set("ds:cc", { w, l: l.concat([f]).slice(-40) });
    ((SO.h = ""), socRefresh());
    let ok = !1;
    try {
      /* conversation pas encore suivie : on relit d'abord mes messages pour ne pas les écraser */
      if (!CV.subs[f]) {
        const db = await scrDb(),
          s = db && (await db.collection("cv").doc(cvId(f, SO.uid)).get()),
          m = s && s.exists && s.data() && s.data().m;
        const D = CV.D[f] || (CV.D[f] = { a: [], b: [] });
        !D.a.length && Array.isArray(m) && (D.a = m.filter((x) => x && +x.t > 0));
      }
      const d = decoDe(w);
      ok = await cvSend(f, { t: Date.now(), x: "Coucou ! On fait avancer la déco de la semaine" + (d ? " (" + d.n + ")" : "") + " ensemble ? Chaque niveau compte 🪸" });
    } catch (e) {}
    try {
      shToast(ok ? "Coucou envoyé ✓" : "Coucou non envoyé.");
    } catch (e) {}
    if (!ok) {
      const c2 = st.get("ds:cc", null);
      c2 && c2.w === w && ((c2.l = c2.l.filter((x) => x !== f)), st.set("ds:cc", c2), (SO.h = ""), socRefresh());
    }
  }

  Object.assign(act, {
    dsOpen: () => {
      ((SO.pf = ""), (SO.cv = ""), (SO.vw = "deco"), (SO.h = ""), socRefresh(), window.scrollTo(0, 0));
    },
    dsCoucou: (f) => SOK.test(f) && coucou(f),
    dsbvX: () => {
      const o = document.getElementById("dsbv");
      o && o.remove();
      bvT = setTimeout(bravo, 800);
    },
    dsbvProch: () => {
      const o = document.getElementById("dsbv");
      o && o.remove();
      act.tab("soc");
      setTimeout(() => act.dsOpen(), 80);
    },
    dsbvVoir: () => {
      const o = document.getElementById("dsbv");
      o && o.remove();
      window.BQI && ((BQI.tab = "spe"), (BQI.f = "all"), (BQI.arm = null));
      const inv = () => (aqTabTo("inv"), window.BQI && (BQI.tab = "spe"), "function" == typeof aqPanel && aqPanel());
      document.getElementById("tank") ? inv() : (act.tab("aqua"), setTimeout(inv, 80));
    },
  });
  window.DSEM = { semaine, bornes, objectif, gagne, part, total, carte, profil, page, calculer, recaler, envoyer, lire, verifier, donner, bravo, decoDe, test: null, PAR, OMIN, MINP };
})();
