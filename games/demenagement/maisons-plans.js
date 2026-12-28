// Les maisons : chacune est une grille de pièces de 384 × 500, dessinée à sa vraie taille. On joue dans une pièce, on voit tout en reculant.
const CW = 384, CH = 500, SOL = CH - 44; // SOL : le plancher, depuis le haut de la pièce
const MAISONS = (() => {
  const CREME = "#efe5d2", BLEU = "#4c7fa8";
  const PAPIER = {
    corail: ["#d9a79b", "#e8c3b6", (x, y) => `<path d="M${x - 15} ${y}q15-20 30 0"/>`],
    sauge: ["#8fb6ae", "#acccc3", (x, y) => `<path d="M${x} ${y - 11}v22M${x - 9} ${y - 5}l9 9 9-9"/>`],
    miel: ["#dfbf8c", "#ecd5ab", (x, y) => `<circle cx="${x}" cy="${y}" r="5"/>`],
    brume: ["#9fb7cd", "#bccee0", (x, y) => `<path d="M${x - 17} ${y}q8.500-9 17 0t17 0"/>`],
    lilas: ["#c2b0cc", "#d6c8de", (x, y) => `<path d="M${x} ${y - 9}l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/>`],
  };
  const hublot = (x, y, r, nuit) => `<circle cx="${x}" cy="${y}" r="${r * 1.24}" fill="#7d5a35"/><circle cx="${x}" cy="${y - r * 0.04}" r="${r * 1.2}" fill="#c79a5b"/><circle cx="${x}" cy="${y}" r="${r}" fill="${nuit || "#8fdbe4"}"/>${nuit ? `<path d="M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}" stroke="#c79a5b" stroke-width="${r * 0.12}"/>` : `<path d="M${x - r} ${y + r * 0.2}Q${x} ${y - r * 0.2} ${x + r} ${y + r * 0.3}A${r} ${r} 0 0 1 ${x - r} ${y + r * 0.2}Z" fill="#4fb3c8"/><path d="M${x - r * 0.62} ${y - r * 0.1}Q${x - r * 0.5} ${y - r * 0.6} ${x} ${y - r * 0.68}" stroke="#fff" stroke-width="${r * 0.16}" fill="none" stroke-linecap="round" opacity=".85"/>`}${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${x + r * 1.1 * Math.cos((a * Math.PI) / 180)}" cy="${y + r * 1.1 * Math.sin((a * Math.PI) / 180)}" r="${r * 0.055}" fill="#f3d9a0"/>`).join("")}`;
  /* une pièce : l'image peinte (styles/peinture), sur un fond uni le temps qu'elle arrive */
  const piece = (id) => (p) => `<rect x="${p.c * CW}" y="${p.r * CH}" width="${CW}" height="${CH}" fill="${PAPIER[p.papier][0]}"/><image href="${IU(`piece-${id}-${p.i}`)}" x="${p.c * CW}" y="${p.r * CH}" width="${CW}" height="${CH}" preserveAspectRatio="none"/>`;
  const cloisons = (M) => M.P.map((p) => { const d = M.P.find((q) => q.c === p.c + 1 && q.r === p.r); return d ? `<rect x="${d.c * CW - 7}" y="${p.r * CH}" width="14" height="${CH}" fill="#b98054"/><rect x="${d.c * CW - 7}" y="${p.r * CH}" width="3" height="${CH}" fill="#e2b98a"/><rect x="${d.c * CW + 3}" y="${p.r * CH}" width="4" height="${CH}" fill="#17324c" opacity=".14"/>` : ""; }).join("");

  const vagues = (x0, x1, y, k = 1) => `<path d="M${x0} ${y}${`q${20 * k}-${22 * k} ${40 * k} 0t${40 * k} 0`.repeat(Math.ceil((x1 - x0) / (80 * k)))}" fill="none" stroke="${BLEU}" stroke-width="${8 * k}" stroke-linecap="round"/>`;
  const poissonPeint = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${BLEU}"><path d="M-20 0Q-4-15 16-2Q20 0 16 3Q-4 15-20 0Z"/><path d="M-16 0L-32-10Q-27 0-32 10Z"/><circle cx="8" cy="-2" r="2" fill="${CREME}"/></g>`;
  const porte = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-80 0V-180A80 80 0 0 1 80-180V0Z" fill="#7d5a35"/>${vol("M-64 0V-178A64 64 0 0 1 64-178V0Z", "#4d8f96", [-64, -244, 128, 244])}<circle cx="42" cy="-106" r="9" fill="#f3d9a0"/><circle cx="0" cy="-172" r="23" fill="#ffd98f" stroke="#c79a5b" stroke-width="8"/></g>`;
  const JAUNE = "#ffd98f";

  const M = {};
  { // la théière : quatre pièces, deux par deux
    const W = 768, H = 1000;
    const corps = `M150-54C20-44-86 150-80 500C-74 850 0 1052 150 1052H618C768 1052 842 850 848 500C854 150 748-44 618-54Z`;
    const dedans = `M100 0H668Q768 0 768 100V930Q768 1000 698 1000H70Q0 1000 0 930V100Q0 0 100 0Z`;
    const couv = `M176-54C188-150 290-196 384-196C478-196 580-150 592-54Z`;
    const bec = `M-62 330C-130 310-150 190-204 130C-232 98-270 100-290 76L-262 36C-190 30-130 90-106 144C-82 200-60 210-30 214Z`;
    const bouton = `M384-272C424-272 442-242 424-216C414-200 406-198 406-186H362C362-198 354-200 344-216C326-242 344-272 384-272Z`;
    const anse = `M806 200C990 160 1034 350 970 500C926 604 850 660 790 660`;
    const base = `<path d="${anse}" fill="none" stroke="#c5b79f" stroke-width="72" stroke-linecap="round"/><path d="${anse}" transform="translate(-4 -7)" fill="none" stroke="${CREME}" stroke-width="54" stroke-linecap="round"/><path d="M838 180C940 170 984 260 972 360" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".7"/>${vol(bec, CREME, [-290, 36, 260, 300])}<path d="M-290 76L-262 36" stroke="${BLEU}" stroke-width="15" stroke-linecap="round"/>${vol(couv, CREME, [176, -196, 416, 142], 0.3)}<path d="M224-118Q384-196 544-118" fill="none" stroke="${BLEU}" stroke-width="11"/>${vagues(272, 480, -84, 0.7)}${vol(bouton, "#5d8fb6", [336, -272, 96, 86], 0.35)}${vol(corps, CREME, [-80, -54, 928, 1106])}`;
    M.theiere = { nom: "La théière", W, H, haut: 290, marge: 250, P: [{ c: 0, r: 0, papier: "corail", hublot: 92, etagere: [214, 352], coins: [100, 0, 0, 0] }, { c: 1, r: 0, papier: "brume", hublot: 280, coins: [0, 100, 0, 0] }, { c: 0, r: 1, papier: "sauge", etagere: [40, 178], coins: [0, 0, 0, 70] }, { c: 1, r: 1, papier: "miel", hublot: 270, coins: [0, 0, 70, 0] }],
      corps, dedans, base, sil: corps + couv + bec + bouton, anse,
      facade: () => `${vagues(-70, 840, 60)}${vagues(-70, 840, 946)}${vagues(-70, 840, 984)}${poissonPeint(120, 700, 3.6)}${poissonPeint(660, 640, -3.4)}${hublot(150, 330, 74, JAUNE)}${hublot(384, 300, 74, "#ffe3a6")}${hublot(618, 330, 74, JAUNE)}${porte(384, 1052)}` };
  }
  { // le phare : trois pièces l'une sur l'autre
    const W = 384, H = 1500, corps = `M-22-20H406L440 1540H-56Z`, dedans = `M30 0H354Q384 0 384 30V1470Q384 1500 354 1500H30Q0 1500 0 1470V30Q0 0 30 0Z`;
    const galerie = `M-66-62H450V-20H-66Z`, verre = `M40-246H344V-62H40Z`, toit = `M10-246Q60-372 192-384Q324-372 374-246Z`, socle = `M-190 1560Q-150 1470-60 1490Q190 1450 440 1488Q560 1470 590 1560Z`;
    const bandes = [[-20, 270], [770, 1060]].map(([a, b]) => `<rect x="-80" y="${a}" width="560" height="${b - a}" fill="#c9605b"/>`).join("") + `<path d="M290-20Q300 900 210 1540H460V-20Z" fill="#17324c" opacity=".13"/>`;
    const cl = "ph" + ++nid;
    M.phare = { nom: "Le phare", W, H, haut: 400, marge: 180, P: [{ c: 0, r: 0, papier: "brume", hublot: 192, coins: [30, 30, 0, 0] }, { c: 0, r: 1, papier: "miel", etagere: [212, 350], hublot: 96, coins: [0, 0, 0, 0] }, { c: 0, r: 2, papier: "corail", etagere: [34, 172], coins: [0, 0, 30, 30] }],
      corps, dedans, sil: corps + galerie + verre + toit,
      base: `${vol(socle, "#75808f", [-190, 1460, 780, 100])}${vol(corps, "#f1ece2", [-56, -20, 496, 1560])}<clipPath id="${cl}"><path d="${corps}"/></clipPath><g clip-path="url(#${cl})">${bandes}</g>${vol(verre, "#ffe3a0", [40, -246, 304, 184], 0.4)}<path d="M116-246V-62M192-246V-62M268-246V-62" stroke="#5f6c7c" stroke-width="9"/><circle cx="192" cy="-150" r="42" fill="#fff6d2"/>${vol(toit, "#c9605b", [10, -384, 364, 138], 0.3)}<circle cx="192" cy="-396" r="19" fill="#c79a5b"/>${vol(galerie, "#5f6c7c", [-66, -62, 516, 42])}<path d="M-56-62V-124H440V-62M-56-92H440M68-62V-124M316-62V-124" stroke="#5f6c7c" stroke-width="8" fill="none"/>`,
      facade: () => `<clipPath id="${cl}f"><path d="${corps}"/></clipPath><g clip-path="url(#${cl}f)">${bandes}</g>${hublot(192, 210, 62, JAUNE)}${hublot(192, 640, 62, "#ffe3a6")}${porte(192, 1540, 1.1)}` };
  }
  { // la vieille botte : deux pièces dans la tige, deux dans le pied
    const W = 768, H = 1500, J = "#d9a441";
    const corps = `M-40-30H424Q436 420 430 930Q560 930 680 985Q820 1060 820 1290V1540H-46Q-60 700-40-30Z`;
    const dedans = `M20 0H364Q384 0 384 20V1000H568Q768 1000 768 1200V1480Q768 1500 748 1500H20Q0 1500 0 1480V20Q0 0 20 0Z`;
    const revers = `M-66-86H450Q468-56 450 10H-66Q-84-56-66-86Z`, semelle = `M-62 1540H838Q850 1590 826 1604H-50Q-74 1590-62 1540Z`;
    M.botte = { nom: "La vieille botte", W, H, haut: 110, marge: 120, P: [{ c: 0, r: 0, papier: "lilas", hublot: 110, etagere: [224, 352], coins: [20, 20, 0, 0] }, { c: 0, r: 1, papier: "sauge", hublot: 278, coins: [0, 0, 0, 0] }, { c: 0, r: 2, papier: "miel", etagere: [36, 174], coins: [0, 0, 0, 20] }, { c: 1, r: 2, papier: "corail", hublot: 130, coins: [0, 200, 20, 0] }],
      corps, dedans, sil: corps + revers + semelle,
      base: `${vol(semelle, "#6b5149", [-62, 1540, 900, 64])}${vol(corps, J, [-46, -30, 866, 1570])}${vol(revers, "#c0573f", [-66, -86, 516, 96], 0.3)}<path d="M440 20q46 26 40 96t-50 74" stroke="#c0573f" stroke-width="22" fill="none" stroke-linecap="round"/>`,
      facade: () => `<path d="M-20 1440Q400 1400 800 1440" stroke="#b67f2c" stroke-width="10" stroke-dasharray="26 20" fill="none"/><path d="M430 930Q390 1000 400 1100" stroke="#b67f2c" stroke-width="12" fill="none" stroke-linecap="round"/>${hublot(192, 250, 70, JAUNE)}${hublot(192, 680, 70, "#ffe3a6")}${hublot(600, 1230, 78, JAUNE)}${vol("M300 380L392 366L400 470L310 480Z", "#5d8fb6", [300, 366, 100, 114])}<path d="M296 376l108-14M306 486l100-10" stroke="#fff" stroke-width="5" stroke-dasharray="12 10"/>${porte(192, 1540, 1.1)}` };
  }
  for (const [id, m] of Object.entries(M)) {
    m.id = id;
    m.P.forEach((p, i) => (p.i = i));
    m.bas = Math.max(...m.P.map((p) => p.r));
    const cadre = (h) => `<svg style="position:absolute;left:0;top:0;width:${m.W}px;height:${m.H}px;overflow:visible" viewBox="0 0 ${m.W} ${m.H}">${h}</svg>`;
    m.ouverte = () => { const n = "d" + ++nid; return cadre(`${m.base}<clipPath id="${n}"><path d="${m.dedans}"/></clipPath><g clip-path="url(#${n})">${m.P.map(piece(m.id)).join("")}${cloisons(m)}<path d="${m.dedans}" fill="none" stroke="#17324c" stroke-width="16" opacity=".14"/></g><path d="${m.dedans}" fill="none" stroke="#fffaf0" stroke-width="7"/>`); };
    m.seuil = m.id === "theiere" ? [384, 1052, 1] : [192, 1540, 1.1]; // le pas de la porte
    m.fermee = () => { const n = "f" + ++nid; return cadre(`${m.base}<clipPath id="${n}"><path d="${m.corps}"/></clipPath><g clip-path="url(#${n})">${m.facade()}</g>`); };
    m.nuit = (o) => cadre(`<g opacity="${o}">${m.anse ? `<path d="${m.anse}" fill="none" stroke="#0d2a58" stroke-width="72" stroke-linecap="round"/>` : ""}<path d="${m.sil}" fill="#0d2a58"/></g>`);
    /* vue de loin, dans la ville : la même façade, en une seule image. Dessinées en direct, quinze maisons pesaient plus de cent calques et 100 Mo de mémoire */
    m.loin = (o) => (m.lointaine = m.lointaine || `<img alt="" draggable="false" style="position:absolute;left:-330px;top:-430px;width:${m.W + 660}px;height:${m.H + 560}px;max-width:none" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${m.W + 660}" height="${m.H + 560}" viewBox="-330 -430 ${m.W + 660} ${m.H + 560}">${[m.fermee(), m.nuit(o)].map((h) => h.replace(/^<svg[^>]*>|<\/svg>$/g, "")).join("")}</svg>`).replace(/'/g, "%27")}">`);
  }
  return M;
})();
