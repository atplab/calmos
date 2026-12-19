/* Anglais : noms des jeux inventés en français (v1967, à sa demande). Ajoutés au dictionnaire et remplacés dans
   toutes les traductions déjà écrites (Motuiles → Wordtiles…), pour que le nom soit le même partout.
   Galacfish, HoHo et Aqua-match se lisent déjà en anglais : gardés. */
(() => {
  const N = { Motuiles: "Wordtiles", "Tèconta": "Blockalm", Tournade: "Turnado", "Carcaché": "Cardhide" };
  const M = LANGUES.en.mots;
  const re = new RegExp(Object.keys(N).join("|"), "g");
  for (const k in M) if ("string" == typeof M[k]) M[k] = M[k].replace(re, (x) => N[x]);
  Object.assign(M, N);
})();
