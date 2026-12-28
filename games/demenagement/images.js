/* Images du jeu de déménagement (déc. 2026, demandé par l'utilisateur : « allège-les », téléchargées une seule fois).
   - demenage/<nom>.avif, plus un .webp du même dessin pour les vieux navigateurs (sans AVIF) : un appareil ne prend que l'un des deux.
     Les murs, les sols et les deux fonds existent en entier et en « -c » : le milieu seul (640 unités sur 1152), assez pour un téléphone.
     Refaire une image : scripts/images-demenagement.py. DGI = { nom: empreinte courte }, écrit par scripts/build-index.js.
   - Rien n'est pris ni décodé avant que le joueur ouvre le jeu (sa demande, 27 déc. : « pour pas le charger aux joueurs qui veulent pas
     jouer »). « Chez Zeni » ne prend que les images qu'il montre.
   - Une scène ne demande que les siennes : scene(racine, suit) les attend toutes ; un raté est une erreur, jamais une image vide. Le reste
     arrive pendant qu'on joue (reste()), trois à la fois, en pause pendant un passage ; pas en économie de données.
   - Dans l'app Android, elles ne sont ni livrées avec elle ni dans ses mises à jour, comme les musiques d'aquarium : chacune est
     téléchargée une seule fois, à l'adresse de son contenu (DG_APP = { nom: [sha256 avif, sha256 webp] }, écrit par
     scripts/build-www.js ; publiées par build-update.js), vérifiée, puis gardée dans le cache « dg-images-1 » (données de l'app : le
     ménage du démarrage, MainActivity, n'y touche pas). Une image changée est reprise seule ; l'ancienne sert encore sans réseau.
     Tant qu'elle n'est pas là, url(nom) donne une adresse d'attente (VIDE + nom) ; suis(racine) pose la vraie dès qu'elle arrive.
   - Sur le web : adresse avec ?v=empreinte, gardée par sw.js (cache « ndc-demenage »).
   - avoir(nom) : une image prête (promesse de son adresse) ; url(nom), mur(nom) : leur adresse tout de suite. */
