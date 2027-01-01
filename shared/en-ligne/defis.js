/* Social, refonte « Le port des amis » — étape 6 : défis entre amis.
   - Lancement : onglet Défier de la discussion (« Défi de score sur un niveau »), tuile « Défis » de « Pour toi »,
     ou « Lancer un défi » de la page Défis (SO.vw = "defis" ; SO.dfN = brouillon {f, g, l}).
   - Règle : même niveau pour les deux, 3 essais, sans limite de temps. Celui qui finit le niveau gagne ; si les deux
     le finissent, le plus rapide gagne (temps actif : pause et appli cachée exclues). Gagnant 30 bulles, l'autre 10
     (égalité parfaite : 20 chacun ; personne n'a fini : 10 chacun). Fin du défi après 7 jours.
   - Données : champ df du profil (social.js : socMerge/socKey/socPush), une entrée par défi et par joueur
     {i id, a ami, g jeu, l niveau, o 1 = créateur, t création, e essais, b meilleur temps ms, z « garder mon temps »,
     r refusé/annulé, p essai en cours, u mise à jour}. Rien d'autre n'est écrit : l'ami lit mon profil, déjà suivi.
   - Un essai = start(jeu, 0, niveau) avec une partie neuve : la sauvegarde du niveau (p:<jeu>:<niv>), « last » et le
     mode de Mots cachés sont mis de côté (df:run) puis remis. win() est enrobé : pendant un défi, pas de récompense
     de niveau ni de progression, seulement l'écran du défi. « Passer le niveau » est bloqué pendant un défi.
   - Bulles versées une seule fois par défi (df:pay), quand le défi est clos et que le profil de l'ami est lu. */
