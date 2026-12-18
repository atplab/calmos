/* Skins de Noël des jeux de cartes et de la zone calme : actifs en mode Noël, ou à vie après achat (450 bulles).
   body.xs-<jeu> active les styles de Noël de chaque jeu (CSS dans la feuille du jeu). */
const XSKG = { solitaire: "Solitaire", hoho: "HoHo", carcache: "Carcaché", medit: "", wordle: "" };
const xSkOwn = (g) => st.get("xs:own", []).includes(g);
const xSkOn = (g) =>
  (xOnS()) || (!!XSKG[g] && xSkOwn(g) && (st.get("xs:on", {})[g] ?? 1) === 1);
function xSkSync() {
  const b = document.body;
  if (!b) return;
  Object.keys(XSKG).forEach((g) => b.classList.toggle("xs-" + g, xSkOn(g)));
  try {
    const k = scSkin().cur;
    b.dataset.scsk !== k && (b.dataset.scsk = k);
  } catch (e) {}
  try {
    const k = chSkin().cur;
    CH.sk !== k && ((CH.sk = k), ("chess" === cur || "draughts" === cur) && chTheme());
  } catch (e) {}
  try {
    b.classList.toggle("xs-bi", !!biSk().xm);
  } catch (e) {}
  try {
    b.classList.toggle("xs-ah", !!ahXm());
  } catch (e) {}
  xFx();
  /* variante du fond selon le jeu */
  const q = (c) => document.querySelector(c),
    f = document.getElementById("xfx"),
    G = q(".pg-scrabble")
      ? "scr"
      : q(".chbw")
        ? "draughts" === cur
          ? "dm"
          : "ch"
        : q(".sog")
          ? "sol"
          : q(".ung")
            ? "hoho"
            : q(".ccg") || q(".vzf.game .ccs")
              ? "cc"
              : q(".biw")
                ? "bi"
                : q(".ahw")
                  ? "ah"
                  : "";
  if (f && f.dataset.g !== G) {
    f.dataset.g = G;
    f.innerHTML = xScene(G);
  }
}
/* Fond animé des skins de Noël (comme les fonds des skins normaux) : neige, lueurs, guirlande, sapins.
   Affiché par CSS (:has) seulement dans les parties qui portent un skin de Noël. */
