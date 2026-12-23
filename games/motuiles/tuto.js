/* Tutoriel de Motuiles (voir shared/ui/tutoriels-jeux.js) : contre l’IA seulement (pas en ligne, pas à deux).
   La main fait glisser les lettres d’un mot conseillé sur le plateau, le fait valider, puis l’IA joue.
   L’IA est figée pendant les explications (pause silencieuse). Le mot est cherché avec les minuteries
   d’origine (__pzRaw) : la recherche continue même pendant la pause. */
(() => {
  const q = (s) => document.querySelector(s);
  const RW = window.__pzRaw || {},
    sT = RW.sT || setTimeout.bind(window);
  const G = () =>
    typeof SC !== "undefined" && SC.fid === "ia" && SC.scr === "game" && SC.G.ia
      ? SC.G.ia
      : null;
  const moi = (g) => g.p.indexOf("me");
  const monTour = () => {
    const g = G();
    return !!g && !g.e && g.t === moi(g);
  };
  const centre = (e) => {
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null;
  };
  let plan = null,
    cle = "",
    vise = null,
    n0 = 0,
    t0 = 0;
  const NON =
    /^(ANAL|ANALE|ANUS|CONS?|CONNES?|CULS?|MERDES?|PUTES?|PUTAINS?|BITES?|NIQUER?|ZOBS?|CHIER|CHIES?|FOUTRE|SALOPES?|SALAUDS?|BORDELS?|PISSER?|PETS?|ROTER?|SEXES?|SEXY|NUS?|NUES?|MORTS?|TUER|TUE|TUES|ARMES?)$/;
  // mot conseillé : sans joker, au plus 5 lettres posées, des mots courants si possible
  const choisir = (M) => {
    let F = null;
    try {
      F = new Set(WFR.map((w) => w.toUpperCase()));
    } catch (e) {}
    let L = M.filter(
      (m) =>
        m.pl.every((p) => !p[2]) &&
        m.pl.length <= 5 &&
        m.ev.words.every((w) => !NON.test(w.w)),
    );
    const c = F ? L.filter((m) => m.ev.words.every((w) => F.has(w.w))) : [],
      d = c.filter((m) => m.pl.length >= 3);
    d.length ? (L = d) : c.length && (L = c);
    L.length || (L = M.filter((m) => m.pl.every((p) => !p[2])));
    const m = L[0];
    return m
      ? {
          pl: m.pl.map((p) => ({ i: p[0], c: p[1] })),
          w: m.ev.words[0].w,
          pts: m.ev.total,
        }
      : { vide: 1 };
  };
  const chercher = () => {
    const g = G();
    if (!g) return;
    const k = g.id + ":" + g.n;
    if (k === cle) return;
    cle = k;
    plan = null;
    // dictionnaire pas encore chargé : on réessaiera
    if (typeof scrDic === "undefined" || !scrDic) return void (cle = "");
    const it = scrAiG(g, moi(g)),
      pas = () => {
        if (cle !== k) return;
        const t = performance.now();
        let r;
        for (; !(r = it.next()).done;)
          if (performance.now() - t > 8) return void sT(pas, 0);
        plan = choisir(r.value || []);
      };
    sT(pas, 0);
  };
  // prochaine lettre du mot à poser
  const suivante = () =>
    plan && plan.pl
      ? plan.pl.find((p) => !SC.pend.some((e) => e.i === p.i && e.c === p.c)) ||
        null
      : null;
  // une lettre posée ailleurs que prévu revient sur le chevalet
  const ranger = () => {
    if (!plan || !plan.pl || (typeof SCD !== "undefined" && SCD && SCD.on))
      return;
    const P = SC.pend.filter((e) =>
      plan.pl.some((p) => p.i === e.i && p.c === e.c),
    );
    P.length !== SC.pend.length && ((SC.pend = P), (SC.sel = -1), scrDraw());
  };
  const tuile = (p) => {
    const g = G(),
      r = g.r[moi(g)],
      pris = new Set(SC.pend.map((e) => e.k));
    for (let k = 0; k < r.length; k++)
      if (r[k] === p.c && !pris.has(k)) return k;
    return -1;
  };
  const vierge = () => {
    const g = G();
    return !!g && !/[A-Za-z]/.test(g.b);
  };
  const pose = (n) => ({
    sel: "#scg",
    skip: () => !monTour() || !suivante(),
    pre() {
      vise = suivante();
      this.t = n
        ? `Puis le <b>${vise.c}</b>.`
        : `Glisse le <b>${vise.c}</b> sur la case, comme la main. (Tu peux aussi toucher la lettre, puis la case.)`;
    },
    trajet: () => {
      if (!vise) return null;
      const a = centre(q(`#scg .sct[data-a="scr"][data-v="${tuile(vise)}"]`)),
        b = centre(q(`#scbw .scc[data-v="${vise.i}"]`));
      return a && b
        ? [
            a,
            [
              (a[0] + b[0]) / 2,
              Math.min(a[1], b[1]) + Math.abs(a[1] - b[1]) / 2 - 16,
            ],
            b,
          ]
        : null;
    },
    until: () => {
      ranger();
      return (
        !vise ||
        !monTour() ||
        SC.pend.some((e) => e.i === vise.i && e.c === vise.c)
      );
    },
  });
  TJ.ajouter("scrabble", {
    pause: !0,
    ecran: () =>
      cur === "scrabble" &&
      monTour() &&
      !!q("#scg .scrk .sct") &&
      !SC.pend.length &&
      SC.mode !== "swap" &&
      !SC.jk &&
      !(typeof SCD !== "undefined" && SCD && SCD.on),
    garde: () => cur === "scrabble" && !!G() && !!q("#scg"),
    etapes: [
      {
        sel: "#scbw",
        pre: chercher,
        t: "Bienvenue dans <b>Motuiles</b> ! Pose des mots sur le plateau, comme au Scrabble, pour marquer des points.",
      },
      {
        sel: "#scg .scrk",
        t: "Voici tes <b>7 lettres</b>. Le petit chiffre, c’est ce que vaut chaque lettre.",
      },
      {
        sel: "#scbw .scc.ctr",
        skip: () => !vierge(),
        t: "Le premier mot doit passer par l’<b>étoile</b>, au centre.",
      },
      {
        sel: "#scg",
        bloque: 1,
        skip: () => !!plan,
        pre: () => ((t0 = Date.now()), chercher()),
        // sans dictionnaire au bout de 10 s : on explique sans faire poser de mot
        until: () => (
          plan || chercher(),
          plan || (Date.now() - t0 > 1e4 && (plan = { vide: 1 })),
          !!plan
        ),
        t: "Je te cherche un joli mot…",
      },
      pose(0),
      pose(1),
      pose(2),
      pose(3),
      pose(4),
      {
        sel: "#scpv",
        skip: () => !plan || !plan.pl || !!suivante(),
        pre() {
          this.t = `<b>${plan.w}</b> : ${plan.pts} points ! Le mot et ses points s’affichent ici.`;
        },
      },
      {
        sel: '#scg [data-a="scOk"]',
        skip: () => !plan || !plan.pl || !!suivante() || !monTour(),
        geste: "toucher",
        pre: () => (n0 = G().n),
        until: () => !G() || G().n !== n0 || !monTour(),
        t: "Touche <b>Valider</b> pour poser ton mot.",
      },
      {
        sel: "#scbw",
        skip: () => !Appareil.souris(),
        t: "Sur ordinateur, tu peux aussi <b>écrire</b> : clique sur une case vide, tape ton mot, puis Entrée. Un deuxième clic change de sens.",
      },
      {
        sel: "#scg .scs",
        skip: () => !G() || monTour(),
        t: "Bravo ! Ton score monte. Chaque mot te rapporte aussi <b>2 🫧</b>.",
      },
      {
        play: 1,
        sel: "#scg",
        skip: () => !G() || monTour(),
        until: () => !G() || G().e || monTour(),
        t: "À l’IA de jouer…",
      },
      {
        sel: "#scbw",
        t: "Les cases de couleur : <b>LD</b> et <b>LT</b> doublent ou triplent une lettre, <b>MD</b> et <b>MT</b> tout le mot.",
      },
      {
        sel: "#scg .scx5",
        skip: () => !q("#scg .scx5"),
        t: "Pas de mot ? <b>Mélange</b> tes lettres, <b>échange</b>-les ou <b>passe</b> ton tour.",
      },
      {
        sel: "#scg .scbb",
        skip: () => !q("#scg .scbb"),
        t: "Les <b>jumelles</b> te montrent le meilleur mot que tu pouvais jouer au coup d’avant.",
      },
      {
        t: "Bats l’IA pour passer au niveau suivant. Bonne partie 🌿",
        btn: "C’est parti",
        end: 1,
      },
    ],
  });
})();
