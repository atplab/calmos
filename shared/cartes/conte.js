/* Cartes du conte (rareté de l'histoire) : chaque gardien apaisé donne sa carte, une fois, sans hasard ni double,
   et une bouteille verte (une par chapitre, e.h dans tirage.js).
   - CT.histoire() (tirage.js) lit la progression de l'aventure et ajoute ce qui manque : à la réussite, à l'ouverture de l'app,
     de l'album, et quand la progression arrive d'un autre appareil. Ceux qui ont déjà avancé reçoivent donc les leurs.
   - ctConte.gagne(k) : appelé par l'aventure quand le niveau k (0 à 99) est réussi ; ctConte.montre(fin) : la carte, au retour
     sur la carte de la mer. Réglage « Cartes à collectionner » masqué : rien ne se voit, tout est gardé. */
(function () {
  if (typeof CT === "undefined") return;
  let attente = null,
    ouvert = null;
  const NOMBT = { m: "une bouteille violette" };
  const coffre = (r) => {
    const c = r && r.coffres[0];
    if (c) gToast(`Collection « ${CTD.COLL.find((x) => x.id === c.col).nom} » terminée ! +${c.bulles} bulles${c.bouteille ? " et " + NOMBT[c.bouteille.c] : ""}`);
    return !!c;
  };
  const gagne = (k) => {
    if ((k + 1) % 10) return;
    const r = CT.histoire(),
      id = "con" + (k + 1) / 10;
    if (r && r.cartes.some((c) => c.id === id)) attente = { id, r };
  };
  function montre(fin) {
    const a = attente;
    attente = null;
    if (!a || ouvert || !CT.visible() || !window.ctCarte) return fin && fin();
    const C = CTD.CARTES[a.id],
      d = document.createElement("div");
    d.className = "ctcn";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");
    d.setAttribute("aria-label", C.nom);
    d.innerHTML = `<div class="ctcn-c"><i class="ctcn-l"></i>${ctCarte(a.id, {})}</div><p>Une carte du conte rejoint ton album</p>${a.r.bouteilles.length ? `<p class="ctv ctcn-v" style="--ctv:#6fd39b">${window.ctMiniBouteille ? ctMiniBouteille("v") : ""}<span>Une bouteille verte a rejoint tes bouteilles</span></p>` : ""}<button type="button" class="ctcn-b">Continuer</button>`;
    document.body.appendChild(d);
    const bk = window.__calmosBack,
      ferme = () => {
        if (!ouvert) return;
        ouvert = null;
        window.__calmosBack === ferme2 && (window.__calmosBack = bk);
        d.classList.remove("on");
        setTimeout(() => d.remove(), 300);
        coffre(a.r);
        fin && fin();
      },
      ferme2 = () => (ferme(), !0);
    ouvert = d;
    window.__calmosBack = ferme2;
    d.querySelector("button").addEventListener("click", ferme);
    requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("on")));
    setTimeout(() => ouvert === d && d.querySelector("button").focus({ preventScroll: true }), 350);
  }
  window.ctConte = { gagne, montre };

  // Progression déjà faite, ou venue d'un autre appareil : les cartes vont droit dans l'album.
  const rattrape = () => {
    const r = CT.histoire();
    if (!r || !CT.visible()) return;
    const n = r.cartes.length,
      b = r.bouteilles.length;
    gToast(
      n && b
        ? n > 1 || b > 1
          ? `Merci d’avoir avancé dans l’histoire ! Cartes du conte : ${n}, bouteilles vertes : ${b}`
          : "Merci d’avoir avancé dans l’histoire ! Une carte du conte et une bouteille verte pour toi"
        : b
          ? b > 1
            ? `${b} bouteilles ont rejoint tes bouteilles`
            : "Une bouteille a rejoint tes bouteilles"
          : n > 1
            ? `${n} cartes du conte ont rejoint ton album`
            : "Une carte du conte a rejoint ton album",
    );
    r.coffres.length && setTimeout(() => coffre(r), 3200);
  };
  const _set = st.set;
  let tr = 0;
  st.set = function (k) {
    const r = _set.apply(this, arguments);
    if (k === "av:b" || k === "av:m") clearTimeout(tr), (tr = setTimeout(rattrape, 1500));
    return r;
  };
  setTimeout(rattrape, 4000);
})();
