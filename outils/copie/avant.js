/* Calmos copie SEULEMENT (ajouté par outils/copie/assembler.js, jamais dans l'app) : les images de Port-Calmos sont dans quelques paquets
   au lieu de centaines de fichiers (un artifact en accepte 512). Le jeu les prend comme dans l'app Android, à l'adresse de leur contenu
   (DG_APP, games/demenagement/images.js) ; ici, cette adresse mène à un morceau de paquet. Rien n'est pris avant que le joueur ouvre le jeu.
   COPIE = { id, f: { sha256: [paquet, rang dans le paquet] ou "chemin d'un fichier" }, v: { paquet: empreinte } } */
(() => {
  const SITE = "https://atplab.github.io/calmos-updates/f/",
    prendre = window.fetch,
    la = {};
  /* un cadre qui refuse « caches » (lecture interdite) : on fait comme s'il n'existait pas */
  try {
    window.caches;
  } catch (e) {
    Object.defineProperty(window, "caches", { value: undefined, configurable: !0 });
  }
  /* gardé une minute après son dernier usage : les images d'une même scène sont dans le même paquet */
  const paquet = (n) => {
    const p = (la[n] =
      la[n] ||
      {
        b: prendre("copie/" + n + "?v=" + COPIE.v[n]).then((r) => {
          if (!r.ok) throw Error(n + " " + r.status);
          return r.json();
        }),
      });
    clearTimeout(p.t);
    p.t = setTimeout(() => delete la[n], 6e4);
    p.b.catch(() => delete la[n]);
    return p.b;
  };
  window.fetch = function (u) {
    const a = "string" == typeof u ? u : (u && u.url) || "",
      e = a.startsWith(SITE) && COPIE.f[a.slice(SITE.length, SITE.length + 64)];
    if (!e) return prendre.apply(this, arguments);
    if ("string" == typeof e) return prendre(e);
    return paquet(e[0]).then((l) => new Response(Uint8Array.from(atob(l[e[1]][1]), (c) => c.charCodeAt(0)).buffer));
  };
})();
