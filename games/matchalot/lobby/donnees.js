/* Le peu que le chemin doit savoir : les mondes (MONDES vient de build-matchalot.js), les signes, Zeni. Les poissons et le cachalot sont ceux du jeu. */
const DONNEES = { plongees: [{ nom: 'La première plongée', mondes: MONDES.map(([k, nom, n]) => ({ k, nom, niveaux: Array(n).fill('') })) }], signes: SIGNES, zeni: ZENI, poissons: {}, cachalot: null };
/* ce que l'app branche (app.js) : lancer un niveau, revenir aux jeux, tout ouvert, revoir les leçons */
const APP = { jouer() { }, sortir() { }, tout: () => false, revoir: () => '', difficile: true }; // difficile : false = la lanterne dit « bientôt » (MLDUR, entree.js)
