/* Cartes à collectionner, étape 4d : images des cartes (cartes/img/<id>.webp, 680×620 environ, tirées des maquettes).
   Chargées à la demande (au ramassage d'une bouteille), gardées hors ligne par sw.js (cache ndc-cartes).
   ctImageCarte(id) = image prête ou null (tramerCarte de maree.js met alors un fond de mer) ;
   ctPrechargerImages(ids) = promesse résolue quand elles sont prêtes, en erreur ou après 2,5 s. */
(function () {
  const IM = {};
  function charger(id) {
    if (IM[id]) return IM[id];
    const o = (IM[id] = { ok: false, im: new Image() });
    o.p = new Promise((res) => {
      o.im.onload = () => {
        const fin = () => ((o.ok = true), res(o));
        o.im.decode ? o.im.decode().then(fin, fin) : fin();
      };
      o.im.onerror = () => (delete IM[id], res(o)); // réessayée au prochain ramassage
    });
    o.im.decoding = "async";
    o.im.src = "cartes/img/" + encodeURIComponent(id) + ".webp";
    return o;
  }
  window.ctImageCarte = (id) => (IM[id] && IM[id].ok ? IM[id].im : null);
  window.ctPrechargerImages = (ids) =>
    Promise.race([Promise.all((ids || []).filter((id) => window.CTD && CTD.CARTES[id]).map((id) => charger(id).p)), new Promise((r) => setTimeout(r, 2500))]);
})();