/* Décor du bas : colline enneigée, quelques sapins et des objets de Noël liés au jeu */
const XTRI = {
  scr: ["🎁", "📜", "🔤", "✉️", "🍪"],
  ch: ["♞", "♜", "♛", "🕯️", "🎁"],
  dm: ["⚪", "⚫", "🎁", "🕯️", "⛄"],
  sol: ["🃏", "♥️", "♠️", "🕯️", "🎁"],
  hoho: ["🃏", "🎅", "🔔", "🎁", "⛄"],
  cc: ["🃏", "⛄", "⭐", "🎁", "🧊"],
  bi: ["🎱", "🎁", "🕯️", "🧦", "⛄"],
  ah: ["🏒", "⛸️", "⛄", "🎁", "🧣"],
  "": ["🎁", "⛄", "🕯️", "🦌", "🔔"],
};
function xTr(g) {
  const I = XTRI[g] || XTRI[""],
    tree = (x, h) => `<path class="t" d="M${x} 72l${h * 0.5}-${h}l${h * 0.5} ${h}z" fill="#0a2418" opacity=".9"/><path class="t" d="M${x + h * 0.15} ${72 - h * 0.45}l${h * 0.35}-${h * 0.5}l${h * 0.35} ${h * 0.5}z" fill="#0e3322" opacity=".9"/>`;
  let o = '<path d="M0 80V66q50-10 100-2t100-4 100 2 100-2V80z" fill="#dfeaf6" opacity=".9"/>';
  [
    [8, 40],
    [92, 30],
    [196, 44],
    [300, 34],
    [370, 40],
  ].forEach(([x, h]) => (o += tree(x, h)));
  [50, 140, 245, 340, 160].forEach((x, i) => {
    const y = 66 + (i % 2) * 4;
    o += `<text x="${x}" y="${y}" font-size="${16 + (i % 3) * 3}" text-anchor="middle" ${/[♞♜♛♥♠]/.test(I[i % I.length]) ? 'fill="#f4f8ff"' : ""}>${I[i % I.length]}</text>`;
  });
  return `<svg class="tr" viewBox="0 0 400 80" preserveAspectRatio="xMidYMax slice">${o}</svg>`;
}
/* Scène de fond propre à chaque jeu (skins de Noël) : chacune a son décor, ses objets qui tombent et sa lumière */
function xScene(g) {
  const R = Math.random,
    C = ["#ff4d4d", "#ffd24a", "#3ddc84", "#5ab8ff", "#ff8ad8"],
    P = (n, f) => Array.from({ length: n }, (e, i) => f(i)).join(""),
    snow = (n, k) =>
      P(
        n,
        () =>
          `<i class="sn" style="left:${(R() * 100).toFixed(1)}%;--s:${(2 + R() * 4).toFixed(1)}px;--d:${((9 + R() * 12) * (k || 1)).toFixed(0)}s;--l:-${(R() * 20).toFixed(0)}s;--x:${(R() * 40 - 20).toFixed(0)}px"></i>`,
      ),
    fall = (n, items, k, cls) =>
      P(
        n,
        (i) =>
          `<i class="fo ${cls || ""}" style="left:${(R() * 100).toFixed(1)}%;--s:${(14 + R() * 14).toFixed(0)}px;--d:${((12 + R() * 10) * (k || 1)).toFixed(0)}s;--l:-${(R() * 22).toFixed(0)}s;--x:${(R() * 60 - 30).toFixed(0)}px;--r:${(R() * 540 - 270).toFixed(0)}deg">${items[i % items.length]}</i>`,
      ),
    lights = (n) =>
      P(n, (i) => `<i class="lt" style="left:${((i + 0.5) * 100) / n}%;--c:${C[i % 5]};--l:-${(i * 0.37).toFixed(2)}s"></i>`),
    stars = (n) =>
      P(
        n,
        () =>
          `<i class="st" style="left:${(R() * 100).toFixed(1)}%;top:${(R() * 55).toFixed(1)}%;--d:${(2 + R() * 4).toFixed(1)}s;--l:-${(R() * 5).toFixed(1)}s"></i>`,
      ),
    svg = (b) => `<svg class="bot" viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice">${b}</svg>`;
  switch (g) {
    case "scr":
      /* Motuiles : atelier en pain d’épices, tuiles-lettres qui tombent, étagère de livres et de cadeaux */
      return (
        '<i class="gl"></i><i class="pat"></i>' +
        P(14, () => {
          const L = "NOELJOIEFETESAPINETOILE"[(R() * 23) | 0];
          return `<i class="tl" style="left:${(R() * 100).toFixed(1)}%;--d:${(14 + R() * 10).toFixed(0)}s;--l:-${(R() * 24).toFixed(0)}s;--r:${(R() * 360 - 180).toFixed(0)}deg">${L}</i>`;
        }) +
        svg(
          '<rect x="0" y="96" width="400" height="24" fill="#5a2a12"/><rect x="0" y="92" width="400" height="6" fill="#8a4a22"/>' +
            P(18, (i) => {
              const x = 10 + i * 21 + (i % 3) * 2,
                h = 26 + ((i * 7) % 14);
              return i % 5 === 2
                ? `<rect x="${x}" y="${92 - 18}" width="18" height="18" rx="2" fill="${C[i % 5]}"/><rect x="${x + 7}" y="${92 - 18}" width="4" height="18" fill="#ffd24a"/>`
                : `<rect x="${x}" y="${92 - h}" width="${10 + (i % 3) * 3}" height="${h}" rx="1.5" fill="${["#c8303a", "#2f8a52", "#e8b878", "#7a2a1a", "#1f5a8a"][i % 5]}"/>`;
            }),
        ) +
        lights(12)
      );
    case "ch":
      /* Plateau royal : château enneigé sous la lune, ciel étoilé, sol en damier */
      return (
        '<i class="moon"></i>' +
        stars(40) +
        snow(22, 1.3) +
        svg(
          '<path d="M0 120V96h400v24z" fill="#dfeaf6"/>' +
            P(10, (i) => `<rect x="${i * 40}" y="104" width="20" height="16" fill="#b9c8de" opacity=".7"/><rect x="${i * 40 + 20}" y="96" width="20" height="8" fill="#b9c8de" opacity=".5"/>`) +
            '<path d="M140 96V52h10v-8h8v8h10v-8h8v8h10V40l-6-8h22l-6 8v12h10v-8h8v8h10v-8h8v8h10v44z" fill="#0a1430"/><path d="M166 96V78a14 14 0 0 1 28 0v18z" fill="#2a1a10"/>' +
            P(5, (i) => `<rect x="${152 + i * 22}" y="62" width="6" height="9" rx="3" fill="#ffd27a"/>`) +
            '<path d="M196 30v-14l10 4-10 4" fill="#e8323e"/>',
        )
      );
    case "dm":
      /* Dames : aurore boréale qui ondule au-dessus d’un lac gelé, galets noirs et blancs */
      return (
        stars(30) +
        '<i class="au a1"></i><i class="au a2"></i><i class="au a3"></i>' +
        snow(14, 1.5) +
        svg(
          '<path d="M0 120V88q100-8 200 0t200 0v32z" fill="#bfe0f2" opacity=".85"/><path d="M0 120V100q200-10 400 0v20z" fill="#e6f4fc"/>' +
            P(9, (i) => `<ellipse cx="${30 + i * 44}" cy="${102 + (i % 2) * 6}" rx="11" ry="5" fill="${i % 2 ? "#1a1a24" : "#fbfbff"}" stroke="#7a8aa0" stroke-width="1"/>`),
        )
      );
    case "sol":
      /* Solitaire (calme) : fenêtre sur la neige, bougies douces, couleurs de cartes qui flottent lentement */
      return (
        '<i class="win"></i><i class="cg c1"></i><i class="cg c2"></i>' +
        snow(16, 2.2) +
        fall(8, ["♠", "♥", "♦", "♣"], 2.4, "suit") +
        svg(
          '<rect x="0" y="100" width="400" height="20" fill="#1a2a2a"/>' +
            P(3, (i) => `<rect x="${60 + i * 140}" y="78" width="10" height="22" rx="2" fill="#f4ecdc"/><ellipse class="fl" cx="${65 + i * 140}" cy="74" rx="3.5" ry="6" fill="#ffd27a"/>`) +
            '<path d="M150 100h100l-6-10h-88z" fill="#2f5a4a"/>',
        )
      );
    case "hoho":
      /* HoHo : fête des cartes, fanions colorés, confettis-cartes rouges/jaunes/vertes/bleues */
      return (
        '<i class="bunt"></i>' +
        fall(18, ["", "", "", ""], 1, "card") +
        snow(12, 1) +
        svg(
          '<path d="M0 120V98q60-12 120 0t140-2 140 2v22z" fill="#f4f8ff"/>' +
            P(6, (i) => `<rect x="${30 + i * 62}" y="${82 + (i % 2) * 6}" width="22" height="16" rx="2" fill="${C[i % 5]}"/><rect x="${39 + i * 62}" y="${82 + (i % 2) * 6}" width="4" height="16" fill="#fff"/>`),
        )
      );
    case "cc":
      /* Carcaché : banquise, stalactites de glace, cristaux qui remontent, igloo et pingouins */
      return (
        '<i class="ice"></i><i class="gl"></i>' +
        P(
          18,
          () =>
            `<i class="cr" style="left:${(R() * 100).toFixed(1)}%;--s:${(8 + R() * 14).toFixed(0)}px;--d:${(10 + R() * 10).toFixed(0)}s;--l:-${(R() * 20).toFixed(0)}s"></i>`,
        ) +
        svg(
          '<path d="M0 120V92q80-14 160-4t130 0 110-4v36z" fill="#eaf6fc"/><path d="M250 96a30 26 0 0 1 60 0z" fill="#ffffff" stroke="#b8d8ea" stroke-width="2"/><path d="M272 96v-10a8 8 0 0 1 16 0v10z" fill="#7aa8c8"/>' +
            '<text x="90" y="98" font-size="20">🐧</text><text x="120" y="100" font-size="15">🐧</text><text x="350" y="100" font-size="18">⛄</text>',
        )
      );
    case "bi":
      /* Billard : salle chaleureuse, boiseries, cheminée qui crépite, chaussettes suspendues */
      return (
        '<i class="wood"></i><i class="lamp"></i><i class="fire"></i>' +
        svg(
          '<rect x="120" y="58" width="160" height="62" fill="#3a1a0e"/><rect x="110" y="52" width="180" height="10" fill="#6a3a1e"/><rect x="146" y="74" width="108" height="46" rx="4" fill="#120604"/>' +
            '<path class="fl" d="M170 120q10-30 20-18 6-22 14-4 10-20 16 6 10-10 10 16z" fill="#ff8a2a"/><path class="fl f2" d="M184 120q8-18 14-8 6-12 10 2 8-8 6 6z" fill="#ffd24a"/>' +
            P(4, (i) => `<path d="M${132 + i * 40} 62v14q0 6 6 6h8v-6h-6v-14z" fill="${i % 2 ? "#2f8a52" : "#c8303a"}"/><rect x="${131 + i * 40}" y="60" width="9" height="4" fill="#fff"/>`),
        ) +
        lights(10)
      );
    case "ah":
      /* Air hockey : patinoire de nuit, projecteurs, lignes de glace, beaucoup de neige */
      return (
        '<i class="beam b1"></i><i class="beam b2"></i>' +
        snow(50, 0.8) +
        svg(
          '<path d="M0 120V84h400v36z" fill="#eaf4ff"/><path d="M0 102h400" stroke="#e8323e" stroke-width="2"/><path d="M200 84v36M0 92h400M0 112h400" stroke="#5a8ae8" stroke-width="1.2" opacity=".7"/><circle cx="200" cy="102" r="10" fill="none" stroke="#5a8ae8" stroke-width="1.2"/>' +
            '<text x="70" y="98" font-size="18">⛸️</text><text x="320" y="100" font-size="16">⛸️</text><text x="250" y="96" font-size="14">🧣</text>',
        )
      );
    default:
      return '<i class="gl"></i>' + snow(40) + lights(14) + xTr("");
  }
}
function xFx() {
  if (document.getElementById("xfx")) return;
  const f = document.createElement("div");
  f.id = "xfx";
  f.setAttribute("aria-hidden", "true");
  f.innerHTML = xScene("");
  document.body.prepend(f);
}
setInterval(xSkSync, 400);
function xSkRow(g) {
  const own = xSkOwn(g),
    on = (st.get("xs:on", {})[g] ?? 1) === 1,
    x = xOnS();
  return `<section class="rc xsk" data-g="🎄"><div class="rc-ic">🎄</div><div class="rc-t"><small>Apparence</small><b>Cartes de Noël</b><span>${x ? "Actives en mode Noël" + (own ? "" : " · achète-les pour les garder toute l’année") : own ? (on ? "Utilisées" : "Achetées") : "Dos de cartes, tapis et décor de Noël"}</span></div>${x && own ? "" : `<button class="rc-go" data-a="xSk" data-v="${g}">${own ? (on ? "Retirer" : "Utiliser") : "450 🫧"}</button>`}</section>`;
}
/* Bouton « Skins » rangé avec les autres boutons du salon de cartes ; il ouvre une fiche avec la carte de Noël */
const XSKI =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="11" height="15" rx="2"/><path d="M9 21h8a2 2 0 0 0 2-2V7"/><path d="M10.5 7.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.3 1.3.4-2.6L6.8 10.3l2.6-.4z"/></svg>';
function xSkAdd(g, sel) {
  try {
    const h = document.querySelector(".vzf.hub .vzbt .vzhl");
    if (h) {
      if (!h.querySelector("[data-a=xSkSh]")) {
        const b = `<button class="vzb" style="--k:#ff6a6a" data-a="xSkSh" data-v="${g}"><i>${XSKI}</i><span>Skins</span></button>`,
          r = [...h.children].find((x) => /^R[èe]gles/.test(x.textContent.trim()));
        r ? r.insertAdjacentHTML("beforebegin", b) : h.insertAdjacentHTML("beforeend", b);
      }
    } else {
      const t = sel && document.querySelector(sel);
      t && !t.querySelector(".xsk") && t.insertAdjacentHTML("beforeend", xSkRow(g));
    }
    xSkSync();
  } catch (e) {}
}
function xSkSheet(g) {
  const o = document.getElementById("vzsh");
  o && o.remove();
  const d = document.createElement("div");
  d.id = "vzsh";
  d.className = "vzsh";
  d.innerHTML = `<div class="vzsp" role="dialog" aria-label="Skins"><div class="vzsx"><h2>Skins</h2><button data-a="xSkShX" aria-label="Fermer">✕</button></div><div class="opts">${xSkRow(g)}</div></div>`;
  d.addEventListener("click", (e) => e.target === d && d.remove());
  document.body.appendChild(d);
}
setTimeout(() => {
  act.xSkSh = (g) => xSkSheet(g);
  act.xSkShX = () => {
      const d = document.getElementById("vzsh");
      d && d.remove();
  };
  act.xSk = (g) => {
      if (!xSkOwn(g)) {
        if (!UNL() && fl < 450) return gToast("Il te faut 450 🫧 pour les cartes de Noël.");
        if (!spend(450)) return;
        st.set("xs:own", [...st.get("xs:own", []), g]);
        try {
          sfx(880, 0.3);
        } catch (e) {}
      } else {
        const o = st.get("xs:on", {});
        o[g] = (o[g] ?? 1) === 1 ? 0 : 1;
        st.set("xs:on", o);
      }
      const s = document.querySelector(".xsk");
      s && s.replaceWith(document.createRange().createContextualFragment(xSkRow(g)));
      xSkSync();
      document.querySelectorAll(".chip").forEach((c) => /🫧/.test(c.textContent) && (c.textContent = "🫧 " + FLX()));
    };
}, 0);

/* Le bouton Skins des salons de cartes apparaît dès l’affichage du lobby (avant le premier rendu) */
(function () {
  const G = { Solitaire: "solitaire", HoHo: "hoho", "Carcaché": "carcache" };
  const chk = () => {
    const f = document.querySelector(".vzf.hub");
    if (!f || f.querySelector("[data-a=xSkSh]") || !f.querySelector(".vzbt .vzhl")) return;
    // Le salon de cartes renomme le titre en « Jeux de cartes » avant ce contrôle : on lit d'abord l'onglet choisi
    const k = f.querySelector('.cgsw [aria-selected="true"]'),
      t = f.querySelector(".vzti b"),
      g = (k && Object.values(G).includes(k.dataset.v) && k.dataset.v) || (t && G[t.textContent.trim()]);
    g && xSkAdd(g, ".vzf.hub");
  };
  const go = () => document.body ? new MutationObserver(chk).observe(document.body, { childList: true, subtree: true }) : setTimeout(go, 100);
  go();
})();
