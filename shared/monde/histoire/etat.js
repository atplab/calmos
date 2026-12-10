const STORY = {
  10: "Zeni se détend sur des coraux doux comme des pétales, bercé par le son des vagues de la surface. Il y affronte le Gardien de la Hâte, qui se dissout en trois respirations. « Respire profondément, c’est le seul moment où tu es vraiment présent », lui dit le gardien.",
  20: "Des courants tièdes portent Zeni d’algues en algues, et il apprend à avancer sans se presser — porté par l’eau plutôt que de lutter contre le courant. Mais le Gardien du Doute surgit. « Et si tu t’étais trompé de courant ? Et si tout ce chemin ne menait nulle part ? » Zeni baisse les yeux vers son étoile, qui scintille toujours, exactement en dessous de lui.",
  30: "Des méduses scintillantes montent et redescendent lentement, comme des lanternes qui volent au rythme du vent. Zeni apprend à lâcher prise comme le sable qui s’écoule sous ses pieds. Le Gardien du Regret traîne une coquille pleine de « si seulement », qui se vide toute seule dans le courant.",
  40: "Sous la banquise, l’eau est si calme qu’il entend son propre cœur. Le Gardien de la Colère jaillit des profondeurs, rouge comme un volcan sous-marin ; il gronde, il bouillonne, puis sa fureur monte en petites bulles d’air chaud — et, une à une, elles s’éteignent au contact de l’eau froide, car la colère n’est qu’une bulle, le calme se trouve toujours autour. Il suffit de bien chercher.",
  50: "Au fond, les vagues de sable imitent les nuages dans le ciel. Il n’a rien à prouver, et le silence devient une grande maison remplie d’eau douce. Le Gardien de la Peur a des silhouettes monstrueuses plein les poches — ce sont des algues accrochées à un rocher.",
  60: "Une lueur de poisson-lanterne dérive, et une carpe koï trace des cercles à la surface. Le Gardien de l’Envie montre les lueurs des autres, mais la sienne est petite, tiède et à lui.",
  70: "Une brume sombre plane au-dessus des récifs, et Zeni se demande ce qu’on pense de lui lorsqu’il n’est pas là. Le Gardien de la Honte souffle un nuage d’encre autour de lui… mais dans l’eau claire, l’encre se dissout toute seule : il n’y avait rien à cacher, rien à pardonner. Le petit bonhomme est parfait comme il est, peu importe ce que les autres pensent de lui dans son dos.",
  80: "Des crêtes de corail illuminées relient des récifs qui ne se ressemblent pas. Le Gardien de la Solitude lui tend une perle-miroir. En la regardant, il ne peut qu’admirer la belle personne qu’il voit dans le reflet. « Il n’y a pas deux petits bonhommes comme toi. N’oublie jamais à quel point tu es unique », lui dit le Gardien.",
  90: "Sous la lumière vacillante, Zeni s’arrête, trop fatigué d’avancer. Le Gardien du Découragement tire une lourde ancre derrière lui ; quand Zeni pose simplement la main dessus et respire, elle se met à flotter comme une bouée — même le poids le plus lourd veut remonter vers la lumière.",
  100: "L’eau y est claire comme du verre, et les rayons de lune percent jusqu’au fond — il est presque arrivé. Le dernier gardien, celui du Vacarme, porte tout le grondement des courants profonds, et il devient murmure, puis silence — comme une eau redevenue calme. C’est là que Zeni regarde enfin son étoile : une petite étoile de mer, qui brille doucement, heureuse d’être arrivée chez elle.",
};
const SPRO =
  "Une nuit, une étoile filante a traversé le ciel et a plongé dans un bassin de marée éclairé par la lune, laissant derrière elle une traînée d’écume argentée. Un petit bonhomme nommé Zeni monte sur sa pointe lumineuse, le cœur un peu lourd : il cherche la paix intérieure. L’étoile ne se laisse porter par le courant que si on lui offre une perle : dix fragments de nacre en font une, et chaque niveau terminé dans un jeu en fait tomber autant que de bulles gagnées. Et l’on ne découvrira qu’à la fin que cette étoile tombée du ciel était, en vérité, une étoile de mer.";
