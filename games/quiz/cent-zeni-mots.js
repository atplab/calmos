/* « 100 Zeni ont dit » : est-ce une réponse du tableau ? Accents, articles, pluriels et petites fautes ne comptent pas.
   Fichier sans dépendance : outils/cent-zeni/verifier.js s'en sert aussi. */
const CZM = (() => {
  const VIDES = new Set("le la les l un une des du de d mon ma mes son sa ses se s a au aux en quand on qui trop j je".split(" "));
  const norme = (t) => {
    const m = String(t).toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(" "),
      g = m.filter((x) => !VIDES.has(x));
    return (g.length ? g : m).map((x) => (x.length > 3 ? x.replace(/[sx]$/, "") : x)).join(" ");
  };
  const ecart = (a, b) => {
    let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const q = [i];
      for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
      p = q;
    }
    return p[b.length];
  };
  /* numéro de la réponse, -1 = pas au tableau, -2 = rien d'écrit ; R = [[réponse, votes, "autres,façons"], …] ;
     autres = réponses connues pour ne pas être au tableau (« miroir » n'est pas une faute dans « tiroir ») */
  const cherche = (txt, R, autres) => {
    const n = norme(txt);
    if (!n) return -2;
    const F = R.map((r) => [r[0], ...r[2].split(",")].filter(Boolean).map(norme));
    let k = F.findIndex((f) => f.includes(n));
    if (k >= 0) return k;
    if (autres && autres.some((x) => norme(x) === n)) return -1;
    k = F.findIndex((f) => f.some((x) => x.length > 3 && (" " + n + " ").includes(" " + x + " ")));
    if (k >= 0) return k;
    return F.findIndex((f) => f.some((x) => x.length > 4 && ecart(n, x) <= (x.length > 7 ? 2 : 1)));
  };
  return { norme, cherche };
})();
if (typeof module === "object") module.exports = CZM;
