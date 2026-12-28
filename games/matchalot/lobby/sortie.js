/* La même source sert deux fois : dans la page, elle donne le chemin au jeu ; dans l'atelier (un Worker), elle peint les décors à côté, pour que
   la mer glisse sans s'arrêter. L'atelier reçoit d'abord l'écran et le joueur, puis des commandes ; il rend des images prêtes à poser. */
if (ATELIER) {
  let vue = null, lot = 0;
  self.onmessage = ({ data: d }) => {
    if (d.e) { lot = d.lot; vue = new VERSIONS[d.v](new Etat(d.e), { fige: true }); vue.nuit = d.nuit; vue.taille(d.W, d.H, d.dpr); return; } if (d.lot !== lot) return;
    const c = vue.fabrique(d.nom, d.quoi), image = c.transferToImageBitmap(); self.postMessage({ lot, nom: d.nom, image }, [image]);
  };
} else {
  DONNEES.cachalot = MCL.commun.CACHALOT; for (const k of NAGEURS) DONNEES.poissons[k] = MCL.commun.POISSONS[k];
  MCL.lobby = { APP, Etat, Vue: VERSIONS.e1, prete, images: IMAGES, oublie() { oublie(); Livre.im = {}; Livre.demande = {}; Livre.films = Livre.L = null; BULLE = null; } };
}
