/* Interface de l'aquarium « La pancarte » (v2081, maquette B2 choisie par lui le 23 déc. 2026).
   - En haut : la pancarte (image, nom de l'aquarium, flèche), le coquillage du palier dans un anneau d'XP (niveaux-xp.js), les bulles.
   - Dessous : une vignette par aquarium (jardins.js, swH) : un toucher y va. Toucher la pancarte cache ou montre cette rangée (AQVG,
     v2082) ; le choix est gardé (« aq:vgc ») et la rangée est déjà cachée dans la première image de la page.
   - En bas : barre.js (AQDOCK).
   - aqFit : un texte trop large (petit téléphone, texte agrandi, anglais) rapetisse jusqu'à un minimum, puis passe sur deux lignes ;
     il n'est jamais coupé. */
const AQICO = (() => {
  const l = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  return {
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
const aqFitTout = () => {
  aqFitNom();
  aqFitBarre();
};
addEventListener("resize", () => document.querySelector(".aqpan") && aqFitTout());
document.fonts && document.fonts.ready && document.fonts.ready.then(() => document.querySelector(".aqpan") && aqFitTout());
