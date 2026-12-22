// Petits outils communs : $ (querySelector), app (#app), sh (mélange), today / di (date du jour), dkey / ckey (clés de sauvegarde).
const $ = (e) => document.querySelector(e);
const app = $("#app");
const sh = (e) => {
  for (let t = e.length - 1; t > 0; t--) {
    const a = Math.floor(Math.random() * (t + 1));
    [e[t], e[a]] = [e[a], e[t]];
  }
  return e;
};
const today = new Date().toLocaleDateString("sv");
const di = Math.floor(Date.now() / 864e5);
/* veille, au calendrier : « maintenant moins 24 h » se trompe d'un jour après minuit quand l'heure change (mars) */
const jourHier = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toLocaleDateString("sv");
};
const dkey = (e) => "d:" + e + ":" + today;
const plMdS = () => {
  try {
    return plMd();
  } catch (x) {
    return st.get("pl:mode", "");
  }
};
const ckey = (e) =>
  "c:" +
  ("planetes" === e && "orbite" === plMdS()
    ? "planetes_o"
    : "planetes" === e && "noel" === plMdS()
      ? "planetes_n"
    : "planetes" === e && "eau" === plMdS()
      ? "planetes_e"
      : "caches" === e && caOn()
        ? "caches_c"
        : "sudoku" === e && sdBW()
          ? "sudoku_nb"
          : "sudoku" === e && sdMo()
          ? "sudoku_m"
          : e);
