/* Anglais : noms des jeux inventés en français (v1967, à sa demande). Ajoutés au dictionnaire et remplacés dans
   toutes les traductions déjà écrites (Tournade → Turnado), pour que le nom soit le même partout.
   Motuiles, Tèconta, Carcaché, Galacfish, HoHo et Aqua-match gardés tels quels, à sa demande. */
(() => {
  const N = { Tournade: "Turnado" };
  const M = LANGUES.en.mots;
  const re = new RegExp(Object.keys(N).join("|"), "g");
  for (const k in M) if ("string" == typeof M[k]) M[k] = M[k].replace(re, (x) => N[x]);
  Object.assign(M, N);
})();
