/* Voix de Zeni pour « Qui veut gagner des bulles ? » (games/quiz/long.js).
   Fichiers fabriqués par Azure (outils/voix-quiz/generer.py) : <voix>/<id>.mp3 = la question puis les 4 réponses (bonne en premier),
   <voix>/index.json = { id: [[début, fin] × 5] } en secondes, <voix>/x-*.mp3 = phrases de Zeni. voix.json (à la racine) = voix en ligne.
   Les morceaux sont lus dans l’ordre affiché ; chaque réponse apparaît quand Zeni commence à la lire.
   Une question téléchargée est gardée hors ligne (cache qzl-voix-1). Sans réseau ou sans fichier, le jeu montre les réponses tout seul.
   Choix : st « qzl:voix » = id de la voix, ou « off » ; par défaut Soleil (Québec) en français, Davis en anglais. */
const QZV = (() => {
  /* d’abord un échantillon posé à côté de la page (artifact Calmos, qui ne peut rien charger d’un autre site),
     sinon le dépôt public atplab/calmos-voix (GitHub Pages) */
  const BASES = ["voix-quiz/", "https://atplab.github.io/calmos-voix/quiz/"];
  let BASE = BASES[1],
    echant = !1;
  /* ses choix (22 déc.) : une voix par langue ; [id, nom, genre « f » ou « h »] */
  const NOMS = {
    fr: [
      ["qcsoleil", "Soleil (Québec)", "f"],
      ["frsoleil", "Soleil (France)", "f"],
    ],
    en: [["endavis", "Davis", "h"]],
  };
  const lg = () => {
    try {
      return Langue.code === "en" ? "en" : "fr";
    } catch (e) {
      return "fr";
    }
  };
  let dispo = null,
    dispoP = null;
  const IDX = {};
  const CK = "qzl-voix-1";
  /* voix en ligne (voix.json) : liste des ids ; sans réseau, celles qu’on a déjà en cache */
  const essaie = async (b) => {
    const r = await prendre(b + "voix.json", 4000, 1);
    const j = await r.json();
    if (!Array.isArray(j.voix) || !j.voix.length) throw new Error("vide");
    return [b, j];
  };
  const enLigne = () =>
    dispoP ||
    (dispoP = essaie(BASES[0])
      .catch(() => essaie(BASES[1]))
      .then(([b, j]) => {
        BASE = b;
        echant = b === BASES[0];
        dispo = new Set(j.voix);
        /* échantillon : on charge tout de suite la liste des questions lues, le jeu ne pose qu’elles */
        const v = active();
        return v && echant ? index(v).then(() => dispo) : dispo;
      })
      .catch(() => ((dispoP = null), (dispo = dispo || new Set()))));
  async function prendre(u, ms, frais) {
    try {
      const c = !frais && window.caches && (await caches.open(CK)),
        m = c && (await c.match(u));
      if (m) return m;
    } catch (e) {}
    const ac = window.AbortController ? new AbortController() : null,
      t = setTimeout(() => ac && ac.abort(), ms || 6000);
    try {
      const r = await fetch(u, ac ? { signal: ac.signal } : {});
      if (!r.ok) throw new Error("http " + r.status);
      try {
        const c = window.caches && (await caches.open(CK));
        c && !/voix\.json$/.test(u) && (await c.put(u, r.clone()));
      } catch (e) {}
      return r;
    } finally {
      clearTimeout(t);
    }
  }
  const choix = () => {
    const v = st.get("qzl:voix", "");
    if (v === "off") return "";
    const L = NOMS[lg()].map((x) => x[0]);
    return L.includes(v) ? v : L[0];
  };
  /* voix choisie, si elle est en ligne */
  const active = () => {
    const v = choix();
    return v && dispo && dispo.has(v) ? v : "";
  };
  const fiche = () => NOMS[lg()].find((x) => x[0] === choix()) || null;
  const nom = () => (fiche() || ["", ""])[1];
  /* genre de la voix : icône et texte pour les lecteurs d’écran */
  const genre = () => {
    const f = fiche();
    return f ? (f[2] === "f" ? ["♀", T("voix de femme")] : ["♂", T("voix d’homme")]) : null;
  };
  /* Coupée → voix 1 → voix 2… (seulement les voix en ligne) → Coupée */
  const suivante = () => {
    const L = NOMS[lg()].map((x) => x[0]).filter((v) => dispo && dispo.has(v)),
      v = choix(),
      i = v ? L.indexOf(v) : -1,
      n = i + 1 < L.length ? L[i + 1] : "off";
    st.set("qzl:voix", n);
    return n;
  };
  const PRET = {};
  const index = (v) =>
    IDX[v] ||
    (IDX[v] = prendre(BASE + v + "/index.json", 8000, echant)
      .then((r) => r.json())
      .then((I) => (PRET[v] = I))
      .catch(() => (delete IDX[v], null)));
  /* échantillon seulement : les ids lus par la voix choisie (le jeu n’en pose pas d’autres) ; sinon null */
  const pool = () => {
    const v = active();
    return echant && v && PRET[v] ? Object.keys(PRET[v]) : null;
  };
  const URLS = {};
  async function son(v, id) {
    const u = BASE + v + "/" + id + ".mp3";
    if (URLS[u]) return URLS[u];
    const r = await prendre(u, 6000),
      b = await r.blob();
    return (URLS[u] = URL.createObjectURL(b.type ? b : new Blob([b], { type: "audio/mpeg" })));
  }
  let au = null,
    jeton = 0;
  const stop = () => {
    jeton++;
    try {
      au && au.pause();
    } catch (e) {}
  };
  const dort = (ms) => new Promise((r) => setTimeout(r, ms));
  const vivant = (j) => j === jeton && !document.hidden && !!document.querySelector(".qzp.qzl");
  const audio = () => {
    if (!au) {
      au = new Audio();
      au.preload = "auto";
      document.addEventListener("visibilitychange", () => document.hidden && stop());
    }
    return au;
  };
  const cherche = (a, t) =>
    new Promise((r) => {
      if (Math.abs(a.currentTime - t) < 0.02) return r();
      const f = () => (a.removeEventListener("seeked", f), r());
      a.addEventListener("seeked", f);
      setTimeout(f, 500);
      a.currentTime = t;
    });
  /* lit la question puis les réponses dans l’ordre affiché (ordre[k] = numéro de la réponse dans les données) ;
     surReponse(k) quand la réponse affichée k commence. Rend true si tout a été lu, false sinon (pas de voix, coupé…). */
  async function lire(id, ordre, surReponse) {
    stop();
    const j = jeton,
      v = active();
    if (!v) return !1;
    try {
      const I = await Promise.race([index(v), dort(3500).then(() => null)]);
      const seg = I && I[id];
      if (!seg || !vivant(j)) return !1;
      const src = await Promise.race([son(v, id), dort(3500).then(() => null)]);
      if (!src || !vivant(j)) return !1;
      const a = audio();
      a.src !== src && (a.src = src);
      const parts = [[seg[0], -1], ...ordre.map((d, k) => [seg[1 + d], k])];
      for (const [[s, e], k] of parts) {
        if (!vivant(j)) return !1;
        await cherche(a, s);
        if (!vivant(j)) return !1;
        await a.play();
        k >= 0 && surReponse(k);
        await dort(Math.max(0, (e - a.currentTime) * 1000));
        a.pause();
        if (!vivant(j)) return !1;
        await dort(k < 0 ? 450 : 300);
      }
      return !0;
    } catch (e) {
      return !1;
    }
  }
  /* une phrase de Zeni (« x-dm », « x-ok »…) ; ne coupe rien si la voix est coupée */
  async function phrase(k) {
    stop();
    const j = jeton,
      v = active();
    if (!v) return;
    try {
      const src = await Promise.race([son(v, k), dort(2500).then(() => null)]);
      if (!src || j !== jeton) return;
      const a = audio();
      a.src = src;
      a.currentTime = 0;
      await a.play();
    } catch (e) {}
  }
  /* télécharge à l’avance la question suivante (ou les premières d’une partie) */
  const prepare = (ids) => {
    const v = active();
    v &&
      index(v).then((I) => I && ids.forEach((id) => I[id] && son(v, id).catch(() => {})));
  };
  /* au moins une voix de la langue de l’app est en ligne */
  const ici = () => !!dispo && NOMS[lg()].some((x) => dispo.has(x[0]));
  return { enLigne, ici, genre, pool, active, choix, nom, suivante, lire, phrase, stop, prepare, NOMS };
})();
