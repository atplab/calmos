/* Tutoriel de HoHo (voir shared/ui/guide.js) : seulement contre les bots (histoire ou partie solo), jamais en ligne.
   Un tour : jouer une carte (ou piocher si rien ne va). Le reste s’explique quand il se présente. */
(() => {
  const q = (s) => document.querySelector(s);
  const G = () => (typeof UN !== "undefined" && UN.scr === "game" && UN.loc && UN.g ? UN.g : null);
  const main = () => G().H[UN.me];
  const calme = () => !(UN.dealT && Date.now() < UN.dealT) && !(UN.hit && Date.now() < UN.hit.u);
  const monTour = () => !!G() && G().st === "play" && G().t === UN.me && !G().S[UN.me].b && calme();
  // partie visible d’une carte de la main (elles se chevauchent)
  const carte = (i) => {
    const e = q(`#unh .ucd[data-v="${i}"]`);
    if (!e) return null;
    const r = e.getBoundingClientRect(),
      n = e.nextElementSibling,
      d = n ? Math.min(r.right, n.getBoundingClientRect().left) : r.right;
    return r.width ? [(r.left + d) / 2, r.top + r.height * 0.55] : null;
  };
  // carte conseillée : un chiffre plutôt qu’une carte spéciale, un joker en dernier
  const jouable = () => {
    const g = G(),
      h = main(),
      p = (c) => (c[0] === "k" ? 2 : /\d/.test(c[1]) ? 0 : 1);
    let k = -1;
    h.forEach((c, i) => {
      if ((!g.dr || i === h.length - 1) && unOk(g, c) && (k < 0 || p(c) < p(h[k]))) k = i;
    });
    return k;
  };
  // couleur conseillée après un joker : celle qu’on a le plus en main
  const couleur = () => {
    const n = { r: 0, y: 0, g: 0, b: 0 };
    main().forEach((c) => c[0] !== "k" && n[c[0]]++);
    return UNCL.reduce((a, b) => (n[b] > n[a] ? b : a), "r");
  };
  let x0 = 0;
  TJ.ajouter("hoho", {
    ecran: () => cur === "hoho" && monTour() && UN.pk < 0 && main().length >= 3 && !!q("#unh .ucd"),
    garde: () => cur === "hoho" && !!G() && G().st === "play" && !!q("#ung"),
    evite: ["#unh", "#ung .untop", "#ung .unk"],
    etapes: [
      {
        avant: () => (x0 = G().X.length),
        t: () =>
          UN.pk >= 0
            ? "Un joker ! Choisis <b>la couleur</b> qui suit."
            : jouable() >= 0
              ? G().dr
                ? "Celle-ci va ! <b>Joue-la</b>."
                : "Même <b>couleur</b> ou même <b>chiffre</b> : joue celle-ci."
              : "Rien ne va ? Touche la <b>pioche</b>.",
        cible: () => (!monTour() ? null : UN.pk >= 0 ? GUIDE.milieu(`#ung .unpc [data-v="${couleur()}"]`) : jouable() >= 0 ? carte(jouable()) : GUIDE.milieu("#ung .unk")),
        jusqua: () => UN.pk < 0 && (G().X.length > x0 || G().t !== UN.me),
      },
    ],
    fin: "Pose toutes tes cartes <b>avant les autres</b> !",
    aides: [
      { id: "hoho", si: () => monTour() && main().length === 2 && jouable() >= 0, t: "Plus que 2 cartes : touche <b>HoHo !</b> avant de jouer.", sel: "#ung .unhoho" },
      { id: "pioche", si: () => monTour() && !G().dr && UN.pk < 0 && jouable() < 0, t: "Rien ne va ? Touche la <b>pioche</b>.", sel: "#ung .unk" },
      { id: "special", si: (r) => monTour() && r > 1.5 && main().some((c) => c[0] !== "k" && !/\d/.test(c[1])), t: "Tes cartes spéciales font <b>piocher</b> ou <b>passer</b> les autres." },
    ],
  });
})();
