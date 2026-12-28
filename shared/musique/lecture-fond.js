/* Le son continue écran éteint ou appli quittée : le mode Dormir d'Escale (« dodo ») et le lecteur de musique (« lecteur »).
   App Android : LectureService (android/…/LectureService.java) garde le droit de jouer (obligatoire depuis Android 17) et montre
   une notification avec Pause et Arrêter. Vieille version de l'app ou site web : rien à faire ici, le navigateur s'en occupe.
   LECF.poser(qui, {titre, texte, joue, image?, fin?}, {pause, lecture, arreter}), LECF.retirer(qui). Dormir passe avant le lecteur. */
window.LECF = (() => {
  const Q = {};
  let ecoute = 0,
    pose = 0;
  const P = () => {
      const C = window.Capacitor;
      return C && C.isPluginAvailable && C.isPluginAvailable("CalmosLecture") && C.Plugins ? C.Plugins.CalmosLecture : null;
    },
    premier = () => Q.dodo || Q.lecteur;
  function envoyer() {
    const p = P();
    if (!p) return Promise.resolve(false);
    if (!ecoute) {
      ecoute = 1;
      p.addListener("action", (e) => {
        const q = premier();
        q ? q.actions[e.a] && q.actions[e.a]() : p.retirer().catch(() => {});
      });
    }
    const q = premier();
    if (!q) return pose ? ((pose = 0), p.retirer().then(() => false, () => false)) : Promise.resolve(false);
    pose = 1;
    return p
      .poser(Object.assign({ canal: T("Musique et sons"), motPause: T("Pause"), motLecture: T("Reprendre"), motArreter: T("Arrêter") }, q.infos))
      .then(() => true, () => ((pose = 0), false));
  }
  return {
    dispo: () => !!P(),
    poser: (qui, infos, actions) => ((Q[qui] = { infos, actions }), envoyer()),
    retirer: (qui) => (Q[qui] ? (delete Q[qui], envoyer()) : Promise.resolve(false)),
  };
})();
