/* Galerie des poissons (demandé, 31 déc. 2026) : tous les modèles 3D de l'aquarium, adoptés ou non, pour voir comment ils
   sont faits. Seulement dans Calmos copie (window.__artf) : ni le bouton ni l'écran n'existent dans l'app des joueurs.
   Grille : une photo du vrai modèle (AQ3.photo), prise quand la tuile arrive à l'écran. Toucher une tuile : l'animal nage
   en grand (AQ3.apercu) ; glisser = tourner, pincer = grossir, toucher = son geste. Une espèce au lavis (E.etapes) = « Refait ». */
(() => {
  if (typeof aquaScreen !== "function") return;
  const ici = () => true === window.__artf;
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const FL = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const G = { o: null, vus: "tous", d: null, file: [], ph: {}, essais: {} };
  const refait = (id) => !!(AQ3.especes[id] && AQ3.especes[id].etapes);
  /* ceux qui ne se vendent pas avec les poissons : crustacés et bébés */
  const PLUS = [["crabe", "Crabe"], ["crevette", "Crevette nettoyeuse"], ["bernard", "Bernard-l'ermite"], ["homard", "Homard"], ["bclown", "Pépite, bébé clown"], ["bglobe", "Boulette, bébé globe"], ["bhippo", "Sieste, bébé hippocampe"], ["braie", "Frisbee, bébé raie"]].map(([id, n]) => ({ id, n }));
  const tous = () => FISH.concat(PLUS.filter((e) => !FISH.some((f) => f.id === e.id))).filter((e) => AQ3.especes[e.id]);
  const liste = () => {
    const L = tous();
    return "ref" === G.vus ? L.filter((e) => refait(e.id)) : "anc" === G.vus ? L.filter((e) => !refait(e.id)) : L.filter((e) => refait(e.id)).concat(L.filter((e) => !refait(e.id)));
  };

  /* essai : mettre ou retirer un animal du bassin, sans toucher aux vrais poissons (AQ3.voulus) */
  const dedans = () => AQ3.voulus(aqRead());
  const vrais = () => new Set(aqOn(aqRead()).map((e) => e.id));
  function essayer(ids, oui) {
    const X = { ...(st.get("aq:essai", {}) || {}) }, V = vrais();
    ids.forEach((id) => (V.has(id) === !!oui ? delete X[id] : (X[id] = oui ? 1 : 0)));
    st.set("aq:essai", X);
    AQ3.refaire();
    bassin();
  }
  function bassin() {
    const o = G.o, D = dedans(), n = D.size, X = Object.keys(st.get("aq:essai", {}) || {}).length;
    if (!o) return;
    o.querySelector(".aqgap p").innerHTML = `<b>${n || "Aucun"}</b> dans l’aquarium`;
    o.querySelector("[data-g=vider]").disabled = !n;
    o.querySelector("[data-g=miens]").disabled = !X;
    o.querySelectorAll(".aqgat").forEach((t) => t.classList.toggle("la", D.has(t.dataset.id)));
    const b = G.d && o.querySelector(".aqgam");
    if (b) (b.textContent = D.has(G.d.id) ? "Retirer de l’aquarium" : "Mettre dans l’aquarium"), b.classList.toggle("la", D.has(G.d.id));
  }

  /* photos une à la fois, dans l'ordre où les tuiles arrivent à l'écran */
  let occ = 0;
  const suivante = () => {
    if (occ || !G.o || G.d) return;
    const id = G.file.shift();
    if (!id) return;
    occ = 1;
    setTimeout(() => {
      try {
        const c = document.createElement("canvas"), t = G.o && G.o.querySelector(`.aqgat[data-id="${id}"] i`);
        if (t && !G.ph[id]) {
          c.width = 300;
          c.height = 216;
          const r = AQ3.photo(c, id);
          if (r === 2) {
            G.essais[id] = (G.essais[id] || 0) + 1;
            G.essais[id] < 25 && G.file.push(id);
            return;
          }
          if (r) G.ph[id] = c;
        }
        t && G.ph[id] && !t.firstChild && t.append(G.ph[id]);
      } finally {
        occ = 0;
        suivante();
      }
    }, AQ3.imgs > 0 ? 120 : 24);
  };
  let oeil = null;
  function grille() {
    const L = liste(), g = G.o.querySelector(".aqgag");
    G.o.querySelectorAll(".aqgas button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === G.vus));
    g.innerHTML = L.map((e) => `<button class="aqgat" data-id="${e.id}"><i></i><b>${esc(e.n)}</b>${refait(e.id) ? "<small>Refait</small>" : ""}</button>`).join("");
    G.file = [];
    oeil && oeil.disconnect();
    oeil = new IntersectionObserver(
      (E) => {
        E.forEach((x) => {
          const id = x.target.dataset.id, i = G.file.indexOf(id);
          if (x.isIntersecting && !x.target.querySelector("canvas")) i < 0 && G.file.push(id);
          else i >= 0 && G.file.splice(i, 1);
        });
        suivante();
      },
      { root: g, rootMargin: "120px 0px" },
    );
    g.querySelectorAll(".aqgat").forEach((b) => oeil.observe(b));
    g.scrollTop = 0;
    bassin();
  }

  /* un poisson en grand */
  function voir(id) {
    const e = tous().find((x) => x.id === id), o = G.o, L = liste().map((x) => x.id);
    if (!e) return;
    fermerVue(1);
    G.d = { id, vue: { y: 0, x: 0, z: 1.2, pris: 0 } };
    AQ3.finPhotos();
    const v = document.createElement("div");
    v.className = "aqgav";
    v.innerHTML = `<canvas aria-label="${esc(e.n)} en 3D"></canvas><header><button class="aqgab" data-g="retour" aria-label="Retour à la galerie">${FL("M15 5l-7 7 7 7")}</button><h2>${esc(e.n)}<small>${refait(id) ? "Refait" : "Pas encore refait"} · ${L.indexOf(id) + 1} sur ${L.length}</small></h2></header>
      <div class="aqgaf"><button class="aqgam" data-g="mettre"></button><footer><button class="aqgab" data-g="avant" aria-label="Poisson d’avant">${FL("M15 5l-7 7 7 7")}</button><p>Glisse pour tourner, pince pour grossir, touche pour son geste</p><button class="aqgab" data-g="apres" aria-label="Poisson d’après">${FL("M9 5l7 7-7 7")}</button></footer></div>`;
    o.append(v);
    bassin();
    fond(v, e);
    const cv = v.querySelector("canvas");
    if (!AQ3.apercu(cv, id)) return void ((v.querySelector("footer p").textContent = "Ce modèle n’a pas pu s’ouvrir."), 0);
    AQ3.apercuVue(G.d.vue);
    gestes(cv, G.d.vue);
  }
  function fermerVue(suite) {
    if (!G.d) return;
    AQ3.finApercu();
    G.o.querySelectorAll(".aqgav").forEach((v) => v.remove());
    G.d = null;
    suite || suivante();
  }
  function gestes(cv, V) {
    const D = new Map();
    let bouge = 0, ec = 0, z0 = 1;
    const ecart = () => { const [a, b] = [...D.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const borne = (v, a, b) => Math.max(a, Math.min(b, v));
    cv.addEventListener("pointerdown", (x) => {
      try { cv.setPointerCapture(x.pointerId); } catch (y) {}
      D.set(x.pointerId, { x: x.clientX, y: x.clientY });
      if (D.size === 1) bouge = 0;
      if (D.size === 2) (ec = ecart()), (z0 = V.z), (bouge = 99);
    });
    cv.addEventListener("pointermove", (x) => {
      const p = D.get(x.pointerId);
      if (!p) return;
      const dx = x.clientX - p.x, dy = x.clientY - p.y;
      p.x = x.clientX;
      p.y = x.clientY;
      bouge += Math.abs(dx) + Math.abs(dy);
      if (D.size === 2) V.z = borne((z0 * ecart()) / Math.max(20, ec), 0.7, 4);
      else if (bouge > 8) (V.pris = 1), (V.y += dx * 0.011), (V.x = borne(V.x + dy * 0.009, -1.3, 1.3));
    });
    const fin = (x) => {
      if (!D.delete(x.pointerId)) return;
      if (!D.size) (V.pris = 0), "pointerup" === x.type && bouge <= 8 && AQ3.toucherApercu();
    };
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, fin));
    cv.addEventListener("wheel", (x) => (x.preventDefault(), (V.z = borne(V.z * Math.exp(-x.deltaY * 0.0015), 0.7, 4))), { passive: false });
  }
  /* décor : celui où l'animal vit dans le jeu */
  const FD = {};
  function fond(v, e) {
    const n = (window.AQXP && AQXP.NIVF && AQXP.NIVF[e.id]) || 1, k = "polaire" === e.pk ? "po" : "abcdef"[Math.min(5, Math.floor(n / 10))];
    if (!window.AQMES || !AQMES.vignette) return;
    setTimeout(() => {
      try {
        FD[k] = FD[k] || AQMES.vignette(k).toDataURL("image/jpeg", 0.82);
        v.style.backgroundImage = "url(" + FD[k] + ")";
      } catch (x) {}
    }, FD[k] ? 0 : 40);
  }

  function ouvrir() {
    if (G.o) return;
    if (typeof AQ3 === "undefined" || !AQ3.ok) return void (typeof toast === "function" && toast("L’aquarium se prépare, réessaie dans un instant."));
    const n = tous().filter((e) => refait(e.id)).length, o = (G.o = document.createElement("div"));
    o.className = "aqga";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-label", "Galerie des poissons");
    o.innerHTML = `<header><h2>Galerie des poissons<small>${n} refaits sur ${tous().length}</small></h2><button class="aqgab" data-g="fermer" aria-label="Fermer">${X}</button></header>
      <div class="aqgas" role="group" aria-label="Choisir"><button data-v="tous">Tous</button><button data-v="ref">Refaits</button><button data-v="anc">À refaire</button></div><div class="aqgag"></div><div class="aqgap"><p></p><button data-g="vider">Vider</button><button data-g="miens">Revenir aux miens</button></div>`;
    document.body.append(o);
    AQ3.fige = 1;
    o.addEventListener("click", (x) => {
      const b = x.target.closest("button");
      if (!b) return;
      if (b.dataset.v) return (G.vus = b.dataset.v), grille();
      if (b.dataset.id) return voir(b.dataset.id);
      const g = b.dataset.g;
      if ("fermer" === g) return fermer();
      if ("retour" === g) return fermerVue();
      if ("mettre" === g) return essayer([G.d.id], !dedans().has(G.d.id));
      if ("vider" === g) return essayer([...dedans()], 0);
      if ("miens" === g) return st.set("aq:essai", {}), AQ3.refaire(), bassin();
      const L = liste().map((e) => e.id), i = L.indexOf(G.d.id);
      voir(L[(i + ("avant" === g ? -1 : 1) + L.length) % L.length]);
    });
    o.addEventListener("keydown", (x) => "Escape" === x.key && (x.stopPropagation(), G.d ? fermerVue() : fermer()));
    grille();
    o.querySelector("[data-g=fermer]").focus({ preventScroll: true });
  }
  function fermer() {
    if (!G.o) return;
    fermerVue(1);
    AQ3.finPhotos();
    AQ3.fige = 0;
    oeil && oeil.disconnect();
    G.file = [];
    G.o.remove();
    G.o = null;
  }
  window.AQGALERIE = { ouvrir, fermer };

  const _a = aquaScreen;
  aquaScreen = function () {
    const r = _a.apply(this, arguments);
    fermer();
    const a = ici() && document.querySelector(".aqfs .aqhd");
    if (a && !a.querySelector(".aqgao")) {
      const b = document.createElement("button");
      b.className = "aqgao";
      b.textContent = "Galerie";
      b.setAttribute("aria-label", "Galerie des poissons");
      b.addEventListener("click", ouvrir);
      a.append(b);
    }
    return r;
  };
})();
