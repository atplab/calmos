/* sxOn() sans risque (même avant sa déclaration, pendant le chargement) */
const xOnS = () => {
  try {
    return !!sxOn();
  } catch (e) {
    return !1;
  }
};
/* le mode Noël : du 1er au 29 décembre, pour tout le monde, même en mode illimité (« ce n'est plus Noël », 30 déc. 2026) ; #noel pour l'essayer */
const xmasOn = () => {
  const e = new Date();
  return "#noel" === location.hash || (11 === e.getMonth() && e.getDate() < 30);
};
/* le temps des Fêtes (sujets du quiz) : jusqu'au 8 janvier */
const fetesOn = () => {
  const e = new Date(),
    t = e.getMonth();
  return UNL() || 11 === t || (0 === t && e.getDate() < 9);
};
let xOpen = !1;
/* Petit bonnet de Noël dessiné sur un canvas (prédateurs, palets, personnages en mode Noël) : x,y = sommet de la tête, s = largeur */
function xHat(c, x, y, s, a) {
  c.save();
  c.translate(x, y);
  a && c.rotate(a);
  c.shadowBlur = 0;
  c.fillStyle = "#e8323e";
  c.beginPath();
  c.moveTo(-0.5 * s, 0);
  c.quadraticCurveTo(-0.1 * s, -0.95 * s, 0.55 * s, -0.7 * s);
  c.quadraticCurveTo(0.2 * s, -0.4 * s, 0.5 * s, 0);
  c.closePath();
  c.fill();
  c.fillStyle = "#fff";
  c.beginPath();
  c.roundRect(-0.58 * s, -0.12 * s, 1.16 * s, 0.24 * s, 0.12 * s);
  c.fill();
  c.beginPath();
  c.arc(0.55 * s, -0.7 * s, 0.15 * s, 0, 7);
  c.fill();
  c.restore();
}
/* Boule de Noël sur un canvas (remplace perles et petits objets en mode Noël) */
function xBall(c, x, y, r, col) {
  c.save();
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
  c.fillStyle = "#e8c860";
  c.fillRect(x - 0.35 * r, y - 1.25 * r, 0.7 * r, 0.4 * r);
  c.fillStyle = "rgba(255,255,255,.6)";
  c.beginPath();
  c.arc(x - 0.35 * r, y - 0.35 * r, 0.3 * r, 0, 7);
  c.fill();
  c.restore();
}
const XCOL = ["#ff4d4d", "#ffd24a", "#3ddc84", "#5ab8ff", "#ff8ad8"];
/* Jeux d'arcade : en mode Noël, la progression des niveaux est séparée (20 niveaux de fêtes) ; chaque jeu masque st par xSt */
const XARK = {
  "zr:lv": "zr:xlv",
  "zg:lv": "zg:xlv",
  "zg:best": "zg:xbest",
  "bz:lv": "bz:xlv",
  "bz:cur": "bz:xcur",
  "bz:best": "bz:xbest",
  "bz:bw": "bz:xbw",
  "zc:lv": "zc:xlv",
  "zc:best": "zc:xbest",
};
const xArc = () => xOnS();
const xK = (k) => (xArc() && XARK[k]) || k;
const xSt = { get: (k, d) => st.get(xK(k), d), set: (k, v) => st.set(xK(k), v) };
