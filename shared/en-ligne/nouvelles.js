/* Social, refonte « Le port des amis » — étape 7 : Quoi de neuf.
   - Nouvelles : seulement quand je passe un multiple de 50 dans un jeu (pjJeux : niveaux finis, ou parties/séances…
     pour les jeux à unité PJ_U ; pas le Mot du jour) et quand un nouvel animal arrive dans un de mes aquariums.
     Calculées dans l'enrobage de socMine (toutes les 90 s et à chaque lecture du port) par rapport à un état de
     départ gardé sur l'appareil (nw:jx = palier annoncé par jeu, nw:fx = animaux déjà vus ; le premier passage ne
     fait que noter l'état, sans nouvelle). Publiées dans mon profil : nw = [{i, k "n"|"f", g, n, f, t}], 14 jours.
   - Seule réaction : Bravo, une fois par nouvelle, sans retour en arrière. Mes bravos = bv {"<auteur>~<id>": heure}
     dans mon profil ; l'auteur les lit dans les profils de ses amis. Total des bravos reçus gardé sur l'appareil
     (nw:br = {"<ami>|<id>": heure}) pour « N bravos reçus · dont N cette semaine ».
   - Affichage : accueil (« Quoi de neuf », 6 dernières nouvelles des amis), profil d'un ami (« Les nouvelles de … »),
     mon profil (carte des bravos reçus). Aucun document Firebase de plus. */
