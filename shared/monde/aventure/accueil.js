/* Aventure, la page d'accueil des histoires : l'histoire en cours en grand, les autres en bandes, dans l'ordre. Une histoire
   fermée est grise sous un gros cadenas, avec ce qu'il reste à faire ; une histoire finie garde une étoile allumée et se
   rejoue. Les histoires à part (Noël) glissent dans une rangée, tout en bas. Ici, seulement les textes et les petites images :
   ce qui se passe quand on touche est dans ecran.js. */
const CADENAS =
  '<svg class="avcad" viewBox="0 0 48 56" aria-hidden="true"><path d="M13 27V17a11 11 0 0 1 22 0v10" fill="none" stroke="#4a2210" stroke-width="10.5" stroke-linecap="round"/><path d="M13 27V17a11 11 0 0 1 22 0v10" fill="none" stroke="#f4f1ff" stroke-width="5.6" stroke-linecap="round"/><rect x="4" y="24" width="40" height="29" rx="8.5" fill="#ffc64f" stroke="#4a2210" stroke-width="2.8"/><path d="M8.5 31.5q0-3.6 3.6-3.6h23.8q3.6 0 3.6 3.6" fill="none" stroke="#ffe9ac" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="36.6" r="4.3" fill="#4a2210"/><path d="M24 38v7" stroke="#4a2210" stroke-width="4" stroke-linecap="round"/></svg>';
const CADEAU =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="58" rx="20" ry="3.5" fill="rgba(0,0,0,.28)"/><rect x="10" y="29" width="44" height="28" rx="3.5" fill="#d8283a"/><rect x="10" y="29" width="44" height="6" fill="rgba(0,0,0,.14)"/><rect x="28" y="29" width="8" height="28" fill="#ffd25a"/><rect x="6" y="20" width="52" height="11" rx="3.5" fill="#ee4a58"/><rect x="28" y="20" width="8" height="11" fill="#ffe08a"/><path d="M32 20C24 6 11 10 20 20Z" fill="#ffd25a"/><path d="M32 20C40 6 53 10 44 20Z" fill="#ffc23a"/><circle cx="32" cy="19" r="3.6" fill="#ffe9a0"/></svg>';

/* n = niveaux réussis du voyage ; vu = l'introduction a déjà été jouée ; loin = le plus loin où il est déjà allé, même s'il a
   tout recommencé depuis : c'est ça qui ouvre l'histoire suivante */
const textesAccueil = (n, vu, loin) => {
  const fini = n >= JOUABLES;
  return {
    sous: (fini
      ? T("La suite arrive bientôt")
      : n || vu
        ? T("Chapitre {c}, niveau {n}", { c: PTS[Math.min(n, TOTAL - 1)].c + 1, n: n + 1 })
        : T("Dix chapitres, cent niveaux")
    ).replace(/ (?=\d+$)/, "\u00a0"),
    b: fini ? T("La carte") : n || vu ? T("Continuer") : T("Commencer"),
    jauge: Math.max(loin ? 6 : 0, (loin / TOTAL) * 100) + "%",
    reste: `${loin} / ${TOTAL}`,
  };
};
/* en revenant de la carte : seuls les mots changent, sur place */
function majAccueil(page, n, vu, loin) {
  const t = textesAccueil(n, vu, loin),
    q = (s) => page.querySelector(s);
  ecris(q(".avgt small"), t.sous);
  ecris(q(".avg .avj"), t.b);
  ecris(q(".avn em"), t.reste);
  q(".jauge u").style.width = t.jauge;
  q(".avrec").style.display = n || vu ? "" : "none";
  q(".avg").setAttribute("aria-label", T("Le voyage de Zeni") + ", " + t.b);
}
function pageAccueil(n, vu, loin) {
  const { sous, b, jauge, reste } = textesAccueil(n, vu, loin),
    voyage = T("Le voyage de Zeni"),
    monde = T("Le monde raccommodé"),
    noel = xmasOn(),
    av = typeof advOn === "function" && advOn();
  return `<header class="top shud srhd"><div class="shc"><h1>${T("Histoire")}</h1><small>${T("Choisis ton histoire")}</small></div><div class="sht"><div class="chip" title="${T("Bulles")}">🫧 ${FLX()}</div><button class="plfab${PLK && !PLPA ? " on" : ""}" data-a="plr" aria-label="${T("Lecteur de musique")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg></button></div></header>
${av || noel ? `<div class="avfe">${av ? `<button type="button" class="avcal" data-a="adv">${CADEAU}<span>${T("Calendrier")}</span>${advWait() ? '<i aria-hidden="true">!</i>' : ""}</button>` : ""}${noel ? `<button type="button" class="avmn" data-a="xmTog"><span aria-hidden="true">🎄</span>${T("Mode Noël")}</button>` : ""}</div>` : ""}${aquaRemind()}
<div class="avliste"><button type="button" class="avg" id="avgr" data-a="avOuvre" aria-label="${voyage}, ${b}"><span class="avgt"><i>${T("Histoire {n}", { n: 1 })}</i><b>${voyage}</b><small>${sous}</small></span><span class="avj">${b}</span></button>
<button type="button" class="avrec" data-a="avDem"${n || vu ? "" : ' style="display:none"'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 12a6.8 6.8 0 1 0 2.2-5"/><path d="M7.6 2.9v4.4H12"/></svg><span>${T("Recommencer l’histoire")}</span></button>
<button type="button" class="avb clos" data-a="avClos" data-v="0" aria-label="${T("{h}, fermée. Finis {a}, {k} niveaux sur {n}", { h: monde, a: voyage, k: loin, n: TOTAL })}"><canvas data-im="raccommode"></canvas>${CADENAS}<span class="tx"><b>${monde}</b><small>${T("Finis {a}", { a: voyage })}</small><span class="avn"><span class="jauge"><u style="width:${jauge}"></u></span><em>${reste}</em></span></span></button></div>
<section class="avcote"><h3>${T("Histoires à part")}</h3><div class="avpart"><button type="button" class="avp" data-a="${noel ? "xmTog" : "avNoel"}"><canvas data-im="noel"></canvas><span class="tx"><b>${T("Un Noël pour Zeni")}</b><small>${noel ? T("L’histoire des fêtes") : T("Revient en décembre")}</small></span></button></div></section><p class="m shm" id="m" role="status" aria-live="polite"></p>`;
}

