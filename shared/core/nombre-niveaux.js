const NLS = {
  mots: 99,
  croises: 49,
  memo: 30,
  caches: 167,
  phrase: 40,
  maze: 50,
  match3: 120,
  demenage: 22, // l’ancien jeu ; le nouveau compte à part (DMG.niveaux)
  quiz: 1,
  cherche: 35,
  tournade: 40,
  sudoku: 80,
  ana: 50,
  cuisine: 30,
  blocs: 40,
  flow: 75,
  g2048: 50,
  tetris: 66,
  brick: 50,
  planetes: 60,
  tuyaux: 60, // écrits d'avance ; ensuite créés par le jeu, à l'infini (INF1)
  familles: 60,
  voisins: 60,
};
const INF1 = { cherche: 1, nono: 1, brick: 1, mots: 1, ana: 1, caches: 1, croises: 1, phrase: 1, flow: 1, tuyaux: 1, familles: 1, voisins: 1 };
const nl = (e) =>
  "planetes" === e && "noel" === plMdS() ? 20 : ("sudoku" === e && sdInf()) || INF1[e] ? 1e9 : "caches" === e && caOn() ? CANL : NLS[e] || 8;
