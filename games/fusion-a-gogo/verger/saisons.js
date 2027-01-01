/* Les saisons du verger : une tous les dix niveaux. Chacune donne ses couleurs au ciel, aux collines, aux feuilles et à l'herbe, ce qui
   pousse dans les arbres, et ce qui vole dans l'air. [0] = au début du niveau, un peu voilé ; [1] = quand le verger s'est réveillé. */
const pommeA = (c, x, y, r, i) => {
  rond(c, x, y, r * 0.62);
  c.fillStyle = i % 3 ? "#f0564e" : "#ff8552";
  c.fill();
  rond(c, x - r * 0.2, y - r * 0.22, r * 0.2);
  c.fillStyle = "rgba(255,255,255,.7)";
  c.fill();
};
const fleurA = (c, x, y, r, i) => fleurP(c, x, y, r, 0, i * 2.4, 1, i % 3 ? "#ff9cc4" : "#ffc2d8");
const boutonA = (c, x, y, r, i) => {
  rond(c, x, y, r * 0.42);
  c.fillStyle = i % 2 ? "#ff9cc0" : "#ffc4d8";
  c.fill();
};
const SAISONS = [
  /* 0 le printemps en fleurs */
  { ciel: [["#a6d3ee", "#e2f0ee", "#fdeedd"], ["#7ac8f4", "#cdeefa", "#fff2d2"]], orne: fleurA, air: ["#ffd0e0", "#ffffff"] },
  /* 1 le début de l'été */
  { ciel: [["#8fcdf0", "#d6eef2", "#fdf2dc"], ["#5cb9f2", "#b8e6f8", "#fff4d0"]], V: ["#8fd46a", "#66bd56", "#3f9e54", "#2b7c50"], orne: pommeA, peu: 0.7, air: ["#fffbe0", "#e6f6c0"] },
  /* 2 le plein été, chaud et doré le soir */
  { ciel: [["#8ad2ee", "#e4f2dc", "#ffe6b0"], ["#58bdf0", "#c6ecec", "#ffe9a8"]], V: ["#a4d45c", "#74bb4c", "#4a9a4c", "#317a4a"], G: ["#b4dc62", "#8cc858", "#6ab052"], sol: ["#a6d862", "#74ba54", "#439056"], orne: pommeA, air: ["#fff6c4", "#ffffff"] },
  /* 3 la fin de l'été, les blés mûrs */
  { ciel: [["#a2cfe6", "#f4ead0", "#ffd9a0"], ["#7cc4ec", "#fbeecb", "#ffd58c"]], V: ["#b8cf56", "#8db74c", "#5f984a", "#3f7848"], col: [["#d8d9a0", "#ccca86"], ["#f0d67a", "#dfbc5c"], ["#c9d468", "#a8bd58"], ["#a8cc62", "#7fae52"]], G: ["#c4d662", "#9fc256", "#79a84e"], sol: ["#b4d060", "#84b050", "#4c8a50"], orne: pommeA, champs: ["#ffd45c", "#ff9c5c", "#ffffff"], air: ["#ffe9a0", "#fff8dc"] },
  /* 4 la prairie des abeilles */
  { ciel: [["#9ad6ee", "#dcf2e6", "#fff2d0"], ["#6ccbf0", "#c8f2ec", "#fff0c0"]], V: ["#86cf74", "#5cb868", "#3b9a66", "#287a5c"], orne: (c, x, y, r, i) => fleurP(c, x, y, r, 0, i * 2.4, 1, i % 3 ? "#ffd45c" : "#ffb0d0"), champs: ["#ffd45c", "#c09cff", "#ff9cc4", "#ffffff"], dru: 2, air: ["#fff0a0", "#ffffff"] },
  /* 5 la pluie : le ciel gris se dégage */
  { ciel: [["#9fb4c8", "#c4d2dc", "#dde4e2"], ["#7cc6ec", "#cfeaf4", "#fdf4dc"]], V: ["#6cc47a", "#48a86c", "#2f8c66", "#226c5a"], G: ["#86d076", "#64ba6a", "#4aa264"], sol: ["#7cca72", "#52ac66", "#328860"], orne: boutonA, voile: 1, champs: ["#ffffff", "#9cc8ff", "#ffc3da"], air: ["#e4f6ff", "#ffffff"] },
  /* 6 l'automne */
  { ciel: [["#b4c8dc", "#f0e2d0", "#ffd2a4"], ["#8cc4e4", "#fbe6c4", "#ffc88a"]], V: ["#ffc24e", "#f5933e", "#d9643c", "#a8463c"], V0: ["#ffcc66", "#f2a04a", "#d87a48", "#b05a48"], col: [["#d9c8b0", "#ccb498"], ["#ecc878", "#dba85c"], ["#e0b464", "#c08e4c"], ["#c4bc60", "#9a9a4c"]], G: ["#cfc65c", "#b0b052", "#8f984a"], sol: ["#bcbc58", "#92a04e", "#5e7e4c"], orne: null, champs: ["#ff9c4a", "#e8683c", "#ffd45c"], feuilles: 1, tige: ["#e8a040", "#d97a3c"], air: ["#f5933e", "#ffc24e", "#d9643c"], vol: "feuille" },
  /* 7 l'hiver */
  { ciel: [["#a8c4e4", "#d8e4f2", "#f2e8ee"], ["#8cc4f0", "#d4ecfa", "#fff0e4"]], V: ["#ffffff", "#e2effa", "#a8c8e4", "#7ea2ca"], V0: ["#ffffff", "#dcebf8", "#a9c8e2", "#86a8cc"], col: [["#d6e4f2", "#c6d8ec"], ["#e6f0fa", "#d0e0f0"], ["#f0f6fc", "#d8e6f4"], ["#f6fafe", "#dfeaf6"]], G: ["#ffffff", "#e6f0fa", "#c8dcf0"], sol: ["#ffffff", "#dceaf8", "#a4c2e2"], orne: null, champs: [], neige: 1, tige: ["#cfe2f4", "#e8f2fb"], air: ["#ffffff"], vol: "flocon" },
  /* 8 les premiers jours du printemps */
  { ciel: [["#b0d0ea", "#e8eef0", "#ffe9e4"], ["#8ccdf4", "#dcf0f6", "#ffe8dc"]], V: ["#d4e88a", "#a6d274", "#72b468", "#4c9264"], V0: ["#d8ea94", "#aed680", "#80bc74", "#5a9a70"], col: [["#c4e2cc", "#b0d6b4"], ["#c4e4a0", "#a4d088"], ["#b4de8c", "#8cc478"], ["#a4d880", "#78ba6c"]], G: ["#b4e07c", "#90cc70", "#70b466"], sol: ["#aade78", "#78c06a", "#46986a"], orne: boutonA, champs: ["#ffffff", "#d4b4ff", "#ffe27a"], air: ["#ffe0ea", "#ffffff"] },
  /* 9 la nuit d'été */
  { ciel: [["#141a4e", "#2c3478", "#544a90"], ["#26307c", "#5a4e9c", "#a8709c"]], nuit: 1, V: ["#5c8f8c", "#40707c", "#2f5570", "#243f60"], V0: ["#5a7f90", "#466880", "#385270", "#2c3f60"], col: [["#4a4f8c", "#444a84"], ["#40608a", "#38527c"], ["#3c6480", "#325470"], ["#386474", "#2c5066"]], G: ["#5a9480", "#4a7e76", "#3c6a6c"], sol: ["#4c8074", "#3a6670", "#2a4a62"], orne: null, champs: ["#b8b4ec", "#8fa8e0"], tronc: ["#5a4450", "#8d6a66", "#4e3848"], tige: ["#4f8a78", "#5c9a80"], air: [], vol: "luciole" },
];
/* le soir du hamac : les couleurs de sa saison, puis le soleil se couche */
const SOIR = { ciel: [["#8fd0ee", "#fbe9c8", "#ffd9a8"], ["#4a4f9c", "#b06aa4", "#ffb27c"]], col: [["#8a78a8", "#7f7aa4"], ["#77809c", "#667a90"], ["#66808a", "#54707e"], ["#5a7a78", "#456668"]], V: ["#6f9a78", "#4f7f6c", "#3b6663", "#2c4e5a"], V0: ["#7f9a86", "#5f7f7c", "#4b6a72", "#3b5566"], G: ["#6f9f74", "#588a6c", "#4a7866"], sol: ["#6a9a70", "#4d7f6a", "#33596a"], tronc: ["#5a4450", "#8d6a66", "#4e3848"] };
/* la saison d'un niveau : celle de sa dizaine, sauf quand la scène en a une à elle (la neige, le vent d'automne, la nuit) */
const SAISON_DE = { 24: 4, 25: 5, 26: 6, 27: 7, 29: 9 };
const saisonV = (n, s) => (n > 9 && SAISON_DE[s] !== undefined ? SAISON_DE[s] : (s === 21 || s === 33 || s === 34) && Math.floor(n / 10) % 10 === 7 ? 8 : s === 22 && Math.floor(n / 10) % 10 > 5 ? 2 : Math.floor(n / 10) % 10);
const COLLINES = [["#b5ddc4", "#a2d3ac"], ["#9fd592", "#83c47e"], ["#8fd07a", "#6fba68"], ["#86cc6e", "#5fae5e"]];
let SAI = SAISONS[0]; /* la saison de la partie en cours */
