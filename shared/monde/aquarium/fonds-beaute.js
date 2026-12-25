/* Fonds des aquariums plus beaux (v2009, demandé : pistes 1 à 4 des maquettes du 21 déc. 2026).
   1. Décor peint rapproché : le paysage du fond descend et grandit jusqu'à la ligne des décors (moins de sable vide).
   2. Relief et couleur : moins de brume sur les toiles (contraste et saturation), chaque thème garde sa vraie couleur.
   (3. Sable moins éblouissant : dans scene-3d.js, theme().)
   4. Lumière de surface : halo et larges faisceaux sur une toile .aq3r collée à la vitre, au-dessus de l'eau 3D et sous
      les décors et les poissons ; plus discrète dans les Étoiles, absente de la Grotte abyssale, immobile en mode calme. */
(() => {
  if (!window.AQFOND) return;
  /* ordre des toiles : -4 plan lointain, -3 plan moyen, -2 massifs des côtés */
  const RAP = { "-4": [4, 0.88], "-3": [4.5, 0.86] },
    FILT = {
      "-4": "contrast(1.25) saturate(1.25) brightness(0.96)",
      "-3": "contrast(1.55) saturate(1.45) brightness(0.9)",
      "-2": "contrast(1.5) saturate(1.4) brightness(0.88)",
    };
  const retouche = (c, f) => {
    if (!c || !c.getContext || !f) return c;
    const d = document.createElement("canvas");
    d.width = c.width;
    d.height = c.height;
    const g = d.getContext("2d");
    if (!g || !("filter" in g)) return c;
    g.filter = f;
    g.drawImage(c, 0, 0);
    return d;
  };
  for (const id of Object.keys(AQFOND)) {
    const f0 = AQFOND[id];
    if (typeof f0 !== "function" || f0.beau) continue;
    const f = function () {
      const F = f0.apply(this, arguments);
      if (!F) return F;
      (F.plans || []).forEach((P) => {
        const o = String(P.ordre), r = RAP[o];
        if (r) (P.z += r[0]), (P.k = (P.k || 1) * r[1]);
        P.c = retouche(P.c, FILT[o]);
        P.nuit && (P.nuit = retouche(P.nuit, FILT[o]));
      });
      if (F.cotes) F.cotes = F.cotes.map((c) => retouche(c, FILT["-2"]));
      return F;
    };
    f.beau = 1;
    AQFOND[id] = f;
  }

  /* ---------- 4 · lumière de surface ---------- */
  const LUM = {
    lagon: ["255,250,225", 1.3], atlantide: ["235,255,240", 1.3], zen: ["255,246,214", 1.3],
    recif: ["255,246,220", 1.3], etoiles: ["240,220,255", 1], mangrove: ["255,214,150", 0.6], polaire: ["240,250,255", 1.3], noel: ["240,250,255", 1.1],
  };
  const rng = (a) => () => ((a = (a * 16807) % 2147483647) / 2147483647);
  /* dessin à 1/4 de la taille : l'agrandissement par le navigateur adoucit les bords des faisceaux */
  function dessiner(cv, id, W, H) {
    const q = 4, w = Math.max(8, Math.round(W / q)), h = Math.max(8, Math.round(H / q)), [col, k] = LUM[id] || ["235,248,255", 1.1];
    cv.width = w;
    cv.height = h;
    const g = cv.getContext("2d"), r = rng(7);
    g.clearRect(0, 0, w, h);
    const hx = w * 0.38, hy = -h * 0.04, R = h * 0.5, ha = g.createRadialGradient(hx, hy, 0, hx, hy, R);
    ha.addColorStop(0, `rgba(${col},${0.5 * k})`);
    ha.addColorStop(0.4, `rgba(${col},${0.16 * k})`);
    ha.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = ha;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const x0 = w * (0.05 + i * 0.17 + r() * 0.06), w0 = (14 + r() * 26) / q, w1 = w0 * (2.2 + r()), dx = h * 0.28, L = h * (0.55 + r() * 0.2),
        a = (0.1 + r() * 0.12) * k, gr = g.createLinearGradient(0, 0, 0, L);
      gr.addColorStop(0, `rgba(${col},${a})`);
      gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x0, -2);
      g.lineTo(x0 + w0, -2);
      g.lineTo(x0 + w1 + dx, L);
      g.lineTo(x0 + dx, L);
      g.closePath();
      g.fill();
    }
  }
  const css = document.createElement("style");
  css.textContent =
    ".tank>.aq3r{opacity:0;transition:opacity .8s;mix-blend-mode:screen}.tank.g3on>.aq3r{opacity:var(--sun,1);animation:aq3rR 11s ease-in-out infinite alternate}" +
    "@keyframes aq3rR{to{opacity:calc(var(--sun,1)*.78)}}.tank[data-ph='night']>.aq3r{display:none}body.calm .tank>.aq3r{animation:none}.aqfs.gdn .tank>.aq3r,.tank:not(.g3)>.aq3r{display:none}";
  document.head.appendChild(css);
  let fait = "";
  setInterval(() => {
    const t = document.getElementById("tank");
    if (!t || !t.classList.contains("g3")) return;
    const id = (typeof aqThemeW === "function" ? aqThemeW() : typeof aqRead === "function" && aqRead().w) || "";
    if (id === "abysses") return; /* sous la voûte, la lumière ne vient pas de la surface */
    let cv = t.querySelector(":scope>.aq3r");
    if (!cv) {
      cv = document.createElement("canvas");
      cv.className = "aq3 aq3r";
      cv.setAttribute("aria-hidden", "true");
      fait = "";
    }
    const ap = t.querySelector(":scope>.aq3t") || t.querySelector(":scope>.aq3b");
    if (ap && cv.previousElementSibling !== ap) ap.after(cv);
    const W = cv.clientWidth || innerWidth, H = cv.clientHeight || innerHeight, cle = id + W + "x" + H;
    if (cle !== fait) (fait = cle), dessiner(cv, id, W, H);
  }, 400);
})();
