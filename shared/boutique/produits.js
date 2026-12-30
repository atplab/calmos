/* INTERRUPTEUR DES ACHATS EN ARGENT RÉEL. Cachés le 24 déc. 2026 (v2124, demandé), ouverts à son compte seul le 30 déc. (v2221), puis
   à tous les joueurs de l'app Android le même jour (v2227 : « Oui, ouvre à tous »), une fois sa clé de Zeni arrivée.
   ACHATS_TOUS = false : ils se referment pour tout le monde, sauf le compte admin (znAdm, conversations.js), et rien ne revient tout
   seul, même à une date de vente.
   Toujours fermés sur le site : le paiement par Stripe n'a pas été réouvert (il faudrait déployer createCheckout et stripeWebhook, et
   sa demande). ACHATS_OUVERTS se lit au moment même ; firebase.js appelle achCompte (achats.js) quand il change, pour refaire les écrans.
   Fermé : plus de fenêtre des bulles, d'onglet Packs, de clé de Zeni ni de ses objets (chemin, boutique, jardin, Chez Zeni), et leurs
   lignes de nouveautés sont tues (semaine.js). Reste toujours : ce que le joueur a déjà acheté ou gagné, le côté gratuit du chemin,
   les achats payés en bulles, et la livraison d'un achat déjà payé (livraison.js, calmos-native.js). */
const ACHATS_TOUS = true;
Object.defineProperty(window, "ACHATS_OUVERTS", {
  get() {
    if (!window.CalmosBilling) return false; /* seulement l'app Android (native/calmos-native.js, chargé avant la page) */
    if (ACHATS_TOUS) return true;
    try {
      return znAdm();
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
