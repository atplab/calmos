/* Compteur de coups discret des jeux de réflexion (Relie les points, Sudoku, Tournade, Nonogramme) :
   « 7 coups » en petit italique doré entre deux traits fins, comme le sous-titre du salon.
   Quand le nombre change, l’ancien s’efface et le nouveau apparaît (fondu, sans mouvement).
   coupsH(n) donne le HTML à mettre dans frame() ; coupsSet(n) met à jour sans redessiner la page. */
let CPS = { k: "", n: -1 };
const coupsK = () => cur + ":" + lv,
  coupsIn = (n) => {
    const k = coupsK(),
      o = CPS.k === k && CPS.n >= 0 && n > CPS.n ? CPS.n : -1;
    CPS = { k, n };
    return `<span class="cpn">${o >= 0 ? `<b class="cpo" aria-hidden="true">${o}</b><b class="cpi">${n}</b>` : `<b>${n}</b>`}</span> ${coupsMot(n)}`;
  };
// « coup » / « coups » dans la langue de l’app (en anglais, pluriel dès 0)
function coupsMot(n) {
  return T(("fr" === Langue.code ? n > 1 : 1 !== n) ? "coups" : "coup");
}
const coupsH = (n) => `<p class="cps" id="cps"><i aria-hidden="true"></i><span>${coupsIn(n)}</span><i aria-hidden="true"></i></p>`;
const coupsSet = (n) => {
  const e = document.querySelector("#cps > span");
  if (!e) return;
  if (CPS.k === coupsK() && CPS.n === n) return;
  e.innerHTML = coupsIn(n);
};
