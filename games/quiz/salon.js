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
/* jeux du Quiz, en haut du salon et de l'accueil de chaque jeu : [clé, nom, bord, fond quand il est choisi, dessin] */
const QZJEUX = [
  ["n", "Grande Bulle", "#bff8ff", "linear-gradient(180deg,#4450d8,#20248e)", '<circle cx="22" cy="23" r="18" fill="#7fd8ff"/><circle cx="22" cy="23" r="18" fill="none" stroke="#fff" stroke-width="2.5"/><ellipse cx="15" cy="14" rx="5" ry="3" fill="#fff" opacity=".85" transform="rotate(-35 15 14)"/><path d="M17.5 19a5 5 0 1 1 6.8 4.7q-2.3 1-2.3 3.8" fill="none" stroke="#1b2a86" stroke-width="3.6" stroke-linecap="round"/><circle cx="22" cy="32.5" r="2.3" fill="#1b2a86"/>'],
  ["l", "Qui veut gagner ?", "#fff3c0", "linear-gradient(180deg,#b86c08,#7c4300)", '<path d="M12 9H5q0 11 9 13M32 9h7q0 11-9 13" fill="none" stroke="#e79a1a" stroke-width="3.2"/><path d="M11 5h22v11q0 12-11 13Q11 28 11 16z" fill="#ffc83d"/><path d="M15 8v8q0 5 3 8" stroke="#fff3c0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M19 28h6v6h-6z" fill="#e79a1a"/><rect x="12" y="33" width="20" height="7" rx="2" fill="#a8590f"/>'],
  ["e", "À vos bulles !", "#c8ffe6", "linear-gradient(180deg,#249a68,#0f6a45)", '<path d="M2 28h13v14H2zM15 20h14v22H15zM29 32h13v10H29z" fill="#2fbf86"/><path d="M2 28h13v3H2zM15 20h14v3H15zM29 32h13v3H29z" fill="#a4ffd3"/><circle cx="8.5" cy="20" r="6" fill="#bfe6ff"/><circle cx="22" cy="11" r="7" fill="#ffd9ec"/><circle cx="35.5" cy="25" r="5.5" fill="#e4d6ff"/><path d="M6.5 20h.1M10.5 20h.1M19.5 11h.1M24.5 11h.1M34 25h.1M37 25h.1" stroke="#4a4290" stroke-width="2.6" stroke-linecap="round"/>'],
  ["z", "100 Zeni", "#ffe0d4", "linear-gradient(180deg,#c9534b,#8f2f2e)", '<rect x="1.5" y="7" width="41" height="26" rx="5" fill="#0c0f48" stroke="#fff" stroke-width="2"/><path d="M6 14h9M6 20h7M6 26h6M29 14h9M31 20h7M32 26h6" stroke="#ffd36a" stroke-width="3.4" stroke-linecap="round"/><path d="M22 14C29 14 33 21 33 28C33 36 28 40 22 40C16 40 11 36 11 28C11 21 15 14 22 14Z" fill="#fff"/><path d="M22 14Q23 9 26 7" stroke="#c9bdf2" stroke-width="2" fill="none"/><path d="M27 1.5l1.6 3 3.4.5-2.5 2.4.6 3.4-3.1-1.6-3 1.6.6-3.4L22 5l3.4-.5z" fill="#ffc83d"/><ellipse cx="18" cy="26" rx="1.8" ry="2.6" fill="#4a4290"/><ellipse cx="26" cy="26" rx="1.8" ry="2.6" fill="#4a4290"/><path d="M19.5 31.5q2.5 2.2 5 0" stroke="#7a6cc0" stroke-width="1.6" fill="none" stroke-linecap="round"/>'],
];
const qzModes = (m) => {
  const L = QZJEUX.filter((o) => o[0] !== "z" || CZ.dispo());
  return `<div class="qzm" role="tablist" aria-label="${T("Modes du quiz")}" style="--nj:${L.length}">${L.map((o) => `<button class="qzm-${o[0]}" role="tab" aria-selected="${o[0] === m}" data-a="qzMode" data-v="${o[0]}" style="--b:${o[2]};--f:${o[3]}"><svg viewBox="0 0 44 44" aria-hidden="true">${o[4]}</svg><b>${T(o[1]).replace(/ ([!?])/g, "\u00a0$1")}</b></button>`).join("")}</div>`;
};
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
    if (v === "z") return CZ.onglet();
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
