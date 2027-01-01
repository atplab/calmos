/* Achats Google Play payés mais pas encore livrés (v2124, signalé : « Je viens d'acheter la clé mais je n'ai rien reçu »).
   native/calmos-native.js garde l'achat et réessaie tout seul ; ici, ce que le joueur voit : une fenêtre qui dit pourquoi, avec un code
   et « Réessayer ». Elle s'ouvre après deux échecs d'un achat qu'on vient de faire, ou en touchant le bouton d'un achat en attente
   (LIV.fiche(k)). À l'ouverture de l'app, un message suffit. Codes : fbShop.playVerify (firebase.js), functions/index.js, et P0 paiement
   différé, B0 Google Play muet, A0 / A1 / J0 dans calmos-native.js. */
const LIV = (() => {
  const B = () => (inStore() && window.CalmosBilling && CalmosBilling.attente ? CalmosBilling : null);
  const attente = (k) => {
    try {
      const b = B();
      return b ? b.attente(k) : null;
    } catch (x) {
      return null;
    }
  };
  const nom = (k) => {
    if ("cle_zeni" === k) return T("La clé de Zeni");
    const P = (window.PKS || {})[k],
      s = SHOPP.find((x) => x[0] === k);
    return P ? T(P.n) : s ? T("{n} bulles", { n: s[1].toLocaleString("fr-CA") }) : T("Ton achat");
  };
  const raison = (c) =>
    T(
      !c
        ? "Calmos vérifie ton achat auprès de Google."
        : /^(R0|B0)$/.test(c)
          ? "Calmos n’arrive pas à joindre Google ou son serveur. Vérifie ta connexion Internet."
          : "C401" === c
            ? "Connecte-toi à ton compte Calmos (Réglages) pour le recevoir."
            : /^(P0|S402)$/.test(c)
              ? "Google attend encore ton paiement. Ton achat arrivera dès qu’il sera accepté."
              : "S409" === c
                ? "Cet achat appartient déjà à un autre compte Calmos. Connecte-toi à ce compte pour le retrouver."
                : "S410" === c
                  ? "Google a annulé ou remboursé cet achat."
                  : "Le serveur de Calmos n’a pas encore pu confirmer ton achat. Ce n’est pas ta faute.",
    );
  /* phrase d'aide : inutile de racheter tant que Google garde le paiement */
  const aide = (c) =>
    "S410" === c || "S409" === c
      ? ""
      : T("Calmos réessaie tout seul. Ne le rachète pas : si rien n’arrive, Google te rembourse au bout de 3 jours environ.");
  let F = null; /* { o fenêtre, k } */
  const fermer = () => {
    F && F.o.remove();
    F = null;
  };
  const remplir = (cours) => {
    if (!F) return;
    const a = attente(F.k);
    if (!a) return fermer();
    F.o.querySelector(".lvr").textContent = raison(a.c);
    F.o.querySelector(".lva").textContent = aide(a.c);
    F.o.querySelector(".lvc").textContent = a.c ? T("Code : {c}. Si ça dure, écris à {m} avec ce code.", { c: a.c, m: "nextonset@pm.me" }) : "";
    const b = F.o.querySelector('[data-a="livRe"]');
    b.disabled = !!cours;
    b.textContent = T(cours ? "Vérification…" : "Réessayer");
  };
  function fiche(k) {
    if (!attente(k)) return;
    fermer();
    const o = document.createElement("div");
    o.id = "livo";
    o.className = "sfr";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "livt");
    o.innerHTML = `<div class="glass sfc shpc"><h2 id="livt">${T("Achat en attente")}</h2><b class="lvn"></b><p class="lvr" role="status"></p><p class="note lva"></p><p class="note lvc"></p><div class="lvb"><button class="btn" data-a="livRe"></button><button class="btn alt" data-a="livX">${T("Fermer")}</button></div></div>`;
    o.querySelector(".lvn").textContent = nom(k);
    o.addEventListener("click", (e) => e.target === o && fermer());
    document.body.appendChild(o);
    F = { o, k };
    remplir(!attente(k).c);
    o.querySelector('[data-a="livRe"]').focus({ preventScroll: true });
  }
  act.livX = fermer;
  act.livRe = async () => {
    if (!F) return;
    const f = F;
    remplir(1);
    const b = B();
    b && (await b.relancer(f.k));
    F === f && remplir();
  };
  /* les boutons d'achat déjà à l'écran suivent */
  const boutons = () => {
    try {
      CLEZ.achatMaj();
    } catch (x) {}
    try {
      BQPOP.maj();
    } catch (x) {}
  };
  let dit = {};
  document.addEventListener("calmos-achat", (ev) => {
    const d = ev.detail || {},
      k = d.k;
    if (d.ok) {
      F && F.k === k && fermer();
      delete dit[k];
      /* la livraison arrive par l'écoute de buys/<uid> (achats.js) ; secours si cette écoute s'est arrêtée : le serveur vient
         de confirmer ce pack, on l'ouvre directement */
      SHOPP.some((x) => x[0] === k) || pkPreuve(k, window.__fb && __fb.id);
      SHOPP.some((x) => x[0] === k) ||
        setTimeout(() => {
          try {
            st.get("pk:" + k, 0) || aqPkGrant(k);
          } catch (x) {}
        }, 4e3);
    } else if (d.parti) {
      F && F.k === k && fermer();
      delete dit[k];
    } else if (F && F.k === k) remplir();
    else if (d.n >= 2 && !dit[k] && "R0" !== d.c) {
      dit[k] = 1;
      d.neuf ? fiche(k) : shToast(T("{n} : achat pas encore confirmé. Calmos réessaie (code {c}).", { n: nom(k), c: d.c }));
    }
    boutons();
  });
  return { attente, fiche, fermer };
})();
window.LIV = LIV;