(() => {
  const P = window.PORT;
  if (!P) return;
  const { avatar, ci, IC, esc2, icJeu, jeuDe } = P;
  const JOUR = 864e5,
    DUREE = 7 * JOUR,
    ESSAIS = 3,
    GAIN = { g: 30, p: 10, eg: 20 };
  /* jeux à niveaux lancés par start() dont le niveau est le même pour tous (sans Sudoku, Fusion, Cuisine, Quiz) */
  const JEUX = [ // match3 (Aqua-match) : refusé plus bas s'il est retiré (GCACHE, shared/ui/deblocages.js)
    "mots",
    "croises",
    "phrase",
    "tournade",
    "caches",
    "memo",
    "maze",
    "match3",
    "flow",
    "nono",
    "g2048",
    "tetris",
    "blocs",
    "brick",
    "cherche",
  ];
  const nomJeu = (g) => (jeuDe(g) || {}).n || g;
  const nomAmi = (f) => {
    try {
      return cvNm(f);
    } catch (e) {
      return (SO.P[f] && SO.P[f].name) || "Ton ami";
    }
  };
  const moi = () => st.get("soc:me", null);
  const toast = (t) => {
    try {
      shToast(t);
    } catch (e) {}
  };
  const fmt = (ms) => {
    const s = Math.max(1, Math.round(ms / 1e3));
    if (s < 60) return s + " s";
    const m = Math.floor(s / 60);
    return m < 60
      ? m + " min " + String(s % 60).padStart(2, "0") + " s"
      : Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") + " min";
  };

  /* ---------- données ---------- */
  const VIDE = { e: 0, b: 0, z: 0, r: 0, p: 0 };
  const fini = (d) => !d.p && (d.z || d.e >= ESSAIS);
  function gain(m, o) {
    if (!m.e) return 0;
    const a = m.b > 0,
      b = o.b > 0;
    return a && b ? (m.b < o.b ? GAIN.g : m.b > o.b ? GAIN.p : GAIN.eg) : a ? GAIN.g : GAIN.p;
  }
  function etat(x) {
    x.ref = !!(x.m.r || x.o.r);
    x.exp = Date.now() - x.t > DUREE;
    x.clos = x.ref || x.exp || (fini(x.m) && fini(x.o));
    x.aMoi = !x.clos && !fini(x.m);
    x.gain = x.clos && !x.ref ? gain(x.m, x.o) : 0;
    return x;
  }
  /* tous les défis où je suis : les miens (df de mon profil) et ceux qu'un ami m'a lancés (df de son profil) */
  function liste() {
    const me = moi(),
      uid = SO.uid;
    if (!me || !uid) return [];
    const out = new Map();
    (me.df || []).forEach((d) => out.set(d.i, { i: d.i, f: d.a, g: d.g, l: d.l, t: d.t, cree: !!d.o, m: d }));
    Object.entries(SO.P || {}).forEach(([f, p]) => {
      if (f === uid || !p || !Array.isArray(p.df) || !(me.fr && me.fr[f] > 0)) return;
      let bk = !1;
      try {
        bk = cvBk(f);
      } catch (e) {}
      p.df.forEach((d) => {
        if (d.a !== uid) return;
        const x = out.get(d.i);
        if (x) x.f === f && (x.o = d);
        else d.o && !bk && out.set(d.i, { i: d.i, f, g: d.g, l: d.l, t: d.t, cree: !1, o: d });
      });
    });
    return [...out.values()]
      .filter((x) => JEUX.includes(x.g))
      .map((x) => ((x.m = x.m || VIDE), (x.o = x.o || VIDE), etat(x)))
      .sort((a, b) => b.t - a.t);
  }
  /* écrit mon entrée du défi x (créée au besoin) puis publie le profil */
  function ecrire(x, ch) {
    const me = moi();
    if (!me) return null;
    const L = (me.df || []).slice(),
      k = L.findIndex((d) => d.i === x.i),
      base =
        k >= 0
          ? L[k]
          : { i: x.i, a: x.f, g: x.g, l: x.l, o: x.cree ? 1 : 0, t: x.t, e: 0, b: 0, z: 0, r: 0, p: 0 },
      d = Object.assign({}, base, ch, { u: Date.now() });
    k >= 0 ? (L[k] = d) : L.unshift(d);
    ((me.df = L), st.set("soc:me", me));
    try {
      SO.got && socMine();
    } catch (e) {}
    return d;
  }
  const ouverts = () => liste().filter((x) => !x.clos);
  const aJouer = () => liste().filter((x) => x.aMoi);
  const nouveaux = () => aJouer().filter((x) => !x.cree && !x.m.e).length;

  /* bulles du défi, une seule fois, quand il est clos et que le profil de l'ami est lu */
  function regler() {
    if (!SO.got || !SO.uid || !DVU.debut()) return;
    const pay = Object.assign({}, st.get("df:pay", {}) || {});
    let ch = 0;
    liste().forEach((x) => {
      if (!x.clos || x.i in pay || !SO.P[x.f]) return;
      ((pay[x.i] = x.gain), (ch = 1));
      if (x.gain > 0) {
        ((fl = Math.min(1e8, fl + x.gain)), st.set("fl", fl));
        try {
          chip();
        } catch (e) {}
        const nm = nomAmi(x.f);
        toast(
          (x.gain === GAIN.g
            ? "Défi gagné contre " + nm
            : x.gain === GAIN.eg
              ? "Égalité avec " + nm
              : "Défi terminé avec " + nm) +
            " : +" +
            x.gain +
            " 🫧",
        );
      }
    });
    ch && st.set("df:pay", pay);
  }

  /* ---------- un essai ---------- */
  let RUN = null,
    TK = 0,
    DERN = null;
  function remettre(S) {
    try {
      (st.set(S.k, S.v), st.set("last", S.last), "ca" in S && st.set("ca:mode", S.ca));
    } catch (e) {}
    st.set("df:run", null);
  }
  /* appli fermée pendant un essai : on remet la sauvegarde et l'essai n'est plus « en cours » */
  try {
    const r = st.get("df:run", null);
    if (r && r.S) {
      remettre(r.S);
      const me = moi(),
        d = me && (me.df || []).find((y) => y.i === r.i);
      d && d.p && ((d.p = 0), (d.u = Date.now()), st.set("soc:me", me));
    }
  } catch (e) {}
  const enJeu = () => RUN && playing && cur === RUN.g && lv === RUN.l;
  function tic() {
    if (!RUN) return clearInterval(TK);
    const n = performance.now(),
      dt = n - RUN.t;
    RUN.t = n;
    if (!enJeu()) {
      /* un jeu qui recommence le niveau passe un court instant hors partie */
      RUN.hors = (RUN.hors || 0) + dt;
      return void (RUN.hors > 1500 && finir(!1));
    }
    RUN.hors = 0;
    dt < 2e3 && !document.hidden && !document.documentElement.classList.contains("pzon") && (RUN.ms += dt);
  }
  function jouer(i) {
    if (RUN) return;
    const x = liste().find((y) => y.i === i);
    if (!x || !x.aMoi || x.m.p) return void toast("Ce défi n'est plus ouvert.");
    const n = x.m.e + 1,
      k = "p:" + x.g + ":" + x.l,
      S = { k, v: st.get(k, null), last: st.get("last", null) };
    "caches" === x.g && ((S.ca = st.get("ca:mode", "")), st.set("ca:mode", ""));
    (st.set(k, null), st.set("df:run", { i, S }));
    ecrire(x, { e: n, p: 1 });
    RUN = { i, g: x.g, l: x.l, f: x.f, n, ms: 0, t: performance.now(), S };
    try {
      start(x.g, !1, x.l);
    } catch (e) {}
    if (!(playing && cur === x.g && lv === x.l)) {
      /* le niveau n'a pas pu s'ouvrir : l'essai n'est pas compté */
      ((RUN = null), remettre(S), ecrire(x, { e: n - 1, p: 0 }));
      return void toast("Ce niveau ne peut pas s'ouvrir pour l'instant.");
    }
    (document.body.classList.add("dfon"),
      msg("Défi avec " + nomAmi(x.f) + " · essai " + n + "/" + ESSAIS),
      clearInterval(TK),
      (TK = setInterval(tic, 250)));
  }
  function finir(ok) {
    const R = RUN;
    if (!R) return;
    ((RUN = null),
      clearInterval(TK),
      (DERN = { g: R.g, l: R.l, t: Date.now() }),
      document.body.classList.remove("dfon"),
      remettre(R.S));
    const ms = Math.max(1e3, Math.round(R.ms)),
      x = liste().find((y) => y.i === R.i),
      m = (x && x.m) || VIDE,
      b = ok && (!m.b || ms < m.b) ? ms : m.b;
    x && ecrire(x, { b, p: 0 });
    if (!ok) return void toast("Défi : essai " + R.n + "/" + ESSAIS + " compté, niveau pas fini.");
    (nv("games"), theme(R.g, !1));
    try {
      ([523, 659, 784].forEach((e, t) => setTimeout(() => sfx(e, 0.7), 200 * t)), vib([30, 60, 30]));
    } catch (e) {}
    const y = liste().find((z) => z.i === R.i),
      reste = y ? ESSAIS - y.m.e : 0,
      nm = nomAmi(R.f),
      lui =
        y && y.o.b
          ? b < y.o.b
            ? "Tu es devant " + nm + " (" + fmt(y.o.b) + ")."
            : b > y.o.b
              ? nm + " est devant (" + fmt(y.o.b) + ")."
              : "Même temps que " + nm + "."
          : nm + " n'a pas encore fini ce niveau.";
    app.innerHTML = `<div class="top"><span></span><div class="chip">🫧 ${FLX()}</div></div><section class="glass story dffin"><p class="dfey">${ci(IC.defi, 30)}Défi avec ${esc2(nm)}</p><h2>Niveau fini !</h2><p class="dfj">${esc2(nomJeu(R.g))} · niveau ${R.l + 1}</p><p class="big">${fmt(ms)}</p><p>Essai ${R.n}/${ESSAIS}${b < ms ? " · ton meilleur : " + fmt(b) : ms === b && R.n > 1 ? " · nouveau meilleur temps" : ""}</p><p class="dflui">${esc2(lui)}</p>${
      reste > 0 && y && y.aMoi
        ? `<button class="nxb" data-a="dfJouer" data-v="${esc2(R.i)}"><span>Réessayer · ${reste} essai${reste > 1 ? "s" : ""}</span><span class="nxi" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></button><button class="pkb" data-a="dfGarder" data-v="${esc2(R.i)}">Garder ce temps</button>`
        : ""
    }<button class="hmb" data-a="dfVoir"><span class="hmi" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4c0 3 1.5 4.5 3.2 5M17 6h3c0 3-1.5 4.5-3.2 5M12 13v4M8 20h8l-1-3H9z"/></svg></span>Voir le défi</button></section>`;
    window.scrollTo(0, 0);
  }
  /* pendant un défi : pas de récompense de niveau, seulement l'écran du défi */
  const _win = window.win;
  win = function () {
    if (RUN && cur === RUN.g && lv === RUN.l) return finir(!0);
    if (DERN && cur === DERN.g && lv === DERN.l && Date.now() - DERN.t < 6e3) return;
    return _win.apply(this, arguments);
  };
  const _skip = act.skip;
  act.skip = function () {
    if (RUN) return msg("Pas de « passer » pendant un défi.");
    return _skip && _skip.apply(this, arguments);
  };

  /* ---------- niveau atteint dans un jeu (mode de base) ---------- */
  const fait = (g, i) => st.get("c:" + g + ":" + i, !1) || st.get("k:" + g + ":" + i, !1);
  function atteint(g) {
    let d = -1;
    for (let i = 0; i < 2e4 && i - d <= 24; i++) fait(g, i) && (d = i);
    return d + 1;
  }
  const plafond = (g) => {
    let n = 1e6;
    try {
      n = "caches" === g ? NLS.caches : nlF(g);
    } catch (e) {}
    return Math.max(0, Math.min(n, 1e6) - 1);
  };
  const maxNiv = (g) => Math.min(plafond(g), atteint(g));

  /* ---------- page Défis ---------- */
  const RAPPEL = `Même niveau pour vous deux, ${ESSAIS} essais, sans limite de temps. Celui qui finit gagne ; si vous finissez tous les deux, le plus rapide gagne. Gagnant : ${GAIN.g} bulles, l'autre : ${GAIN.p}.`;
  const moiP = (me) => {
    try {
      return socSelf(me);
    } catch (e) {
      return me;
    }
  };
  const resteJ = (x) => {
    const j = Math.ceil((x.t + DUREE - Date.now()) / JOUR);
    return j <= 1 ? "Dernier jour" : "Encore " + j + " jours";
  };
  const val = (d) => (d.b ? fmt(d.b) : d.p ? "en jeu" : d.e ? "pas fini" : "—");
  function carte(x, me) {
    const nm = nomAmi(x.f),
      p = SO.P[x.f] || {},
      c = SO.dfC === x.i;
    const bo = (av, v, n) => `<div class="df-bx">${av}<b>${esc2(v)}</b><small>${esc2(n)}</small></div>`;
    let bas = "";
    if (c)
      bas = `<div class="df-cf"><span>${x.cree ? "Annuler ce défi ?" : "Refuser ce défi ?"}</span><button class="pt-wh" data-a="dfNonOk" data-v="${esc2(x.i)}">Oui</button><button class="pt-wh" data-a="dfNonX">Non</button></div>`;
    else {
      const l = [];
      x.m.b &&
        x.m.e < ESSAIS &&
        l.push(`<button class="pt-wh" data-a="dfGarder" data-v="${esc2(x.i)}">Garder mon temps</button>`);
      ((!x.cree && !x.m.e) || (x.cree && !x.o.e && !x.m.e)) &&
        l.push(
          `<button class="pt-wh df-non" data-a="dfNon" data-v="${esc2(x.i)}">${x.cree ? "Annuler" : "Refuser"}</button>`,
        );
      l.length && (bas = `<div class="df-cf">${l.join("")}</div>`);
    }
    return `<section class="df-c"><p class="df-ey">${esc2(x.cree ? T("Tu défies {n}", { n: nm }) : T("{n} te défie", { n: nm }))}<span>${esc2(resteJ(x))}</span></p><h3 class="df-ti">${icJeu(x.g) ? `<i>${icJeu(x.g)}</i>` : ""}${esc2(nomJeu(x.g))} · niveau ${x.l + 1}</h3><div class="df-vs">${bo(
      avatar(x.f, p, " m"),
      val(x.o),
      nm + " · " + x.o.e + "/" + ESSAIS,
    )}<span class="df-co">contre</span>${bo(avatar(SO.uid, moiP(me), " m"), val(x.m), "toi · " + x.m.e + "/" + ESSAIS)}</div><p class="df-rg">${esc2(RAPPEL)}</p><button class="pt-gal df-go" data-a="dfJouer" data-v="${esc2(x.i)}">${x.m.e ? "Réessayer" : "Jouer le défi"} · essai ${x.m.e + 1}/${ESSAIS}</button>${bas}</section>`;
  }
  function resultat(x) {
    const nm = nomAmi(x.f);
    if (x.ref)
      return x.m.r
        ? x.cree
          ? "Tu as annulé le défi"
          : "Tu as refusé le défi"
        : x.cree
          ? T("{n} a refusé le défi", { n: nm })
          : nm + " a annulé le défi";
    if (!x.m.e) return "Défi terminé sans toi";
    const t =
      x.m.b || x.o.b
        ? " · " + (x.m.b ? fmt(x.m.b) : "pas fini") + " contre " + (x.o.b ? fmt(x.o.b) : "pas fini")
        : "";
    return (
      (x.gain === GAIN.g
        ? "Tu as gagné"
        : x.gain === GAIN.eg
          ? "Égalité"
          : x.o.b
            ? nm + " a gagné"
            : "Personne n'a fini") + t
    );
  }
  function ligne(x, txt, g) {
    const p = SO.P[x.f] || {};
    return `<div class="pt-rw"><span class="pt-rwb">${avatar(x.f, p, " m")}<span class="pt-rt"><b>${esc2(nomAmi(x.f))} · ${esc2(nomJeu(x.g))} ${x.l + 1}</b><small class="mu">${esc2(txt)}</small></span></span>${g ? `<span class="df-gn">+${g} 🫧</span>` : ""}</div>`;
  }
  function nouveau(me) {
    const N = SO.dfN,
      bloc = (t, h) => `<h2 class="pt-h2 pt-h2s">${t}</h2>${h}`;
    if (!N.f) {
      const pris = new Set(ouverts().map((x) => x.f)),
        L = Object.entries(me.fr || {})
          .filter(([f, v]) => v > 0 && SO.P[f])
          .map(([f]) => f)
          .sort((a, b) => nomAmi(a).localeCompare(nomAmi(b), "fr"));
      return bloc(
        "Qui veux-tu défier ?",
        L.length
          ? `<div class="pt-gl">${L.map(
              (f) =>
                `<div class="pt-rw"><button class="pt-rwb" data-a="dfAmi" data-v="${esc2(f)}"${pris.has(f) ? " disabled" : ""}>${avatar(f, SO.P[f], " m")}<span class="pt-rt"><b>${esc2(nomAmi(f))}</b><small class="mu">${pris.has(f) ? "Un défi est déjà en cours" : "Choisir"}</small></span></button></div>`,
            ).join("")}</div>`
          : `<p class="pt-vide">Ajoute d'abord un ami au port pour le défier.</p>`,
      );
    }
    const nm = nomAmi(N.f);
    let h = `<div class="df-qui">${avatar(N.f, SO.P[N.f] || {}, " m")}<p>Défi avec <b>${esc2(nm)}</b></p><button class="pt-wh" data-a="dfAmiX">Changer</button></div>`;
    h += bloc(
      "Choisis un jeu",
      `<div class="df-jx">${JEUX.filter((g) => jeuDe(g) && !("match3" === g && gHid0(g)))
        .map(
          (g) =>
            `<button class="df-j${N.g === g ? " on" : ""}" data-a="dfJeu" data-v="${g}" aria-pressed="${N.g === g}"><i>${icJeu(g)}</i><span>${esc2(nomJeu(g))}</span></button>`,
        )
        .join("")}</div>`,
    );
    if (N.g) {
      const mx = maxNiv(N.g),
        f = fait(N.g, N.l);
      h += bloc(
        "Choisis un niveau",
        `<div class="df-nv"><button class="df-pm" data-a="dfNiv" data-v="-1" aria-label="Niveau précédent"${N.l <= 0 ? " disabled" : ""}>−</button><p><b>Niveau ${N.l + 1}</b><small>${f ? "Tu l'as déjà fini" : "Pas encore fini"}</small></p><button class="df-pm" data-a="dfNiv" data-v="1" aria-label="Niveau suivant"${N.l >= mx ? " disabled" : ""}>+</button></div>`,
      );
      h += `<p class="df-rg df-rg2">${esc2(RAPPEL)} Ton premier essai commence tout de suite.</p><button class="pt-gal pt-gal2 df-go" data-a="dfLancer">Lancer le défi</button>`;
    }
    return h;
  }
  function page(me) {
    if (SO.dfN) return `<div class="pt-corps pt-amis df">${nouveau(me)}</div>`;
    const L = liste(),
      a = L.filter((x) => x.aMoi),
      w = L.filter((x) => !x.clos && !x.aMoi),
      c = L.filter((x) => x.clos).slice(0, 8);
    let h = a.map((x) => carte(x, me)).join("");
    w.length &&
      (h += `<h2 class="pt-h2 pt-h2s">En cours</h2><div class="pt-gl">${w
        .map((x) =>
          ligne(
            x,
            "À " +
              nomAmi(x.f) +
              " de jouer · " +
              x.o.e +
              "/" +
              ESSAIS +
              (x.m.b ? " · ton temps : " + fmt(x.m.b) : ""),
          ),
        )
        .join("")}</div>`);
    c.length &&
      (h += `<h2 class="pt-h2 pt-h2s">Terminés</h2><div class="pt-gl">${c.map((x) => ligne(x, resultat(x), x.gain)).join("")}</div>`);
    L.length ||
      (h += `<p class="pt-vide">Aucun défi pour l'instant. Défie un ami sur un niveau : le plus rapide à le finir gagne ${GAIN.g} bulles.</p>`);
    h += `<button class="pt-btn ora df-la" data-a="dfNouveau">${ci(IC.defi, 40)}<span><b>Lancer un défi</b><small>Un ami, un jeu, un niveau</small></span><span class="df-fl" aria-hidden="true">›</span></button>`;
    return `<div class="pt-corps pt-amis df">${h}<p class="m" id="soc-ms" role="status" aria-live="polite">${esc2(SO.ms)}</p></div>`;
  }
  function tuile() {
    const a = aJouer(),
      n = a.length,
      nd = nouveaux() > 0;
    return `<span class="df-tw"><button class="pt-btn vio pt-tl" data-a="ptDefis">${ci(IC.defi, 32)}<span><b>${n ? n + (n > 1 ? " défis" : " défi") : "Défis"}</b><small>${n ? esc2(nomAmi(a[0].f) + " · " + nomJeu(a[0].g)) : "Lancer un défi"}</small></span></button>${nd ? '<i class="ndot pt-nd" aria-label="Nouveau défi"></i>' : ""}</span>`;
  }
  function bouton(f) {
    const x = ouverts().find((y) => y.f === f);
    if (x)
      return `<button class="pt-btn ora pt-cvds df-cvb" data-a="ptDefis">${ci(IC.defi, 32)}<span>${esc2(nomJeu(x.g))} ${x.l + 1} · ${x.aMoi ? "à toi de jouer" : "à " + esc2(nomAmi(f)) + " de jouer"}</span><span aria-hidden="true">›</span></button>`;
    return `<button class="pt-btn ora pt-cvds df-cvb" data-a="dfNouveau" data-v="${esc2(f)}">${ci(IC.defi, 32)}<span>Défi de score sur un niveau</span><span aria-hidden="true">›</span></button>`;
  }

  /* ---------- actions ---------- */
  const voir = (dfN) => {
    ((SO.vw = "defis"),
      (SO.cv = ""),
      (SO.pf = ""),
      (SO.dfN = dfN || null),
      (SO.dfC = ""),
      (SO.h = ""),
      socRefresh(),
      window.scrollTo(0, 0));
  };
  const trouver = (i) => liste().find((y) => y.i === i);
  const _port = act.ptPort;
  Object.assign(act, {
    ptDefis: () => voir(null),
    ptPort: () => (SO.dfN && "defis" === SO.vw ? voir(null) : ((SO.dfN = null), _port())),
    dfNouveau: (f) => {
      if (f && ouverts().some((x) => x.f === f)) return voir(null);
      voir({ f: f && SO.P[f] ? f : "", g: "", l: 0 });
    },
    dfAmi: (f) => {
      SO.dfN && ((SO.dfN.f = f), (SO.h = ""), socRefresh(), window.scrollTo(0, 0));
    },
    dfAmiX: () => {
      SO.dfN && ((SO.dfN.f = ""), (SO.h = ""), socRefresh());
    },
    dfJeu: (g) => {
      SO.dfN &&
        JEUX.includes(g) &&
        ((SO.dfN.g = g),
        (SO.dfN.l = Math.max(0, Math.min(maxNiv(g), atteint(g) - 1))),
        (SO.h = ""),
        socRefresh());
    },
    dfNiv: (d) => {
      const N = SO.dfN;
      N && N.g && ((N.l = Math.max(0, Math.min(maxNiv(N.g), N.l + +d))), (SO.h = ""), socRefresh());
    },
    dfLancer: () => {
      const N = SO.dfN,
        me = moi();
      if (!N || !N.f || !N.g || !me || !SO.uid) return;
      if (!SO.got || !SO.can) return toast("Connexion au port nécessaire pour lancer un défi.");
      if (ouverts().some((x) => x.f === N.f)) return voir(null);
      const i = (Date.now().toString(36) + Math.random().toString(36).slice(2, 5)).slice(0, 16),
        x = { i, f: N.f, g: N.g, l: N.l, t: Date.now(), cree: !0 };
      (ecrire(x, {}), (SO.dfN = null), (SO.vw = "defis"), jouer(i));
    },
    dfJouer: (i) => jouer(i),
    dfGarder: (i) => {
      const x = trouver(i);
      x && x.m.b && !x.clos && (ecrire(x, { z: 1 }), toast("Ton temps est gardé : " + fmt(x.m.b) + "."));
      "soc" === document.body.dataset.xt ? ((SO.h = ""), socRefresh()) : act.dfVoir();
    },
    dfNon: (i) => {
      ((SO.dfC = i), (SO.h = ""), socRefresh());
    },
    dfNonX: () => {
      ((SO.dfC = ""), (SO.h = ""), socRefresh());
    },
    dfNonOk: (i) => {
      const x = trouver(i);
      (x && !x.clos && ecrire(x, { r: 1, z: 1 }), (SO.dfC = ""), (SO.h = ""), socRefresh());
    },
    dfVoir: () => {
      try {
        socScreen();
      } catch (e) {}
      voir(null);
    },
  });
  /* pastille de l'onglet Social : nouveaux défis reçus ; règlement des défis clos */
  const _dot = window.socDot;
  socDot = function () {
    const r = _dot.apply(this, arguments);
    try {
      regler();
      const e = document.querySelector("#nav .sdot");
      e && e.hidden && !socOn() && nouveaux() > 0 && (e.hidden = !1);
    } catch (e) {}
    return r;
  };
  window.DEFIS = { page, tuile, bouton, liste, jouer, regler, fmt, JEUX, enCours: () => RUN };
})();
