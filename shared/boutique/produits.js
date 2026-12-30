/* INTERRUPTEUR DES ACHATS EN ARGENT RÉEL (v2124, demandé le 24 déc. 2026 : « cache le passe clé et ses trucs et tous les achats, packs,
   bulles, etc. jusqu'à ce que je dise de les remettre »). ACHATS_TOUS = false : rien à vendre nulle part, sur Android comme sur le site,
   et rien ne revient tout seul, même à une date de vente (Pack Polaire, 26 déc.). Pour tout remettre à tout le monde, seulement quand
   il le dit : true, puis pousser.
   Exception depuis le 30 déc. 2026 (« Mon compte d'abord ») : les achats sont ouverts au seul compte admin (znAdm, conversations.js),
   connecté, dans l'app Android, pour essayer la clé de Zeni. ACHATS_OUVERTS se lit au moment même : autre compte, déconnecté, compte pas
   encore connu ou site = fermé. firebase.js appelle achCompte (achats.js) quand il change, pour refaire les écrans.
   Fermé : plus de fenêtre des bulles, d'onglet Packs, de clé de Zeni ni de ses objets (chemin, boutique, jardin, Chez Zeni), et leurs
   lignes de nouveautés sont tues (semaine.js). Reste toujours : ce que le joueur a déjà acheté ou gagné, le côté gratuit du chemin,
   les achats payés en bulles, et la livraison d'un achat déjà payé (livraison.js, calmos-native.js). */
const ACHATS_TOUS = false;
Object.defineProperty(window, "ACHATS_OUVERTS", {
  get() {
    if (ACHATS_TOUS) return true;
    try {
      return !!window.CalmosBilling && znAdm();
    } catch (x) {
      return false; /* page pas encore toute chargée */
    }
  },
});
const SHOPP = [
  ["p1", 100, "0,99 $", ""],
  ["p2", 350, "2,99 $", "+17 %"],
  ["p3", 700, "4,99 $", "+40 %"],
  ["p4", 2e3, "9,99 $", "Le plus populaire"],
  ["p5", 4500, "19,99 $", "Meilleure valeur"],
];
const SHOPL = {};
