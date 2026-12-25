/* Le port des amis (Social ; voir shared/ui/guide.js) : une ou deux phrases à la première visite de chaque page, une fois.
   Le reste vient au bon moment (une demande d'ami, un défi reçu…). Un id par page : social-port (accueil), social-amis,
   social-profil, social-cv (Discussion), social-cvl (page Conversations), social-defis, social-nouvelles (Quoi de neuf, après
   social-port), social-vitrine (visite d'aquarium), social-deco (déco de la semaine). */
(() => {
  const q = (s) => GUIDE.vis(s);
  const SOv = () => (typeof SO !== "undefined" ? SO : {});
  /* rien par-dessus : feuille de confidentialité, « Lire un bateau », carte de niveau, cadeau… */
  const libre = () => !document.querySelector(".pv-ov, #ptleg, .aqnv, .clz-nv, .clz-vo, .clz, .pou-cad, .bqkpop");
  const port = (v) => {
    const p = q("#soc .port");
    return !!p && !p.classList.contains("v-calme") && (v ? p.classList.contains(v) : !/\bv-(amis|pf|cv|mod)\b/.test(p.className));
  };
  const page = (id, ecran, garde, etapes, aides) => TJ.ajouter(id, { bref: 1, ecran: () => ecran() && libre(), garde, etapes, aides: aides && aides.map((a) => ({ ...a, si: (r, d) => libre() && a.si(r, d) })) });

  page(
    "social-port",
    () => port() && !!q("#soc .pt-bande .pt-b"),
    () => port() || !!q("#ptleg"),
    [{ t: "Le port des amis ! Chaque barque, <b>c’est un ami</b>. Touche-la.", halo: "#soc .pt-bande" }],
    [
      { id: "lire", si: (r, d) => port() && r > 5 && d > 5, t: "Lanternes, étiquettes ? <b>?</b> t’explique tout.", sel: ".pt-aide" },
      { id: "ajouter", si: (r, d) => port() && r > 6 && d > 15, t: "Pour ajouter un ami, ouvre <b>Mes amis</b>.", halo: "#soc .pt-mes" },
    ],
  );
  const amis = () => SOv().vw === "amis" && port("v-amis");
  page(
    "social-amis",
    () => amis() && !!q("#soc .pt-amis .pt-add"),
    amis,
    [{ t: "Entre <b>le code</b> d’un ami, ou donne-lui le tien.", evite: "#soc .pt-add" }],
    [
      { id: "demande", si: () => amis() && !!q("#soc .pt-dem"), t: "Une <b>demande d’ami</b> ! Un refus reste secret.", halo: "#soc .pt-dem" },
      { id: "rejoindre", si: () => amis() && !!q('#soc [data-a="ptRej"]'), t: "Une place libre : <b>rejoins</b> sa partie.", halo: '#soc [data-a="ptRej"]' },
    ],
  );
  const profil = () => port("v-pf") && !port("v-mod");
  page(
    "social-profil",
    () => profil() && SOv().pf && SOv().pf !== SOv().uid && !!q('#soc [data-a="socJe"]'),
    profil,
    [{ t: "<b>Jouez ensemble</b>, écris-lui ou lance-lui un défi.", evite: ['#soc [data-a="socJe"]', '#soc [data-a="ptDefi"]'] }],
    [
      { id: "aquarium", si: (r) => profil() && r > 5 && !!q('#soc [data-a="vtOpen"]'), t: "Va voir <b>son aquarium</b> et nourrir ses poissons !", halo: '#soc [data-a="vtOpen"]' },
      { id: "menu", si: (r, d) => profil() && d > 15 && r > 5 && !!q('#soc [data-a="pfMenu"]'), t: "Retirer, signaler ou bloquer : <b>c’est ici</b>.", halo: '#soc [data-a="pfMenu"]' },
    ],
  );
  const cvs = () => SOv().vw === "cvs" && port("v-cvs");
  page("social-cvl", () => cvs() && !!q("#soc #crl .cr-rw"), cvs, [{ t: "Bulle <b>blanche</b> : un message à lire. <b>Mauve</b> : un défi.", evite: "#soc #crl .cr-rw" }], [{ id: "ecrire", si: (r) => cvs() && r > 6, t: "Pour écrire, tape <b>le nom d’un ami</b> ici.", halo: "#soc .cr-ti .pt-cvf" }]);
  const onglet = (k) => `#soc .pt-cvtb[data-v="${k}"]`,
    cv = () => port("v-cv") && !!q("#soc .pt-cvw");
  page("social-cv", () => cv() && !!q(onglet("stk")), cv, [{ t: "Écris-lui, envoie un <b>autocollant</b> ou lance un défi.", evite: ["#soc #soc-cvin", onglet("stk"), "#soc #cvl"] }]);
  const defis = () => SOv().vw === "defis" && port("v-defis");
  page("social-defis", () => defis() && !SOv().dfN && !!q("#soc .df-la"), defis, [{ t: "Le même niveau pour vous deux : <b>le plus rapide gagne</b> 30 bulles.", halo: "#soc .df-la" }], [{ id: "essais", si: (r) => defis() && r > 6, t: "<b>3 essais</b> chacun, et 7 jours pour jouer." }]);
  page("social-nouvelles", () => TJ.vu("social-port") > 0 && port() && !!q("#soc .nw .nw-rw"), () => port(), [{ t: "Un ami a réussi quelque chose : dis-lui <b>Bravo</b> !", halo: '#soc .nw [data-a="nwBravo"]' }]);
  const vit = () => !!q(".aqfs.vt .vt-ui .vt-bas");
  page("social-vitrine", vit, vit, [{ t: "Son aquarium ! <b>Nourris</b> ses poissons, et dis-lui bravo.", halo: ".vt-bas" }]);
  const deco = () => SOv().vw === "deco" && port("v-deco");
  page("social-deco", () => deco() && !!q("#soc .ds-big"), deco, [{ t: "On la gagne <b>tous ensemble</b> : chaque niveau fini compte.", evite: "#soc .ds-big" }], [{ id: "coucou", si: (r) => deco() && r > 5 && !!q("#soc .ds-re"), t: "Un ami n’a pas joué ? Envoie-lui un <b>coucou</b>.", halo: "#soc .ds-re" }]);
})();
