/* Tutoriel du Solitaire (voir shared/ui/tutoriels-jeux.js) : au début d’une donne (niveaux ou mode rapide).
   La main touche une carte qui peut bouger (même conseil que l’ampoule, sans dépenser de bulle), puis la pioche.
   #sotz = cadre invisible posé sur une zone du plateau (piles du haut, colonnes, pioche) pour la mettre en valeur. */
(() => {
  const q = (s) => document.querySelector(s);
  const G = () =>
    typeof SL !== "undefined" && SL.g && !SL.done && q("#sob") ? SL.g : null;
  const centre = (e) => {
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null;
  };
  // une carte : la main se pose sur sa partie visible (le haut, quand d’autres cartes la recouvrent)
  const carte = (c) => {
    const e = SL.el && SL.el[c];
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return r.width
      ? [
          r.left + r.width / 2,
          r.top + Math.min(r.height / 2, Math.max(12, r.height * 0.14)),
        ]
      : null;
  };
  const zone = (k) => {
    const b = q("#sob");
    if (!b) return;
    let z = q("#sotz");
    z ||
      ((z = document.createElement("span")), (z.id = "sotz"), b.appendChild(z));
    const L = [
        ...b.querySelectorAll(
          k === "f"
            ? ".sfnd"
            : k === "p"
              ? '.sslot[data-z="0"],.sslot[data-z="1"]'
              : ".stab",
        ),
      ]
        .map((e) => e.getBoundingClientRect())
        .concat(
          k === "p"
            ? [...b.querySelectorAll(".scd")]
                .filter((e) => {
                  const l = SL.pos && SL.pos[e.dataset.c];
                  return l && (l.l.a === "s" || l.l.a === "w");
                })
                .map((e) => e.getBoundingClientRect())
            : [],
        ),
      o = b.getBoundingClientRect();
    if (!L.length) return;
    const x = Math.min(...L.map((r) => r.left)),
      y = Math.min(...L.map((r) => r.top)),
      w = Math.max(...L.map((r) => r.right)) - x,
      h = k === "t" ? o.bottom - y : Math.max(...L.map((r) => r.bottom)) - y;
    z.style.cssText = `position:absolute;pointer-events:none;border-radius:10px;left:${x - o.left}px;top:${y - o.top}px;width:${w}px;height:${h}px`;
  };
  const sansZone = () => {
    const z = q("#sotz");
    z && z.remove();
  };
  let h = null,
    m0 = 0,
    e0 = "";
  const etat = () => {
    const g = G();
    return g ? g.S.length + ":" + g.W.length + ":" + g.mv : "";
  };
  TJ.ajouter("solitaire", {
    pause: !0,
    ecran: () =>
      cur === "solitaire" &&
      !!G() &&
      G().mv === 0 &&
      !SL.busy &&
      !!q("#sob .scd"),
    garde: () => cur === "solitaire" && !!G(),
    etapes: [
      {
        sel: "#sob",
        t: "Bienvenue au <b>Solitaire</b> ! Range toutes les cartes par couleur, de l’as au roi.",
      },
      {
        sel: "#sotz",
        pre: () => zone("f"),
        t: "En haut, <b>4 piles</b>, une par couleur : on y monte les cartes de l’<b>as</b> au <b>roi</b>.",
      },
      {
        sel: "#sotz",
        pre: () => zone("t"),
        t: "En bas, empile les cartes en <b>descendant</b>, en alternant <b>rouge</b> et <b>noir</b>.",
      },
      {
        sel: "#sob",
        skip: () => {
          try {
            h = soHintFind();
          } catch (e) {
            h = null;
          }
          return !h || h.c < 0;
        },
        pre: () => {
          sansZone();
          m0 = G().mv;
          SL.hint = h;
          soLay();
        },
        geste: "toucher",
        cible: () => carte(h.c),
        until: () => !G() || G().mv > m0,
        t: "Touche cette carte : elle va <b>toute seule</b> à sa place.",
      },
      {
        sel: "#sotz",
        skip: () => !G() || !G().S.length,
        pre: () => {
          zone("p");
          e0 = etat();
        },
        geste: "toucher",
        cible: () => centre(q("#sob .sstk")),
        until: () => !G() || etat() !== e0,
        t: "Touche la <b>pioche</b> : une carte se retourne.",
      },
      {
        sel: "#sotz",
        skip: () => !G() || !G().W.length,
        pre: () => zone("p"),
        t: "Elle se joue comme les autres : touche-la si elle peut aller quelque part.",
      },
      {
        sel: "#sog .hintb",
        pre: sansZone,
        t: "Bloqué ? L’<b>ampoule</b> te montre un coup (5 🫧).",
      },
      {
        sel: '#sog [data-a="soUndo"]',
        t: "<b>Annuler</b> revient en arrière, autant que tu veux.",
      },
      {
        pre: sansZone,
        t: "Toutes les donnes ont une solution. Bonne partie 🌿",
        btn: "C’est parti",
        end: 1,
      },
    ],
  });
})();
