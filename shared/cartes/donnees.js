/* Cartes à collectionner, étape 1 (déc. 2026) : catalogue et réglages du tirage. Décisions : docs/journal.md,
   section « Cartes à collectionner ». Une collection = 9 cartes : 6 de sa rareté, puis 3 de la rareté au-dessus
   (collection légendaire : les 3 dernières sont des légendaires spéciales, sp: 1). Lisible aussi par Node
   (scripts/simuler-cartes.js). */
(function (G) {
  // Raretés, de la plus commune à la plus rare (index = r).
  const RAR = [
    { id: "c", nom: "Commune" },
    { id: "pc", nom: "Peu commune" },
    { id: "r", nom: "Rare" },
    { id: "e", nom: "Épique" },
    { id: "l", nom: "Légendaire" },
    { id: "h", nom: "Conte" }, // hors échelle : jamais tirée, vendue, échangée ni en double ; gagnée dans l'histoire
  ];
  // Bouteilles : n cartes, g = rareté garantie (au moins 1 carte de cette rareté ; -1 = aucune).
  const BOUT = {
    p: { nom: "Petite", n: 2, g: -1 },
    v: { nom: "Verte", n: 3, g: 1 },
    b: { nom: "Bleue", n: 4, g: 2 },
    m: { nom: "Violette", n: 5, g: 3 },
    o: { nom: "Dorée", n: 6, g: 4 },
  };
  const ORDRE = ["p", "v", "b", "m", "o"];
  // Couleur d'une bouteille gagnée en jouant (%).
  const GRILLE_JEU = { p: 50, v: 30, b: 13, m: 5, o: 2 };
  // Rareté des autres places d'une bouteille (%, par rareté). Réglé par la simulation.
  const POIDS = [60, 26, 9.5, 3.5, 1];
  const REGLES = {
    max: 30, // bouteilles gardées au plus
    filet: 4, // après 4 bouteilles sans nouvelle carte, la suivante en apporte une
    jeuPas: 6, // 1 bouteille tous les 6 niveaux joués
    jeuMax: 5, // 5 par jour au plus
    maxDoublons: 4, // au-delà de 4 doublons d'une carte (5 exemplaires), elle donne des bulles
    reserve: 3, // jours de cadeau du jour gardés
    demandes: 3, // « Je cherche »
    donsEnvoyes: 3,
    donsRecus: 5,
  };
  // Kiosque de Zeni : 3 places par jour, rareté de chaque place (%), prix en doublons.
  const KIOSQUE = { places: 3, poids: [55, 25, 13, 6, 1], prix: [4, 8, 16, 30, 60] };
  // Bulles d'un exemplaire en trop (au-delà de maxDoublons), selon la rareté.
  const SURPLUS = [1, 2, 4, 8, 15];
  // Récompense d'une collection terminée, selon sa rareté.
  const RECOMP = [
    { b: 200, bt: "v" },
    { b: 350, bt: "b" },
    { b: 600, bt: "m" },
    { b: 900, bt: "o" },
    { b: 1500, bt: null },
    { b: 600, bt: "m" },
  ];

  // fin : dernier jour inclus (AAAA-MM-JJ), la collection quitte ensuite les tirages.
  // debut : premier jour (AAAA-MM-JJ) ; avant, la collection est cachée et hors des tirages (sorties un samedi après l'autre).
  // h : collection de l'histoire (rareté Conte), une carte par gardien apaisé (CTT.histoire), dans l'ordre des chapitres.
  const COLL = [
    { id: "con", nom: "Les gardiens de l’océan", r: 5, h: 1, cartes: ["La Hâte respire enfin", "Le Doute voit plus clair", "Le Regret lâche prise", "La Colère retrouve son calme", "La Peur sort de sa cachette", "L’Envie aime sa lueur", "La Honte n’a plus rien à cacher", "La Solitude se fait un ami", "Le Découragement remonte", "Le Vacarme s’endort"] },
    { id: "rec", nom: "Le récif qui joue", r: 0, cartes: ["Le mot du poisson-lune", "Duel de crabes", "La seiche peintre", "Tortue zen", "Le poisson-clown du 2048", "Les néons en Tèconta", "Les méduses fusionnent", "Le cavalier hippocampe", "Zeni guide le banc"] },
    { id: "bal", nom: "Balade des aquariums", r: 0, cartes: ["Matin au Lagon", "Les colonnes d’Atlantide", "Sieste au Jardin zen", "Couleurs du Grand récif", "Glissade polaire", "Cache-cache au jardin", "La lanterne des abysses", "Nuit aux étoiles", "Le bal des bettas"] },
    { id: "prt", nom: "Le port des amis", r: 0, debut: "2026-12-19", cartes: ["Lanternes au couchant", "Visite au hublot", "La course des barques", "Sous la barque", "Zeni monte à bord", "Les lanternes flottantes", "La bouteille du matin", "Le grand rassemblement", "Un message pour toi"] },
    { id: "pou", nom: "Les bébés de la Pouponnière", r: 0, debut: "2027-01-16", cartes: ["Le toboggan de Frisbee", "Cache-cache dans le coquillage", "La balade en file", "Les petits espions", "Bonne nuit, Sieste", "La ronde des bulles", "Le goûter de plancton", "Une visite chez les grands", "Tous ensemble !"] },
    { id: "noe", nom: "Un Noël pour Zeni", r: 1, fin: "2027-01-06", cartes: ["Le sapin tordu", "Le petit pain chaud", "L’ange de neige", "Le plus beau cadeau", "Le matin blanc", "La boulangerie", "Le sapin de tout le monde", "Toc, toc ! Entre vite", "Une année à vivre"] },
    { id: "ric", nom: "Ricochets", r: 2, cartes: ["Le lac de Zeni", "Brume sur l’étang", "Le lac de montagne", "La crique", "Le fjord", "Feuilles d’automne", "Le volcan qui dort", "La lagune", "Le lac gelé"] },
    { id: "mer", nom: "Les merveilles de l’aquarium", r: 3, cartes: ["Le bébé narval", "La tortue de mer", "L’axolotl", "La raie manta", "Le bébé requin-baleine", "Le lumignon étoilé", "La koï céleste", "La raie aurore", "Le poisson cristal"] },
    { id: "arc", nom: "La salle d’arcade", r: 3, debut: "2027-01-09", cartes: ["Le pro du casse-briques", "Pépite file vers l’anémone", "Sieste joue à cache-cache", "La tortue et le trésor en pixels", "Boulette s’endort sur la borne", "La courte échelle", "La raie aurore et la reine des méduses", "Le lumignon éclaire les abysses", "Toute la bande à l’arcade"] },
    { id: "aby", nom: "Les trésors des abysses", r: 4, rec: "dragon", debut: "2027-01-02", cartes: ["La lanterne guide Pépite", "Frisbee se cache sous le sable", "Sieste dort contre l’ammonite", "La cheminée réchauffe la bande", "La tortue passe sous l’arche", "Boulette et le bénitier", "Zeni trouve le trésor", "Le poisson cristal dans la géode", "Le poisson‑dragon des abysses"] },
  ];

  // Cartes à plat : id = collection + numéro (rec1…rec9).
  const CARTES = {};
  for (const c of COLL) {
    c.ids = c.cartes.map((nom, i) => {
      const id = c.id + (i + 1);
      CARTES[id] = { id, nom, col: c.id, r: c.h ? c.r : Math.min(4, c.r + (i >= 6 ? 1 : 0)), sp: c.r === 4 && i >= 6 ? 1 : 0, h: c.h ? i + 1 : 0 };
      return id;
    });
  }

  const CTD = { RAR, BOUT, ORDRE, GRILLE_JEU, POIDS, REGLES, KIOSQUE, SURPLUS, RECOMP, COLL, CARTES };
  G.CTD = CTD;
  if (typeof module !== "undefined") module.exports = CTD;
})(typeof window !== "undefined" ? window : globalThis);
