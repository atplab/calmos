/* Salon du quiz (maquette validée « Bulles et écrans », style La Grande Bulle) :
   les familles sont des bulles en haut (on les fait glisser), les sujets de la famille choisie sont des écrans de studio ;
   un toucher sur un écran lance la partie. Dans « Tout mélangé », un écran par famille ouvre la page de cette famille. Devant la foule de Zeni, « Reprendre » relance le dernier sujet joué.
   Le salon se rouvre sur la dernière famille regardée. À chaque visite, une nouvelle foule (Zeni et places au hasard, l'espion toujours là). hub("quiz") et le bouton Retour du jeu reviennent ici. */
const qzIco = (k) => {
  const t = k[0],
    v = k.slice(2);
  if (t === "a") return `<span class="ic"><svg viewBox="0 0 100 100" aria-hidden="true">${QZART[v] || ""}</svg></span>`;
  if (t === "f")
    return `<span class="ic"><img src="data:image/svg+xml,${encodeURIComponent(QZDI[v] || "")}" alt=""></span>`;
  return `<span class="ic" aria-hidden="true">${v}</span>`;
};
/* onglets des modes du quiz, en haut du salon et de l'accueil de « Qui veut gagner des bulles ? » (games/quiz/long.js) */
const qzModes = (m) =>
  `<div class="qzm" role="tablist" aria-label="${T("Modes du quiz")}">${[
    ["n", "🫧", T("Grande Bulle")],
    ["l", "🏆", T("Qui veut gagner ?")],
    ["e", "🎉", T("À vos bulles !")],
  ]
    .map((o) => `<button class="qzm-${o[0]}" role="tab" aria-selected="${o[0] === m}" data-a="qzMode" data-v="${o[0]}"><span aria-hidden="true">${o[1]}</span>${o[2]}</button>`)
    .join("")}</div>`;
