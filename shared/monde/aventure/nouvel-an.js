/* « Bonne année 2027 ! » (1er janv. 2027, demandé : « un message de bonne année […] et donner le cadeau du calendrier du jour de
   l'an à tous ») : une seule fois par joueur, à l'ouverture de l'app, du 1er au 31 janvier 2027, sur une page principale et quand
   rien d'autre n'est à l'écran (ANNONCE.libre, DVU.pret). Un tout nouveau joueur la voit à sa prochaine ouverture.
   Le cadeau est celui de la case 31 du calendrier de l'avent : la Lumière d'artifice (xfeu) et le grand feu d'artifice (advFw).
   Il est donné dès que la fenêtre s'affiche, une seule fois : qui l'a déjà garde le sien, et la case 31 est cochée.
   na:2027 = 1 une fois vue, partagé entre les appareils (synchro-cles.js). Même allure que la fenêtre de l'histoire (fw-annonce). */
const NOUVELAN = (() => {
  const AN = 2027,
    VU = "na:" + AN,
    FEU = "xfeu";
  const ouvert = (d = new Date()) => d.getFullYear() === AN && 0 === d.getMonth();
  /* l'aquarium : il l'a déjà s'il l'a dans un bassin, même rangée ; sinon elle se pose dans le Lagon, ou se range s'il est plein */
  function donner() {
    const e = aqRead();
    if (void 0 === e.d[FEU]) {
      e.d[FEU] = aqDecN(e) < aqMaxD() ? 1 : 0;
      aqSave(e);
    }
    const k = "adv:" + (AN - 1),
      A = st.get(k, null) || { d: {} };
    A.d = A.d || {};
    A.d[31] || ((A.d[31] = 1), st.set(k, A));
  }
  /* ---------- l'image : la nuit sous l'eau, Zeni, et la vraie Lumière d'artifice de l'aquarium ---------- */
  const feu = () =>
    new Promise((ok) => {
      const d = DECO.find((x) => x.id === FEU),
        im = new Image();
      im.onload = () => ok(im);
      im.onerror = () => ok(null);
      im.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="480" height="480" viewBox="0 0 100 100"><style>.dpt-flash{opacity:0}</style>${d.svg}</svg>`);
    });
  /* l'année, en petites lueurs, comme le feu d'artifice de la Lumière dans l'aquarium (aqFw) */
  const points = (txt, h) => {
    const c = document.createElement("canvas");
    c.width = 400;
    c.height = 100;
    const x = c.getContext("2d", { willReadFrequently: !0 });
    x.font = "900 " + h + "px Inter,Arial,sans-serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(txt, 200, 52);
    const D = x.getImageData(0, 0, 400, 100).data,
      P = [];
    for (let j = 0; j < 100; j += 4) for (let i = 0; i < 400; i += 4) D[4 * (j * 400 + i) + 3] > 128 && P.push([i - 200, j - 52]);
    return P;
  };
  const scene = (c, im) => {
    const W = 400,
      H = ANH;
    eau(c, { L: 0, R: W, H, mini: 1 }, palS(PAL.nuit), 4, 0, { x: 200, y: 50, nu: 1 });
    DEC = 1;
    corail(c, 26, H + 8, 92, PAL.corail.a, 4);
    gorgone(c, 372, H + 8, 100, "#c79cff", 7);
    corail(c, 326, H + 8, 46, "#ffb36b", 9);
    gorgone(c, 78, H + 10, 44, "#7fd6cf", 3);
    DEC = 0;
    const gerbe = (x, y, r, a) => {
      halo(c, x, y, r * 1.7, "#ffd27a", 0.75 * a);
      if (!im) return;
      c.save();
      c.globalAlpha = a;
      c.drawImage(im, x - r, y - r * 1.04, r * 2, r * 2);
      c.restore();
    };
    gerbe(64, 84, 46, 1);
    gerbe(338, 92, 54, 1);
    halo(c, 200, 50, 130, "#ffe7a8", 0.35);
    points(String(AN), 76).forEach(([x, y], i) => {
      const k = ["#ffd65a", "#fff4d0", "#ffd65a", "#ffb0d4", "#9fdcff"][(rnd(i + 5) * 5) | 0],
        X = 200 + x + (rnd(i + 11) - 0.5) * 2.6,
        Y = 54 + y + (rnd(i + 47) - 0.5) * 2.6,
        q = rnd(i + 83);
      halo(c, X, Y, 3.6 + q * 4, k, 0.9);
      c.fillStyle = k;
      c.beginPath();
      c.arc(X, Y, 0.7 + q * 1.1, 0, TAU);
      c.fill();
    });
    /* quelques étincelles qui retombent */
    for (let i = 0; i < 34; i++) halo(c, 108 + rnd(i + 120) * 184, 78 + rnd(i + 160) ** 2 * 54, 1.6 + rnd(i + 200) * 2.2, i % 2 ? "#ffd65a" : "#ffe9f4", 0.75);
    for (const [x, y, s, q] of [
      [122, 196, 0.66, "#ffb36b"],
      [102, 216, 0.5, "#ffd08a"],
    ])
      poisson(c, x, y, s, q, -0.25, x);
    poisson(c, 284, 200, 0.62, "#8fe6ff", PI + 0.25, 3);
    for (let i = 0; i < 22; i++) halo(c, rnd(i + 3) * W, 90 + rnd(i + 31) * 150, 2.2 + rnd(i + 9) * 3.4, i % 3 ? "#d6f2ff" : "#ffe9b0", 0.5);
    for (const [x, y, r] of [
      [158, 150, 4.5],
      [150, 130, 2.8],
      [246, 142, 3.4],
    ])
      bulle(c, x, y, r);
    halo(c, 200, 180, 74, "#fff0b8", 0.5);
    zeni(c, 200, 186, 1.75, "ok", -0.05);
  };
  const peindre = (cv, im) => {
    const d = Math.min(3, Math.max(2, window.devicePixelRatio || 1)),
      c = cv.getContext("2d");
    cv.width = Math.round(400 * d);
    cv.height = Math.round(ANH * d);
    K = d;
    EV = 1;
    c.setTransform(d, 0, 0, d, 0, 0);
    scene(c, im);
    DEC = 0;
  };
  /* ---------- la fenêtre ---------- */
  const ferme = () => {
    const o = el("naan");
    o && o.remove();
  };
  const preparer = () => Promise.all([zeniPret(), feu()]).then((r) => r[1]);
  /* le texte est de Sylvain, mot pour mot (1er janv. 2027) */
  function montrer(im) {
    ferme();
    const o = document.createElement("div");
    o.id = "naan";
    o.className = "sfr";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "naant");
    o.innerHTML = `<div class="glass sfc"><h2 id="naant">${T("Bonne année 2027 !")}</h2><canvas role="img" aria-label="${T("Zeni sous l’eau, devant des feux d’artifice")}"></canvas><div class="fen-a"><p><b>${T("BONNE ANNÉE 2027 À TOUS!!!")}</b></p><p>${T("Je vous souhaite une merveilleuse année et vous remercie infiniment pour votre support 🤗🎉 voici une décoration pour partir 2027 en beauté 🎆")}</p></div><button type="button" class="btn" data-a="naanGo">${T("Voir le feu d’artifice")}</button><button type="button" class="btn alt" data-a="naanX">${T("Fermer")}</button></div>`;
    peindre(o.querySelector("canvas"), im);
    document.body.appendChild(o);
  }
  Object.assign(act, {
    naanX: ferme,
    naanGo() {
      ferme();
      setTimeout(advFw, 420);
    },
  });
  /* deux regards de suite sans autre fenêtre, pour ne pas sortir dans le même souffle qu'une autre */
  let calme = 0;
  function guette(ms) {
    setTimeout(() => {
      if (!ouvert() || st.get(VU, 0)) return;
      calme = ANNONCE.libre() && DVU.pret() ? calme + 1 : 0;
      if (calme < 2) return guette(1500);
      preparer().then((im) => {
        if (st.get(VU, 0)) return;
        if (!ANNONCE.libre()) return ((calme = 0), guette(1500));
        donner();
        st.set(VU, 1);
        montrer(im);
      });
    }, ms);
  }
  ouvert() && !st.get(VU, 0) && st.get("app:wel2", 0) && guette(1800);
  /* revoir la fenêtre sans rien donner : bouton des Réglages, dans Calmos copie seulement (reglages-v2.js) */
  act.naanVoir = () => void preparer().then((im) => montrer(im));
  return { ouvert, donner };
})();
window.NOUVELAN = NOUVELAN;
