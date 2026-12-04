/* Tutoriel de HoHo (voir shared/ui/tutoriels-jeux.js) : seulement contre les bots (histoire ou partie solo),
   jamais en ligne. La main fait jouer une carte (ou piocher si rien ne va) ; les bots sont figés pendant les
   explications (pause silencieuse). En mode histoire, Zeni reçoit le joueur près du poêle : il parle à la 1re personne. */
(() => {
  const q = (s) => document.querySelector(s);
  const G = () =>
    typeof UN !== "undefined" && UN.scr === "game" && UN.loc && UN.g
      ? UN.g
      : null;
  const histoire = () => !!G() && G().sty !== undefined;
  const monTour = () => {
    const g = G();
    return !!g && g.st === "play" && g.t === UN.me && !g.S[UN.me].b;
  };
  const calme = () =>
    !(UN.dealT && Date.now() < UN.dealT) && !(UN.hit && Date.now() < UN.hit.u);
  // partie visible d’une carte de la main (elles se chevauchent)
  const carte = (i) => {
    const e = q(`#unh .ucd[data-v="${i}"]`);
    if (!e) return null;
    const r = e.getBoundingClientRect(),
      n = e.nextElementSibling,
      d = n ? Math.min(r.right, n.getBoundingClientRect().left) : r.right;
    return r.width ? [(r.left + d) / 2, r.top + r.height * 0.55] : null;
  };
  const centre = (e) => {
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null;
  };
  // carte conseillée : un chiffre plutôt qu’une carte spéciale, un joker en dernier
  const jouable = () => {
    const g = G(),
      h = g.H[UN.me],
      p = (c) => (c[0] === "k" ? 2 : /\d/.test(c[1]) ? 0 : 1);
    let k = -1;
    h.forEach((c, i) => {
      if (
        (!g.dr || i === h.length - 1) &&
        unOk(g, c) &&
        (k < 0 || p(c) < p(h[k]))
      )
        k = i;
    });
    return k;
  };
  // couleur conseillée après un joker : celle qu’on a le plus en main
  const couleur = () => {
    const n = { r: 0, y: 0, g: 0, b: 0 };
    G().H[UN.me].forEach((c) => c[0] !== "k" && n[c[0]]++);
    return UNCL.reduce((a, b) => (n[b] > n[a] ? b : a), "r");
  };
  let k = -1,
    x0 = 0,
    e0 = "";
  const etat = () => {
    const g = G();
    return g
      ? g.X.length + ":" + g.H[UN.me].length + ":" + g.t + ":" + g.dr
      : "";
  };
  TJ.ajouter("hoho", {
    pause: !0,
    ecran: () =>
      cur === "hoho" &&
      monTour() &&
      calme() &&
      G().X.length <= 4 &&
      UN.pk < 0 &&
      G().H[UN.me].length >= 3 &&
      !!q("#unh .ucd"),
    garde: () => cur === "hoho" && !!G() && G().st === "play" && !!q("#ung"),
    etapes: [
      {
        sel: "#ung .unme",
        pre() {
          this.t = histoire()
            ? "Viens, installe-toi près du poêle ! À <b>HoHo</b>, le premier qui pose toutes ses cartes gagne. Je t’explique."
            : "Bienvenue à <b>HoHo</b> ! Le premier qui pose toutes ses cartes gagne.";
        },
      },
      {
        sel: "#ung .untop",
        t: "Pose une carte de la même <b>couleur</b> ou du même <b>chiffre</b> que celle du dessus.",
      },
      {
        sel: "#ung .unme",
        skip: () => !monTour() || (k = jouable()) < 0,
        pre: () => (x0 = G().X.length),
        geste: "toucher",
        cible: () => carte(k),
        until: () => !G() || G().X.length > x0 || UN.pk >= 0,
        t: "Celle-ci va ! Touche-la pour la jouer.",
      },
      {
        sel: "#ung .unpk .unpc",
        skip: () => !(UN.pk >= 0),
        geste: "toucher",
        cible: () => centre(q(`#ung .unpc [data-v="${couleur()}"]`)),
        until: () => UN.pk < 0,
        t: "Un <b>joker</b> ! Choisis la couleur qui suivra : celle que tu as le plus.",
      },
      {
        sel: "#ung .unk",
        skip: () => k >= 0 || !monTour() || G().dr,
        pre: () => (e0 = etat()),
        geste: "toucher",
        until: () => !G() || etat() !== e0,
        t: "Aucune carte ne va : touche la <b>pioche</b>.",
      },
      {
        sel: "#ung .unme",
        skip: () => k >= 0 || !monTour() || !G().dr,
        pre: () => ((x0 = G().X.length), (e0 = etat())),
        geste: "toucher",
        cible: () => carte(G().H[UN.me].length - 1),
        until: () => !G() || etat() !== e0 || UN.pk >= 0,
        t: "Elle va ! Touche-la pour la jouer.",
      },
      {
        sel: "#ung .unpk .unpc",
        skip: () => !(UN.pk >= 0),
        geste: "toucher",
        cible: () => centre(q(`#ung .unpc [data-v="${couleur()}"]`)),
        until: () => UN.pk < 0,
        t: "Choisis la couleur qui suivra.",
      },
      {
        sel: "#ung .unop",
        pre() {
          const g = G(),
            c = unTop(g)[1],
            n = esc(unNmD(g, (UN.me + 1) % g.S.length)),
            E = {
              d: `Ton <b>+2</b> fait piocher 2 cartes à ${n}, qui passe son tour : tu rejoues !`,
              f: `Ton <b>+4</b> fait piocher 4 cartes à ${n}, qui passe son tour : tu rejoues !`,
              s: `Ta carte <b>passe</b> fait sauter le tour de ${n} : tu rejoues !`,
              v: `À deux, le <b>sens inversé</b> te fait rejouer !`,
            };
          this.t = monTour()
            ? E[c] || "Tu rejoues !"
            : histoire()
              ? "Chacun joue à son tour, et leurs cartes restent cachées. Regarde-les faire !"
              : "Les autres jouent chacun leur tour. Leurs cartes restent cachées.";
        },
      },
      {
        play: 1,
        sel: "#ung",
        skip: () => monTour(),
        until: () => !G() || G().st !== "play" || (monTour() && calme()),
        t: "À eux de jouer…",
      },
      { sel: "#ung .unk", t: "Aucune carte ne va ? Touche la <b>pioche</b>." },
      {
        sel: "#ung .unhoho",
        t: "Plus que <b>2 cartes</b> ? Touche <b>HoHo !</b> avant de jouer. Si tu oublies, tu pioches 2 cartes !",
      },
      {
        sel: "#unh",
        t: "Les cartes spéciales : <b>passe</b> ton tour, <b>sens inversé</b>, <b>+2</b>, et le <b>joker</b> qui change la couleur.",
      },
      {
        pre() {
          this.t = histoire()
            ? "À toi de jouer ! Je compte sur toi 🌿"
            : "À toi de jouer ! Bonne partie 🌿";
        },
        btn: "C’est parti",
        end: 1,
      },
    ],
  });
})();
