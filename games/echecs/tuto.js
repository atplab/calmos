/* Tutoriel des Échecs (voir shared/ui/tutoriels-jeux.js) : contre l’ordinateur seulement.
   La main fait jouer un pion (toucher, puis case allumée), puis un cavalier en glissant.
   L’ordinateur est figé pendant les explications (pause silencieuse). */
(() => {
  const q = (s) => document.querySelector(s);
  const G = () =>
    typeof CH !== "undefined" && CH.scr === "game" && CH.g && CH.g.k === "ai"
      ? CH.g
      : null;
  const S = () => chD(G()).S;
  const monTour = () => !!G() && !chRes(G()) && chMy(G()) && !CH.think;
  const centre = (e) => {
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null;
  };
  const cas = (i) => centre(q(`#chg .chs[data-v="${i}"]`));
  let c1 = null,
    c2 = null,
    n0 = 0;
  // un pion central qui avance de deux cases (e4/d4, ou e5/d5 avec les noirs)
  const pion = () => {
    const s = S(),
      L = chLegal(s),
      P =
        s.t > 0
          ? [
              [52, 36],
              [51, 35],
              [50, 34],
              [53, 37],
            ]
          : [
              [12, 28],
              [11, 27],
              [10, 26],
              [13, 29],
            ];
    for (const [f, t] of P) {
      const m = L.find((m) => m.f === f && m.t === t);
      if (m) return m;
    }
    return (
      L.find((m) => Math.abs(s.b[m.f]) === 1 && !chAtk(s.b, m.t, -s.t)) ||
      L[0] ||
      null
    );
  };
  // un cavalier vers le centre, sur une case libre que l’adversaire n’attaque pas
  const cavalier = () => {
    const s = S(),
      d = (t) => Math.abs((t & 7) - 3.5) + Math.abs((t >> 3) - 3.5),
      L = chLegal(s).filter(
        (m) => Math.abs(s.b[m.f]) === 2 && !s.b[m.t] && !chAtk(s.b, m.t, -s.t),
      );
    return L.sort((a, b) => d(a.t) - d(b.t))[0] || null;
  };
  TJ.ajouter("chess", {
    pause: !0,
    ecran: () =>
      cur === "chess" &&
      monTour() &&
      !CH.pr &&
      G().mv.length <= 1 &&
      !!q("#chg .chb"),
    garde: () => cur === "chess" && !!G() && !!q("#chg"),
    etapes: [
      {
        sel: "#chg .chbw",
        t: "Bienvenue aux <b>échecs</b> ! Pour gagner, mets le roi adverse <b>échec et mat</b> : il ne peut plus s’échapper.",
      },
      {
        sel: "#chg .chbw ~ .chpl",
        pre() {
          this.t = `Tu joues les <b>${G().me > 0 ? "blancs" : "noirs"}</b>, en bas. Les blancs commencent toujours.`;
        },
      },
      {
        sel: "#chg .chbw",
        skip: () => !monTour() || !(c1 = pion()),
        pre: () => (n0 = G().mv.length),
        geste: "toucher",
        cible: () => cas(c1.f),
        until: () => !G() || CH.sel === c1.f || G().mv.length > n0,
        t: "Touche ce <b>pion</b> : les cases où il peut aller s’allument.",
      },
      {
        sel: "#chg .chbw",
        skip: () => !c1 || !G() || G().mv.length > n0,
        geste: "toucher",
        cible: () => cas(CH.sel === c1.f ? c1.t : c1.f),
        until: () => !G() || G().mv.length > n0,
        t: "Touche une case <b>allumée</b> : ton pion avance.",
      },
      {
        play: 1,
        sel: "#chg .chbw",
        skip: () => monTour(),
        pre() {
          this.t = `Le ${chOpp(G()).n} réfléchit…`;
        },
        until: () => !G() || !!chRes(G()) || monTour(),
      },
      {
        sel: "#chmv",
        skip: () => !q("#chmv .chmv"),
        t: "Les coups joués s’inscrivent ici.",
      },
      {
        sel: "#chg .chbw",
        skip: () => !monTour() || !(c2 = cavalier()),
        pre: () => (n0 = G().mv.length),
        trajet: () => {
          const a = cas(c2.f),
            b = cas(c2.t);
          return a && b ? [a, b] : null;
        },
        until: () => !G() || G().mv.length > n0,
        t: "Tu peux aussi <b>glisser</b> une pièce. Le <b>cavalier</b> saute en forme de L !",
      },
      {
        sel: "#chg .cha",
        t: "Ici : <b>retourner</b> l’échiquier, <b>reprendre</b> un coup ou abandonner.",
      },
      {
        t: "Protège ton roi et prends les pièces adverses. Bonne partie 🌿",
        btn: "C’est parti",
        end: 1,
      },
    ],
  });
})();
