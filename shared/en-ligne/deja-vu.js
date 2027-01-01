/* « Déjà vu » partagé entre les appareils d'un même compte (v2224, signalé le 30 déc. 2026 : « Nouveau dans ta boutique »,
   « Bravos reçus », les nouveautés et les conversations lues revenaient sur le site). Tout voyage dans kx (synchro-cles.js) :
     cle:of fenêtre de la clé de Zeni déjà ouverte   na:2027 « Bonne année » et son cadeau (aventure/nouvel-an.js)
     aq:nv dernier palier annoncé          cv:rd { ami : heure du dernier message lu }
     nw:bl bravos déjà montrés, en court : { ami : heure de son dernier bravo vu, "ami|aqX" : 1 }
     nt:vu notifications { id : minute × 4 + état }, état 1 = annoncée, 2 = lue, 3 = retirée (type « v »)
     vt:nd { ami : dernier jour où il a nourri mes poissons, déjà compté }   df:pay défis déjà réglés   soc:rf demandes refusées
   Partager la clé ne suffit pas : à l'ouverture, un message sort avant la réponse de la synchro. Chacun attend donc
   DVU.pret() (12 s au plus ; tout de suite sans compte ou hors ligne), et recu() range ce qui est déjà à l'écran. */
const DVU = (() => {
  const T0 = Date.now(),
    MAX = 12e3;
  let cache = 0, // passage en arrière-plan
    retour = 0, // retour à l'écran : 4 s pour laisser arriver ce qui a été vu ailleurs
    file = [],
    mt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cache = Date.now();
    else if (cache && Date.now() - cache > 6e4) retour = Date.now();
  });
  /* l'app est chargée en entier (sur un téléphone lent, un message partait avant la fin et revenait), et la synchro a répondu
     une première fois, ou il n'y a rien à attendre */
  const debut = () =>
    "loading" !== document.readyState && syncOk();
  const syncOk = () =>
    !st.get("sync:acc", !1) || Sy.synced || !1 === navigator.onLine || /^(na|err|ro|slow)$/.test(Sy.state) || Date.now() - T0 > MAX;
  const pret = () => debut() && !(Sy.synced && !1 !== navigator.onLine && Date.now() - retour < 4e3);
  const passer = () => {
    if (!pret()) return;
    clearInterval(mt);
    mt = 0;
    const L = file;
    file = [];
    L.forEach((f) => {
      try {
        f();
      } catch (e) {}
    });
  };
  /* fait f dès que c'est prêt (une seule fois, même demandé plusieurs fois) */
  const apres = (f) => {
    file.includes(f) || file.push(f);
    mt || (mt = setInterval(passer, 300));
  };
  /* un autre compte sur cet appareil : ce qui a été vu avec les amis du compte d'avant ne le suit pas (il le retrouve dans sa
     propre fiche en revenant, voir « mien » dans onSnap). df:pay reste : ses numéros sont uniques, et une récompense de défi
     ne doit jamais être redonnée. */
  const SOCIAL = "cv:rd cv:act cv:sd nw:brv nw:bl vt:nd soc:rf".split(" ");
  function compte(uid) {
    const o = st.get("vu:u", "") || st.get("soc:uid", "") || st.get("sync:uid", "");
    if (!uid) return;
    if (o && o !== uid)
      SOCIAL.forEach((k) => {
        delete mem[k];
        try {
          localStorage.removeItem(k);
        } catch (e) {}
      });
    st.get("vu:u", "") === uid || st.set("vu:u", uid);
  }
  /* des « déjà vu » viennent d'arriver d'un autre appareil : on range ce qui est affiché ici */
  function recu() {
    [
      () => window.CLEZ && CLEZ.vue && CLEZ.vue(+st.get("aq:nv", 1) || 1),
      () => window.cvVu && cvVu(),
      () => window.ntVu && ntVu(),
      () => (socDot(), socRefresh()),
    ].forEach((f) => {
      try {
        f();
      } catch (e) {}
    });
  }
  return { debut, pret, apres, compte, recu };
})();
window.DVU = DVU;
/* pastilles, compteurs et cadeaux de Social : comptés une fois la synchro arrivée */
setTimeout(() => {
  DVU.debut() ||
    DVU.apres(() => {
      SO.got && socMine();
      DVU.recu();
    });
}, 0);
