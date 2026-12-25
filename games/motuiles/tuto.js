/* Tutoriel de Motuiles (voir shared/ui/guide.js) : contre l’IA seulement (pas en ligne, pas à deux).
   Zeni propose un mot, lettre par lettre ; le joueur peut aussi poser le sien. Le mot est cherché avec les minuteries d’origine (__pzRaw). */
(() => {
  const q = (s) => document.querySelector(s);
  const RW = window.__pzRaw || {},
    sT = RW.sT || setTimeout.bind(window);
  const G = () => (typeof SC !== "undefined" && SC.fid === "ia" && SC.scr === "game" && SC.G.ia ? SC.G.ia : null);
  const moi = (g) => g.p.indexOf("me");
  const monTour = () => !!G() && !G().e && G().t === moi(G());
  let plan = null,
    cle = "",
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
    let L = M.filter((m) => m.pl.every((p) => !p[2]) && m.pl.length <= 5 && m.ev.words.every((w) => !NON.test(w.w)));
    const c = F ? L.filter((m) => m.ev.words.every((w) => F.has(w.w))) : [],
      d = c.filter((m) => m.pl.length >= 3);
    d.length ? (L = d) : c.length && (L = c);
    L.length || (L = M.filter((m) => m.pl.every((p) => !p[2])));
    const m = L[0];
    return m ? { pl: m.pl.map((p) => ({ i: p[0], c: p[1] })), w: m.ev.words[0].w } : { vide: 1 };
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
        for (; !(r = it.next()).done; ) if (performance.now() - t > 8) return void sT(pas, 0);
        plan = choisir(r.value || []);
      };
    sT(pas, 0);
  };
  const pose = (p) => SC.pend.some((e) => e.i === p.i && e.c === p.c),
    /* le joueur a posé une lettre ailleurs : il fait son propre mot */
    libre = () => SC.pend.some((e) => !plan.pl.some((p) => p.i === e.i && p.c === e.c)),
    suivante = () => plan.pl.find((p) => !pose(p)) || null;
  const tuile = (p) => {
    const r = G().r[moi(G())],
      pris = new Set(SC.pend.map((e) => e.k));
    for (let k = 0; k < r.length; k++) if (r[k] === p.c && !pris.has(k)) return k;
    return -1;
  };
  TJ.ajouter("scrabble", {
    ecran: () => cur === "scrabble" && monTour() && !!q("#scg .scrk .sct") && !SC.pend.length && SC.mode !== "swap" && !SC.jk && !(typeof SCD !== "undefined" && SCD && SCD.on),
    garde: () => cur === "scrabble" && !!G() && !!q("#scg"),
    evite: ["#scbw", "#scg .scrk", "#scg .scx5"],
    etapes: [
      {
        // sans dictionnaire au bout de 10 s : on explique sans proposer de mot
        quand: () => (t0 || (t0 = Date.now()), chercher(), plan || (Date.now() - t0 > 1e4 && (plan = { vide: 1 })), !!plan),
        saute: () => ((t0 = 0), !1),
        avant: () => (n0 = G().n),
        t: () =>
          plan.vide
            ? "Pose des lettres pour <b>écrire un mot</b>."
            : libre()
              ? "Ton mot est prêt ? Touche <b>Valider</b>."
              : suivante()
                ? T("Pose <b>{mot}</b> : glisse tes lettres sur le plateau.", { mot: plan.w })
                : "Joli mot ! Touche <b>Valider</b>.",
        trajet: () => {
          if (!plan.pl || libre()) return null;
          const p = suivante();
          if (!p) return [GUIDE.milieu('#scg [data-a="scOk"]')];
          const a = GUIDE.milieu(`#scg .sct[data-a="scr"][data-v="${tuile(p)}"]`),
            b = GUIDE.milieu(`#scbw .scc[data-v="${p.i}"]`);
          return a && b ? [a, b] : null;
        },
        jusqua: () => G().n !== n0 || !monTour(),
      },
    ],
    fin: "Les cases de couleur donnent <b>plus de points</b>.",
    aides: [
      { id: "clavier", si: () => monTour() && typeof Appareil !== "undefined" && Appareil.souris(), t: "Tu peux aussi <b>écrire</b> : clique une case, tape ton mot, puis Entrée." },
      { id: "bloque", si: (r) => monTour() && r > 20 && !SC.pend.length, t: "Pas de mot ? <b>Mélange</b>, échange tes lettres ou passe.", halo: "#scg .scx5" },
      { id: "jumelles", si: (r, d) => monTour() && d > 15 && r > 4 && !!q("#scg .scbb:not([disabled])"), t: "Les <b>jumelles</b> montrent le meilleur mot que tu pouvais jouer.", sel: "#scg .scbb" },
    ],
  });
})();
