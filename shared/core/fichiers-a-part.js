/* Fichiers à part (janv. 2027, « C'est quoi qui rend la mise à jour aussi lourde ? ») : images et sons d'Escale, dessins et instruments de
   Matchalot (≈ 15 Mo). Dans l'app Android, ils ne sont ni livrés avec elle ni dans ses mises à jour : chacun est téléchargé une seule fois, la
   première fois qu'on en a besoin, à l'adresse de son contenu (APART = { chemin: sha256 }, écrit par scripts/build-www.js ; publiés par
   build-update.js), vérifié, puis gardé dans « cal-fichiers-1 » (données de l'app : le ménage du démarrage, MainActivity, n'y touche pas).
   Remplacer un fichier suffit : son empreinte change, lui seul est repris ; sans réseau, sa version d'avant sert encore.
   Sur le web (pas d'APART), rien ne change : ce sont les fichiers du site.
   - FAP.prend(chemin) : comme fetch(chemin) ; FAP.url(chemin) : promesse d'une adresse pour une image ;
   - FAP.reste(débuts) : en wifi seulement, le reste du jeu qu'on vient d'ouvrir arrive au calme, pour y jouer ensuite sans réseau. */
window.FAP = (() => {
  const SITE = "https://atplab.github.io/calmos-updates/f/",
    L = window.APART || {},
    TYPES = { webp: "image/webp", webm: "audio/webm", ogg: "audio/ogg" },
    enRoute = {},
    U = {},
    faits = new Set();
  let cache = null;
  const ouvre = () => (cache = cache || (window.caches ? caches.open("cal-fichiers-1").catch(() => null) : Promise.resolve(null))),
    adresse = (f) => SITE + L[f] + "?p=" + encodeURIComponent(f),
    /* versions gardées d'un même fichier, sauf celle d'aujourd'hui */
    avant = async (c, f) => (await c.keys()).filter((k) => k.url !== adresse(f) && k.url.endsWith("?p=" + encodeURIComponent(f)));
  async function reseau(f) {
    const r = await fetch(adresse(f), { cache: "no-store", signal: window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(6e4) : null });
    if (!r.ok) throw Error(f);
    const ab = await r.arrayBuffer(),
      d = new Uint8Array(await crypto.subtle.digest("SHA-256", ab));
    if (Array.from(d, (x) => x.toString(16).padStart(2, "0")).join("") !== L[f]) throw Error(f);
    return new Blob([ab], { type: TYPES[f.split(".").pop()] || "" });
  }
  async function trouve(f) {
    const c = await ouvre(),
      la = c && (await c.match(adresse(f)).catch(() => null));
    if (la) return la.blob();
    let b;
    try {
      b = await reseau(f).catch(() => new Promise((r) => setTimeout(r, 700)).then(() => reseau(f)));
    } catch (e) {
      const v = c && (await avant(c, f).catch(() => [])).pop(),
        r = v && (await c.match(v));
      if (!r) throw e;
      return r.blob();
    }
    if (c)
      try {
        await c.put(adresse(f), new Response(b, { headers: { "Content-Type": b.type } }));
        for (const k of await avant(c, f)) await c.delete(k);
      } catch (e) {}
    return b;
  }
  /* deux demandes en même temps : un seul téléchargement */
  const blob = (f) => (enRoute[f] = enRoute[f] || trouve(f).finally(() => delete enRoute[f]));
  const url = (f) =>
    L[f]
      ? (U[f] =
          U[f] ||
          blob(f).then(
            (b) => URL.createObjectURL(b),
            (e) => {
              delete U[f];
              throw e;
            },
          ))
      : Promise.resolve(f);
  const wifi = () => {
    const n = navigator.connection;
    return !!n && n.type === "wifi" && !n.saveData;
  };
  async function reste(debuts) {
    const k = debuts.join();
    if (!window.APART || faits.has(k) || !wifi()) return;
    faits.add(k);
    await new Promise((r) => setTimeout(r, 12e3));
    try {
      const c = await ouvre();
      if (!c) return;
      /* un fichier retiré du jeu quitte aussi le téléphone */
      for (const q of await c.keys()) {
        const f = decodeURIComponent(q.url.split("?p=")[1] || "");
        L[f] || (await c.delete(q));
      }
      for (const f of Object.keys(L)) {
        if (!debuts.some((d) => f.startsWith(d)) || (await c.match(adresse(f)))) continue;
        if (!wifi()) return void faits.delete(k);
        await blob(f);
        await new Promise((r) => setTimeout(r, 250));
      }
    } catch (e) {
      faits.delete(k);
    }
  }
  return { prend: (f) => (L[f] ? blob(f).then((b) => new Response(b)) : fetch(f)), url, reste };
})();
