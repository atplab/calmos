/* Barre du bas de l'aquarium, « 2A1 Mer peinte » (v2089, maquette choisie par lui le 23 déc. 2026).
   - Le grand bouton (#aqb) dit la prochaine chose à faire : repas dans…, Nourrir, Frotte la vitre. Au repos, il ouvre la petite carte
     des soins (AQSO : repas, vitre, filtre).
   - Le filtre (#aqfi) est collé à lui, toujours visible : propre (ouvre la carte), usé dans 2 jours ou moins (se change déjà,
     même délai que act.aqfilt), à changer.
   - Puis Boutique, Inventaire, Jardin (une fleur et une bulle quand il y a une récolte).
   AQDOCK est posée par ecran.js avec la page ; aqBarre est appelée chaque seconde par aqStatus et n'écrit que ce qui change.
   Dessins : barre-dessins.js (AQMER). */
const AQDOCK = () => {
  const b = (a, i, n, x = "") => `<button class="aqdk" data-a="${a}"><span class="aqob">${i}</span>${x}<b>${T(n)}</b></button>`;
  return (
    '<div class="aqbar aqdock">' +
    `<div class="aqso" id="aqso" role="group" aria-label="${T("Soins de l’aquarium")}" hidden></div>` +
    '<div class="aqbac">' +
    '<button class="aqrep" id="aqb" data-a="aqfeed"><i class="aqrh" aria-hidden="true"></i><span class="aqob" id="aqbo"></span><span class="aqtx"><b id="aqbt"></b><small id="aqbs"></small><i class="aqjg"></i></span></button>' +
    '<button class="aqdk aqfl" id="aqfi" data-a="aqsoins"><span class="aqob" id="aqfo"></span><b id="aqft"></b></button>' +
    "</div>" +
    b("aqshop", AQMER.boutique, "Boutique") +
    b("aqinv", AQMER.inventaire, "Inventaire") +
    b("jdopen", `<span id="aqjo">${AQMER.jardin(0)}</span><i class="jdbeta">${T("Bêta")}</i>`, "Jardin", '<i class="aqrcb" id="aqjn" hidden></i>') +
    "</div>"
  );
};
/* « 2 jours », « 5 h », « 20 min » */
const aqDuree = (ms) => {
  const j = Math.ceil(ms / 864e5),
    h = Math.ceil(ms / 36e5);
  return ms > 864e5 ? T("{n} jours", { n: j }) : ms > 36e5 ? h + "\u00a0h" : Math.max(1, Math.ceil(ms / 6e4)) + "\u00a0min";
};
/* le mot seul : « Changer » a déjà un autre sens dans le quiz (« Switch ») */
const aqChanger = () => (Langue.code === "fr" ? "Changer" : T("Changer le filtre").split(" ")[0]);
const aqBul = '<i class="aqpb" aria-hidden="true"></i>';
/* n'écrit h (ou f()) que si la clé k a changé */
const aqHtm = (e, k, f) => {
  if (!e || e._k === k) return !1;
  e._k = k;
  e.innerHTML = f ? f() : k;
  return !0;
};
const aqFitB = (b) => b && aqFit(b, 9.5, () => b.closest(".aqdk").clientWidth - 2);
const aqFitBarre = () => {
  document.querySelectorAll(".aqdock .aqdk > b").forEach(aqFitB);
  document.querySelectorAll(".aqdock .aqtx > :is(b, small)").forEach((e) => aqFit(e, 10, () => e.parentElement.clientWidth));
};
/* récoltes qui attendent dans les jardins, relues toutes les 5 s au plus */
const AQJN = {
  t: 0,
  n: 0,
  lire() {
    if (Date.now() - AQJN.t > 5000) {
      AQJN.t = Date.now();
      try {
        const J = JD.lire().j;
        AQJN.n = Object.values(J).reduce((s, g) => s + (g && g.p ? g.p.reduce((a, x) => a + JD.nbRec(x), 0) : 0), 0);
      } catch (e) {
        AQJN.n = 0;
      }
    }
    return AQJN.n;
  },
};
/* d.e : attente, pret, sale (vitre à frotter), vide (aucun poisson) ; d.r = ms avant le repas ; d.g = bulles à gagner ;
   d.f et d.w = ms avant de changer le filtre et de frotter la vitre */
