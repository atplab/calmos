/* « Reconnecte-toi » (demandé le 31 déc. 2026) : à l'ouverture, un petit message pour un joueur dont le compte s'est déconnecté tout seul.
   Pour qui : la synchro est restée allumée (« Me déconnecter » l'éteint) et cet appareil a déjà été relié à un compte (sync:uid), mais
   le serveur ou le téléphone n'a plus sa connexion. Jamais hors ligne, ni pendant le chargement, ni si Firebase n'a pas pu se charger
   ou vérifier la connexion (__fb.passager, firebase.js), ni sans accès aux comptes (moins de 14 ans, 14–17 ans sans accord).
   Quand : dans les 3 minutes d'une ouverture, sur une page principale, après 2,5 s sans autre fenêtre. « Plus tard » : pas avant
   3 jours (cx:nt, sur cet appareil). Calmos copie n'a pas de compte : Réglages › Compte y a un bouton pour voir le message. */
const RCX = (() => {
  const T0 = Date.now(),
    JOURS = 3 * 864e5;
  let libre = 0;
  const age = () => {
    try {
      const f = JSON.parse(localStorage.getItem("calmos-family-v1") || "null") || {};
      return "adult" === f.band || ("teen" === f.band && !0 === f.parent);
    } catch (x) {
      return !1;
    }
  };
  const perdue = () => {
    const f = window.__fb;
    return !!f && f.ready && !f.failed && !f.u && !f.passager && !offl() && !!st.get("sync:acc", !1) && !!st.get("sync:uid", "") && age();
  };
  const ferme = () => {
    const o = document.getElementById("rcxo");
    o && o.remove();
  };
  function montre() {
    ferme();
    const o = document.createElement("div");
    o.id = "rcxo";
    o.className = "sfr";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "rcxt");
    o.innerHTML = `<div class="glass sfc"><h2 id="rcxt">${T("Reconnecte-toi")}</h2><p>${T("Ton compte s’est déconnecté tout seul. Ta progression est toujours sur cet appareil.")}</p><p>${T("En te reconnectant, tu retrouves aussi tes amis et tes packs.")}</p><button class="btn" data-a="rcxGo">${T("Me reconnecter")}</button><button class="btn alt" data-a="rcxNon">${T("Plus tard")}</button></div>`;
    o.addEventListener("click", (e) => e.target === o && act.rcxNon());
    document.body.appendChild(o);
  }
  Object.assign(act, {
    rcxGo() {
      ferme();
      window.__fb && __fb.open ? __fb.open() : shToast(T("La connexion ne marche pas dans Calmos copie."));
    },
    rcxNon() {
      ferme();
      st.set("cx:nt", Date.now());
    },
    rcxVoir: montre,
  });
  const mt = setInterval(() => {
    if (!window.__fb || playing || Date.now() - T0 > 18e4 || __fb.u) return clearInterval(mt);
    if (!perdue() || !ANNONCE.libre()) return void (libre = 0);
    libre = libre || Date.now();
    if (Date.now() - libre < 2500) return;
    clearInterval(mt);
    Date.now() - (+st.get("cx:nt", 0) || 0) < JOURS || montre();
  }, 500);
  return { montre, perdue };
})();
