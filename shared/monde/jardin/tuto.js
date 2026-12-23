/* Tutoriel du coin jardin (v2091, voir shared/ui/tutoriels-jeux.js) */
(() => {
  if (!window.TJ) return;
  const q = (s) => document.querySelector(s);
  TJ.ajouter("jardin", {
    ecran: () => !!window.COINJ && COINJ.la() && !q("#jdsh:not([hidden])"),
    garde: () => !!q(".aqfs") && (COINJ.la() || !!q("#jdsh")),
    etapes: [
      {
        v: 3,
        t: "Voici ton <b>jardin</b>, juste à droite de ton aquarium ! Glisse vers la droite pour y venir, vers la gauche pour repartir.",
        pc: "Voici ton <b>jardin</b>, juste à droite de ton aquarium ! Tire l’eau avec la souris, ou touche les boutons <b>Jardin</b> et <b>Aquarium</b>.",
      },
      { v: 3, sel: '.cjbar [data-a="jdpl"]', t: "Touche <b>Boutique</b>, choisis une graine, puis une place dans le sable. Les plantes que tu gardes pour plus tard sont dans <b>Inventaire</b>." },
      {
        v: 3,
        sel: ".cjp",
        t: "Touche une plante pour voir où elle en est. Pour la <b>déplacer</b>, garde le doigt dessus, puis glisse.",
        pc: "Clique sur une plante pour voir où elle en est. Pour la <b>déplacer</b>, attrape-la avec la souris.",
      },
      { v: 3, sel: "#cjb", t: "Une plante fleurie fait des <b>bulles</b> toutes les 4 h, 2 récoltes au plus. Rien ne fane : reviens quand tu veux 🌿", btn: "C’est parti", end: 1 },
    ],
  });
  /* un mini-tutoriel par geste nouveau ; planter et tailler s'expliquent dans leur bulle (loupe.js), le bouquet sur sa carte */
  const libre = () => !!window.COINJ && COINJ.la() && !q("#jdsh:not([hidden]),.cjl,#aqnm") && JD.mode() === null && !COINJ.GESTE.actif();
  const garde = () => !!window.COINJ && COINJ.la();
  TJ.ajouter("jardin-algue", {
    ecran: () => libre() && TJ.vu("jardin") >= 3 && !!q(".cj .cjm"),
    garde,
    etapes: [
      {
        sel: ".cj .cjm",
        t: "Une <b>algue</b> a poussé dans ton jardin. Pose le doigt dessus et tire doucement vers le haut, jusqu’à ce que sa racine lâche. Rien ne presse, elle ne fait pas de mal.",
        pc: "Une <b>algue</b> a poussé dans ton jardin. Attrape-la avec la souris et tire doucement vers le haut, jusqu’à ce que sa racine lâche. Rien ne presse, elle ne fait pas de mal.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
  TJ.ajouter("jardin-plantes", {
    ecran: () => libre() && TJ.vu("jardin") >= 3 && !!q(".cj .cjp"),
    garde,
    etapes: [{ sel: ".cj .cjp", t: "Chaque plante a son <b>caractère</b>, son geste et son petit bruit. Touche-la pour faire connaissance !", pc: "Chaque plante a son <b>caractère</b>, son geste et son petit bruit. Clique dessus pour faire connaissance !", btn: "Compris", end: 1 }],
  });
  TJ.ajouter("jardin-visite", {
    ecran: () => libre() && TJ.vu("jardin") >= 3 && !!q(".cj .cjp.exi"),
    garde,
    etapes: [
      {
        sel: ".cj .cjp.exi",
        t: "Cette plante est <b>exigeante</b>. Touche-la une fois par jour : ses bulles augmentent de moitié pendant 24 h. Si tu l’oublies, elle ne perd rien.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
  TJ.ajouter("jardin-compost", {
    ecran: () => libre() && TJ.vu("jardin-algue") >= 1 && !q(".cj .cjm.tenue,.cjvo") && +JD.lire().pk > 0,
    garde,
    etapes: [
      {
        sel: '.cjbar [data-a="jdco"]',
        t: "Les algues et les feuilles coupées deviennent du <b>compost</b> dans ce coquillage. Glisse-le sur une plante : elle pousse 2 h plus vite.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
})();
