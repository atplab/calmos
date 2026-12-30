/* Aventure, la fenêtre « Le mode histoire est arrivé » (27 déc. 2026, demandée) : une seule fois par joueur, à l'ouverture de
   l'app, sur une page principale et quand rien d'autre n'est à l'écran. Elle monte avec la marée, comme les autres fenêtres
   (sorte « annonce » de shared/ui/fenetres-maree.js). av:an = 1 une fois vue (synchronisé). Jamais pour un nouveau joueur
   (av:nv, sur cet appareil : son début lui présente déjà l'app), ni pour quelqu'un qui a déjà ouvert l'aventure.
   L'image est peinte par le jeu : la mer, la baleine, l'étoile et le Zeni du joueur, habillé comme chez lui (400 × 244). */
const ANH = 244;
const annonceScene = (c) => {
  const W = 400,
    H = ANH;
  eau(c, { L: 0, R: W, H, mini: 1 }, palS({ ...PAL.large, t: "#58b4ea", b: "#2b3aa6" }), 4, 0, { x: 84, y: 60, nu: 1 });
  DEC = 1;
  corail(c, 20, H + 6, 96, PAL.corail.a, 4);
  gorgone(c, 374, H + 8, 98, "#c79cff", 7);
  corail(c, 332, H + 8, 40, "#ffb36b", 9);
  DEC = 0;
  meduse(c, 364, 66, 15, "#d3b2ff", 1.2);
  meduse(c, 306, 34, 8, "#9fe0ff", 2.6);
  for (const [x, y, s, q] of [
    [96, 214, 0.62, "#ffb36b"],
    [128, 230, 0.5, "#ffd08a"],
    [142, 210, 0.46, "#ff9d8a"],
  ])
    poisson(c, x, y, s, q, PI, x);
  halo(c, 80, 74, 96, "#fff0b8", 0.6);
  baleine(c, 210, 152, 0.88, 1.1, 1);
  halo(c, 80, 74, 44, "#fff3c8", 0.9);
  etoile(c, 80, 74, 16, 0.6, 1);
  for (let i = 0; i < 26; i++) halo(c, rnd(i + 3) * W, rnd(i + 31) * H, 2.4 + rnd(i + 9) * 4, i % 3 ? "#d6f2ff" : "#ffe9b0", 0.5);
  for (const [x, y, r] of [
    [126, 50, 5],
    [142, 30, 3.2],
    [262, 30, 4],
  ])
    bulle(c, x, y, r);
  zeni(c, 222, 85, 1.12, "ok", -0.07);
};
/* ---------- la fenêtre ---------- */
const ANNONCE = (() => {
  const autres =
    ".sfr, #sfr, #lgdep, #famlock, #apsc, #ntt, #apm, #db, #gd.on, #semo, #dsbv, #updm, [aria-modal=true], .pv-ov, #ptleg, .aqnv, .clz-nv, .clz-vo, .clz, .pou-cad, .bqkpop";
  const finie = () => ["an", "nv", "vu", "z", "m"].some((k) => st.get("av:" + k, 0));
  /* une page principale, rien par-dessus, pas de tutoriel en route, et pas en mode Noël (Histoire y raconte Noël) */
  const libre = () => {
    const n = el("nav");
    return (
      surAccueil() &&
      !!n &&
      !n.hidden &&
      !document.hidden &&
      !sxOn() &&
      !(window.DEBUT && DEBUT.actif()) &&
      !(window.GUIDE && GUIDE.occupe && GUIDE.occupe()) &&
      !document.querySelector(autres)
    );
  };
  const image = (cv) => {
    const d = Math.min(3, Math.max(2, window.devicePixelRatio || 1)),
      w = Math.round(400 * d),
      c = cv.getContext("2d");
    cv.width = w;
    cv.height = Math.round(ANH * d);
    K = d;
    EV = 1;
    c.setTransform(d, 0, 0, d, 0, 0);
    annonceScene(c);
    DEC = 0;
  };
  function montre1() {
    const o = document.createElement("div");
    o.id = "avan";
    o.className = "sfr";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "avant");
    o.innerHTML = `<div class="glass sfc"><small>${T("Nouveau")}</small><h2 id="avant">${T("Le mode histoire est arrivé !")}</h2><canvas role="img" aria-label="${T("Zeni sur le dos d’une baleine, derrière une étoile")}"></canvas><div class="fen-a"><p><b>${T("Une étoile est tombée dans la mer.")}</b> ${T("Zeni a promis de la ramener chez elle.")}</p><p>${T("Dix chapitres, cent petits jeux, et des bulles à gagner.")}</p></div><button type="button" class="btn" data-a="avanGo">${T("Voir l’histoire")}</button><button type="button" class="btn alt" data-a="avanX">${T("Plus tard")}</button></div>`;
    image(o.querySelector("canvas"));
    document.body.appendChild(o);
    st.set("av:an", 1);
  }
  const ferme = () => {
    const o = el("avan");
    o && o.remove();
  };
  function guette(ms) {
    setTimeout(() => {
      if (finie()) return;
      if (el("av")) return void st.set("av:an", 1); /* il est déjà sur la page Histoire : plus rien à lui annoncer */
      if (!libre() || !DVU.pret()) return guette(1500);
      zeniPret().then(() => (libre() && !finie() ? montre1() : guette(1500)));
    }, ms);
  }
  Object.assign(act, {
    avanX: ferme,
    avanGo() {
      ferme();
      act.tab("daily");
    },
  });
  /* à l'ouverture de l'app, ou à l'heure dite si l'app est déjà ouverte : par la minuterie, ou au retour sur la page */
  let parti = 0;
  const debute = () => {
    if (parti || !ouverte()) return;
    parti = 1;
    st.get("app:wel2", 0) || st.set("av:nv", 1);
    el("srec") && !sxOn() && dayScreen(); /* il regardait « Reconstruction en cours » : l'histoire prend la place */
    guette(1800);
  };
  debute();
  if (!parti && OUVERTE) {
    const veille = () => (debute(), parti || setTimeout(veille, Math.min(36e5, Math.max(500, OUVRE_LE - Date.now()))));
    veille();
    document.addEventListener("visibilitychange", () => document.hidden || debute());
  }
  return { libre, montre: () => (ferme(), zeniPret().then(montre1)) };
})();
window.ANNONCE = ANNONCE; /* libre() : aussi pour la clé de Zeni à l'ouverture (aquarium/cle-annonce.js) */
