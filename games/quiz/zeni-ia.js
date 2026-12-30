/* Zeni joués par l'app (« 100 Zeni ont dit », « À vos bulles ! », HoHo dans un salon) : noms, têtes et intelligence.
   Dans un salon (rm/<CODE>, games/carcache/jeu.js) : o.b = numéros des Zeni ajoutés, o.q = intelligence (0 dans la lune,
   1 dégourdis, 2 génies, 3 mélange), o.k = clan de chacun (« Duel de clans » : { uid ou "z<numéro>": 0 | 1 }).
   Un ami qui arrive dans un salon plein prend la place du dernier Zeni. */
const ZIA = (() => {
  const L = [["Pouf", "o5"], ["Plume", "n5"], ["Mousse", "o0"], ["Nougat", "o9"], ["Filou", "o16"], ["Bibi", "n1"], ["Gribouille", "o13"]];
  const NIV = [
    ["Dans la lune", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 2A10 10 0 1 0 22 15 8 8 0 0 1 15 2z" fill="#f0a51a"/></svg>', "« Un chocolat chaud ! »"],
    ["Dégourdis", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-4 12.700V17h8v-2.300A7 7 0 0 0 12 2z" fill="#f0a51a"/><path d="M8.500 19h7M10 22h4" stroke="#6a78b8" stroke-width="2.200" stroke-linecap="round"/></svg>', "« Un pingouin ? »"],
    ["Génies", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11v6q6 4 12 0v-6z" fill="#5a4fc0"/><path d="M12 4L1 9.500 12 15l11-5.500z" fill="#7a6ce0"/><path d="M21 10.500V18" stroke="#f0a51a" stroke-width="2" stroke-linecap="round"/></svg>', "« La glace ! »"],
    ["Mélange", '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="8" r="5" fill="#f0a51a"/><circle cx="17" cy="9" r="5" fill="#7a6ce0"/><circle cx="12" cy="17" r="5" fill="#2fae9a"/></svg>', "Ça dépend du Zeni…"],
  ];
  const JEUX = { avb: 8, cz: 8, hoho: 4 }; // jeux de salon où l'on peut ajouter des Zeni
  const q = (o) => (o && o.q >= 0 && o.q <= 3 ? +o.q : 1);
  const niveau = (i, o) => (q(o) < 3 ? q(o) : (i + 1) % 3);
  const zeni = (i, o) => ({ u: "", n: L[i][0], z: L[i][1], b: 1, i, q: niveau(i, o) });
  const nums = (o) => (Array.isArray(o && o.b) ? o.b.filter((i, k, a) => L[i] && a.indexOf(i) === k) : []);
  /* les Zeni qui jouent vraiment dans ce salon : ceux qui tiennent dans les places libres */
  const duSalon = (r) => (JEUX[r.g] ? nums(r.o).slice(0, Math.max(0, JEUX[r.g] - r.p.length)).map((i) => zeni(i, r.o)) : []);
  const ajouter = (r, clan) => {
    const b = duSalon(r).map((x) => x.i),
      i = L.findIndex((_, k) => !b.includes(k));
    if (i < 0 || r.p.length + b.length >= (JEUX[r.g] || 0)) return;
    r.o.b = [...b, i];
    if (clan === 0 || clan === 1) r.o.k = Object.assign({}, r.o.k, { ["z" + i]: clan });
  };
  const retirer = (r, i) => {
    r.o.b = nums(r.o).filter((x) => x !== +i);
    if (r.o.k) delete r.o.k["z" + i];
  };
  /* choix de l'intelligence ; a = action, exemple = la ligne « Quelque chose de froid ? » */
  const reglage = (o, a, exemple) =>
    `<div class="zia-r"><div class="zia-q" role="group" aria-label="${T("Intelligence des Zeni")}">${NIV.map((x, i) => `<button data-a="${a}" data-v="${i}" aria-pressed="${i === q(o)}">${x[1]}${T(x[0])}</button>`).join("")}</div>${exemple ? `<p>${T("Quelque chose de froid ?")} <b>${T(NIV[q(o)][2])}</b></p>` : ""}</div>`;
  const insigne = (n) => `<span class="zia-n" role="img" aria-label="${T(NIV[n][0])}">${NIV[n][1]}</span>`;
  /* dégradés des Zeni, une fois dans la page : pour les écrans sans la foule du quiz (HoHo) */
  const defs = () => {
    if (document.getElementById("zia-defs")) return;
    const d = document.createElement("div");
    d.id = "zia-defs";
    d.setAttribute("aria-hidden", "true");
    d.innerHTML = AVB.DEFS();
    document.body.appendChild(d);
  };
  return { L, NIV, JEUX, zeni, duSalon, ajouter, retirer, reglage, insigne, defs };
})();
