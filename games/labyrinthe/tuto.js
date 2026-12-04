/* Tutoriel du Labyrinthe (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const cerf = () => {
    try {
      return !daily && isX("maze", lv);
    } catch (e) {
      return !1;
    }
  };
  // case du renard = dernier point du sentier tracé
  const ici = (M) => {
    const p = ((q("#mzt") || {}).getAttribute && q("#mzt").getAttribute("points")) || "",
      z = p.trim().split(" ").pop().split(",").map(Number);
    return z.length === 2 && !isNaN(z[0]) ? ((z[1] - 5) / 10) * M.W + (z[0] - 5) / 10 : M.s;
  };
  let M = null,
    P = [],
    n = 0;
  const preparer = () => {
    try {
      M = mzBuild(lv);
      const s = ici(M);
      P = [s, ...(mzPath(M, s, M.e, M.W * M.H) || [])];
    } catch (e) {
      P = [];
    }
    // jusqu'au deuxième virage, 3 à 8 cases
    let v = 0;
    n = Math.min(P.length - 1, 8);
    for (let i = 2; i < P.length && i <= 8; i++)
      if (P[i] - P[i - 1] !== P[i - 1] - P[i - 2] && ++v === 2) {
        n = Math.max(3, i - 1);
        break;
      }
    n = Math.min(n, P.length - 1);
  };
  const ecr = (c) => {
    const r = q("#mzb").getBoundingClientRect(),
      f = r.width / (10 * M.W);
    return [r.left + ((c % M.W) * 10 + 5) * f, r.top + (((c / M.W) | 0) * 10 + 5) * f];
  };
  TJ.ajouter("maze", {
    ecran: () => cur === "maze" && playing && !!q("#mzb #mzf"),
    garde: () => cur === "maze" && !!q("#mzb"),
    etapes: [
      {
        sel: "#mzb",
        pre() {
          this.t = cerf()
            ? "Bienvenue dans le <b>Labyrinthe</b> ! Aide le <b>cerf</b> à rentrer au pôle Nord, l’étoile."
            : "Bienvenue dans le <b>Labyrinthe</b> ! Ramène le <b>renard</b> jusqu’à son terrier, la porte dorée.";
        },
        t: "",
      },
      {
        skip: () => (preparer(), n < 1),
        sel: "#mzb",
        trajet: () => P.slice(0, n + 1).map(ecr),
        until: () => M && P.indexOf(ici(M)) >= n,
        pre() {
          this.t = `Pose ton doigt sur le ${cerf() ? "cerf" : "renard"} et glisse le long du sentier, comme la main.`;
        },
        t: "",
      },
      { sel: ".mz-k", skip: () => !q(".mz-k"), t: "Tu peux aussi le guider avec ces <b>flèches</b>." },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "Perdu ? L’<b>ampoule</b> éclaire le chemin un instant.",
      },
      {
        pre() {
          this.t = `Continue jusqu’${cerf() ? "à l’étoile" : "au terrier"}. Bonne balade 🌿`;
        },
        t: "",
        btn: "C’est parti",
        end: 1,
      },
    ],
  });
})();
