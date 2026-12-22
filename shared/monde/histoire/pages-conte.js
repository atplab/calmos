const PRX = [
  [
    "Zeni se détend sur des coraux doux comme des pétales, bercé par le son des vagues de la surface.",
    "Il y affronte le Gardien de la Hâte, qui se dissout en trois respirations.",
    "« Respire profondément, c’est le seul moment où tu es vraiment présent », lui dit le gardien.",
  ],
  [
    "Des courants tièdes portent Zeni d’algues en algues, et il apprend à avancer sans se presser — porté par l’eau plutôt que de lutter contre le courant.",
    "Mais le Gardien du Doute surgit. « Et si tu t’étais trompé de courant ? Et si tout ce chemin ne menait nulle part ? »",
    "Zeni baisse les yeux vers son étoile, qui scintille toujours, exactement en dessous de lui.",
  ],
  [
    "Des méduses scintillantes montent et redescendent lentement, comme des lanternes qui volent au rythme du vent. Zeni apprend à lâcher prise comme le sable qui s’écoule sous ses pieds.",
    "Le Gardien du Regret traîne une coquille pleine de « si seulement »,",
    "qui se vide toute seule dans le courant.",
  ],
  [
    "Sous la banquise, l’eau est si calme qu’il entend son propre cœur.",
    "Le Gardien de la Colère jaillit des profondeurs, rouge comme un volcan sous-marin ; il gronde, il bouillonne, puis sa fureur monte en petites bulles d’air chaud —",
    "et, une à une, elles s’éteignent au contact de l’eau froide, car la colère n’est qu’une bulle, le calme se trouve toujours autour. Il suffit de bien chercher.",
  ],
  [
    "Au fond, les vagues de sable imitent les nuages dans le ciel. Il n’a rien à prouver, et le silence devient une grande maison remplie d’eau douce.",
    "Le Gardien de la Peur a des silhouettes monstrueuses plein les poches —",
    "ce sont des algues accrochées à un rocher.",
  ],
  [
    "Une lueur de poisson-lanterne dérive, et une carpe koï trace des cercles à la surface.",
    "Le Gardien de l’Envie montre les lueurs des autres,",
    "mais la sienne est petite, tiède et à lui.",
  ],
  [
    "Une brume sombre plane au-dessus des récifs, et Zeni se demande ce qu’on pense de lui lorsqu’il n’est pas là.",
    "Le Gardien de la Honte souffle un nuage d’encre autour de lui… mais dans l’eau claire, l’encre se dissout toute seule : il n’y avait rien à cacher, rien à pardonner.",
    "Le petit bonhomme est parfait comme il est, peu importe ce que les autres pensent de lui dans son dos.",
  ],
  [
    "Des crêtes de corail illuminées relient des récifs qui ne se ressemblent pas.",
    "Le Gardien de la Solitude lui tend une perle-miroir. En la regardant, il ne peut qu’admirer la belle personne qu’il voit dans le reflet.",
    "« Il n’y a pas deux petits bonhommes comme toi. N’oublie jamais à quel point tu es unique », lui dit le Gardien.",
  ],
  [
    "Sous la lumière vacillante, Zeni s’arrête, trop fatigué d’avancer.",
    "Le Gardien du Découragement tire une lourde ancre derrière lui ;",
    "quand Zeni pose simplement la main dessus et respire, elle se met à flotter comme une bouée — même le poids le plus lourd veut remonter vers la lumière.",
  ],
  [
    "L’eau y est claire comme du verre, et les rayons de lune percent jusqu’au fond — il est presque arrivé.",
    "Le dernier gardien, celui du Vacarme, porte tout le grondement des courants profonds, et il devient murmure, puis silence — comme une eau redevenue calme.",
    "C’est là que Zeni regarde enfin son étoile : une petite étoile de mer, qui brille doucement, heureuse d’être arrivée chez elle.",
  ],
];
const PCZ = {
  E1: '<ellipse cx="-9.2" cy="-22.4" rx="3.8" ry="4.6" fill="#fff" stroke="#8a7fd0" stroke-width=".9"/><ellipse cx="-2.4" cy="-22.6" rx="3.1" ry="4.4" fill="#fff" stroke="#8a7fd0" stroke-width=".9"/><g class="prlk"><circle cx="-10.2" cy="-22.4" r="2.5" fill="#6a5fc8"/><circle cx="-3.4" cy="-22.6" r="2.3" fill="#6a5fc8"/><circle cx="-10.2" cy="-22.4" r="1.2" fill="#2a2460"/><circle cx="-3.4" cy="-22.6" r="1.1" fill="#2a2460"/><circle cx="-10.9" cy="-23.2" r=".7" fill="#fff"/><circle cx="-4" cy="-23.4" r=".6" fill="#fff"/></g><ellipse cx="-7.4" cy="-14.6" rx="1.8" ry="2.4" fill="#7a6cc0"/>',
  E2: '<ellipse cx="-5.6" cy="-22.6" rx="3.6" ry="4.2" fill="#4a4290"/><ellipse cx="5.6" cy="-22.6" rx="3.6" ry="4.2" fill="#4a4290"/><circle cx="-4.6" cy="-24" r="1.5" fill="#fff"/><circle cx="6.6" cy="-24" r="1.5" fill="#fff"/><circle cx="-6.8" cy="-21.4" r=".8" fill="#fff"/><circle cx="4.4" cy="-21.4" r=".8" fill="#fff"/><path d="M-3.2 -16q3.2 3.8 6.4 0" stroke="#7a6cc0" stroke-width="1.5" fill="#7a6cc0" fill-opacity=".35" stroke-linecap="round"/>',
  E3: '<path d="M-9.8 -28q3 1.8 6.2 3.2M3.6 -25q3.2 -1.4 6.2 -3.2" stroke="#4a4290" stroke-width="1.4" fill="none" stroke-linecap="round"/><ellipse cx="-5.6" cy="-21.8" rx="3" ry="3.4" fill="#3a3478"/><ellipse cx="5.6" cy="-21.8" rx="3" ry="3.4" fill="#3a3478"/><circle cx="-4.8" cy="-23" r="1.1" fill="#fff"/><circle cx="6.4" cy="-23" r="1.1" fill="#fff"/><path d="M-3.4 -14.2q3.4 -2.2 6.8 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
  EY: '<path d="M-9.2 -23q3.4 3.2 6.8 0M2.4 -23q3.4 3.2 6.8 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-2.8 -16.4q2.8 2.6 5.6 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
};
const pcR = (x, k) => x.replace(/id="(\w+)"/g, `id="p$1${k}"`).replace(/url\(#(\w+)\)/g, `url(#p$1${k})`);
const pcZ = (k, x, y, c, m, body, fl) => {
  let b = (body || GUYSVG).replace(/<g class="gtl">.*?<\/g>/, "");
  const r = [0, PCZ.E2, PCZ.E3, PCZ.E1][m | 0];
  return (
    r && (b = b.replace(PCZ.EY, r)),
    `<g transform="translate(${x} ${y}) scale(${fl ? -c : c} ${c})"><g class="prbob">${ZJ.h(pcR(b, k))}</g></g>`
  );
};
const pcGr = ["coral", "kelp", "seagrass", "anemone", "shell", "starfish", "pearl", "crystal"];
const pcAr = ["bubbles", "fish", "jelly", "lanternfish", "ink"];
const pcFc = (t, s) => {
  const e = (x, y) =>
    `<ellipse cx="${x}" cy="${y}" rx="5.2" ry="5.6" fill="#fff"/><circle cx="${x + (s ? 0 : 1)}" cy="${y + 1}" r="2.6" fill="#2a2460"/><circle cx="${x + 1.6}" cy="${y - 0.6}" r=".9" fill="#fff"/>`;
  return "c" === t
    ? `<path d="M-16 -4q4 4 8 0M8 -4q4 4 8 0" stroke="#3a3478" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-5 8Q0 13 5 8" stroke="#3a3478" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="-16" cy="3" r="3" fill="#ff9db3" opacity=".55"/><circle cx="16" cy="3" r="3" fill="#ff9db3" opacity=".55"/>`
    : e(-11, -4) +
        e(11, -4) +
        ("a" === t
          ? '<path d="M-18 -14L-6 -9M18 -14L6 -9" stroke="#3a1a1a" stroke-width="2.4" stroke-linecap="round"/><path d="M-7 11Q0 5 7 11" stroke="#3a1a1a" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
          : "w" === t
            ? '<path d="M-18 -9L-6 -13M18 -9L6 -13" stroke="#3a3478" stroke-width="2.2" stroke-linecap="round"/><path d="M-6 10q3 -3 6 0t6 0" stroke="#3a3478" stroke-width="2" fill="none" stroke-linecap="round"/>'
            : '<path d="M-18 -8L-6 -12M18 -8L6 -12" stroke="#3a3478" stroke-width="2.2" stroke-linecap="round"/><path d="M-6 12Q0 6 6 12" stroke="#3a3478" stroke-width="2.2" fill="none" stroke-linecap="round"/>');
};
const pcB = (x, y, r, i, c = "#ffffff") =>
  `<g class="qrise" ${qd(6, i, i)}><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity=".14" stroke="${c}" stroke-opacity=".6" stroke-width="1.2"/><ellipse cx="${x - r * 0.35}" cy="${y - r * 0.4}" rx="${r * 0.28}" ry="${r * 0.16}" fill="#fff" opacity=".7"/></g>`;
const pcGS = [
  { a: "#ffb35e", b: "#ff7a3a", f: "w" },
  { a: "#b8c4dc", b: "#7f8fb2", f: "w" },
  { a: "#cdb8de", b: "#8f7aa8", f: "s" },
  { a: "#ff8a6a", b: "#e0452a", f: "a" },
  { a: "#8a7ab8", b: "#4a3d82", f: "w" },
  { a: "#7fe0c8", b: "#2fa890", f: "w" },
  { a: "#6a6fc8", b: "#2c2f78", f: "s" },
  { a: "#ffd8ea", b: "#e8a8c8", f: "s" },
  { a: "#a8b4c8", b: "#5f6f8c", f: "s" },
  { a: "#b898ff", b: "#6a44d0", f: "a" },
];
const pcG = (k, s) => {
  const g = pcGS[k],
    a = s ? scMix(g.a, "#ffffff", 0.45) : g.a,
    b = s ? scMix(g.b, "#ffffff", 0.4) : g.b,
    id = "pg" + k + s,
    gr = `<defs><radialGradient id="${id}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${scLt(a, 0.35)}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs>`,
    F = `url(#${id})`,
    fc = pcFc(s ? "c" : g.f, s),
    hl = SHL(-10, -18, 9, 4.4, -25, 0.5);
  let body = "",
    ex = "";
  switch (k) {
    case 0:
      ((body =
        `<g class="qtail"><path d="M30 0L52 -14L52 14Z" fill="${b}"/></g><ellipse rx="36" ry="28" fill="${F}"/>` +
        hl),
        (ex = s
          ? [0, 1, 2].map((i) => pcB(-50 + 34 * i, -34, 5 - i, i)).join("")
          : '<path d="M-64 -10H-44M-68 4H-46M-62 18H-44" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><path d="M-6 14h12l-5 7 5 7h-12l5-7z" fill="#fff" opacity=".85"/>'));
      break;
    case 1:
      ((body =
        [
          [-18, 6, 22],
          [10, -6, 26],
          [30, 10, 20],
          [-2, 12, 24],
        ]
          .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${F}"/>`)
          .join("") + hl),
        (ex = s
          ? `<polygon points="${sStar(34, -34, 8, 3.6)}" fill="#ffe27a" class="prtw"/>`
          : '<text x="30" y="-24" font-size="34" font-family="Georgia,serif" fill="#fff" font-weight="700">?</text><text x="-44" y="-18" font-size="20" font-family="Georgia,serif" fill="#fff" opacity=".7">?</text>'));
      break;
    case 2:
      ((body =
        `<circle cx="6" cy="2" r="28" fill="${F}"/><path d="M6 2m-4 0a4 4 0 1 1 8 0a8 8 0 1 1 -16 0a13 13 0 1 1 26 0a19 19 0 1 1 -38 0" stroke="${scDk(b, 0.2)}" stroke-width="2" fill="none" stroke-linecap="round"/><g transform="translate(-26 14) scale(.55)">${fc}</g>` +
        hl),
        (ex = s
          ? [0, 1, 2, 3].map((i) => pcB(-34 - 8 * i, 10 - 3 * i, 4, i)).join("")
          : [
              [-18, -38, 6],
              [-34, -52, 8],
              [-14, -62, 5],
            ]
              .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#9aa4b8" opacity=".7"/>`)
              .join("")));
      break;
    case 3:
      ((body =
        `<path d="M-38 32L-16 -24Q0 -38 16 -24L38 32Z" fill="${F}"/><ellipse cx="0" cy="-27" rx="17" ry="6" fill="${s ? "#bfe6ff" : "#ffc24a"}"/>` +
        hl),
        (ex = [0, 1, 2]
          .map((i) => pcB(-14 + 14 * i, -40 - 6 * i, 5 - i, i, s ? "#9ad8ff" : "#ff9a5a"))
          .join("")));
      break;
    case 4:
      ((body =
        `<path d="M0 -38Q28 -32 33 8L38 34Q18 27 0 36Q-18 27 -38 34L-33 8Q-28 -32 0 -38Z" fill="${F}"/>` +
        hl),
        (ex = s
          ? [-44, -30, 36, 48]
              .map(
                (x, i) =>
                  `<path d="M${x} 34Q${x - 4} 14 ${x + 3} 0" stroke="#3aa86a" stroke-width="3.4" stroke-linecap="round" fill="none" class="qsw" ${qd(4, i, i, "--a:8deg;")}/>`,
              )
              .join("")
          : [
              [-46, 16],
              [48, 10],
            ]
              .map(
                ([x, y]) =>
                  `<path d="M${x} ${y}l-8 -20l8 6l8 -6z" fill="#201a44"/><circle cx="${x - 3}" cy="${y - 12}" r="1.6" fill="#ffd84a"/><circle cx="${x + 3}" cy="${y - 12}" r="1.6" fill="#ffd84a"/>`,
              )
              .join("")));
      break;
    case 5:
      ((body =
        `<circle r="30" fill="${F}"/><path d="M0 -30Q8 -46 20 -44" stroke="${b}" stroke-width="3" fill="none"/><circle cx="20" cy="-44" r="4" fill="${s ? "#ffe9a0" : "#fff"}"/>` +
        hl),
        (ex = s
          ? '<g class="qglow"><circle cx="50" cy="8" r="14" fill="#ffd84a" opacity=".35"/><circle cx="50" cy="8" r="6" fill="#fff3b0"/></g>'
          : [
              [-52, -20, 13],
              [50, -26, 11],
              [-44, 24, 9],
            ]
              .map(
                ([x, y, r]) =>
                  `<circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="#fff3b0" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff8d0"/>`,
              )
              .join("")));
      break;
    case 6:
      ((body =
        `<path d="M-30 4Q-30 -34 0 -34Q30 -34 30 4Z" fill="${F}"/>` +
        [-24, -12, 0, 12, 24]
          .map(
            (x, i) =>
              `<path d="M${x} 2Q${x + 6} 20 ${x - 4} 34T${x + 2} 56" stroke="${b}" stroke-width="6" stroke-linecap="round" fill="none" class="qsw" ${qd(4, i, i, "--a:6deg;")}/>`,
          )
          .join("") +
        hl),
        (ex = s
          ? [0, 1].map((i) => pcB(-40 + 80 * i, -10, 4, i, "#9ad8ff")).join("")
          : `<g class="qdr" ${qd(8, 1)}><ellipse cx="0" cy="-14" rx="64" ry="38" fill="#14163e" opacity=".5"/><ellipse cx="-30" cy="-4" rx="36" ry="24" fill="#14163e" opacity=".45"/></g>`));
      break;
    case 7:
      ((body =
        `<path d="M-40 6Q-44 -24 0 -30Q44 -24 40 6Q0 14 -40 6Z" fill="${F}" stroke="${scDk(b, 0.15)}" stroke-width="2"/><path d="M-40 6Q-34 34 0 36Q34 34 40 6Q0 -2 -40 6Z" fill="${scDk(a, 0.08)}" stroke="${scDk(b, 0.15)}" stroke-width="2"/><circle cx="0" cy="2" r="22" fill="#eef8ff"/><circle cx="0" cy="2" r="22" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>` +
        (s
          ? '<polygon points="' +
            sStar(0, 8, 9, 4.2) +
            '" fill="#ffd45a"/><path d="M-6 -2q2 -2 4 0M2 -2q2 -2 4 0M-4 16q4 3 8 0" stroke="#3a3478" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
          : '<polygon points="' +
            sStar(0, 8, 9, 4.2) +
            '" fill="#ffd45a"/><path d="M-6 -3l4 2M6 -3l-4 2M-4 18q4 -3 8 0" stroke="#3a3478" stroke-width="1.6" fill="none" stroke-linecap="round"/>') +
        SHL(-9, -8, 6, 3, -30, 0.8)),
        (ex = ""));
      break;
    case 8:
      ((body = `<circle r="30" fill="${F}"/>` + hl),
        (ex = s
          ? `<path d="M0 -30V-62" stroke="#c8d4e8" stroke-width="2"/><circle cx="0" cy="-70" r="9" fill="#ff6b6b"/><path d="M-9 -70h18" stroke="#fff" stroke-width="3"/><g transform="translate(0 -92) scale(.55)" fill="none" stroke="#5f6f8c" stroke-width="5" stroke-linecap="round"><path d="M0 -22V18M-14 4Q0 24 14 4M-9 -14h18"/><circle cy="-26" r="4"/></g>`
          : `<path d="M0 30Q10 50 0 64" stroke="#7a8498" stroke-width="3" fill="none"/><g transform="translate(0 84)" fill="none" stroke="#5f6f8c" stroke-width="6" stroke-linecap="round"><path d="M0 -22V18M-16 4Q0 26 16 4M-10 -14h20"/><circle cy="-26" r="4.5"/></g>`));
      break;
    default:
      ((body = `<circle r="22" fill="${F}"/>` + hl),
        (ex = s
          ? `<circle r="40" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" class="prrip2" style="transform-origin:0 0;animation-duration:7s"/>`
          : [0, 1, 2]
              .map(
                (i) =>
                  `<circle r="34" fill="none" stroke="${b}" stroke-opacity=".6" stroke-width="3" class="prrip2" style="transform-origin:0 0;animation-duration:1.6s;animation-delay:${0.5 * i}s"/>`,
              )
              .join("")));
  }
  return `${gr}<g class="${s ? "qbob" : "prvib"}" ${s ? qd(7, k) : ""}>${ex}${body}${7 === k ? "" : `<g transform="translate(0 -2)">${fc}</g>`}</g>`;
};
const pcHero = (k, P) => {
  const sk = (n, x, y, c, v = 0) => `<g transform="translate(${x} ${y}) scale(${c})">${SK[n].f(P, v)}</g>`,
    R = rng(40 + k);
  switch (k) {
    case 0:
      return (
        sk("coral", 34, 206, 2.3, 0) +
        sk("coral", 266, 206, 2.1, 2) +
        `<path d="M-10 10Q60 -6 130 12T270 8T320 14" stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none" class="prw"/>`
      );
    case 1:
      return (
        [40, 90, 140]
          .map(
            (y, i) =>
              `<path d="M-20 ${y}Q80 ${y - 30} 160 ${y}T330 ${y - 10}" stroke="#fff" stroke-opacity=".28" stroke-width="3" fill="none" stroke-dasharray="24 18" class="prcur" style="animation-duration:${5 + i}s"/>`,
          )
          .join("") +
        sk("kelp", 30, 206, 2.2, 0) +
        sk("kelp", 270, 206, 2.2, 1)
      );
    case 2:
      return sk("jelly", 60, 70, 1.9, 0) + sk("jelly", 240, 56, 2.2, 1) + sk("jelly", 150, 30, 1.3, 2);
    case 3:
      return (
        sk("crystal", 40, 206, 2.6) +
        sk("crystal", 262, 206, 2.3) +
        sk("crystal", 100, 208, 1.5) +
        sk("crystal", 214, 208, 1.7)
      );
    case 4:
      return (
        [0, 1, 2]
          .map(
            (i) =>
              `<path d="M-20 ${188 + i * 8}Q60 ${176 + i * 8} 150 ${190 + i * 8}T330 ${186 + i * 8}" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/>`,
          )
          .join("") +
        sk("starfish", 58, 204, 2.2, 0) +
        sk("shell", 250, 206, 2.1, 1)
      );
    case 5:
      return (
        `<path d="M-10 18Q40 6 90 18T200 18T310 18" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" class="prw"/><path d="M-10 30Q50 20 100 30T210 30T310 30" stroke="#fff" stroke-opacity=".3" stroke-width="2" fill="none" class="prw" style="animation-duration:12s"/>` +
        sk("lanternfish", 230, 70, 1.7, 0) +
        sk("anemone", 40, 206, 2, 1)
      );
    case 6:
      return (
        `<rect width="300" height="210" fill="#0c1038" opacity=".28"/>` +
        sk("ink", 80, 60, 2.2) +
        sk("ink", 230, 40, 2.4) +
        sk("kelp", 28, 206, 1.8, 1)
      );
    case 7:
      return (
        sk("coral", 30, 206, 2.1, 0) +
        sk("coral", 150, 208, 1.7, 2) +
        sk("coral", 270, 206, 2.1, 1) +
        `<path d="M30 130Q90 96 150 120T270 124" stroke="#fff3b0" stroke-opacity=".5" stroke-width="1.6" fill="none"/>` +
        [40, 80, 120, 160, 200, 240]
          .map(
            (x, i) =>
              `<circle class="qglow" ${qd(3, i, i)} cx="${x}" cy="${112 + (i % 2 ? 10 : -4)}" r="3.2" fill="#fff3b0"/>`,
          )
          .join("")
      );
    case 8:
      return [22, 70, 110, 200, 240, 282]
        .map((x, i) => sk("kelp", x, 208, 2 + 0.3 * (i % 3), i % 3))
        .join("");
    default:
      return (
        [0, 1, 2]
          .map(
            (i) =>
              `<path class="prau" style="animation-delay:-${3 * i}s" d="M-20 ${30 + i * 22}Q80 ${i * 22 - 6} 170 ${34 + i * 22}T330 ${26 + i * 22}V${52 + i * 22}Q230 ${70 + i * 22} 150 ${54 + i * 22}T-20 ${60 + i * 22}Z" fill="${["#5fe8c8", "#9a7cff", "#7fc8ff"][i]}" opacity=".22"/>`,
          )
          .join("") +
        sk("crystal", 40, 206, 2.2) +
        sk("crystal", 262, 206, 2.4) +
        sk("lanternfish", 220, 86, 1.5, 0)
      );
  }
};
const pcPage = (k, p) => {
  const P = sPP(k, 0),
    id = "pk" + k,
    top = SKD[k],
    mid = scMix(SKD[k + 1], "#1f6fa0", 0.5),
    bot = scMix(SKD[k + 1], "#0e3a6e", 0.65),
    R = rng(300 + k),
    al = Object.keys(CHP[k].d).filter((x) => pcGr.includes(x)),
    all = al.length ? al : ["coral", "seagrass"],
    wt = all.map((x) => CHP[k].d[x]),
    tot = wt.reduce((a, b) => a + b, 0),
    pick = () => {
      let r = R() * tot,
        i = 0;
      for (; r > wt[i];) r -= wt[i++];
      return all[i];
    },
    ar = Object.keys(CHP[k].d).filter((x) => pcAr.includes(x));
  let o = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="300" height="210" fill="url(#${id})"/>`;
  o += [50, 130, 210, 270]
    .map(
      (x, i) =>
        `<path class="qray" style="animation-delay:-${2 * i}s" d="M${x} 0L${x + 30} 0L${x + 6} 210L${x - 40} 210Z" fill="#fff" opacity=".07"/>`,
    )
    .join("");
  o += pcHero(k, P);
  o += `<ellipse cx="150" cy="214" rx="200" ry="30" fill="${P.L[1]}"/><ellipse cx="150" cy="210" rx="176" ry="22" fill="${P.L[0]}"/>`;
  [
    [16, 0],
    [300, 1],
    [120, 2],
    [196, 3],
  ].forEach(([x, i]) => {
    const n = pick();
    o += `<g transform="translate(${(x + (R() * 14 - 7)).toFixed(0)} ${204 + 4 * (i % 2)}) scale(${(0.85 + 0.35 * R()).toFixed(2)})">${SK[n].f(P, i)}</g>`;
  });
  if (0 === p && ar.length) {
    const n = ar[(R() * ar.length) | 0];
    o += `<g transform="translate(${(150 + (R() * 60 - 30)) | 0} ${(60 + R() * 40) | 0}) scale(1.2)">${SK[n].f(P, 1)}</g>`;
  }
  o += [0, 1, 2, 3, 4].map((i) => pcB(30 + i * 60 + R() * 20, 196, 2 + R() * 2.4, i)).join("");
  if (0 === p)
    o += `<text x="150" y="16" text-anchor="middle" font-size="9" fill="#fff" fill-opacity=".85" font-family="Fraunces,Georgia,serif" letter-spacing="2">CHAPITRE ${k + 1}</text><text x="150" y="34" text-anchor="middle" font-size="16" fill="#fff" font-family="Fraunces,Georgia,serif" stroke="#0e3a6e" stroke-opacity=".35" stroke-width="3" paint-order="stroke">${CHP[k].t}</text>`;
  const gs = `<g transform="translate(${p ? 222 : 300} ${p ? 112 : 112}) scale(${1 === p ? 1.2 : 0.95})"><g class="prin">${pcG(k, p > 1 ? 1 : 0)}</g></g>`;
  if (0 === p) o += pcZ(k + "a", 92, 160, 1.6, 1);
  else if (1 === p) o += pcZ(k + "b", 72, 156, 1.8, 3, GUYSVG, 1) + gs;
  else if (9 === k)
    o +=
      `<g class="prxa">${pcZ(k + "c", 120, 150, 2, 0, GUYSVG)}</g><g class="prxb">${pcZ(k + "d", 120, 150, 2, 0, GUYAQ)}</g>` +
      gs +
      [
        [70, 60],
        [200, 50],
        [250, 100],
        [40, 110],
      ]
        .map(
          ([x, y], i) =>
            `<path class="prtw" style="animation-delay:-${i}s" d="M${x} ${y - 5}L${x + 1.4} ${y - 1.4}L${x + 5} ${y}L${x + 1.4} ${y + 1.4}L${x} ${y + 5}L${x - 1.4} ${y + 1.4}L${x - 5} ${y}L${x - 1.4} ${y - 1.4}Z" fill="#fff"/>`,
        )
        .join("");
  else
    o +=
      pcZ(k + "e", 110, 154, 2, 0) +
      gs +
      [
        [70, 60],
        [200, 50],
        [250, 100],
        [40, 110],
      ]
        .map(
          ([x, y], i) =>
            `<path class="prtw" style="animation-delay:-${i}s" d="M${x} ${y - 5}L${x + 1.4} ${y - 1.4}L${x + 5} ${y}L${x + 1.4} ${y + 1.4}L${x} ${y + 5}L${x - 1.4} ${y + 1.4}L${x - 5} ${y}L${x - 1.4} ${y - 1.4}Z" fill="#fff"/>`,
        )
        .join("");
  return o;
};
const pcPages = (k) =>
  PRX[k].map((t, p) => ({
    get a() {
      return pcR(pcPage(k, p), "u" + k + "_" + p);
    },
    t,
    k: k + 1,
    l: "ch." + (k + 1),
  }));
