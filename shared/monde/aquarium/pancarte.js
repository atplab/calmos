/* Interface de l'aquarium « La pancarte » (v2081, maquette B2 choisie par lui le 23 déc. 2026).
   - En haut : la pancarte (image, nom de l'aquarium, flèche), le coquillage du palier dans un anneau d'XP (niveaux-xp.js), les bulles.
   - Dessous : une vignette par aquarium (jardins.js, swH) : un toucher y va. Toucher la pancarte cache ou montre cette rangée (AQVG,
     v2082) ; le choix est gardé (« aq:vgc ») et la rangée est déjà cachée dans la première image de la page.
   - En bas : Boutique, Inventaire, repas, Filtre, Jardin, chacun avec son nom (AQDOCK, posé par ecran.js avec la page : rien ne bouge
     à l'ouverture).
   - aqFit : un texte trop large (petit téléphone, texte agrandi, anglais) rapetisse jusqu'à un minimum, puis passe sur deux lignes ;
     il n'est jamais coupé. */
const AQICO = (() => {
  const o = 'stroke="#4a2210" stroke-linejoin="round" stroke-linecap="round"',
    s = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,
    l = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,
    au = "M4.4 4h15.2l2 5.6c0 1.6-1.2 2.6-2.5 2.6s-2.4-1-2.4-2.4c0 1.4-1.1 2.4-2.35 2.4S12 11.2 12 9.8c0 1.4-1.1 2.4-2.35 2.4S7.3 11.2 7.3 9.8c0 1.4-1.1 2.4-2.4 2.4S2.4 11.2 2.4 9.6z",
    po = "M5.2 8h13.6v11c0 1.2-1 2-2.2 2H7.4c-1.2 0-2.2-.8-2.2-2z",
    tu = "M9.5 4.5V3.3c0-.7.5-1.2 1.2-1.2h5.8c1.8 0 2.8 1 2.8 2.8v3.3";
  return {
    boutique: s(`<path d="M4 11h16v9.2H4z" fill="#fff1c9" ${o} stroke-width="1.5"/><path d="M12.6 13.4h4.8v6.8h-4.8z" fill="#a8652e" ${o} stroke-width="1.2"/><path d="M6.4 13.6h3.8v3.4H6.4z" fill="#5fc0ec" ${o} stroke-width="1.2"/><path d="${au}" fill="#fff"/><path d="M4.4 4h3.7l-.8 5.8c0 1.4-1.1 2.4-2.4 2.4S2.4 11.2 2.4 9.6zM12 4h3.9l.8 5.8c0 1.4-1.1 2.4-2.35 2.4S12 11.2 12 9.8z" fill="#ff7a5c"/><path d="${au}" fill="none" ${o} stroke-width="1.5"/>`),
    inventaire: s(`<path d="M3 11h18v8.2c0 .8-.6 1.3-1.3 1.3H4.3c-.7 0-1.3-.5-1.3-1.3z" fill="#c07a3c" ${o} stroke-width="1.5"/><path d="M3 11c0-4 2-6.5 5-6.5h8c3 0 5 2.5 5 6.5z" fill="#e0a05c" ${o} stroke-width="1.5"/><path d="M7 4.7v15.6M17 4.7v15.6" stroke="#ffd16a" stroke-width="2"/><path d="M5.9 5.2v15.2M8.1 4.5v16M15.9 4.5v16M18.1 5.2v15.2" ${o} stroke-width=".8"/><path d="M3 11h18" ${o} stroke-width="1.5"/><rect x="10" y="9.2" width="4" height="4.8" rx="1" fill="#ffd16a" ${o} stroke-width="1.2"/><circle cx="12" cy="11.3" r=".7" fill="#4a2210"/>`),
    repas: s(`<path d="${po}" fill="#dff5ff"/><path d="M5.2 13.5c2.2-1.4 4.3.6 6.8-.2s4.6-1 6.8.2V19c0 1.2-1 2-2.2 2H7.4c-1.2 0-2.2-.8-2.2-2z" fill="#ffb35c"/><g fill="#ff7a5c"><circle cx="8" cy="16" r="1"/><circle cx="15.8" cy="15.6" r="1"/><circle cx="12" cy="19.2" r="1"/></g><g fill="#ffe08a"><circle cx="10.6" cy="15.4" r=".9"/><circle cx="14" cy="18" r=".9"/><circle cx="8.2" cy="18.7" r=".9"/><circle cx="16.7" cy="18.8" r=".8"/></g><path d="${po}" fill="none" ${o} stroke-width="1.5"/><rect x="4" y="3.6" width="16" height="4.4" rx="1.4" fill="#2fa84f" ${o} stroke-width="1.5"/><path d="M7.4 10v3" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>`),
    filtre: s(`<path d="${tu}" fill="none" ${o} stroke-width="3.4"/><path d="${tu}" fill="none" stroke="#5fc0ec" stroke-width="1.4"/><rect x="3" y="4.8" width="12.6" height="16.4" rx="2.2" fill="#3f8fd0" ${o} stroke-width="1.5"/><rect x="5.2" y="8.4" width="8.2" height="9.8" rx="1.2" fill="#dff5ff" ${o} stroke-width="1.1"/><path d="M5.8 11.2h7M5.8 13.5h7M5.8 15.8h7" stroke="#8fc4ea" stroke-width="1.3"/><circle cx="19.3" cy="12.5" r="1.5" fill="#dff5ff" ${o} stroke-width="1"/><circle cx="18.3" cy="16.8" r="1" fill="#dff5ff" ${o} stroke-width=".9"/><circle cx="20.7" cy="19.5" r="1.2" fill="#dff5ff" ${o} stroke-width=".9"/>`),
    jardin: s(`<path d="M12 15V8.5" ${o} stroke-width="3"/><path d="M12 15V8.5" stroke="#3f9a4e" stroke-width="1.4"/><path d="M12 9.5C12 5.5 15 2.7 20 2.7c0 4.5-3 7.3-8 6.8z" fill="#7fd36a" ${o} stroke-width="1.4"/><path d="M12 11.5c0-3-2.6-5.3-7.2-5.3 0 3.8 2.6 6 7.2 5.3z" fill="#58b658" ${o} stroke-width="1.4"/><path d="M6.3 16h11.4l-1.4 5.3H7.7z" fill="#d9743c" ${o} stroke-width="1.5"/><rect x="5.2" y="13.7" width="13.6" height="3" rx="1" fill="#f0955c" ${o} stroke-width="1.4"/>`),
    cadenas: l('<rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 2.4),
    fleche: l('<path d="M6 9.5l6 6 6-6"/>', 3),
  };
})();
/* image d'un aquarium, en fond d'un élément (classes aqim aqim-<mode>) */
{
  const c = document.createElement("style");
  c.textContent = Object.keys(AQIMG).map((v) => `.aqim-${v}{background-image:url(${AQIMG[v]})}`).join("");
  document.head.appendChild(c);
}
const aqImg = (v) => `<i class="aqim aqim-${v}" aria-hidden="true"></i>`;
/* cadenas et palier, ou prix si le palier est atteint, par-dessus l'image */
const aqVerrou = (niv, px) => `<span class="aqvr${px ? " ach" : ""}">${px ? `<b>${px.toLocaleString("fr-FR")}</b>` : AQICO.cadenas + (niv ? `<b>${niv}</b>` : "")}</span>`;
const AQVG = {
  cachees: () => !!st.get("aq:vgc", 0),
  cls: () => (AQVG.cachees() ? "aqvg cach" : "aqvg"),
  /* garder = 0 : montrée pour l'instant, sans changer le choix du joueur (visite guidée de Zeni) */
  montrer(o, garder = 1) {
    const r = $(".aqfs .aqvg"),
      p = $(".aqfs .aqpan");
    garder && st.set("aq:vgc", o ? 0 : 1);
    if (!r || !p) return;
    r.classList.toggle("cach", !o);
    p.setAttribute("aria-expanded", !!o);
    AQST && AQST.stp && AQST.stp();
  },
  basculer: () => AQVG.montrer($(".aqfs .aqvg.cach")),
};
const AQPAN = () =>
  `<button class="aqpan" data-a="aqmes" aria-controls="aqvg" aria-expanded="${!AQVG.cachees()}">${aqImg("a")}<h1 class="aqh1">Aquarium</h1><i class="aqch">${AQICO.fleche}</i></button>`;
const AQDOCK = () => {
  const b = (a, i, n, x = "") => `<button class="aqdk" data-a="${a}">${AQICO[i]}${x}<b>${T(n)}</b></button>`;
  return (
    '<div class="aqbar aqdock">' +
    b("aqshop", "boutique", "Boutique") +
    b("aqinv", "inventaire", "Inventaire") +
    `<button class="aqdk aqrep" id="aqb" data-a="aqfeed"><i class="aqrh" aria-hidden="true"></i><span class="aqrr"><svg viewBox="0 0 70 70" aria-hidden="true"><circle class="f" cx="35" cy="35" r="34"/><circle class="c" cx="35" cy="35" r="30"/><circle class="p" cx="35" cy="35" r="30" pathLength="1" transform="rotate(-90 35 35)"/></svg>${AQICO.repas}<em aria-hidden="true">🧽</em></span><b id="aqbt"></b></button>` +
    `<button class="aqdk aqfl" data-a="aqfilt">${AQICO.filtre}<i class="aqm-pt" id="aqm-pt" hidden></i><b id="aqflt">${T("Filtre")}</b></button>` +
    b("jdopen", "jardin", "Jardin", `<i class="jdbeta">${T("Bêta")}</i>`) +
    "</div>"
  );
};
/* e tient sur une ligne dans max() pixels, sinon il rapetisse jusqu'à min, sinon deux lignes */
function aqFit(e, min, max) {
  if (!e || !e.isConnected) return;
  e.style.fontSize = "";
  e.style.whiteSpace = "nowrap";
  const R = document.createRange();
  R.selectNodeContents(e);
  const L = () => R.getBoundingClientRect().width,
    M = max();
  if (!(M > 0)) return;
  let z = parseFloat(getComputedStyle(e).fontSize),
    w = L();
  if (w <= M) return;
  /* d'après la largeur mesurée, pas la taille lue : reste juste si le téléphone agrandit le texte (deux ou trois lectures) */
  for (let i = 0; i < 3 && w > M && z > min; i++) {
    z = Math.max(min, Math.floor(((z * M) / w) * 4) / 4 - (i ? 0.25 : 0));
    e.style.setProperty("font-size", z + "px", "important");
    w = L();
  }
  if (w > M) e.style.whiteSpace = "normal";
}
const aqFitNom = () => {
  const p = document.querySelector(".aqfs .aqpan"),
    h = p && p.querySelector(".aqh1");
  if (!h) return;
  p.classList.remove("sim");
  aqFit(h, 16, () => h.clientWidth);
  /* encore trop long : l'image laisse sa place au nom (elle reste dans la vignette choisie) */
  if ("normal" === h.style.whiteSpace) p.classList.add("sim"), aqFit(h, 16, () => h.clientWidth);
};
const aqFitB = (b) => b && aqFit(b, 10.5, () => b.closest(".aqdk").clientWidth - (b.closest('[data-e="pret"]') ? 20 : 4));
const aqFitTout = () => {
  aqFitNom();
  document.querySelectorAll(".aqdock .aqdk > b").forEach(aqFitB);
};
addEventListener("resize", () => document.querySelector(".aqpan") && aqFitTout());
document.fonts && document.fonts.ready && document.fonts.ready.then(() => document.querySelector(".aqpan") && aqFitTout());
/* repas : attente (anneau qui se remplit), pret, sale (vitre à frotter), vide (aucun poisson). Appelé chaque seconde
   par aqStatus : n'écrit que ce qui change. */
function aqRepas(t, e, txt, p, dis) {
  t.disabled !== dis && (t.disabled = dis);
  const ch = t.dataset.e !== e;
  ch && (t.dataset.e = e);
  const P = p.toFixed(2),
    b = $("#aqbt");
  t.style.getPropertyValue("--p") !== P && t.style.setProperty("--p", P);
  if (b && (ch || b.textContent !== txt)) {
    b.textContent = txt;
    aqFitB(b);
  }
}
