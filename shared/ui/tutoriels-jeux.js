(() => {
  /* ===== Tutoriels des jeux =====
     Chaque jeu déclare son tutoriel dans games/<jeu>/tuto.js :
       TJ.ajouter(id, { ecran: () => vrai quand l'écran de jeu est affiché, garde?: () => faux = abandon,
                        etapes: [ { v?: version de la mécanique (1 par défaut), sel?, hole?, t, geste?,
                                    until?, click?, pre?, skip?, btn?, end? } ] });
     geste : "toucher" | "maintenir" | "glisser-g" | "glisser-d" | "glisser-h" | "glisser-b" | "balayer".
     trajet : () => [[x, y], …] points de l'écran : la main suit ce chemin exact (tracer un fil, glisser sur une ligne…).
     cible : () => [x, y] = main posée sur un point de l'écran qui bouge (un ennemi, un crabe…).
     okPos : () => [x, y] = où faire apparaître l'éclat de réussite (sinon sous le doigt ou au bout du geste).
     pause : true dans TJ.ajouter = jeu en temps réel figé pendant les explications (pause silencieuse).
     bloque : 1 = jeu bloqué même pendant une étape qui attend (until) un événement du jeu.
     Première fois : toutes les étapes (premier niveau guidé). Nouvelle mécanique : ajouter des étapes
     avec v plus grand ; le joueur qui a déjà vu le tutoriel ne voit que celles-là, avec un badge « Nouveau ! ».
     pc : texte de l'étape sur ordinateur (souris et clavier), à la place de t.
     Bouton « Passer le tutoriel » toujours là ; « Revoir le tutoriel » dans la fiche Règles du jeu. */
  const T = {},
    K = "tj:",
    q = (s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length) || null;
  const vu = (id) => +st.get(K + id, 0) || 0;
  const ver = (d) => Math.max(1, ...d.etapes.map((e) => e.v || 1));
  let actif = null;
  function lancer(id) {
    const d = T[id];
    if (!d || !window.TU || TU.busy()) return !1;
    const s = vu(id),
      v = ver(d);
    let L = d.etapes.filter((e) => (e.v || 1) > s);
    if (!L.length) return !1;
    if (s > 0) L = L.map((e, i) => (i ? e : { ...e, nouveau: 1 }));
    actif = id;
    TU.run(L, {
      skip: "Passer le tutoriel",
      pause: !!d.pause,
      garde: () => {
        try {
          return d.garde ? d.garde() : d.ecran();
        } catch (e) {
          return !1;
        }
      },
      fin: (why) => {
        actif = null;
        why !== "abandon" && st.set(K + id, v);
      },
    });
    return !0;
  }
  const occupe = () => !!document.querySelector("#tuo,#tuc,.rlo,#apm,#sfr,.cmqp,#famlock");
  setInterval(() => {
    if (actif || occupe() || (window.TU && TU.busy())) return;
    for (const id in T) {
      if (vu(id) >= ver(T[id])) continue;
      let ok = !1;
      try {
        ok = T[id].ecran();
      } catch (e) {}
      if (ok && lancer(id)) return;
    }
  }, 700);
  window.TJ = {
    ajouter: (id, d) => (T[id] = d),
    lancer,
    vu,
    // -1 = demandé depuis « Revoir le tutoriel » (0 = jamais vu, qu'un jeu peut vouloir distinguer)
    revoir: (id) => st.set(K + id, -1),
    a: (id) => !!T[id],
  };
  /* « Revoir le tutoriel » dans la fiche des règles */
  try {
    const r0 = window.rulesOpen;
    window.rulesOpen = function (id) {
      const r = r0.apply(this, arguments);
      try {
        if (r && T[id]) {
          const p = document.querySelector(".rlo .rlp");
          const b = document.createElement("button");
          b.className = "rlb tjr";
          b.style.cssText = "margin:14px auto 0;display:flex";
          b.innerHTML = "<span>Revoir le tutoriel</span>"; // le chapeau est dessiné par fenetres-maree.css
          b.onclick = () => {
            TJ.revoir(id);
            let e = !1;
            try {
              e = T[id].ecran();
            } catch (x) {}
            b.textContent = e ? "C’est parti !" : "Il se lancera à ta prochaine partie.";
            setTimeout(() => {
              const x = document.querySelector(".rlo .rlx");
              x && x.click();
            }, e ? 300 : 1100);
          };
          p && p.appendChild(b);
        }
      } catch (e) {}
      return r;
    };
  } catch (e) {}
})();
