/* Tutoriels de Bons voisins (voir shared/ui/guide.js) : premier niveau guidé, puis une phrase à chaque nouveauté et au
   premier niveau sans cases vertes (12) : à côté (2), tout seul (4), pas près de (8), la tortue (11), un décor à placer (21),
   en haut et au fond (31), deux amis (41). Zeni montre le vrai geste. */
(() => {
  const Z = () => (window.VSNTU && VSNTU()) || null,
    dedans = () => cur === "voisins" && !!Z();
  let n0 = 0;
  const guide = (id, n, t, plus) =>
      TJ.ajouter(id, {
        ecran: () => dedans() && !Z().fini && (Z().lv === n || (id === "voisins" && TJ.vu(id) < 0)),
        garde: dedans,
        evite: ".vsnj",
        etapes: [{ t, saute: () => !Z().geste(), avant: () => (n0 = Z().gestes), trajet: () => Z().geste(), jusqua: () => Z().fini || Z().gestes > n0 }],
        fin: "",
        ...plus,
      }),
    mot = (id, n, t, plus) =>
      TJ.ajouter(id, {
        bref: 1,
        ecran: () => dedans() && !Z().fini && (typeof n === "function" ? n(Z().lv) : Z().lv === n) && !Z().gestes,
        garde: dedans,
        evite: ".vsnj",
        etapes: [{ t }],
        ...plus,
      }),
    neuf = { nouveau: 1 };
  guide("voisins", 0, "Il veut <b>une algue à côté</b> de lui. Glisse-le sur une case verte.", { fin: "Un cœur ! Il est content." });
  mot("voisins_cote", 1, "À côté, c’est <b>en haut, en bas, à gauche ou à droite</b>.");
  mot("voisins_seul", 3, "Les timides : <b>aucun animal</b> à côté d’eux. Une algue, ça va.", neuf);
  mot("voisins_pas", 7, "Sa carte dit aussi <b>ce qu’il ne veut pas</b> à côté de lui.", neuf);
  /* une fois, au premier niveau sans cases vertes */
  mot("voisins_sansvert", (lv) => lv > 10 && ![20, 30, 40].includes(lv), "<b>Plus de cases vertes</b> : lis les cartes. Un cœur, et c’est bon !");
  guide("voisins_tortue", 10, "La tortue prend <b>deux cases</b>. Glisse-la dans l’eau.", neuf);
  guide("voisins_decor", 20, "Il boude, sans algue. Pose-la <b>à côté de lui</b>.", neuf);
  mot("voisins_haut", 30, "Certains veulent nager <b>tout en haut</b>, d’autres <b>tout au fond</b>.", neuf);
  mot("voisins_amis", 40, "« Avec deux amis » : <b>deux voisins</b> à côté de lui, tortue comprise.", neuf);
})();
