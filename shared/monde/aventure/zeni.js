/* Aventure, Zeni : le vrai Zeni du joueur (qzGuy0, shared/ui/zeni-dessin.js) habillé par ZJ.h, donc avec ses couleurs, son
   motif, ses accessoires et ce qu'il tient. Son dessin ne change pas : seuls les yeux, la bouche et les mains bougent, pour
   que ses réactions suivent ce qui lui arrive. Les visages sont peints une fois dans des images, refaites quand sa tenue change. */
const ZCADRE = [-48, -84, 96, 94]; /* assez large pour les ailes, les grands chapeaux et les objets tenus */
const ZI = {};
let zCle = null,
  zAttente = null;

/* n calme, haut lève les yeux (vers la gauche), inquiet pareil mais soucieux, ok content, c yeux fermés, peur, oh surpris, oups déçu, fort en plein effort, souffle bouche ronde */
function visages() {
  const l = ZJ.look(),
    tient = !!(l.g || l.h) /* les mains restent sur ce qu'il tient */,
    brut = (e) => qzGuy0(e).replace(/<ellipse cx="0" cy="-1" rx="12"[^>]*\/>/, ""),
    N = brut(""),
    YEUX = /(<ellipse cx="-?5\.8" cy="-23"[^>]*\/>)+(<circle cx="(-5\.1|6\.5)" cy="-24\.2"[^>]*\/>)+/,
    BOUCHE = /<path d="M-2\.8 -16\.4q2\.8 2\.6 5\.6 0"[^>]*\/>/,
    MAINS = /<circle cx="(-?)14\.8" cy="-10"/g,
    B = "#7a6cc0",
    Y = "#4a4290";
  const trait = (d, w = 1.5, q = B) => `<path d="${d}" stroke="${q}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const oeil = (rx, ry, y, e = 0.85, blanc = 0) =>
    [-5.8, 5.8]
      .map(
        (x) =>
          (blanc
            ? `<ellipse cx="${x}" cy="${y}" rx="${blanc}" ry="${blanc * 1.22}" fill="#fff" stroke="${Y}" stroke-width=".7" stroke-opacity=".55"/>`
            : "") + `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${Y}"/><circle cx="${x + 0.7}" cy="${y - ry * 0.42}" r="${e}" fill="#fff"/>`,
      )
      .join("");
  const face = (yeux, bouche, mx, my) => {
    const s = N.replace(YEUX, yeux).replace(BOUCHE, bouche || "$&");
    return mx && !tient ? s.replace(MAINS, (_, m) => `<circle cx="${m}${mx}" cy="${my}"`) : s;
  };
  const leve = [-7.5, 4.2]
    .map((x) => `<ellipse cx="${x}" cy="-25.2" rx="2.1" ry="2.9" fill="${Y}"/><circle cx="${x - 0.5}" cy="-26.8" r=".95" fill="#fff"/>`)
    .join("");
  const joues =
    '<ellipse cx="-10.6" cy="-17" rx="2.7" ry="1.8" fill="#ff9db8" opacity=".6"/><ellipse cx="10.6" cy="-17" rx="2.7" ry="1.8" fill="#ff9db8" opacity=".6"/>';
  const V = {
    n: N,
    ok: tient ? brut("ok").replace('cx="-17.6" cy="-27"', 'cx="-14.8" cy="-10"').replace('cx="17.6" cy="-27"', 'cx="14.8" cy="-10"') : brut("ok"),
    haut: face(
      leve + trait("M-10.6 -30.6q2.8 -1.7 5.4 -.5M7.4 -31q-2.6 -1.6 -5 -.3", 1.2, Y),
      '<ellipse cx="-1.4" cy="-17.6" rx="1.5" ry="1.7" fill="#b8456a"/>',
    ),
    inquiet: face(
      leve + trait("M-11 -29.2Q-8.4 -31.4 -5.6 -31.8M8 -29.6Q5.4 -31.6 2.6 -31.9", 1.3, Y),
      trait("M-4.2 -15.6q1.1 -1.9 2.3 -.2t2.3 0t2.1 -.3", 1.4),
      9.4,
      -10.4,
    ),
    c: face(trait("M-9.2 -23q3.4 3.2 6.8 0M2.4 -23q3.4 3.2 6.8 0", 1.9, Y)),
    peur: face(
      oeil(1.6, 2, -23.2, 0.6, 4) + trait("M-10 -28.2Q-7 -30.2 -3.8 -30.4M10 -28.2Q7 -30.2 3.8 -30.4", 1.4, Y),
      trait("M-3.6 -14.6q1.2 -2 2.4 0t2.4 0t2.4 0", 1.4),
      8.6,
      -11,
    ).replace("</svg>", '<path d="M15.6 -35.4q2.9 4 0 5.4q-2.9 -1.4 0 -5.4z" fill="#9fdcff" stroke="#5fb4e8" stroke-width=".5"/></svg>'),
    oh: face(
      oeil(2.5, 3.4, -23.2, 1.1) + trait("M-8.8 -28.8q3 -1.6 5.8 -.2M8.8 -28.8q-3 -1.6 -5.8 -.2", 1.3, Y),
      '<ellipse cx="0" cy="-15" rx="2" ry="2.5" fill="#b8456a"/>',
      17,
      -19,
    ),
    oups: face(
      oeil(2, 2.7, -22.6) + trait("M-9 -27.2Q-6.4 -28.8 -3.9 -29M9 -27.2Q6.4 -28.8 3.9 -29", 1.3, Y),
      trait("M-2.6 -14.6q2.6 -2.5 5.2 0"),
      13.6,
      -8.6,
    ),
    fort: face(oeil(2.1, 2.7, -22.8) + trait("M-9 -28.4L-4 -26.8M9 -28.4L4 -26.8", 1.5, Y), trait("M-2.6 -15.8q2.6 1.4 5.2 0", 1.6), 16.6, -20.5),
    souffle: face(oeil(2.1, 2.9, -23), `<ellipse cx="0" cy="-15.4" rx="1.4" ry="1.6" fill="#b8456a"/>${joues}`),
  };
  for (const k in V)
    V[k] = ZJ.h(V[k], { sans: "ami effet" }).replace(
      /^<svg[^>]*>/,
      `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${ZCADRE[2] * 6}" height="${ZCADRE[3] * 6}" viewBox="${ZCADRE.join(" ")}">`,
    );
  return V;
}
/* à attendre avant de dessiner ; ne refait rien si la tenue est la même */
function zeniPret() {
  const cle = ZJ.pid(ZJ.look());
  if (cle === zCle) return zAttente;
  zCle = cle;
  return (zAttente = Promise.all(
    Object.entries(visages()).map(
      ([k, s]) =>
        new Promise((ok) => {
          const im = new Image();
          im.onload = () => {
            const t = toile(ZCADRE[2] * 6, ZCADRE[3] * 6);
            t.getContext("2d").drawImage(im, 0, 0, t.width, t.height);
            ZI[k] = t;
            tot(t); /* prête avant sa première grimace */
            ok();
          };
          im.onerror = ok;
          im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
        }),
    ),
  ));
}
/* (x, y) = le centre du corps ; s = 1 : corps de 31 de large */
function zeni(c, x, y, s = 1.35, f = "n", r = 0, sx = 1, sy = 1) {
  const im = ZI[f] || ZI.n;
  if (!im) return;
  if (ZL.length < 9) ZL.push([c.getTransform(), x, y, s * sx, s * sy, r]);
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(s * sx, s * sy);
  c.drawImage(im, ZCADRE[0], ZCADRE[1] + 20, ZCADRE[2], ZCADRE[3]);
  c.restore();
}
