/* Photos des dessins du chemin des paliers (v2086, demandé : « il y a des bugs visuels », cartes manquantes en défilant vite).
   Les 50 rangées étaient faites de milliers de formes vectorielles avec ombres et filtres : le téléphone les redessinait à
   chaque morceau d'écran qui entre, et n'avait pas le temps de suivre. Ici chaque dessin est composé une seule fois à sa vraie
   taille, avec son ombre, puis gardé en image ; le défilement n'a plus que des images à poser.
   CLEZP.dessin(x)        composition en svg, montrée en attendant la photo. x = { e élément svg, l, h boîte en px, m marge autour,
                          fit "" (entier, centré) | "bas" (entier, posé en bas) | "tout" (étiré), hors 1 = ce qui dépasse du cadre
                          est montré, ombre [décalage, flou, opacité], teinte 1 = sous cloche, un peu plus terne }
   CLEZP.photo(cle, f)    adresse de la photo si elle est prête, sinon "" ; demande(cle, f, pret, tot) la met en file :
                          f() rend x, pret(adresse) est appelé une fois, tot = 1 passe avant les autres
   CLEZP.bouge()          le doigt défile : on attend qu'il s'arrête avant de continuer */
const CLEZP = (() => {
  const PH = {}, // clé → adresse de la photo
    EN = new Set(), // clés en file ou en cours
    RATE = new Set(), // photo impossible : le dessin reste
    F = [];
  let occ = 0,
    der = 0,
    actif = () => !1;
  const dpr = () => Math.min(3, Math.max(1, window.devicePixelRatio || 1));
  function dessin(x) {
    const { l, h, m = 0 } = x,
      W = l + 2 * m,
      H = h + 2 * m,
      z = dpr(),
      e = x.e.cloneNode(!0),
      A = { x: m, y: m, width: l, height: h, preserveAspectRatio: { bas: "xMidYMax meet", tout: "none" }[x.fit] || "xMidYMid meet", overflow: x.hors ? "visible" : "hidden" };
    for (const k in A) e.setAttribute(k, A[k]);
    ["class", "style", "aria-hidden"].forEach((k) => e.removeAttribute(k));
    let f = "";
    x.teinte &&
      (f += '<feColorMatrix type="saturate" values=".85"/><feComponentTransfer><feFuncR type="linear" slope=".93"/><feFuncG type="linear" slope=".93"/><feFuncB type="linear" slope=".93"/></feComponentTransfer>');
    x.ombre && (f += `<feDropShadow dx="0" dy="${x.ombre[0]}" stdDeviation="${x.ombre[1]}" flood-color="${x.ombre[3] || "#042036"}" flood-opacity="${x.ombre[2]}"/>`);
    const s = new XMLSerializer().serializeToString(e);
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${(W * z).toFixed(2)}" height="${(H * z).toFixed(2)}" viewBox="0 0 ${W} ${H}">` +
      (f ? `<filter id="clzf" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" color-interpolation-filters="sRGB">${f}</filter><g filter="url(#clzf)">${s}</g>` : s) +
      "</svg>"
    );
  }
  const adresse = (x) => "data:image/svg+xml," + encodeURIComponent(dessin(x));
  async function faire(cle, x) {
    const im = new Image(),
      z = dpr(),
      m = 2 * (x.m || 0),
      c = document.createElement("canvas");
    im.src = adresse(x);
    await im.decode();
    c.width = Math.max(1, Math.round((x.l + m) * z));
    c.height = Math.max(1, Math.round((x.h + m) * z));
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise((r) => c.toBlob(r, "image/webp", 0.95));
    if (!b || !b.size) throw 0;
    return (PH[cle] = URL.createObjectURL(b));
  }
  /* un moment libre, jamais pendant que la liste défile */
  const libre = () =>
    new Promise((r) => {
      const v = () => (Date.now() - der < 180 ? setTimeout(v, 190) : window.requestIdleCallback ? requestIdleCallback(() => (Date.now() - der < 180 ? v() : r()), { timeout: 500 }) : setTimeout(r, 16));
      v();
    });
  async function tourner() {
    if (occ) return;
    occ = 1;
    while (F.length && actif()) {
      F[0].tot || (await libre());
      if (!F.length || !actif()) break;
      const t = F.shift();
      try {
        const a = t.fond ? t.f() : PH[t.cle] || (await faire(t.cle, t.f()));
        t.pret && t.pret(a);
      } catch (e) {
        RATE.add(t.cle);
      }
      EN.delete(t.cle);
    }
    occ = 0;
  }
  function demande(cle, f, pret, o = {}) {
    if (EN.has(cle) || RATE.has(cle)) return;
    EN.add(cle);
    F.push({ cle, f, pret, tot: o.tot, fond: o.fond });
  }
  return {
    dessin,
    adresse,
    photo: (cle) => PH[cle] || "",
    demande,
    /* oui() = l'écran est encore là ; sinon la file s'arrête */
    lancer: (oui) => ((actif = oui), tourner()),
    vider: () => ((F.length = 0), EN.clear()),
    bouge: () => (der = Date.now()),
  };
})();
