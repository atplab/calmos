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
            : q(".ccg")
              ? "cc"
              : q(".biw")
                ? "bi"
                : q(".ahw")
                  ? "ah"
                  : "";
  if (f && f.dataset.g !== G) {
    f.dataset.g = G;
    const t = f.querySelector(".tr");
    t && (t.outerHTML = xTr(G));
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
function xFx() {
  if (document.getElementById("xfx")) return;
  const f = document.createElement("div"),
    R = Math.random;
  f.id = "xfx";
  f.setAttribute("aria-hidden", "true");
  let s = '<i class="gl"></i>';
  for (let i = 0; i < 9; i++)
    s += `<i class="bk" style="left:${(R() * 100).toFixed(1)}%;top:${(15 + R() * 60).toFixed(1)}%;--s:${(40 + R() * 70).toFixed(0)}px;--c:${["#ff4d4d", "#ffd24a", "#3ddc84", "#5ab8ff", "#ff8ad8"][i % 5]};--d:${(5 + R() * 6).toFixed(1)}s;--l:-${(R() * 8).toFixed(1)}s"></i>`;
  for (let i = 0; i < 40; i++)
    s += `<i class="sn" style="left:${(R() * 100).toFixed(1)}%;--s:${(2 + R() * 4).toFixed(1)}px;--d:${(9 + R() * 12).toFixed(0)}s;--l:-${(R() * 20).toFixed(0)}s;--x:${(R() * 40 - 20).toFixed(0)}px"></i>`;
  for (let i = 0; i < 14; i++)
    s += `<i class="lt" style="left:${((i + 0.5) * 100) / 14}%;--c:${["#ff4d4d", "#ffd24a", "#3ddc84", "#5ab8ff", "#ff8ad8"][i % 5]};--l:-${(i * 0.37).toFixed(2)}s"></i>`;
  s += xTr("");
  f.innerHTML = s;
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
      h.querySelector("[data-a=xSkSh]") ||
        h.insertAdjacentHTML(
          "beforeend",
          `<button class="vzb" style="--k:#ff6a6a" data-a="xSkSh" data-v="${g}"><i>${XSKI}</i><span>Skins</span></button>`,
        );
    } else {
      const t = (sel && document.querySelector(sel)) || document.getElementById("app");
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
