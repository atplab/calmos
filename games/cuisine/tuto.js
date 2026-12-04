/* Tutoriel de la Cuisine (voir shared/ui/tutoriels-jeux.js) : la main guide chaque geste du premier service.
   Le prochain geste vient de KZTU().suivant() (même logique que l’ampoule, sans rien changer au jeu).
   Il remplace la note d’accueil du niveau 1 (kz:t), qui est fermée au lancement. */
(() => {
  const q = (s) => document.querySelector(s);
  const K = () => (window.KZTU && KZTU()) || null;
  const nom = (id) => (typeof KZI !== "undefined" && KZI[id] ? KZI[id].n : id);
  const sushi = () => typeof KZR !== "undefined" && KZR === 2;
  const texte = (a) => {
    if (!a) return "";
    if (a.k === "P") return "Touche cette <b>assiette</b>.";
    if (a.k === "G")
      return sushi() ? "Les tranches sont prêtes : touche la <b>planche</b>." : "C’est cuit ! Touche le <b>grill</b> pour la mettre dans le plat.";
    if (a.k === "C") return "Le plat est prêt : touche le <b>client</b> pour le servir.";
    if (a.k === "H") return "D’abord le plat : touche encore ici pour reposer ce que tu tiens.";
    if (a.k === "F") return `Prends ${a.id === "fries" ? "un bol" : "un verre"} ici, puis touche le client.`;
    if (a.k === "W") return "Ça cuit… Attends un petit instant.";
    const k = (KZI[a.id] || {}).k;
    if (a.id === "fries" || a.id === "drink") return `Le client veut aussi ${a.id === "fries" ? "des " + nom("fries") : "une " + nom("drink")} : touche ici pour en préparer.`;
    if (k === "b") return `Commence par la base : touche « ${nom(a.id)} ».`;
    if (k === "p") return sushi() ? `Touche « ${nom(a.id)} » : il se découpe sur la planche.` : `Touche « ${nom(a.id)} » : elle part sur le grill.`;
    return `Ajoute « ${nom(a.id)} ».`;
  };
  const cle = (a) => (a ? a.k + (a.s || "") : "");
  // un geste guidé : la main va sur le bon bouton ; l’étape finit dès que le geste suivant change
  const geste = () => {
    let k0 = "";
    return {
      skip: () => !K() || K().sv > 0 || K().fini,
      pre() {
        const a = K().suivant();
        k0 = cle(a);
        this.sel = a.s && q(a.s) ? a.s : "#kzk";
        this.geste = a.s && q(a.s) ? "toucher" : "";
        this.t = texte(a);
      },
      until: () => !K() || K().sv > 0 || K().fini || cle(K().suivant()) !== k0,
      t: "",
    };
  };
  TJ.ajouter("cuisine", {
    ecran: () => cur === "cuisine" && playing && !!K() && K().pret && !K().fini && K().sv === 0 && !q("#kzov:not([hidden])"),
    garde: () => cur === "cuisine" && !!q("#kzg"),
    etapes: [
      {
        sel: "#kzcu",
        pre: () => {
          // l’ancienne note d’accueil ferait doublon
          K() && K().note && act.kzX && act.kzX();
        },
        t: "Bienvenue en <b>Cuisine</b> ! Regarde la <b>bulle</b> du client : c’est sa commande.",
      },
      { sel: "#kzk", t: "Prépare le plat dans l’ordre, je te montre chaque geste." },
      ...Array.from({ length: 14 }, geste),
      {
        sel: "#kzcu",
        skip: () => !K() || K().sv < 1,
        t: "Client servi ! Pas de chrono : seuls tes gestes font patienter les clients.",
      },
      { sel: ".hintb", skip: () => !q(".hintb"), t: "Perdu ? L’<b>ampoule</b> montre le prochain geste." },
      { t: "Sers tous les clients. Bon service 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