const qzFams = () => QZFAM.filter((f) => qzSelOk("f:" + f[0]));
function qzEcrans(F, fa) {
  const n = (c) => qzIds(c).length;
  const barre = (c) => `<span class="prog" aria-hidden="true"><i style="width:${Math.round(qzProg(c) * 100)}%"></i></span>`;
  const ecran = (c, ico, large, titre) =>
    `<button class="ecr${large ? " tous" : ""}" data-a="qzJoue" data-v="${c}" aria-label="${T("Jouer")} : ${qzNom(c)}, ${n(c)} ${T("questions")}">${qzIco(ico)}${
      large ? `<span class="ecr-t"><b>${titre}</b><small>${n(c)} ${T("questions")}</small>${barre(c)}</span>` : `<b>${qzNom(c)}</b><small>${n(c)} ${T("questions")}</small>${barre(c)}`
    }</button>`;
  const ns = (f) => {
    const k = f[3].filter((s) => n("s:" + s[0])).length;
    return k + " " + T(k > 1 ? "sujets" : "sujet");
  };
  const fam = F.find((f) => f[0] === fa);
  return fam
    ? ecran("f:" + fam[0], "a:" + fam[2], 1, T("Toute la famille")) + fam[3].filter((s) => n("s:" + s[0])).map((s) => ecran("s:" + s[0], s[2])).join("")
    : ecran("tout", "a:tout", 1, qzNom("tout")) +
        F.map(
          (f) =>
            `<button class="ecr fam" data-a="qzFam" data-v="${f[0]}" aria-label="${qzNom("f:" + f[0])}, ${n("f:" + f[0])} ${T("questions")}, ${ns(f)}">${qzIco("a:" + f[2])}<b>${qzNom("f:" + f[0])}</b><small>${ns(f)} ›</small>${barre("f:" + f[0])}</button>`,
        ).join("");
}
function qzSalon() {
  try {
    QZV.stop();
  } catch (e) {}
  ((cur = "quiz"), (playing = !1), (snap = null), nv("games"));
  const nb = $("#nav");
  nb && (nb.hidden = !0);
  try {
    theme("quiz");
  } catch (e) {}
  try {
    QZP.nouvelleFoule();
  } catch (e) {}
  const F = qzFams();
  let fa = st.get("qz:fam", "");
  if (fa !== "tout" && !F.some((f) => f[0] === fa)) {
    const c = qzCat();
    fa = c === "tout" ? "tout" : c.startsWith("f:") ? c.slice(2) : qzFamDe(c.slice(2));
  }
  const ecrans = qzEcrans(F, fa);
  const last = st.get("qz:last", "");
  const rep = qzSelOk(last) ? last : "";
  const go = rep
    ? `<button class="qzs-go repr" data-a="qzJoue" data-v="${rep}">${qzIco(rep.startsWith("s:") ? (QZFAM.flatMap((f) => f[3]).find((s) => s[0] === rep.slice(2)) || ["", "", "a:tout"])[2] : rep.startsWith("f:") ? "a:" + (QZFAM.find((f) => f[0] === rep.slice(2)) || ["", "", "tout"])[2] : "a:tout")}<span><b>${T("Reprendre")}</b> <small>· ${qzNom(rep)}</small></span></button>`
    : `<button class="qzs-go" data-a="qzJoue" data-v="tout">${T("Jouer")} · ${qzNom("tout")}</button>`;
  app.innerHTML = `<div class="top stk">${bk("home")}<span class="tl">${T("Quiz")}</span><div class="chip">🫧 ${FLX()}</div></div><section class="qzs" aria-label="${T("Catégories du quiz")}"><div class="qzs-fond" aria-hidden="true"></div>${qzModes("n")}<div class="qzs-fams" role="tablist">${[
    ["tout", qzNom("tout"), "tout"],
    ...F,
  ]
    .map(
      (f) =>
        `<button class="fbb${f[0] === fa ? " on" : ""}" role="tab" aria-selected="${f[0] === fa}" data-a="qzFam" data-v="${f[0]}"><span class="bb">${qzIco("a:" + f[2])}</span><b>${f[0] === "tout" ? qzNom("tout") : qzNom("f:" + f[0])}</b></button>`,
    )
    .join("")}</div><div class="qzs-ecrans">${ecrans}</div><div class="qzs-pied">${go}<div class="qzp qzs-foule" aria-hidden="true"><div class="foule">${QZP.foule()}</div></div></div></section>`;
  const row = $(".qzs-fams"),
    on = row && row.querySelector(".fbb.on");
  on && (row.scrollLeft = on.offsetLeft - row.clientWidth / 2 + on.offsetWidth / 2);
  window.scrollTo(0, 0);
}
Object.assign(act, {
  qzFam: (v) => {
    if (v !== "tout" && !qzFams().some((f) => f[0] === v)) return;
    st.set("qz:fam", v);
    try {
      sfx(560, 0.06);
    } catch (e) {}
    const e = $(".qzs-ecrans");
    if (!e) return qzSalon();
    e.innerHTML = qzEcrans(qzFams(), v);
    e.scrollTop = 0;
    document.querySelectorAll(".qzs-fams .fbb").forEach((b) => {
      const o = b.dataset.v === v;
      b.classList.toggle("on", o);
      b.setAttribute("aria-selected", String(o));
    });
    const row = $(".qzs-fams"),
      on = row && row.querySelector(".fbb.on");
    on && row.scrollTo({ left: on.offsetLeft - row.clientWidth / 2 + on.offsetWidth / 2, behavior: "smooth" });
  },
  qzlOuvre: () => qzlOuvre(),
  qzMode: (v) => {
    try {
      sfx(560, 0.06);
    } catch (e) {}
    if (v === "l") return qzlOuvre();
    if (v === "e") return AVB.onglet();
    st.set("qz:mode", "");
    qzSalon();
  },
  qzJoue: (v) => {
    if (!qzSelOk(v)) return;
    st.set("qz:cat", v);
    st.set("qz:mode", "");
    start("quiz", !1, 0);
  },
});
