/* Histoire en reconstruction (v1794, demandé par l'utilisateur, déc. 2026).
   L'histoire normale sera refaite (l'histoire de Noël reste ouverte en mode Noël) : l'écran Histoire reste ouvert (musique, mode Noël, calendrier, lecteur de musique)
   mais on ne peut plus avancer ni se déplacer sur la carte. À la place de la carte : un chantier sous l'eau
   et « Reconstruction en cours… ». Les fragments de nacre ne sont plus donnés (styGain ne fait plus rien) ;
   les boules de Noël des niveaux de Noël restent. Pour rouvrir l'histoire : retirer ce fichier de index.src.html. */
(() => {
  if (typeof dayScreen !== "function") return;
  window.HISTOIRE_FERMEE = 1;
  const R = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  /* bloc de pierre arrondi, avec sa face d'ombre */
  const bloc = (x, y, w, h, c) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c || "#8fb0c2"}"/><rect x="${x}" y="${y + h - 6}" width="${w}" height="6" rx="3" fill="#6a8ca2"/><rect x="${x + 4}" y="${y + 3}" width="${w * 0.45}" height="3" rx="1.5" fill="#c4dbe6" opacity=".8"/>`;
  /* cône de chantier orange à bandes blanches */
  const cone = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="20" ry="5" fill="#0b2a44" opacity=".25"/><rect x="-19" y="-4" width="38" height="7" rx="3" fill="#e2602a"/><path d="M-12-4L-3-46h6L12-4z" fill="#f47a35"/><path d="M-9.4-16h18.8l1.6 7h-22zM-6.6-29h13.2l1.3 6H-7.9z" fill="#fff6ea"/><path d="M-3-46h3L-4-4h-8z" fill="#fff" opacity=".18"/></g>`;
  /* algue qui ondule (l'animation est sur le <g> sans attribut transform) */
  const algue = (x, h, c, d) =>
    `<g class="srag" style="transform-origin:${x}px 800px;animation-delay:${d}s"><path d="M${x} 800c-10-${h * 0.3} 12-${h * 0.55} 0-${h * 0.8}s6-${h * 0.15} 2-${h * 0.2}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/></g>`;
  /* Zeni debout sur la planche de l'échafaudage, avec un casque de chantier */
  const zeni = () =>
    typeof GUYAQ === "string"
      ? `<svg x="${ZX}" y="${ZY}" width="58" height="68" viewBox="-29 -46 58 68">${ZJ.h(GUYAQ, { sans: "tete ami effet" })}</svg><path d="M310 446c0-14 7-20 16-20s16 6 16 20z" fill="#ffc93a"/><path d="M324 427h4v17h-4z" fill="#ffe27a"/><rect x="305" y="442" width="42" height="6" rx="3" fill="#e8a81c"/>`
      : "";
  const ZX = 297,
    ZY = 426;
  const sceneSVG = () => {
    const sable =
      '<path d="M0 668c60-14 120-10 180-2s140 10 220-6V800H0z" fill="#d9c38e"/><path d="M0 690c70-10 150-4 220 2s120 2 180-8V800H0z" fill="#e8d6a6"/>' +
      R(14, (i) => `<ellipse cx="${(i * 97 + 23) % 400}" cy="${706 + ((i * 37) % 70)}" rx="${3 + (i % 3)}" ry="${1.6 + (i % 2)}" fill="#bfa672" opacity=".7"/>`);
    const fond =
      '<path d="M0 600c40-50 70-40 96-70s50-10 70 10 40 60 70 30 40-70 80-40 50 50 84 30V700H0z" fill="#1d5d86" opacity=".55"/>' +
      '<path d="M0 640c50-30 90-20 130-36s70 4 100 18 60-6 100-20 50 4 70 12V700H0z" fill="#21698f" opacity=".6"/>';
    /* arche en reconstruction : pilier gauche fini, pilier droit à moitié, la clé de voûte manque */
    const gauche = R(6, (i) => bloc(198 + (i % 2) * 3, 600 - i * 34, 44, 32));
    const droit = R(3, (i) => bloc(300 - (i % 2) * 3, 600 - i * 34, 44, 32));
    const voute =
      '<path d="M200 402c0-40 28-66 62-70l4 34c-18 4-30 18-32 36z" fill="#8fb0c2"/><path d="M234 402c2-18 14-32 32-36l3 8c-14 4-24 14-26 28z" fill="#6a8ca2" opacity=".6"/>';
    /* échafaudage autour du pilier droit */
    const ech =
      '<g fill="#9a6a3c"><rect x="288" y="420" width="7" height="250" rx="2"/><rect x="352" y="420" width="7" height="250" rx="2"/><rect x="282" y="500" width="84" height="7" rx="2"/><rect x="282" y="580" width="84" height="7" rx="2"/></g>' +
      '<path d="M294 507l58 72M352 507l-58 72" stroke="#7c5230" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="276" y="492" width="96" height="9" rx="3" fill="#c99a5c"/><rect x="276" y="572" width="96" height="9" rx="3" fill="#c99a5c"/>' +
      '<g fill="#efe0b4">' +
      [
        [291, 503],
        [355, 503],
        [291, 583],
        [355, 583],
      ]
        .map(([x, y]) => `<rect x="${x - 4}" y="${y - 2}" width="10" height="7" rx="2"/>`)
        .join("") +
      "</g>";
    /* grue : mât, flèche, poulie ; le bloc suspendu se balance */
    const grue =
      '<rect x="96" y="250" width="10" height="420" rx="3" fill="#e9b43a"/><path d="M98 260v400M104 260v400" stroke="#c48f1e" stroke-width="1.5"/>' +
      R(13, (i) => `<path d="M97 ${276 + i * 30}l8 15M105 ${276 + i * 30}l-8 15" stroke="#c48f1e" stroke-width="2"/>`) +
      '<rect x="70" y="250" width="200" height="9" rx="3" fill="#e9b43a"/><path d="M101 214L76 254M101 214L268 254" stroke="#c48f1e" stroke-width="2.5"/><rect x="96" y="206" width="10" height="46" rx="3" fill="#e9b43a"/>' +
      '<rect x="60" y="256" width="22" height="18" rx="3" fill="#7c8a96"/>' +
      '<g class="srxm">' +
      R(8, (i) => `<circle cx="${112 + i * 20}" cy="${266 + (i % 2) * 3}" r="3.2" fill="${["#ff5c5c", "#ffd45a", "#56d080", "#7ac8ff"][i % 4]}"/>`) +
      "</g>" +
      '<circle cx="262" cy="262" r="8" fill="#5d6b78"/><circle cx="262" cy="262" r="3" fill="#c8d2da"/>' +
      '<g class="srcr" style="transform-origin:262px 262px"><path d="M262 262v26" stroke="#efe0b4" stroke-width="2.5"/><path d="M262 288l-20 14M262 288l20 14" stroke="#efe0b4" stroke-width="2"/>' +
      '<path d="M234 302h56l-8 34h-40z" fill="#8fb0c2"/><path d="M238 330h48l-4 6h-40z" fill="#6a8ca2"/><rect x="242" y="306" width="20" height="3" rx="1.5" fill="#c4dbe6"/></g>';
    /* tas de blocs, pancarte, cônes, pelle */
    const sol =
      bloc(126, 640, 40, 28) +
      bloc(146, 614, 36, 28) +
      bloc(168, 642, 36, 26) +
      '<g transform="translate(26 0)"><rect x="30" y="560" width="6" height="110" rx="2" fill="#8a5a32"/><rect x="2" y="548" width="78" height="40" rx="6" fill="#c99a5c"/><rect x="6" y="552" width="70" height="32" rx="4" fill="none" stroke="#8a5a32" stroke-width="2"/>' +
      '<path d="M8 586l12-36M28 586l12-36M48 586l12-36M68 586l8-24" stroke="#f47a35" stroke-width="5" opacity=".9"/><text x="41" y="574" text-anchor="middle" font-size="13" font-weight="800" fill="#4a2a12" font-family="system-ui,sans-serif">CHANTIER</text></g>' +
      cone(232, 684, 0.9) +
      cone(384, 690, 0.75) +
      '<path d="M372 678l-20-70" stroke="#8a5a32" stroke-width="4" stroke-linecap="round"/><path d="M352 610c-8-4-10-16-4-22s18-2 18 8z" fill="#9aa8b4"/>' +
      '<ellipse cx="60" cy="700" rx="14" ry="5" fill="#f4e7c8"/><path d="M47 698c4-10 22-10 26 0z" fill="#f6c7b0"/>';
    const algues =
      algue(12, 200, "#2f9a6a", 0) +
      algue(30, 140, "#3fae78", -1.2) +
      algue(388, 220, "#2f9a6a", -0.6) +
      algue(370, 150, "#48b882", -2);
    const poisson = (c, d, y, s) =>
      `<g class="srpo" style="animation-delay:${d}s;--y:${y}px"><g transform="scale(${s})"><path d="M0 0c10-10 26-10 34 0-8 10-24 10-34 0z" fill="${c}"/><path d="M0 0l-10-8v16z" fill="${c}"/><circle cx="26" cy="-2" r="2" fill="#16243a"/></g></g>`;
    return `<svg class="srsv" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${fond}${poisson("#ffb347", 0, 330, 0.8)}${poisson("#7ad3ff", -9, 470, 0.6)}${gauche}${droit}${voute}${ech}${zeni()}${grue}${sable}${sol}${algues}</svg>`;
  };
  const ecran = () => {
    const t = sxOn();
    return `<div class="srec" id="srec"${t ? ' data-x="1"' : ""}><i class="srray"></i>${sceneSVG()}<div class="srbu">${R(9, (i) => `<span style="left:${8 + ((i * 37) % 86)}%;--d:${(i * 1.7) % 9}s;--t:${7 + (i % 4) * 1.6}s;--s:${5 + (i % 3) * 3}px"></span>`)}</div></div>`;
  };
  const hud = (t) =>
    `<header class="top shud srhd"><div class="shc"><h1>Histoire</h1><small>${t ? "Un noël pour Zeni" : "Le voyage de Zeni"}</small></div><div class="sht"><div class="chip" title="Bulles">🫧 ${FLX()}</div><button class="plfab${PLK && !PLPA ? " on" : ""}" data-a="plr" aria-label="Lecteur de musique"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg></button></div></header>`;
  const _ds = dayScreen;
  dayScreen = function () {
    /* mode Noël : l'histoire de Noël reste ouverte (boules de Noël) */
    if (sxOn()) return _ds.apply(this, arguments);
    ((cur = null), (origin = "day"), nv("daily"), (mt = "m"), (sBusy = !1), clearTimeout(sMT));
    const e = styRead(),
      t = sxOn();
    /* même musique qu'avant sur cet écran */
    xmMus(t);
    t ||
      ("object" == typeof prMu && ((prMu.__pg = 1), (prMu.__pk = e.p < 1 ? 0 : Math.min(11, sCh(e.p) + 1))),
      prMus(!0, prMu.__pk));
    try {
      skyChap();
    } catch (x) {}
    app.innerHTML =
      ecran() +
      hud(t) +
      aquaRemind() +
      `<div class="srcd" role="status"><b>Reconstruction en cours…</b><span>Zeni prépare une toute nouvelle histoire. Reviens bientôt !</span></div>` +
      (xmasOn()
        ? `<button class="xmfl xmmd${t ? " on" : ""}" data-a="xmTog"><span aria-hidden="true">🎄</span>${t ? "Mode normal" : "Mode Noël"}</button>`
        : "") +
      `<div class="xmfw">${typeof advOn === "function" && advOn() ? advBtn() : ""}</div><p class="m shm" id="m" role="status" aria-live="polite"></p>`;
  };
  /* le passage au mode Noël redessine cet écran (l'ancien code ne reconnaissait que la carte #stg) */
  setTimeout(() => {
    const o = act.xmTog;
    o &&
      (act.xmTog = function () {
        if (!$("#srec")) return o.apply(this, arguments);
        sxOn() || xmSnap();
        st.set("sty:s", sxOn() ? "main" : "xm");
        try {
          skyChap();
        } catch (x) {}
        dayScreen();
      });
    /* chantier : plus d'avancée ni de livre de l'histoire normale */
    ["sgo", "sbook", "sstory"].forEach((k) => {
      const f = act[k];
      f && (act[k] = function () {
        return $("#srec") ? void 0 : f.apply(this, arguments);
      });
    });
  }, 0);
})();