const sCh = (e) => (e < 1 ? 0 : Math.min(CHP.length - 1, Math.floor((e - 1) / 10)));
const styClean = (e) => {
  if (!e || "object" != typeof e) return null;
  const t = (e, t) => Math.max(0, Math.min(t, Math.floor(+e) || 0)),
    a = t(e.p, SMX),
    s = 10 * Math.floor(Math.min(a, t(e.bw, SMX)) / 10),
    n = t(e.xp, 45);
  return {
    e: Math.max(t(e.e, 1e6), 10 * a),
    p: a,
    bw: s,
    v: e.v ? 1 : 0,
    xe: Math.max(t(e.xe, 1e6), 10 * n),
    xp: n,
  };
};
const styRead = () => {
  const e = styClean(st.get("sty", null));
  return e
    ? (e.v || ((e.e += 8 * e.p), (e.v = 1), st.set("sty", styClean(e))), e)
    : { e: 0, p: 0, bw: 0, v: 1 };
};
const styWrite = (e) => {
  st.set("sty", styClean(e));
  try {
    skyChap();
  } catch (e) {}
};
const styDust = (e) => (UNL() ? 1e6 : e.e - 10 * e.p);
const styGate = (e) => e.p > 0 && e.p % 10 == 0 && e.bw < e.p;
function styMerge(e, t) {
  const a = [e]
    .concat(t || [])
    .map(styClean)
    .filter(Boolean);
  if (!a.length) return null;
  const s = (e) => Math.max(...a.map((t) => t[e]));
  return styClean({ e: s("e"), p: s("p"), bw: s("bw"), v: s("v"), xe: s("xe"), xp: s("xp") });
}
// Fragments de nacre retirés (déc. 2026, histoire en reconstruction) : plus aucun gain.
const styGain = (e = 1) => styDust(styRead());
const scHex = (e) => (
  3 === (e = e.replace("#", "")).length && (e = e.replace(/./g, "$&$&")),
  [0, 2, 4].map((t) => parseInt(e.substr(t, 2), 16))
);
const scMix = (e, t, a) => {
  const s = scHex(e),
    n = scHex(t);
  return (
    "#" +
    s
      .map((e, t) =>
        Math.round(e + (n[t] - e) * a)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};
const scLt = (e, t) => scMix(e, "#ffffff", t);
const scDk = (e, t) => scMix(e, "#2a2250", t);
const SHL = (e, t, a, s, n = -28, o = 0.34) =>
  `<ellipse cx="${e}" cy="${t}" rx="${a}" ry="${s}" fill="#fff" opacity="${o}" transform="rotate(${n} ${e} ${t})"/>`;
const SFW = (e, t, a, s = 1) =>
  `<g transform="translate(${e} ${t}) scale(${s})">${[0, 72, 144, 216, 288].map((e) => `<circle cx="${(3.6 * Math.cos((e * Math.PI) / 180)).toFixed(1)}" cy="${(3.6 * Math.sin((e * Math.PI) / 180)).toFixed(1)}" r="2.7" fill="${a}"/>`).join("")}<circle r="2.2" fill="#ffd54a"/></g>`;
const STIER = (e, t, a, s) =>
  `<path d="M0 ${a - e}L${t} ${a}H${-t}Z" fill="${s}" stroke="${s}" stroke-width="9" stroke-linejoin="round"/>`;
const SSNOW = (e, t, a) =>
  `<path d="M0 ${a - e}L${0.55 * t} ${a - 0.45 * e}Q0 ${a - 0.3 * e} ${0.55 * -t} ${a - 0.45 * e}Z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>`;
const sPal = (e, t) => {
  const a = CHP[e];
  if (!t) return a;
  const NV = window.sNT ? sNT[e % sNT.length] : ["#232a68", "#1d3a7c", "#3a3a8a", "#d6dcff"],
    s = (e, t, a = NV[0]) => scMix(e, a, t);
  return {
    ...a,
    L: a.L.map((e) => s(e, 0.58)),
    e: s(a.e, 0.55),
    p: [NV[3], scMix(NV[3], NV[2], 0.45), "#ffffff"],
    c: a.c.map((e) => s(e, 0.5, NV[1])),
    r: a.r.map((e) => s(e, 0.4, NV[2])),
    k: a.k.map((e) => s(e, 0.5)),
    night: 1,
  };
};
const qg = (a, b, x = 0, y = 0, X = 0, Y = 1) => {
  const i = "q" + (a + b).replace(/#/g, "") + x + y + X + Y;
  return [
    `<linearGradient id="${i}" x1="${x}" y1="${y}" x2="${X}" y2="${Y}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`,
    `url(#${i})`,
  ];
};
const qr = (a, b, o = 1, p = 1) => {
  const i = "r" + (a + b).replace(/#/g, "") + Math.round(10 * o) + Math.round(10 * p);
  return [
    `<radialGradient id="${i}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${a}" stop-opacity="${o}"/><stop offset="1" stop-color="${b}" stop-opacity="${p}"/></radialGradient>`,
    `url(#${i})`,
  ];
};
const qd = (n, v, i = 0, x = "") =>
  `style="${x}animation-duration:${(n + ((v + i) % 3) * 1.1).toFixed(1)}s;animation-delay:-${(2.3 * v + 1.7 * i) % 7}s"`.replace(
    /(\d)\.\d{6,}/g,
    "$1",
  );
const qn = (e, c) => (e.night ? scMix(c, "#1d3a7c", 0.35) : c);
const qF = (e, v) => {
  const P = [
      ["#ffa24a", "#f0602a", "#ff8a3a"],
      ["#6cc0ff", "#2f6fe0", "#ffd84a"],
      ["#ffe589", "#ffae45", "#ff8fb0"],
    ][v % 3].map((c) => qn(e, c)),
    [d, f] = qg(P[0], P[1]),
    w =
      v % 3 == 0
        ? '<path d="M2 -9.5Q6 0 2 9.5L5.5 9.2Q9.5 0 5.5 -9.2Z" fill="#fff"/><path d="M11 -8Q14 0 11 8L13 7Q15.5 0 13 -7Z" fill="#fff"/>'
        : v % 3 == 1
          ? '<path d="M-3 -10Q2 0 -3 10L2 10Q7 0 2 -10Z" fill="#1d3a8a" opacity=".5"/>'
          : '<path d="M9 -9Q12.5 0 9 9L12 8.4Q15 0 12 -8.4Z" fill="#2a2a4a" opacity=".55"/>';
  return `<defs>${d}</defs><g class="qtail"><path d="M-13 0Q-22 -9 -29 -11Q-25 0 -29 11Q-22 9 -13 0Z" fill="${P[2]}"/></g><path d="M-5 -9Q3 -20 12 -8Z" fill="${P[2]}"/><path d="M-3 9Q0 15 6 9Z" fill="${P[2]}" opacity=".8"/><path d="M-15 0C-12 -9 -2 -12 8 -9C15 -7 19 -3 20 0C19 3 15 7 8 9C-2 12 -12 9 -15 0Z" fill="${f}"/>${w}<path d="M-9 -4Q-6 0 -9 4M-4 -5Q-1 0 -4 5M1 -6Q4 0 1 6" stroke="#fff" stroke-opacity=".28" stroke-width="1.1" fill="none"/><path d="M-8 4Q3 10 14 3Q4 12 -8 4Z" fill="#fff" opacity=".35"/><path d="M-6 -7Q3 -11 12 -7Q3 -9.5 -6 -7Z" fill="#fff" opacity=".5"/><path d="M5 2Q0 8 -3 7Q1 3 5 2Z" fill="${P[2]}"/><circle cx="13" cy="-1.6" r="2.7" fill="#fff"/><circle cx="13.7" cy="-1.6" r="1.6" fill="#1d2a44"/><circle cx="14.3" cy="-2.2" r=".6" fill="#fff"/><path d="M19.5 1Q18 2.4 16.6 2" stroke="#7a3a2a" stroke-width=".8" fill="none"/>`;
};