(() => {
  const P = window.PORT;
  if (!P) return;
  const { avatar, ci, esc2, jeuDe } = P;
  const JOUR = 864e5,
    PAS = 50,
    K = 'stroke="#4a2210" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"',
    POUCE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 10.5h2.6l2.6-6.2c1.7 0 2.7 1.2 2.4 2.9l-.6 3.3h4.6c1.3 0 2.2 1.2 1.9 2.4l-1.6 6.6c-.2 1-1.1 1.7-2.1 1.7H7.5z" fill="#ffd16a" ${K}/><rect x="2.8" y="10" width="4.4" height="11" rx="1.2" fill="#5fc0ec" ${K}/></svg>`;
  P.POUCE = POUCE;
  const moi = () => st.get("soc:me", null);
  const nomJeu = (g) => (jeuDe(g) || {}).n || g;
  const nomAmi = (f) => {
    try {
      return cvNm(f);
    } catch (e) {
      return (SO.P[f] && SO.P[f].name) || "Ton ami";
    }
  };
  const id = (k) => (Date.now().toString(36) + k + Math.random().toString(36).slice(2, 4)).slice(0, 16);
  const ilya = (t) => {
    const m = Math.max(0, Date.now() - t) / 6e4;
    return m < 2
      ? "à l'instant"
      : m < 60
        ? Math.round(m) + " min"
        : m < 1440
          ? Math.round(m / 60) + " h"
          : m < 2880
            ? "hier"
            : Math.round(m / 1440) + " j";
  };

  /* ---------- mes nouvelles ---------- */
  function animaux() {
    const s = new Set();
    try {
      const J = window.AQJ;
      ["a", "b", "c", "d", "e", "f", "h", "po"].forEach((v) => {
        try {
          if (J && "a" !== v && !(J.OK[v] && J.OK[v]())) return;
          const e = "a" === v ? aqRead() : st.get(J.AKF(v), null);
          e && e.f && Object.keys(e.f).forEach((x) => s.add(x));
        } catch (x) {}
      });
    } catch (e) {}
    return s;
  }
  function calculer() {
    const me = moi();
    if (!me || !me.code) return;
    const L = [];
    /* paliers de 50 dans les jeux */
    try {
      const jx = st.get("nw:jx", null),
        neuf = {};
      pjJeux().forEach(([g, n]) => {
        if ("wordle" === g) return;
        const p = Math.floor(n / PAS) * PAS;
        neuf[g] = p;
        jx && p >= PAS && p > (jx[g] || 0) && L.push({ i: id("n"), k: "n", g, n: p, t: Date.now() });
      });
      (!jx || L.length || Object.keys(neuf).some((g) => neuf[g] !== jx[g])) &&
        st.set("nw:jx", Object.assign({}, jx || {}, neuf));
    } catch (e) {}
    /* nouveaux animaux (au plus 3 d'un coup : un achat en lot ne remplit pas tout le fil) */
    try {
      const fx = st.get("nw:fx", null),
        A = animaux();
      if (A.size) {
        const vu = new Set(fx || []),
          nv = fx
            ? [...A].filter((x) => !vu.has(x) && "undefined" != typeof FISH && FISH.some((y) => y.id === x))
            : [];
        nv.slice(0, 3).forEach((f) => L.push({ i: id("f"), k: "f", f, t: Date.now() }));
        (!fx || nv.length) && st.set("nw:fx", [...new Set([...vu, ...A])].slice(-400));
      }
    } catch (e) {}
    if (!L.length || (me.pv && 0 === me.pv.n)) return; /* fil masqué : rien n'est publié */
    ((me.nw = L.concat(me.nw || []).slice(0, 10)), st.set("soc:me", me));
  }
  const _mine = window.socMine;
  socMine = function () {
    try {
      SO.got && calculer();
    } catch (e) {}
    try {
      SO.got && SO.uid && recus(); /* bravos reçus notés tout de suite (notification « Bravos reçus »), sans lecture de plus */
    } catch (e) {}
    return _mine.apply(this, arguments);
  };

  /* ---------- bravos ---------- */
  const tous = () => {
    const me = moi(),
      L = Object.entries(SO.P || {}).filter(([f]) => f !== SO.uid);
    return me ? L.concat([[SO.uid, me]]) : L;
  };
  const cle = (f, i) => f + "~" + i;
  const donne = (k) => {
    const me = moi();
    return !!(me && me.bv && me.bv[k]);
  };
  const compte = (k) => tous().filter(([, p]) => p && p.bv && p.bv[k]).length;
  function recus() {
    const uid = SO.uid,
      vu = Object.assign({}, st.get("nw:br", {}) || {});
    let ch = 0;
    uid &&
      Object.entries(SO.P || {}).forEach(([f, p]) => {
        if (f === uid || !p || !p.bv) return;
        Object.entries(p.bv).forEach(([k, t]) => {
          if (k.indexOf(uid + "~")) return;
          const c = f + "|" + k.slice(uid.length + 1);
          c in vu || ((vu[c] = t), (ch = 1));
        });
      });
    if (ch) {
      const E = Object.entries(vu)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2e3);
      st.set("nw:br", Object.fromEntries(E));
      return E;
    }
    return Object.entries(vu);
  }

  /* ---------- affichage ---------- */
  const amis = () => {
    const me = moi() || {};
    return Object.keys(me.fr || {}).filter(
      (f) =>
        me.fr[f] > 0 &&
        SO.P[f] &&
        !(() => {
          try {
            return cvBk(f);
          } catch (e) {
            return !1;
          }
        })(),
    );
  };
  function texte(x) {
    if ("f" === x.k) {
      const F = "undefined" != typeof FISH && FISH.find((y) => y.id === x.f);
      return `a accueilli <b>${esc2(F ? F.n : "un nouvel animal")}</b> dans son aquarium`;
    }
    const u = window.PJ_U && PJ_U[x.g];
    return u
      ? `a atteint ${x.n} ${esc2(u)} à ${esc2(nomJeu(x.g))}`
      : `a atteint le niveau ${x.n} de ${esc2(nomJeu(x.g))}`;
  }
  function bravo(f, x) {
    const k = cle(f, x.i),
      d = donne(k),
      n = compte(k);
    return d
      ? `<span class="nw-re on" aria-label="Bravo envoyé">${POUCE}Bravo${n > 1 ? " · " + n : ""}</span>`
      : `<button class="nw-re" data-a="nwBravo" data-v="${esc2(k)}" aria-label="Dire bravo à ${esc2(nomAmi(f))}">${POUCE}Bravo${n ? " · " + n : ""}</button>`;
  }
  const ligne = (f, x, nom) =>
    `<div class="pt-rw nw-rw">${nom ? avatar(f, SO.P[f] || {}, " nw-av") : ""}<div class="nw-t"><p>${nom ? `<b>${esc2(nomAmi(f))}</b> ` : ""}${texte(x)} <small class="mu">· ${ilya(x.t)}</small></p>${"n" === x.k ? bravo(f, x) : window.VITRINE ? `<button class="nw-re nw-vi" data-a="vtOpen" data-v="${esc2(f)}|f:${esc2(x.f)}" aria-label="Visiter l'aquarium de ${esc2(nomAmi(f))}">${VITRINE.ICON}Visiter</button>` : ""}</div></div>`;
  const nouvellesDe = (f) => ((SO.P[f] && SO.P[f].nw && !(SO.P[f].pv && 0 === SO.P[f].pv.n) && SO.P[f].nw) || []).filter((x) => Date.now() - x.t < 14 * JOUR);
  function accueil() {
    const L = [];
    amis().forEach((f) => nouvellesDe(f).forEach((x) => L.push([f, x])));
    L.sort((a, b) => b[1].t - a[1].t);
    return `<h2 class="pt-h2 nw-h2">Quoi de neuf</h2>${
      L.length
        ? `<div class="pt-gl nw">${L.slice(0, 6)
            .map(([f, x]) => ligne(f, x, 1))
            .join("")}</div>`
        : `<p class="pt-vide nw-vide">Rien de neuf pour l'instant. Les nouvelles arrivent quand un ami passe un cap de ${PAS} niveaux ou accueille un nouvel animal.</p>`
    }`;
  }
  function profil(e, estMoi, nom) {
    if (estMoi) {
      const R = recus(),
        n = R.length,
        s = R.filter(([, t]) => Date.now() - t < 7 * JOUR).length;
      return `<div class="pt-btn vio nw-br">${ci(POUCE, 44)}<span><b>${n ? n + (n > 1 ? " bravos reçus" : " bravo reçu") : "Pas encore de bravo"}</b><small>${n ? (s ? "dont " + s + " cette semaine" : "aucun cette semaine") : "Tes amis pourront te féliciter ici"}</small></span></div>`;
    }
    const L = nouvellesDe(e);
    return `<h2 class="pt-h2 pt-h2s">Les nouvelles de ${esc2(nom)}</h2>${
      L.length
        ? `<div class="pt-gl nw">${L.slice(0, 5)
            .map((x) => ligne(e, x, 0))
            .join("")}</div>`
        : `<p class="pt-vide nw-vide">Rien de neuf ces derniers jours.</p>`
    }`;
  }

  Object.assign(act, {
    nwBravo: (k) => {
      const me = moi();
      if (!me || !/^[A-Za-z0-9_-]{1,128}~[a-z0-9]{4,16}$/.test(k) || (me.bv && me.bv[k])) return;
      if (!SO.got || !SO.can) {
        try {
          shToast("Connexion au port nécessaire.");
        } catch (e) {}
        return;
      }
      ((me.bv = Object.assign({}, me.bv || {}, { [k]: Date.now() })), st.set("soc:me", me));
      try {
        socMine();
      } catch (e) {}
      (vib && vib(15), (SO.h = ""), socRefresh());
    },
  });
  window.NOUV = { accueil, profil, calculer, recus };
})();