/* ---------- les petites images, peintes une fois ; H = la hauteur de la carte, B pareil (repère du dessin) ---------- */
const IMAGES = {
  /* Le monde raccommodé : une déchirure de lumière dans la nuit, tenue fermée par quelques points de laine */
  raccommode(c, W, H) {
    eau(c, { L: 0, R: W, H, mini: 1 }, palS(PAL.nuit), 3, 0, { x: W * 0.5, y: H * 0.36, nu: 1 });
    for (let i = 0; i < 16; i++) halo(c, rnd(i) * W, rnd(i + 5) * H, 3 + rnd(i + 2) * 4, "#bfe4ff", 0.4);
    const f = (x) => H * 0.5 + Math.sin(x * 0.024 + 0.4) * 12 + Math.sin(x * 0.07) * 3,
      e = (x) => Math.pow(Math.sin(cl((x - 14) / (W - 28)) * PI), 0.8) * 9;
    halo(c, W / 2, H * 0.5, 92, "#ffd9a0", 0.42);
    c.beginPath();
    for (let x = 14; x <= W - 14; x += 4) c.lineTo(x, f(x) - e(x));
    for (let x = W - 14; x >= 14; x -= 4) c.lineTo(x, f(x) + e(x));
    c.closePath();
    c.fillStyle = deg(c, H * 0.3, H * 0.7, "#fff3d0", "#ffc98a");
    c.fill();
    c.lineCap = c.lineJoin = "round";
    for (let x = 31; x < W - 24; x += 23.5) {
      const y = f(x),
        l = e(x) + 8.5;
      for (const [w, q, d] of [
        [5, "#c9605f", []],
        [3.6, "#ff8f8a", []],
        [1.2, "#ffd0cb", [2.2, 3]],
      ]) {
        c.beginPath();
        c.moveTo(x - 4, y - l);
        c.quadraticCurveTo(x + 2, y, x + 4, y + l);
        c.lineWidth = w;
        c.strokeStyle = q;
        c.setLineDash(d);
        c.stroke();
      }
      c.setLineDash([]);
    }
  },
  /* Un Noël pour Zeni : la neige, un sapin, et la lune */
  noel(c, W, H) {
    c.fillStyle = deg(c, 0, H * 0.75, "#1d2f7c", "#7f86d6");
    c.fillRect(0, 0, W, H);
    halo(c, W - 34, 22, 34, "#fff0cc", 0.7);
    rond(c, W - 34, 22, 9.5);
    c.fillStyle = "#fff3d6";
    c.fill();
    const neige = (y, a, k, u) => {
        c.beginPath();
        c.moveTo(-4, H + 4);
        for (let x = -4; x <= W + 4; x += 4) c.lineTo(x, y + Math.sin(x * 0.022 + k) * a);
        c.lineTo(W + 4, H + 4);
        c.closePath();
        c.fillStyle = u;
        c.fill();
      },
      B = H * 0.62,
      sx = W * 0.36,
      sy = B - 4;
    neige(B - 20, 8, 0.6, "#a9b6ee");
    neige(B - 8, 5, 2.6, "#dfe7ff");
    halo(c, sx, sy - 26, 46, "#ffdf9a", 0.5);
    c.fillStyle = "#7a4a2c";
    c.fillRect(sx - 3, sy - 4, 6, 9);
    for (const [y, w, h] of [
      [0, 23, 22],
      [-14, 18, 20],
      [-27, 13, 18],
    ]) {
      c.beginPath();
      c.moveTo(sx, sy + y - h);
      c.quadraticCurveTo(sx + w * 0.42, sy + y - h * 0.36, sx + w, sy + y);
      c.quadraticCurveTo(sx, sy + y + 5, sx - w, sy + y);
      c.quadraticCurveTo(sx - w * 0.42, sy + y - h * 0.36, sx, sy + y - h);
      c.fillStyle = deg(c, sy + y - h, sy + y, "#4fae86", "#2a7a66");
      c.fill();
    }
    for (const [k, x, y] of [
      ["#ffd16a", -11, -4],
      ["#ff8b7a", 9, -6],
      ["#8fd8ff", -3, -14],
      ["#ffd16a", 8, -19],
      ["#ff8b7a", -7, -25],
      ["#fff0b0", 2, -32],
    ]) {
      halo(c, sx + x, sy + y, 7, k, 0.8);
      rond(c, sx + x, sy + y, 1.9);
      c.fillStyle = k;
      c.fill();
    }
    etoile(c, sx, sy - 47, 5.4, 0, 1);
    ell(c, sx + 50, sy + 12, 17, 3.4);
    c.fillStyle = "rgba(110,126,200,.35)";
    c.fill();
    zeni(c, sx + 50, sy - 6, 0.78, "ok");
    neige(B + 8, 3, 4.2, "#f4f7ff");
    for (let i = 0; i < 30; i++) {
      rond(c, rnd(i + 20) * W, rnd(i + 41) * H * 0.72, 0.8 + rnd(i) * 1.3);
      c.fillStyle = `rgba(255,255,255,${0.5 + rnd(i + 7) * 0.5})`;
      c.fill();
    }
  },
};
function petitesImages(racine) {
  for (const cv of racine.querySelectorAll("canvas[data-im]")) {
    const w = cv.clientWidth,
      h = cv.clientHeight;
    if (!w) continue;
    const d = Math.min(3, window.devicePixelRatio || 1),
      W = Math.max(180, (w / h) * 118),
      s = w / W;
    cv.width = w * d;
    cv.height = h * d;
    const c = cv.getContext("2d");
    K = s * d;
    EV = 1;
    DEC = 0;
    c.setTransform(s * d, 0, 0, s * d, 0, 0);
    IMAGES[cv.dataset.im](c, W, h / s);
  }
}
/* le fond de la page : la mer du large et quelques algues, peints une fois */
function fondAccueil(f, w, h) {
  const d = Math.min(2, window.devicePixelRatio || 1),
    s = w / 400 > 1.6 ? 1.6 : w / 400,
    W = w / s,
    H = h / s,
    c = f.getContext("2d");
  f.width = w * d;
  f.height = h * d;
  K = s * d;
  EV = 1;
  c.setTransform(K, 0, 0, K, 0, 0);
  const p = palS(PAL.large);
  eau(c, { L: 0, R: W, H, mini: 0, nom: "page" }, { ...p, t: mix(p.t, "#3f9fd0", 0.42), b: mix(p.b, "#123a86", 0.45) }, 2, 0, {
    x: W * 0.75,
    y: 60,
    nu: 1,
  });
  DEC = 1;
  for (const [x, n] of [
    [14, 3],
    [W - 12, 8],
  ])
    for (let i = 0; i < 3; i++) algue(c, x + i * 11 * (x < W / 2 ? 1 : -1), H * 0.93, 90 + i * 46, mix(PAL.corail.v, "#1c4f8c", 0.45), 1 + i, n + i, 10);
  DEC = 0;
}
