/* Tutoriel des Crabes farceurs (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const T = () => (window.ZCTU && ZCTU()) || null;
  // un farceur à taper (pas l'oursin, le sablier ni le flocon), sorti de son trou
  const crabe = () => {
    const t = T(),
      c = q("#zcc");
    if (!t || !c || !t.S.HO) return null;
    const e = t.S.E.find((e) => "chgsp".includes(e.k) && e.st !== "down" && e.up > 0.5);
    if (!e) return null;
    const o = t.S.HO[e.h],
      r = c.getBoundingClientRect();
    return [r.left + o.x * t.pk, r.top + (o.y - o.sz * 0.7) * t.pk];
  };
  const centre = () => {
    const r = q("#zcc").getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  let n0 = 0;
  TJ.ajouter("crabes", {
    pause: !0,
    ecran: () => cur === "crabes" && !!q("#zcc") && !!T() && T().S.state === "ready",
    garde: () => cur === "crabes" && !!q("#zcc"),
    etapes: [
      {
        sel: "#zcc",
        t: "Bienvenue chez les <b>Crabes farceurs</b> ! Tape les crabes qui sortent de leurs trous.",
      },
      {
        sel: "#zcc",
        t: "Mais ne tape jamais l’<b>oursin</b> : il pique ! Laisse-le replonger.",
      },
      {
        play: 1,
        sel: "#zcc",
        geste: "toucher",
        cible: centre,
        until: () => T().S.state === "play",
        t: "Touche l’écran pour <b>commencer</b>.",
      },
      {
        play: 1,
        sel: "#zcc",
        geste: "toucher",
        pre: () => (n0 = T().S.cnt || 0),
        cible: crabe,
        until: () => (T().S.cnt || 0) > n0,
        t: "Un crabe sort : <b>tape-le</b> vite, là où est la main !",
      },
      {
        sel: "#zcsc",
        t: "Atteins l’<b>objectif</b> de crabes avant la fin du chrono.",
      },
      { t: "Sois vif ! Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
