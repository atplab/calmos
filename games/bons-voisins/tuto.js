/* Tutoriels de Bons voisins (voir shared/ui/tutoriels-jeux.js) : premier niveau guidé, puis une petite leçon à chaque
   nouveauté, et au premier niveau sans cases vertes (12) : à côté (2), tout seul (4), pas près de (8), la tortue (11), un décor à placer (21), en haut et au fond (31),
   deux amis (41). La main montre le vrai geste. */
(() => {
  const Z = () => (window.VSNTU && VSNTU()) || null,
    dedans = () => cur === "voisins" && !!Z();
  let n0 = 0;
  const geste = (t, plus) => ({
      sel: ".vsnj",
      skip: () => !Z() || !Z().geste(),
      pre: () => (n0 = Z() ? Z().gestes : 0),
      trajet: () => (Z() ? Z().geste() : null),
      until: () => !Z() || Z().fini || Z().gestes > n0,
      t,
      ...plus,
    }),
    guide = (id, n, t, plus) => TJ.ajouter(id, { ecran: () => dedans() && !Z().fini && (Z().lv === n || (id === "voisins" && TJ.vu(id) < 0)), garde: dedans, etapes: [geste(t, plus)] }),
    mot = (id, n, t, plus) => TJ.ajouter(id, { ecran: () => dedans() && !Z().fini && Z().lv === n && !Z().gestes, garde: dedans, etapes: [{ sel: ".vsnj", t, btn: "D’accord", end: 1, ...plus }] });
  guide("voisins", 0, "Ce poisson veut <b>une algue à côté</b> de lui. Glisse-le sur une case verte : elles lui plaisent.");
  mot("voisins_cote", 1, "À côté, c’est <b>en haut, en bas, à gauche ou à droite</b>. Un poisson content montre un cœur.");
  mot("voisins_seul", 3, "Les timides veulent être <b>tout seuls</b> : aucun animal à côté d’eux. Une algue ou un rocher, ça va.", { nouveau: 1 });
  mot("voisins_pas", 7, "Un poisson peut aussi dire <b>ce qu’il ne veut pas</b> à côté de lui. C’est écrit sur sa carte.", { nouveau: 1 });
  /* une fois, au premier niveau sans cases vertes */
  TJ.ajouter("voisins_sansvert", {
    ecran: () => dedans() && !Z().fini && Z().lv > 10 && ![20, 30, 40].includes(Z().lv) && !Z().gestes,
    garde: dedans,
    etapes: [{ sel: ".vsnj", t: "À partir d’ici, <b>plus de cases vertes</b> : lis les cartes. Le cœur ou la moue te dit s’il est content.", btn: "D’accord", end: 1 }],
  });
  guide("voisins_tortue", 10, "La tortue est grande : il lui faut <b>deux cases côte à côte</b>. Glisse-la dans l’eau.", { nouveau: 1 });
  guide("voisins_decor", 20, "Ce poisson boude : il n’a pas d’algue. Pose-la <b>à côté de lui</b>.", { nouveau: 1 });
  mot("voisins_haut", 30, "Certains veulent nager <b>tout en haut</b>, sur la première rangée. D’autres, <b>tout au fond</b>.", { nouveau: 1 });
  mot("voisins_amis", 40, "« Avec deux amis » : il lui faut <b>deux voisins</b> à côté de lui, des poissons ou la tortue.", { nouveau: 1 });
})();
