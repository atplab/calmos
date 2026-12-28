// Le bateau : la cale est faite de casiers (cale.js), et tout doit y entrer. On pose un meuble où il tient, on le reprend quand on veut ; aucun chrono, aucun échec.
{
  // meubles joués seuls : image, casiers en large et en haut ; f fragile, l très lourd, p pend
  const MB = [["bibliotheque", 2, 2], ["gramophone", 2, 2], ["orgue", 2, 2], ["nlit", 2, 1], ["train", 2, 1], ["velo", 2, 1], ["xylophone", 2, 1], ["xhorloge", 1, 2], ["reverbere", 1, 2], ["phare", 1, 2], ["banc", 3, 1], ["cinema", 3, 2], ["pelote", 1, 1], ["canard", 1, 1], ["photo", 1, 1], ["kaleidoscope", 2, 2], ["olivier", 2, 2], ["telescope", 2, 2], ["hamac", 3, 1],
    ["sablier", 1, 2, "f"], ["nuage", 1, 2, "f"], ["bocal", 1, 1, "f"], ["xsneige", 1, 1, "f"],
    ["coffre", 2, 1, "l"], ["ancre", 1, 2, "l"], ["scaphandre", 2, 2, "l"], ["rocher", 2, 1, "l"],
    ["lampions", 2, 1, "p"], ["lanterne", 1, 1, "p"], ["meduse", 1, 2, "p"], ["montgolfiere", 1, 2, "p"]].map(([i, w, h, t]) => ({ i, w, h, t: t || "" }));
  const COULEURS = ["#f3d3ac", "#c5e2cf", "#f2bfb6", "#d3cbec", "#f3dfa0", "#bcdcea", "#e6cdb6"];
  const REGLES = [
    { n: 0, k: "", nom: "Charger", dit: "Glisse les meubles <b>dans les casiers</b>. Tout doit entrer." },
    { n: 5, k: "f", nom: "Fragile", dit: "Nouveau : <b>rien sur le fragile</b>. Tout le reste est permis." },
    { n: 15, k: "l", nom: "Très lourd", dit: "Nouveau : le <b>très lourd</b> va tout au fond." },
    { n: 25, k: "p", nom: "Ça pend", dit: "Nouveau : les lampes <b>s’accrochent en haut</b>." },
    { n: 35, k: "a", nom: "Premier arrêt", dit: "Nouveau : les <b>drapeaux</b> descendent en premier. Rien d’autre par-dessus." },
    { n: 45, k: "2", nom: "Deux à la fois", dit: "Deux règles ensemble, jamais plus. <b>Prends ton temps.</b>" },
  ];
  const DUOS = ["fl", "fp", "fa", "lp", "la"], ouReg = (n) => REGLES.filter((r) => r.n <= n).at(-1);
  /* ce que Zeni dit la première fois qu'on prend un meuble pas comme les autres, ou qu'on le pose mal */
  const LECON = { p: "Celui-là <b>s’accroche en haut</b> de la cale.", f: "C’est <b>fragile</b> : rien ne va juste au-dessus.", l: "Il est <b>très lourd</b> : tout au fond.", a: "Son <b>drapeau</b> descend en premier : rien d’autre par-dessus.", c: "Ce meuble a un <b>petit carton attaché</b> : ils voyagent ensemble." };
  /* la difficulté = l'effort : combien de gestes en trop fait un joueur simulé (cale.js). 0 facile, 1 normal, 2 corsé */
  const paq = (n) => { const R = ouReg(n), pas = n - R.n; return R.n && pas < 2 ? 0 : palier(n); }, tri = (Z) => (Z.L.sort((a, b) => b.w * b.h - a.w * a.h), Z);
  /* les soixante premiers niveaux, écrits d'avance par outils/cales.mjs (* = un drapeau) */
  const SEULS = [
    "orgue canard kaleidoscope hamac|0000|3|",
    "banc train hamac telescope xhorloge nlit|0000|4|",
    "coffre phare kaleidoscope:0,-1 scaphandre photo sablier|0000|4|",
    "gramophone banc hamac velo:1,-1 nlit olivier xsneige|00000|4|",
    "nuage xylophone hamac:2,-1 banc coffre sablier|00000|3|f",
    "sablier:-1,1 nlit nuage scaphandre:-1,0 xylophone:1,1|00000|3|f",
    "nuage olivier bocal gramophone nlit:0,1 xylophone:1,-1|10002|4|f",
    "gramophone nlit:0,-1 sablier hamac train olivier|10001|4|f",
    "sablier banc:1,-1 coffre gramophone train velo hamac|10000|4|f",
    "nuage train:0,-1 orgue hamac banc velo|10002|4|f",
    "xsneige bibliotheque:2,1 nuage bocal banc:1,1 velo|00000|3|f",
    "sablier phare:-1,1 velo scaphandre xhorloge:-1,1 canard kaleidoscope|00001|4|f",
    "velo coffre:0,1 bocal bibliotheque xhorloge:-1,1 orgue:1,-1|10001|4|f",
    "nuage bocal xhorloge:1,1 train:1,1 banc:2,1 reverbere hamac|11000|4|f",
    "coffre rocher ancre velo banc gramophone:1,2 canard hamac|00000|4|l",
    "rocher:1,1 nuage ancre sablier gramophone kaleidoscope xylophone:1,-1|00000|4|l",
    "rocher:0,1 reverbere kaleidoscope ancre xylophone:1,-1 xhorloge:-1,1|10002|4|l",
    "ancre velo xylophone kaleidoscope:0,-1 sablier rocher orgue|00001|4|l",
    "kaleidoscope:0,2 train ancre hamac coffre sablier|0000|4|l",
    "nlit phare:1,1 scaphandre nuage:-1,0 bibliotheque velo:1,-1|00100|4|l",
    "coffre nlit train:1,1 bibliotheque:2,1 hamac:1,-1 ancre:1,0|00001|4|l",
    "rocher sablier reverbere:-1,1 kaleidoscope photo ancre train:0,-1|10002|4|l",
    "rocher:0,1 kaleidoscope phare:-1,0 reverbere orgue hamac|00100|4|l",
    "ancre rocher hamac:2,-1 scaphandre:1,2 orgue:2,0 photo xsneige|00000|4|l",
    "meduse xhorloge montgolfiere hamac scaphandre:1,-1 telescope velo|00000|4|p",
    "meduse kaleidoscope coffre:0,1 telescope lampions train xylophone xsneige|00000|4|p",
    "lampions meduse xhorloge:1,0 reverbere:-1,1 hamac montgolfiere:-1,0|0000|4|p",
    "lampions nlit xylophone velo meduse xhorloge:-1,0 lanterne|1100|4|p",
    "hamac phare telescope:1,2 xhorloge gramophone coffre meduse|00000|4|p",
    "lampions:0,-1 meduse nlit telescope:1,2 phare:1,1 olivier|00100|4|p",
    "meduse:-1,1 xylophone:0,-1 reverbere:1,0 sablier:-1,1 lampions banc nuage|00001|4|p",
    "montgolfiere meduse:-1,0 nuage:-1,1 reverbere xylophone lanterne gramophone:1,2|11000|4|p",
    "xylophone gramophone montgolfiere nuage velo train:1,-1 hamac:2,-1|10000|4|p",
    "meduse montgolfiere xhorloge:1,1 lampions hamac phare xylophone|0000|4|p",
    "sablier:-1,0 xhorloge:1,1 bibliotheque* hamac*:2,-1 photo reverbere:-1,1 phare|00000|4|",
    "orgue nuage*:-1,1 hamac:1,1 train banc sablier velo*|00000|4|",
    "coffre orgue train* phare nlit:0,-1 bibliotheque sablier*|00100|4|",
    "nuage* xylophone:1,1 sablier olivier*:-1,1 nlit banc velo|10000|4|",
    "telescope phare scaphandre* coffre sablier:1,0 nuage*:-1,1 xylophone|00000|4|",
    "kaleidoscope xylophone*:1,-1 coffre xsneige scaphandre* phare reverbere:1,1|00100|4|",
    "sablier* xhorloge*:1,1 orgue:-1,0 velo train coffre:1,-1 xylophone|00100|4|",
    "xhorloge:1,1 sablier* olivier* banc:2,-1 nuage telescope|10000|4|",
    "phare:-1,0 train*:0,1 olivier hamac xylophone* photo xhorloge|10001|4|",
    "xylophone phare:1,0 xhorloge velo reverbere:1,1 xsneige* sablier*:1,1|0000|4|",
    "scaphandre ancre bocal nuage:1,1 banc olivier:1,2 velo|00000|4|fl",
    "montgolfiere nuage kaleidoscope reverbere:-1,0 scaphandre xsneige|0000|4|pf",
    "sablier hamac velo* nlit:1,1 olivier reverbere* pelote|10002|4|f",
    "ancre meduse reverbere gramophone:2,1 lanterne lampions:1,-1 phare:1,1|10001|4|pl",
    "scaphandre ancre orgue*:2,1 bibliotheque sablier* coffre:0,1|00000|4|l",
    "rocher:1,1 ancre sablier gramophone banc phare:1,1 nuage|10000|4|fl",
    "montgolfiere:-1,1 nuage meduse phare coffre:1,1 xsneige scaphandre:0,2 nlit|00000|4|pf",
    "xsneige xylophone xhorloge:1,1 gramophone* nlit sablier:-1,1 coffre*:1,-1|11000|4|f",
    "ancre montgolfiere sablier meduse:-1,0 nlit phare lanterne reverbere:1,1|10002|4|pl",
    "coffre rocher olivier:2,0 train:0,-1 banc* velo sablier*:-1,1|00000|4|l",
    "coffre bocal xhorloge velo:1,1 scaphandre:1,2 nlit nuage banc|00000|4|fl",
    "lampions hamac sablier nlit:0,1 velo:1,-1 gramophone|20001|4|pf",
    "nuage xhorloge:1,0 kaleidoscope bocal train*:1,-1 nlit* telescope|00001|4|f",
    "lampions:1,-1 reverbere rocher:1,1 ancre sablier nuage:1,0 kaleidoscope|10000|4|pl",
    "ancre rocher coffre xylophone:0,1 train:0,1 banc*:1,-1 kaleidoscope*|00000|4|l"
  ];
  const memoN = {}, memoV = {};
  /* une cale écrite : « meuble:x,y » = un carton attaché là, « meuble* » = un drapeau | le fond | la hauteur | les règles */
  const lis = (t, L0) => { const [ids, sol, H, k] = t.split("|"), L = ids.split(" ").map((s) => { const [n, c] = s.split(":"), id = n.replace("*", ""), o = L0.find((o) => (o.m ? o.m.id : o.i) === id); return o && { ...o, c: c ? c.split(",").map(Number) : null, p: o.t === "p" && k.includes("p"), f: o.t === "f" && k.includes("f"), l: o.t === "l" && k.includes("l"), a: n !== id }; }); return L.every(Boolean) ? { sol: [...sol].map(Number), H: +H, L } : null; };
  /* un niveau joué seul */
  const cree = (n) => {
    if (memoN[n]) return memoN[n]; const R = ouReg(n), rg = REGLES.indexOf(R), pal = paq(n), de = (i) => ({ ...MB.find((m) => m.i === i), p: false, f: false, l: false, a: false });
    if (!n) return (memoN[n] = { sol: [0, 0, 0, 0], H: 3, L: ["bibliotheque", "coffre", "xhorloge", "canard"].map(de), rg, pal });
    if (SEULS[n - 1]) return (memoN[n] = tri({ ...lis(SEULS[n - 1], MB), rg, pal }));
    const K = DUOS[n % 5], L0 = MB.filter((m) => (m.t !== "p" || K.includes("p")) && m.w * m.h < 6 && (K.includes("l") || (m.i !== "ancre" && m.i !== "rocher"))), Z = CALE.trouve(L0, { but: 46 * elan(n, pal), n: [6, 7], cartons: [1, 6], regles: K, H: [4], marche: 1, larg: 5, un: 1 }, hasard(97 + n * 7919), 1500, 12);
    return (memoN[n] = tri({ ...Z, rg, pal }));
  };
  /* la cale d'un déménagement : écrite d'avance (voyage.js), ou cherchée parmi ses meubles */
  const cale = (L0, n, q) => {
    if (q.fixe) { const Z = lis(q.fixe, L0); if (Z) return tri({ ...Z, rg: 0, pal: q.pal }); }
    if (memoV[n]) return memoV[n];
    const but = q.but, facile = but < 12, regles = (q.p ? "p" : "") + (q.f ? "f" : ""), r = hasard(n * 977 + 31), Z = CALE.trouve(L0, { but, n: facile ? [4, 6] : [6, 7], cartons: facile ? [0, 3] : [1, 6], regles, H: facile ? [3, 4] : [4], marche: q.marche || q.pal === 2, larg: but > 60 ? 5 : 0, un: 2 }, r, 1500, 12) || CALE.trouve(L0, { but, n: [3, 7], cartons: [0, 8], regles: "", H: [3, 4], marche: 1, un: 5 }, r, 4000, 12) || CALE.trouve(L0, { but, n: [3, 6], cartons: [0, 5], regles: "", H: [3, 4], marche: 1, un: 4, vide: 1 }, r, 4000, 12);
    if (Z) return (memoV[n] = tri({ ...Z, rg: 0, pal: q.pal }));
    const L = L0.slice(0, 3).map((o) => ({ ...o, c: null, p: false, f: false, l: false, a: false })); return (memoV[n] = tri({ sol: [0, 0, 0, 0, 0], H: 4, L, rg: 0, pal: 0 }));
  };

  const ETIQ = {
    f: '<circle cx="10" cy="10" r="9.500" fill="#fff"/><path d="M6 4.500h8c0 4-1.500 6-3.300 6.300V14H13v1.600H7V14h2.300v-3.200C7.500 10.500 6 8.500 6 4.500z" fill="#d3645f"/><path d="M10.500 4.500l-1 2 1.500 1-1 2" stroke="#fff" stroke-width="1" fill="none"/>',
    l: '<circle cx="10" cy="10" r="9.500" fill="#fff"/><path d="M7.200 7.500h5.600l2 8H5.200z" fill="#3f5268"/><circle cx="10" cy="6" r="2" fill="none" stroke="#3f5268" stroke-width="1.700"/>',
    p: '<circle cx="10" cy="10" r="9.500" fill="#fff"/><path d="M10 3.500v5.500a3 3 0 1 1-3 3" fill="none" stroke="#b67f2c" stroke-width="2.200" stroke-linecap="round"/>',
    a: '<circle cx="10" cy="10" r="9.500" fill="#fff"/><path d="M6.500 4v12.500" stroke="#6b5149" stroke-width="1.800" stroke-linecap="round"/><path d="M7.500 4.500h8l-2 2.700 2 2.800h-8z" fill="#f58d86"/>',
  };
  const etiquette = (o) => ["f", "l", "p", "a"].filter((k) => o[k]).map((k, i) => el(`<svg viewBox="0 0 20 20" width="25" height="25">${ETIQ[k]}</svg>`, "abs rien", `left:${-6 + i * 23}px;top:-8px`));

  let niv = 0, prete = null; const M0 = () => (JEUX.memoire().niv = JEUX.memoire().niv || {}); // le niveau atteint dans chaque jeu joué seul
  JEUX.bateau = {
    nom: "Le bateau", niv: () => (FIL ? FIL.nom || "" : prete ? prete.nom : "Niveau " + (niv + 1)),
    fond: () => eau(["#cfeee6", "#8fd2d6", "#dccb9f"], ["#000", "#000"]),
    /* n : un niveau, ou une cale toute prête { cale, nom, fin(victoire) } */
    va: (n) => ((prete = n && n.cale ? n : null), (niv = prete ? 9 : n ?? M0().bateau ?? 0)),
    jouer() {
      const moi = partie, vit = () => partie === moi, ville = FIL ? (FIL.v < NV ? rangVille(FIL.v) : FIL.v % 4) : niv % 2, Z = FIL ? cale(FIL.meubles(), FIL.v, FIL.charge) : prete ? tri({ ...lis(prete.cale, Object.values(MEUBLES).map((q) => ({ i: q.i, m: q, w: q.cases.w, h: q.cases.h, t: q.cases.t }))), rg: 0, pal: 1 }) : cree(niv), { sol, H, L } = Z, N = sol.length, C = CALE.forme(sol, H), FO = L.map((o) => CALE.cellules(o));
      /* la plus grande case qui laisse une bonne place au quai */
      let M, k, rangs, hq, Y0, quai;
      for (M = 70; M > 36; M--) {
        if (N * M > (N > 4 ? 300 : 272)) continue;
        Y0 = 172 + H * M; quai = Y0 + 46; const zone = S.H - quai - 46;
        for (k = 0.96; k > 0.36; k -= 0.02) { rangs = [[]]; let l = 0; FO.map((f, i) => [f.H * 10 + f.W, i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (l + FO[i].W * M * k > 364) { rangs.push([]); l = 0; } rangs.at(-1).push(i); l += FO[i].W * M * k + 8; }); hq = rangs.reduce((t, r) => t + Math.max(...r.map((i) => FO[i].H)) * M * k + 12, 0); if (hq < zone) break; }
        if (k * M >= Math.min(36, M * 0.66) || M < 46) break;
      }
      const reste = Math.max(0, S.H - quai - 46 - hq); Y0 += reste * 0.3; quai += reste * 0.42; Y0 = Math.min(Y0, quai - 46);
      const X0 = 192 - (N * M) / 2, yz = quai - 42;
      /* la ville au loin, puis le quai ; ils défileront au départ */
      const z = Math.max(1, (S.W + 40) / 1100), im = (n, w, h, st) => `<img alt="" draggable="false" src="${IU(n)}" style="position:absolute;max-width:none;width:${w}px;height:${h}px;${st}">`;
      /* sur un écran large, la côte continue à droite (la même, en miroir) : elle peut défiler elle aussi, sinon le bateau a l'air de rester à quai */
      const loinC = Math.min((S.W + 74) * 0.5, 460), plusC = loinC > 550 * z - S.W / 2 - 6 ? 2 : 1;
      const cote = { el: met(im("port-fond-" + ville, 1100 * z, 720 * z, "left:0;top:0") + (plusC > 1 ? im("port-fond-" + ville, 1100 * z, 720 * z, `left:${1100 * z - 1}px;top:0;transform:scaleX(-1)`) : "") + `<div class="abs" style="left:0;top:-300px;width:${plusC * 100}%;height:302px;background:${["#cfeee6", "#d2ede5", "#c2eae0", "#b9a6e6"][ville]}"></div><div class="abs" style="left:0;top:${720 * z - 2}px;width:${1100 * z * plusC}px;height:600px;background:${["#dcc795", "#e6c3a8", "#d1d1b5"][ville]}"></div>`, "abs rien", `left:${192 - 550 * z}px;top:${quai - 462 * z}px;width:${1100 * z}px;height:0`), w: 0, h: 0 };
      // le soir tombe pendant le voyage : ces voiles existent dès le début, seule leur transparence change
      const soir = met("", "abs rien", `${PLEIN()}opacity:0;background:linear-gradient(rgba(74,74,150,.72) 20%,rgba(150,96,150,.5) 62%,rgba(226,140,120,.42))`);
      const sous = met("", "abs rien", `left:${X0}px;top:${quai - 4}px;width:${N * M}px;height:18px;border-radius:50%;background:radial-gradient(closest-side,rgba(70,40,50,.42),rgba(70,40,50,0))`);
      const LQ = FIL ? 192 + S.W / 2 + 60 : 192 + 550 * z, bois = { el: met(im("port-quai-" + ville, 1100 * z, 400 * z, "left:0;top:0") + `<div class="abs" style="left:0;top:${400 * z - 2}px;width:${1100 * z}px;height:400px;background:${["#cdb888", "#d9b196", "#dddcca", "#d7ccdd"][ville]}"></div><div class="abs" style="right:0;top:0;width:9px;height:1000px;background:rgba(94,62,52,.3)"></div>`, "abs rien", `left:${192 - 550 * z}px;top:${quai}px;width:${LQ - 192 + 550 * z}px;height:${S.H + 200}px;overflow:hidden;border-radius:0 12px 0 0`), w: 0, h: 0 };
      const vue = met("", "pose", "width:0;height:0"), B = { el: vue, w: 0, h: 0 }; pose(B, 192, Y0);
      const coque = el("", "abs rien", `left:${X0 - 192}px;top:0;width:0;height:0`); coque.append(QUAI.bateau(sol, H, M, ville, Y0 - H * M > 200)); vue.append(coque);
      const cap = vue.appendChild(el(img(FIL ? FIL.D.h.i : "pieuvre") + (FIL ? suite(FIL.D, 54) : ""), "abs rien", `width:${FIL && FIL.D.h.i === "hippo" ? 32 : 58}px;left:${X0 - 192 + N * M - 58}px;top:${-H * M - 58}px;transform-origin:50% 100%`)); if (FIL) cap.dataset.hote = 1;
      const penombre = met("", "abs rien", `${PLEIN()}opacity:0;z-index:45;background:linear-gradient(rgba(70,50,110,.1),rgba(38,34,96,.34))`);

      const O = L.map((m, i) => {
        const F = FO[i], w = F.W * M, h = F.H * M, e = met('<div class="corps"></div>', "pose", `width:${w}px;height:${h}px;cursor:grab;z-index:20;touch-action:none`), c = e.firstChild; c.append(QUAI.caisse(m, M, m.f ? "#cdeaf0" : m.l ? "#b9c3d0" : m.p ? "#f8dfa4" : COULEURS[i % 7]));
        const r = m.m ? m.m.w / m.m.ht : T[m.i], rw = m.w * M, rh = m.h * M, bw = rw - M * 0.24, bh = rh - M * 0.24, iw = Math.min(bw, bh * r), x0 = F.dx * M, y0 = (F.H - F.dy - m.h) * M;
        c.append(el(m.m ? JEUX.voyage.dessin(m.m.id) : img(m.i), "abs rien", `width:${iw}px;height:${iw / r}px;left:${x0 + (rw - iw) / 2}px;top:${y0 + (m.p ? M * 0.12 : rh - M * 0.13 - iw / r)}px`)); if (m.m) c.lastChild.dataset.obj = m.m.id; c.append(...etiquette(m));
        e.dataset.o = i; const o = Object.assign({ el: e, n: i, pos: null, P: CALE.poses(C, m) }, m, { F, w, h, mw: m.w, mh: m.h }); return o;
      });
      let yy = quai + 36;
      for (const r of rangs.map((r) => r.map((i) => O[i]))) { const hr = Math.max(...r.map((o) => o.h)) * k, lr = r.reduce((t, o) => t + o.w * k + 8, -8); let x = 192 - lr / 2; yy += hr; for (const o of r) { o.qx = x + (o.w * k) / 2; o.qy = yy; x += o.w * k + 8; pose(o, o.qx, o.qy, k); } yy += 12; }

      const pil = met(`<img class="av" alt="" src="${IU(FIL ? FIL.D.h.i : "pieuvre")}"><span style="flex:1"></span><button class="aidez" data-aide aria-label="Un indice">${AMPOULE}Indice</button>`, "pilule", `left:14px;right:14px;top:${Math.max(62, 62 / S.s)}px;z-index:44`);
      const poses1 = (sauf) => O.filter((o) => o.pos && o !== sauf), compte = () => { const n = O.filter((o) => !o.pos).length; $("span", pil).textContent = FIL && FIL.D.mot && FIL.E[0] === "bateau" && n === O.length ? FIL.D.mot : !n ? "On largue les amarres !" : n === 1 ? "Encore un meuble" : `Encore ${n} meubles`; return !n; };
      const corps = (o, L2, ms) => calme || $(".corps", o.el).animate(L2, { duration: ms, easing: "ease-out" });
      // l'arrivée d'un meuble : il s'écrase un peu, le bateau s'enfonce puis remonte avec toute sa charge
      const plouf = (o, vague) => { vague || corps(o, [{ scale: "1 1" }, { scale: "1.050 .94" }, { scale: ".985 1.020" }, { scale: "1 1" }], 320); if (calme) return; const d = Math.min(5, 1 + o.F.C.length * (o.l ? 1.200 : 0.7)); for (const e of [vue, ...poses1().map((q) => q.el)]) e.animate([{ translate: "0 0" }, { translate: `0 ${d}px` }, { translate: `0 ${-d * 0.4}px` }, { translate: "0 0" }], { duration: 900, easing: "ease-in-out" }); };
      const ou = (q, o) => [X0 + (q.x + o.F.W / 2) * M, Y0 - q.y * M], au = (o, ms = 450) => { o.pos = null; o.el.style.zIndex = 20; return glisse(o, o.qx, o.qy, k, ms); };
      /* où en est la cale : reprise telle quelle si c'est bien la même ; sinon (une partie d'avant) on recharge ce bateau */
      const sceau = L.map((o) => o.i + (o.c || "")).join() + sol.join("") + H, retient = () => retiens1({ c: sceau, p: O.map((o) => o.pos && [o.pos.x, o.pos.y]) });
      const bon = (o, q, L2 = poses1(o)) => L2.every((p) => CALE.va(o, q, p, p.pos));
      /* la place visée : la plus proche où il tient. Sur un ou deux meubles déjà posés, il prend leur place et ils retournent sur le quai ; sinon, pourquoi pas */
      const vise = (o) => {
        const fx = (o.x - o.w / 2 - X0) / M, fy = (Y0 - o.y) / M; if (fx < -0.9 || fy < -0.9 || fx + o.F.W > N + 0.9 || fy + o.F.H > H + 1.300) return null;
        const D = (q) => Math.hypot(q.x - fx, (q.y - fy) * (o.p || o.l ? 0.45 : 1)), R = o.P.map((q) => [D(q), q]).filter(([d]) => d < 0.95).sort((a, b) => a[0] - b[0]); if (!R.length) { const s = CALE.poses(C, { ...o, w: o.mw, h: o.mh, p: false, l: false }).some((q) => Math.hypot(q.x - fx, q.y - fy) < 0.7); return s && (o.p || o.l) ? { non: o.p ? "p" : "l" } : null; }
        const l = R.find(([d, q]) => d < 0.72 && bon(o, q)); if (l && l[0] < R[0][0] + 0.34) return { q: l[1], sort: [] };
        const q = R[0][1], G = poses1(o), sort = G.filter((p) => p.pos.b & q.b); if (sort.length && sort.length < 3 && bon(o, q, G.filter((p) => !sort.includes(p)))) return { q, sort }; if (l) return { q: l[1], sort: [] };
        const g = G.find((p) => !(p.pos.b & q.b) && !CALE.va(o, q, p, p.pos)); return g ? { non: g.f || o.f ? "f" : "a", g } : null;
      };
      let P0 = null, fin = false;
      /* les casiers sous le meuble tenu */
      const marque = met(Array.from({ length: 6 }, () => `<div class="abs" style="left:0;top:0;width:${M - 6}px;height:${M - 6}px;border-radius:${M * 0.2}px;opacity:0"></div>`).join(""), "abs rien", "left:0;top:0;width:0;height:0;z-index:15");
      const montreP = (o, q, c = "rgba(255,255,255,.62)") => { const L2 = o && q ? o.F.C : []; [...marque.children].forEach((e, i) => { const a = L2[i]; e.style.opacity = a ? 1 : 0; if (a) (e.style.transform = `translate(${X0 + (q.x + a[0]) * M + 3}px,${Y0 - (q.y + a[1] + 1) * M + 3}px)`), (e.style.background = c); }); };
      const facile = FIL ? FIL.v < 4 : niv < 3, lueurs = met("", "abs rien", "z-index:14;transition:opacity .2s;opacity:0"), allume = (o) => { if (!facile) return; let b = 0; for (const q of o.P) if (bon(o, q)) b |= q.b; lueurs.innerHTML = Array.from({ length: N * H }, (_, i) => ((b >> i) & 1 ? `<div class="abs" style="left:${X0 + (i % N) * M + 3}px;top:${Y0 - (Math.floor(i / N) + 1) * M + 3}px;width:${M - 6}px;height:${M - 6}px;border-radius:${M * 0.2}px;background:rgba(255,226,140,.42)"></div>` : "")).join(""); lueurs.style.opacity = 1; };
      /* un bon coup : le prochain meuble et sa place, ou celui qui gêne. Zeni le montre quand on le demande, ou si rien n'avance depuis longtemps */
      const regle = (o) => ({ w: o.mw, h: o.mh, c: o.c, p: o.p, f: o.f, l: o.l, a: o.a, o }), suiteDe = (sauf, max = 20000) => CALE.resout(C, O.filter((o) => !o.pos || sauf.includes(o)).map(regle), O.filter((o) => o.pos && !sauf.includes(o)).map((o) => [regle(o), o.pos]), max);
      let tInd = 0; const montre = () => {
        if (P0 || fin || !vit()) return false; clearTimeout(tInd); const J = suiteDe([]);
        if (J) { const [p, q] = J.sort((a, b) => b[0].w * b[0].h - a[0].w * a[0].h)[0], o = p.o; secoue(o); montreP(o, q, "rgba(255,240,170,.85)"); tInd = setTimeout(() => P0 || montreP(), 4600); return zeni("<b>Celui qui bouge</b> va dans les cases claires.", yz, 4600); }
        const G = O.filter((o) => o.pos), o = G.find((q) => suiteDe([q], 3000)); if (o) return secoue(o), zeni("Reprends <b>celui qui bouge</b> : il sera mieux ailleurs.", yz, 4600);
        for (const a of G) for (const b of G) if (a.n < b.n && suiteDe([a, b], 1200)) return secoue(a), secoue(b), zeni("Reprends <b>les deux qui bougent</b> : ils seront mieux ailleurs.", yz, 4600); const d = G.at(-1); if (d) secoue(d), zeni("Reprends <b>celui qui bouge</b>, et cherche-lui une autre place.", yz, 4600);
      };
      const guet = veille(montre, facile ? 26000 : 75000), sousDoigt = (x, y) => { let m = null, d0 = 34; for (const o of O) for (const [a, b] of o.F.C) { const e = M * (o.k || 1), cx = o.x - (o.w * (o.k || 1)) / 2 + (a + 0.5) * e, cy = o.y - (b + 0.5) * e, d = Math.max(0, Math.hypot(Math.max(0, Math.abs(x - cx) - e / 2), Math.max(0, Math.abs(y - cy) - e / 2))); if (d < d0) (d0 = d), (m = o); } return m; };
      scene.onpointerdown = (e) => {
        if (P0 || fin) return; if (e.target.closest("[data-aide]")) return guet.va(), montre(); const [x, y] = pt(e), o = sousDoigt(x, y); if (!o) return;
        const deja = o.pos; o.pos = null; compte(); zeni(""); clearTimeout(tInd); montreP(); scene.setPointerCapture(e.pointerId); allume(o);
        const neuve = [...["l", "p", "f", "a"].filter((k) => o[k]), o.c && "c"].find((k) => k && !connait("cale-" + k)); if (neuve) apprend("cale-" + neuve), zeni(LECON[neuve], yz, 5000);
        P0 = { o, deja, id: e.pointerId, x0: x, y0: y, dx: (o.x - x) * 0.5, dy: auDessus(e, 14), bal: tangue(o) }; o.el.style.zIndex = 50; if (estSouris(e)) [P0.dx, P0.dy] = prends1(o, x, y); else glisse(o, x + P0.dx, y + P0.dy, 1, 150);
      };
      scene.onpointermove = (e) => {
        if (!P0 || e.pointerId !== P0.id) return; const { o } = P0, [x, y] = pt(e); if (!P0.va && Math.hypot(x - P0.x0, y - P0.y0) < 6) return; P0.va = 1; o.an && o.an.cancel(); pose(o, x + P0.dx, y + P0.dy, 1); P0.bal.suit(x);
        const l = vise(o), s = l && l.q ? l.sort : []; P0.l = l; for (const p of O) if (p !== o && !!p.pale !== s.includes(p)) (p.pale = s.includes(p)), (p.el.style.opacity = p.pale ? 0.45 : 1); l && l.q ? montreP(o, l.q, s.length ? "rgba(255,190,170,.75)" : undefined) : montreP();
      };
      scene.onpointerup = scene.onpointercancel = (e) => {
        if (!P0 || e.pointerId !== P0.id) return; if (e.type === "pointerup") scene.onpointermove(e);
        const { o, l, bal, deja, va } = P0; P0 = null; bal.fin(); montreP(); lueurs.style.opacity = 0; for (const p of O) if (p.pale) (p.pale = false), (p.el.style.opacity = 1);
        const q = e.type === "pointercancel" || !va ? deja : l && l.q; if (!q) { au(o); retient(); if (l && l.non) { zeni(LECON[l.non], yz, 3600); l.g && secoue(l.g); } return; }
        for (const p of l && l.q === q ? l.sort : []) au(p); o.pos = q; o.el.style.zIndex = 5; retient(); if (va) guet.va();
        const [a, b] = ou(q, o); glisse(o, a, b, 1, va ? 170 : 120, "cubic-bezier(.3,.7,.4,1)").then(() => vit() && va && o.pos && P0?.o !== o && (plouf(o), toc(o.w))); if (compte()) partir(300);
      };
      /* l'ancre : on la remonte soi-même pour partir. La glisser vers le bateau, ou la toucher ; elle remue doucement si on attend */
      const LA = 84, anc = FIL && { el: met(`<div class="corps">${img("ancre")}</div>`, "pose", `width:${LA}px;height:${LA / T.ancre}px;z-index:22;opacity:0;pointer-events:none;transition:opacity .5s;cursor:grab`), w: LA, h: LA / T.ancre }, corde = FIL && met('<svg width="384" height="10" style="overflow:visible"><path fill="none" stroke="#e6cfa3" stroke-width="5" stroke-linecap="round"/></svg>', "calque abs", "z-index:21");
      const tend = () => { const x = X0 + 6, y = Y0 - H * M * 0.5, a = anc.x, b = anc.y - anc.h * anc.k + 6; $("path", corde).setAttribute("d", `M${x} ${y}Q${(x + a) / 2 - 30} ${Math.max(y, b) + 34} ${a} ${b}`); };
      const leve = () => new Promise((fini) => {
        const x0 = 150, y0 = Math.min(S.H - 40, quai + 60 + anc.h); pose(anc, x0, y0); tend(); anc.el.style.opacity = 1; corde.classList.add("vu"); zeni("Tout y est ! Remonte l’<b>ancre</b> à bord.", yz - 8);
        let Q0 = null, ok = false; const rappel = setInterval(() => { if (!vit() || ok) return clearInterval(rappel); if (!Q0 && !calme) anc.el.animate([0, -14, 0, -8, 0].map((d) => ({ translate: `0 ${d}px` })), { duration: 900, easing: "ease-in-out" }); }, 3200);
        const hisse = async () => { if (ok) return; ok = true; clearInterval(rappel); zeni(""); scene.onpointerdown = scene.onpointermove = scene.onpointerup = scene.onpointercancel = null; corde.classList.remove("vu"); await glisse(anc, X0 - 10, Y0 - H * M * 0.28, 0.5, 700); if (!vit()) return; toc(160); vue.append(anc.el); anc.el.style.zIndex = 1; pose(anc, anc.x - 192, anc.y - Y0, 0.5); plouf(O[0], 1); await attends(350); fini(); };
        scene.onpointerdown = (e) => { const [x, y] = pt(e); if (ok || Q0 || !proche([anc], x, y, 50)) return; scene.setPointerCapture(e.pointerId); Q0 = { id: e.pointerId, x, y, bal: tangue(anc) }; };
        scene.onpointermove = (e) => { if (!Q0 || e.pointerId !== Q0.id || ok) return; const [x, y] = pt(e); anc.an && anc.an.cancel(); Q0.bal.suit(x); pose(anc, x0 + x - Q0.x, y0 + y - Q0.y); tend(); Q0.d = Q0.y - y; if (Q0.d > 150) { Q0.bal.fin(); hisse(); } };
        scene.onpointerup = scene.onpointercancel = (e) => { if (!Q0 || e.pointerId !== Q0.id) return; const q = Q0; Q0 = null; q.bal.fin(); if (e.type === "pointerup" && (q.d === undefined || Math.abs(q.d) < 8 || q.d > 50)) return hisse(); pose(anc, x0, y0); tend(); };
      });
      const partir = async (ms) => {
        fin = true; if (couche) couche.fixe = 1; zeni(""); $("[data-aide]", pil).style.display = "none"; await attends(ms + 700); if (!vit()) return;
        for (const o of O) { vue.append(o.el); pose(o, o.x - 192, o.y - Y0, 1); }
        cap.animate([{ translate: "0 0" }, { translate: "0 -18px" }, { translate: "0 0" }], { duration: 420, iterations: calme ? 1 : 3 });
        await attends(700); if (!vit()) return;
        if (FIL) {
          await leve(); if (!vit()) return;
          // le bateau reste sous les yeux : la côte s'éloigne, le soir tombe
          pil.style.transition = "opacity .5s"; pil.style.opacity = 0; const d = LQ - 192 + S.W / 2 + 14, fort = FIL.E[FIL.i + 1] === "boutique" ? 0.6 : 1, o3 = { duration: 4200, easing: "cubic-bezier(.45,0,.55,1)", fill: "forwards" };
          bois.el.style.transform = `translateX(${-d}px)`; cote.el.style.transform = `translateX(${-(plusC > 1 ? loinC : Math.max(0, Math.min(d * 0.5, 550 * z - S.W / 2 - 6)))}px)`;
          if (calme) { soir.style.opacity = penombre.style.opacity = fort; sous.style.opacity = 0; return FIL.fini(); }
          film = [[bois.el, [{ transform: "none" }, { transform: bois.el.style.transform }], { ...o3, duration: S.W > 640 ? 4200 : 3000 }], [cote.el, [{ transform: "none" }, { transform: cote.el.style.transform }], o3], [soir, [{ opacity: 0 }, { opacity: fort }], o3], [penombre, [{ opacity: 0 }, { opacity: fort }], o3], [sous, [{ opacity: 1 }, { opacity: 0 }], { ...o3, duration: 900 }]].map(([e, K, q]) => e.animate(K, q));
          film.push(vue.animate([{ translate: "0 0" }, { translate: "0 5px" }, { translate: "0 -4px" }, { translate: "0 4px" }, { translate: "0 0" }], { duration: 4200, easing: "ease-in-out" }));
          await film[1].finished.catch(() => {}); return vit() && FIL.fini();
        }
        sous.style.opacity = 0; glisse(B, 192 + 520 + S.x / S.s, Y0, 1, 3400, "cubic-bezier(.5,0,.8,.6)"); await attends(2400); if (!vit()) return;
        if (prete) return prete.fin(victoire); const suit = REGLES.find((r) => r.n === niv + 1), neuf = niv >= (M0().bateau || 0); if (neuf) M0().bateau = niv + 1; const b = recolte("bateau", neuf ? 5 : 1, neuf); CAL.temps("bateau"); JEUX.garde();
        victoire("Bon voyage !", (suit ? "Une nouveauté t’attend !" : "Tout est arrivé entier.") + b, "Niveau suivant", () => { niv++; ouvre("bateau"); }, "Un autre jeu", ferme);
      };
      const g0 = reprise(); if (g0 && g0.c === sceau) O.forEach((o, i) => { const s = g0.p[i], q = s && o.P.find((q) => q.x === s[0] && q.y === s[1]); if (!q || !bon(o, q)) return; o.pos = q; o.el.style.zIndex = 5; pose(o, ...ou(q, o)); });
      if (compte()) partir(0);
      const nv = !prete && REGLES.find((r) => r.n === niv), q0 = ["p", "f"].find((k) => L.some((o) => o[k]) && !connait("cale-" + k));
      if (FIL) { if (!fin) zeni(FIL.D.dit && !FIL.p ? FIL.D.dit : q0 ? { p: "Nouveau : les lampes <b>s’accrochent en haut</b> de la cale.", f: "Nouveau : <b>rien sur le fragile</b>." }[q0] : connait("cale") ? "Tout doit entrer dans la cale." : REGLES[0].dit, yz - 8, connait("cale") && !q0 ? 3600 : 0); apprend("cale"); } else if (nv) zeni(nv.dit, yz - 8);
      JEUX.bateau.essai = { montre, O, C, Z, X0, Y0, M, quai, k, resout: () => suiteDe([]) };
    },
    cree, cale, REGLES,
  };
}
