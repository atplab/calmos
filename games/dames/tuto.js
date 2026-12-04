/* Tutoriel des Dames (voir shared/ui/tutoriels-jeux.js) : contre l’ordinateur seulement.
   La main fait avancer un pion (toucher le pion, puis la case marquée), puis fait faire une prise
   si l’ordinateur en laisse une. L’ordinateur est figé pendant les explications (pause silencieuse). */
(() => {
  const q = (s) => document.querySelector(s);
  const G = () =>
    window.DM && DM.scr === "game" && DM.g && DM.g.k === "ai" ? DM.g : null;
  const S = () => DMT.dmReplay(G().mv).S;
  const fini = () => !!q("#dmg .chend");
  const monTour = () => !!G() && !fini() && S().t === G().me && !DM.think;
  const centre = (e) => {
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null;
  };
  const cas = (i) => centre(q(`#dmg .chs[data-v="${i}"]`));
  let c = null,
    n0 = 0;
  // coup conseillé : une prise s’il y en a (obligatoire), sinon un pion qui ne se fait pas prendre tout de suite
  const coup = () => {
    const s = S(),
      L = DMT.dmGen(s),
      fin = (m) => m.path[m.path.length - 1],
      sur = (m) =>
        !DMT.dmGen(DMT.dmMk(s, m)).some((x) => x.cap.includes(fin(m))),
      mil = (m) => Math.abs((fin(m) & 7) - 3.5),
      A = L.filter(sur).sort(
        (a, b) => b.cap.length - a.cap.length || mil(a) - mil(b),
      );
    return A[0] || L[0] || null;
  };
  // la main : sur le pion tant qu’il n’est pas choisi, puis sur la prochaine case du trajet
  const vise = () => cas(DM.sel === c.f ? c.path[DM.seq.length] : c.f);
  const jouer = (t1, t2, prise) => [
    {
      sel: "#dmg .chbw",
      skip: () => !monTour() || !(c = coup()) || !!c.cap.length !== prise,
      pre: () => (n0 = G().mv.length),
      geste: "toucher",
      cible: () => cas(c.f),
      until: () => !G() || DM.sel === c.f || G().mv.length > n0,
      t: t1,
    },
    {
      sel: "#dmg .chbw",
      skip: () => !c || !G() || G().mv.length > n0 || !!c.cap.length !== prise,
      geste: "toucher",
      cible: vise,
      until: () => !G() || G().mv.length > n0,
      t: t2,
    },
  ];
  TJ.ajouter("draughts", {
    pause: !0,
    ecran: () =>
      cur === "draughts" && monTour() && G().mv.length <= 1 && !!q("#dmg .chb"),
    garde: () => cur === "draughts" && !!G() && !!q("#dmg"),
    etapes: [
      {
        sel: "#dmg .chbw",
        t: "Bienvenue aux <b>dames</b> ! Pour gagner, prends toutes les pièces adverses, ou bloque-les.",
      },
      ...jouer(
        "Touche ce <b>pion</b> : il avance d’une case en diagonale, vers l’avant.",
        "Touche la case marquée pour le jouer.",
        !1,
      ),
      {
        play: 1,
        sel: "#dmg .chbw",
        skip: () => monTour(),
        pre() {
          this.t = `Le ${CHLV[Math.max(0, Math.min(2, (G().lv | 0) - 1))].n} réfléchit…`;
        },
        until: () => !G() || fini() || monTour(),
      },
      {
        sel: "#dmg .chbw",
        t: "Saute par-dessus un pion adverse pour le <b>prendre</b>. Attention : si tu peux prendre, tu <b>dois</b> le faire !",
      },
      ...jouer(
        "Une prise ! Touche ton pion…",
        "… puis la case juste derrière le pion adverse.",
        !0,
      ),
      {
        sel: "#dmg .chbw",
        t: "Un pion qui arrive au bout du damier devient une <b>dame</b> : elle file sur toute la diagonale.",
      },
      {
        sel: "#dmg .cha",
        t: "Ici : <b>retourner</b> le damier, <b>reprendre</b> un coup ou abandonner.",
      },
      {
        t: "Garde tes pions groupés : un pion isolé se fait vite prendre. Bonne partie 🌿",
        btn: "C’est parti",
        end: 1,
      },
    ],
  });
})();