window.DGIM = (() => {
  const DOS = "demenage/",
    SITE = "https://atplab.github.io/calmos-updates/f/",
    VIDE = "data:,dg-",
    U = {}, // app : adresse locale de chaque image reçue
    NU = {}, // app : l'inverse, adresse locale → nom (une adresse « blob: » ne dit plus de quelle image il s'agit)
    H = {}, // images reçues, gardées (le fichier, pas ses pixels) pour revenir aussitôt
    V = {}, // en route : nom → promesse
    R = new Set(); // racines à compléter
  let ext = "avif",
    pause = !1, // un passage est en cours : le reste attend
    suite = null, // le reste, en route
    cache = null;
  const app = () => !!(window.DG_APP && window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  const format = new Promise((ok) => {
    const i = new Image(),
      fin = (e) => ok((ext = e));
    i.onload = () => fin(1 === i.width ? "avif" : "webp");
    i.onerror = () => fin("webp");
    i.src =
      "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIQAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAKW1kYXQSAAoIGAAGiAhoNCAyExlHh4Yhh5555oAAAJBAyRxgimo=";
  });
  /* écran large : il montre plus que le milieu des murs */
  let gl = 0,
    gh = 0,
    gr = !1;
  addEventListener("resize", () => (gl = 0));
  const grand = () => {
    if (!gl) (gl = innerWidth), (gh = innerHeight), (gr = gl / Math.min(gl / 384, gh / 664) > 470);
    return gr;
  };
  const son = (n) => /\.mp3$/.test(n),
    fichier = (n) => (son(n) ? n : n + "." + ext);
  /* ce que cet écran peut montrer : le milieu des murs ou les murs entiers, jamais les deux */
  const besoin = () => {
    const g = grand();
    return Object.keys(DGI).filter((n) => (/-c$/.test(n) ? !g : g || !DGI[n + "-c"]) && (!son(n) || app()));
  };
  const url = (n) => (app() ? U[n] || VIDE + n : DOS + fichier(n) + "?v=" + DGI[n]);
  /* mur, sol ou fond : [adresse, place dans un cadre de 1152 de large] */
  const mur = (n) => (grand() ? [url(n), "left:0;width:100%"] : [url(n + "-c"), "left:22.2573%;width:55.5643%"]);

  const image = (n, u, pressee) =>
    new Promise((ok, ko) => {
      const i = new Image();
      i.onload = () => ((H[n] = i), ok());
      i.onerror = ko;
      "fetchPriority" in i && (i.fetchPriority = pressee ? "high" : "low");
      i.src = u;
    });
  const adresse = (n) => SITE + DG_APP[n][son(n) || "avif" === ext ? 0 : 1] + "?d=" + n;
  /* app : du cache, sinon du réseau (vérifiée avant d'être gardée), sinon sa version d'avant */
  async function locale(n) {
    cache = cache || (window.caches ? caches.open("dg-images-1").catch(() => null) : Promise.resolve(null));
    const c = await cache,
      u = adresse(n);
    let r = c && (await c.match(u));
    if (!r)
      try {
        const f = await fetch(u, { cache: "no-store", signal: window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(6e4) : null });
        if (!f.ok) throw 0;
        const ab = await f.arrayBuffer(),
          d = new Uint8Array(await crypto.subtle.digest("SHA-256", ab));
        if (Array.from(d, (x) => x.toString(16).padStart(2, "0")).join("") !== u.slice(SITE.length, SITE.length + 64)) throw 0;
        r = new Response(ab, { headers: { "Content-Type": son(n) ? "audio/mpeg" : "image/" + ext } });
        c && (await c.put(u, r.clone()).catch(() => {}));
      } catch (e) {
        const k = c && (await c.keys()).filter((k) => k.url.endsWith("?d=" + n)).pop();
        r = k && (await c.match(k));
        if (!r) throw e;
      }
    const b = URL.createObjectURL(await r.blob());
    son(n) ? (H[n] = 1) : await image(n, b, 1);
    U[n] = b;
    NU[b] = n;
    R.forEach((x) => (x.isConnected ? complete(x) : R.delete(x)));
  }
  /* une image, une seule fois ; un raté passager : un deuxième essai */
  const avoir = (n, pressee = 1) =>
    H[n]
      ? Promise.resolve(url(n))
      : (V[n] =
          V[n] ||
          format
            .then(() => {
              const va = () => (app() ? locale(n) : son(n) ? 0 : image(n, url(n), pressee));
              return Promise.resolve(va()).catch(() => new Promise((r) => setTimeout(r, 700)).then(va));
            })
            .then(
              () => (delete V[n], url(n)),
              (e) => {
                delete V[n];
                throw e;
              },
            ));
  /* les images du jeu dans une racine : [élément, attribut, nom] */
  const NOM = /(?:data:,dg-|demenage\/)([\w.-]+?)(?:\.(?:avif|webp)\?v=\w+)?(?=["')]|$)/,
    lit = (r) => {
      const L = [],
        a = (e, k) => {
          const m = NOM.exec(e.getAttribute(k) || "");
          m && DGI[m[1]] && L.push([e, k, m[1]]);
        };
      r.querySelectorAll("img").forEach((e) => a(e, "src"));
      r.querySelectorAll("image").forEach((e) => a(e, "href"));
      r.querySelectorAll('[style*="dg-"],[style*="demenage/"]').forEach((e) => a(e, "style"));
      return L;
    };
  /* app : la vraie adresse à la place de celle d'attente ; ce qui manque encore est demandé */
  function complete(r) {
    const s = 'data:,dg-',
      L = [...r.querySelectorAll(`img[src^="${s}"],image[href^="${s}"],[style*="${s}"]`)];
    r.getAttribute && L.push(r);
    for (const e of L)
      for (const k of ["src", "href", "style"]) {
        const v = e.getAttribute(k),
          m = v && v.includes(VIDE) && NOM.exec(v);
        if (!m) continue;
        U[m[1]] ? e.setAttribute(k, v.replace(VIDE + m[1], U[m[1]])) : avoir(m[1]).catch(() => {});
      }
  }
  /* app : cette racine reçoit ses images à mesure qu'elles arrivent, aussi dans ce qu'on y ajoute plus tard */
  function suis(r) {
    if (!app() || R.has(r)) return;
    R.add(r);
    complete(r);
    new MutationObserver((M) => M.forEach((m) => ("childList" === m.type ? m.addedNodes.forEach((n) => n.querySelectorAll && complete(n)) : complete(m.target)))).observe(r, { childList: !0, subtree: !0, attributes: !0, attributeFilter: ["src", "href"] });
  }
  /* toutes les images d'une scène, reçues et posées ; dit(faites, total) suit. Erreur si l'une manque */
  async function scene(r, dit) {
    await format;
    const N = [...new Set(lit(r).map((x) => x[2]))];
    let n = 0;
    dit && dit(0, N.length);
    /* on attend aussi les autres quand l'une rate : un nouvel essai repart de zéro, sans hériter d'un raté en route */
    let rate = 0;
    await Promise.all(N.map((x) => avoir(x).then(() => dit && dit(++n, N.length), () => rate++)));
    if (rate) throw Error("images");
    app() && complete(r);
  }
  /* le reste du jeu, pendant qu'on joue : premiers = noms à prendre d'abord ; sauf = une ville pas encore atteinte. Une fois tout reçu, les images remplacées ou retirées s'en vont */
  function reste(premiers = [], sauf = null) {
    const co = navigator.connection || {};
    if (suite || co.saveData || /2g/.test(co.effectiveType || "")) return;
    const fin = (n) => (/^(z-|fa-)/.test(n) ? 1 : son(n) ? 2 : 0),
      F = [...new Set([...premiers.filter((n) => DGI[n]), ...besoin().sort((a, b) => fin(a) - fin(b)).filter((n) => !sauf || !sauf.test(n))])].filter((n) => !H[n]);
    if (!F.length) return;
    const un = async () => {
      for (let n; (n = F.shift()); ) {
        while (pause || document.hidden) await new Promise((r) => setTimeout(r, 300));
        await avoir(n, 0);
      }
    };
    suite = Promise.all([un(), un(), un()])
      .then(async () => {
        const c = app() && (await cache),
          B = c && new Set(Object.keys(DG_APP).map(adresse));
        c && (await c.keys()).forEach((k) => B.has(k.url) || c.delete(k));
      })
      .catch(() => (F.length = 0)) // plus de réseau : la suite reprendra au prochain écran
      .then(() => (suite = null));
  }
  const nom = (u) => NU[u] || (NOM.exec(u) || [])[1];
  return { SITE, app, avoir, nom, url, mur, grand, scene, suis, reste, tient: (v) => (pause = v), la: (n) => !!H[n] };
})();
