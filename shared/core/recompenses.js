const RWD = {
  flow: 3,
  nono: 6,
  mots: 5,
  caches: 3,
  croises: 6,
  phrase: 2,
  tournade: 3,
  maze: 3,
  memo: 2,
  sudoku: 7,
  demenage: 5,
  match3: 4,
  quiz: 1,
  cherche: 5,
  cuisine: 4,
  tuyaux: 3,
  familles: 3,
  voisins: 3,
};
const rw = (e, t) => {
  let a = RWD[e] || 5;
  if ("caches" === e && t >= 0) {
    if (caOn() && t >= 99) return 99 === t ? 10 : 6;
    a += caTier(t);
  }
  return a;
};