function aqBarre(d) {
  const t = $("#aqb");
  if (!t) return;
  AQSO.d = d;
  const p = "attente" === d.e ? Math.max(0, Math.min(1, 1 - d.r / HR)) : 0,
    niv = Math.round(p * 20) / 25 /* le bocal se remplit par petits pas, jusqu'aux quatre cinquièmes */,
    h = aqFmt(d.r).replace(/ /g, "\u00a0"),
    [t1, t2] = {
      sale: [T("Frotte"), T("la vitre")],
      pret: [T("Nourrir"), d.g ? "+" + d.g + "\u00a0" + aqBul : ""],
      attente: [T("Repas"), T("dans {t}", { t: h })],
      vide: [T("Repas"), T("aucun poisson")],
    }[d.e],
    ch = t.dataset.e !== d.e;
  if (ch) {
    t.dataset.e = d.e;
    t.dataset.a = "sale" === d.e || "pret" === d.e ? "aqfeed" : "aqsoins";
    AQSO.t = Date.now();
  }
  const P = p.toFixed(3);
  t.style.getPropertyValue("--p") !== P && t.style.setProperty("--p", P);
  aqHtm($("#aqbo"), "sale" === d.e ? "v" : "pret" === d.e ? "p" : "n" + niv, () => ("sale" === d.e ? AQMER.eponge : AQMER.bocal("pret" === d.e ? 1 : niv, "pret" === d.e)));
  let fit = ch;
  aqHtm($("#aqbt"), t1) && (fit = !0);
  aqHtm($("#aqbs"), t2) && (fit = !0);
  /* filtre : même délai que act.aqfilt, il se change les 2 derniers jours */
  const F = $("#aqfi"),
    u = d.f <= 0 ? 1 : d.f <= 1728e5 ? 0.5 : 0;
  if (F.dataset.u !== "" + u) {
    F.dataset.u = u;
    F.dataset.a = u ? "aqfilt" : "aqsoins";
    $("#aqfo").innerHTML = AQMER.filtre(u);
  }
  if (aqHtm($("#aqft"), 1 === u ? aqChanger() : u ? aqDuree(d.f) : T("Filtre"))) {
    fit = !0;
    u ? F.setAttribute("aria-label", 1 === u ? T("Changer le filtre") : T("Filtre, usé dans {t}", { t: aqDuree(d.f) })) : F.removeAttribute("aria-label");
  }
  const jn = $("#aqjn"),
    r = AQJN.lire() > 0;
  if (jn && jn.hidden === r) {
    jn.hidden = !r;
    $("#aqjo").innerHTML = AQMER.jardin(r);
  }
  fit && aqFitBarre();
  AQSO.maj();
}
/* la petite carte des soins, au-dessus de la barre */
const AQSO = {
  d: null,
  t: 0,
  bk: null,
  html(d) {
    const l = (dessin, n, t, p, b) =>
      `<li><span>${dessin}</span><div><b>${T(n)}</b><small>${t}</small></div>${b ? `<button data-a="aqsoin" data-v="${b[0]}">${b[1]}</button>` : `<i style="--p:${Math.max(0, Math.min(1, p)).toFixed(2)}"></i>`}</li>`,
      u = d.f <= 0 ? 1 : d.f <= 1728e5 ? 0.5 : 0,
      p = "attente" === d.e ? 1 - d.r / HR : 0,
      v = d.w <= 0;
    return (
      "<ul>" +
      l(
        AQMER.bocal("pret" === d.e ? 1 : Math.round(p * 20) / 25, "pret" === d.e),
        "Repas",
        "pret" === d.e ? T("Tes poissons ont faim") : "sale" === d.e ? T("Après la vitre") : "vide" === d.e ? T("Mets d’abord un poisson à l’eau") : T("Dans {t}", { t: aqFmt(d.r).replace(/ /g, "\u00a0") }),
        p,
        "pret" === d.e && ["n", T("Nourrir")],
      ) +
      l(AQMER.eponge, "Vitre", v ? T("Glisse ton doigt sur l’eau") : T("À frotter dans {t}", { t: aqDuree(d.w) }), 1 - d.w / WAT, v && ["x", T("Frotter")]) +
      l(AQMER.filtre(u), "Filtre", 1 === u ? T("Moitié moins de bulles") : T(u ? "Usé dans {t}, change-le déjà" : "À changer dans {t}", { t: aqDuree(d.f) }), 1 - d.f / FILT, u && ["f", aqChanger()]) +
      "</ul>"
    );
  },
  ouverte: () => !!$("#aqso:not([hidden])"),
  /* les identifiants des masques changent à chaque dessin : on compare sans eux */
  maj() {
    const e = $("#aqso:not([hidden])");
    if (!e || !AQSO.d) return;
    const h = AQSO.html(AQSO.d);
    aqHtm(e, h.replace(/aqm\d+/g, ""), () => h);
  },
  ouvrir() {
    const e = $("#aqso");
    if (!e || !e.hidden || !AQSO.d) return;
    e.hidden = !1;
    e._k = "";
    AQSO.maj();
    AQSO.dire(!0);
    AQSO.bk = window.__calmosBack;
    window.__calmosBack = AQSO.retour;
  },
  fermer() {
    const e = $("#aqso");
    e && (e.hidden = !0);
    AQSO.dire(!1);
    window.__calmosBack === AQSO.retour && (window.__calmosBack = AQSO.bk);
  },
  retour: () => (AQSO.ouverte() ? (AQSO.fermer(), !0) : (AQSO.fermer(), window.__calmosBack ? window.__calmosBack() : !1)),
  dire: (o) => ["#aqb", "#aqfi"].forEach((q) => $(q) && $(q).setAttribute("aria-expanded", o)),
};
Object.assign(act, {
  /* pas juste après un changement : un double toucher sur Nourrir n'ouvre pas la carte */
  aqsoins: () => (AQSO.ouverte() ? AQSO.fermer() : Date.now() - AQSO.t > 700 && AQSO.ouvrir()),
  aqsoin(v) {
    AQSO.fermer();
    "n" === v ? act.aqfeed() : "f" === v && act.aqfilt();
  },
});
/* toucher ailleurs ferme la carte (Retour et Échap passent par __calmosBack) */
addEventListener("pointerdown", (e) => AQSO.ouverte() && !e.target.closest("#aqso,.aqbac") && AQSO.fermer(), !0);
