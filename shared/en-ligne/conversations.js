const CV = { subs: {}, D: {}, seen: {}, un: {}, ok: {}, tk: 0 };
const CVG = {
  carcache: "à Carcaché",
  draughts: "aux dames",
  scrabble: "à Motuiles",
  chess: "au Plateau royal",
  hoho: "à HoHo",
  airhockey: "à l’air hockey",
  galac: "à Galacfish (course)",
  billard: "au billard",
};
/* jeux retirés du mode en ligne : une invitation envoyée par une ancienne version reste lisible, sans bouton « Jouer » */
const CVX = { galac: "mode retiré pour l’instant" };
const cvPlus = (g) => gToast(T("{n} ne se joue plus en ligne pour l’instant.", { n: (ALL.find((e) => e.id === g) || {}).n || "Ce jeu" }));
const cvId = (f, w) => [SO.uid, f].sort().join("_") + "_" + w;
/* économie Firebase : une discussion n'est suivie que si elle a servi depuis 30 jours (cv:act), si l'ami vient de
   m'écrire (son profil porte cm[moi]) ou si elle est ouverte. CV.ok[f] = promesse « mes messages sont chargés »
   (cvSend l'attend, sinon il écraserait l'historique). cvPause() coupe tous les suivis (appli en arrière-plan). */
function cvAct(f, t) {
  const d = CV.D[f];
  t = t || (d ? Math.max(0, ...d.a.map((x) => +x.t || 0), ...d.b.map((x) => +x.t || 0)) : 0);
  if (!t) return;
  const m = st.get("cv:act", null) || {};
  t > (m[f] || 0) && ((m[f] = t), st.set("cv:act", m));
}
function cvPause() {
  Object.values(CV.un).forEach((L) =>
    L.forEach((u) => {
      try {
        "function" == typeof u && u();
      } catch (e) {}
    }),
  );
  ((CV.un = {}), (CV.subs = {}), (CV.ok = {}));
}
function cvWatch(f) {
  if (CV.subs[f] || !SO.uid || !SOK.test(f) || f === SO.uid) return;
  const tk = ++CV.tk;
  let fin;
  ((CV.ok[f] = new Promise((r) => ((fin = r), setTimeout(r, 5e3)))), (CV.un[f] = []));
  ((CV.subs[f] = tk),
    (CV.D[f] = CV.D[f] || { a: [], b: [] }),
    scrDb()
      .then((db) => {
        if (!db || CV.subs[f] !== tk) return fin();
        const c = db.collection("cv");
        [
          [SO.uid, "a"],
          [f, "b"],
        ].forEach(([w, k]) => {
          try {
            const u = c.doc(cvId(f, w)).onSnapshot(
              (s) => {
                if ((s.metadata || {}).fromCache && !s.exists) return;
                "a" === k && fin();
                let m = [];
                try {
                  const d = s.exists && s.data();
                  m =
                    d && Array.isArray(d.m)
                      ? d.m
                          .filter(
                            (x) =>
                              x &&
                              +x.t > 0 &&
                              ("inv" === x.k ? CVG[x.g] : "stk" === x.k ? STK[x.s] : "string" == typeof x.x),
                          )
                          .slice(-80)
                      : [];
                } catch (e) {}
                (("a" === k &&
                  CV.D[f].a.length > m.length &&
                  CV.D[f].a.slice(-1)[0].t > (m.slice(-1)[0] || { t: 0 }).t) ||
                  (CV.D[f][k] = m),
                  cvAct(f),
                  cvUpd(f));
              },
              () => "a" === k && fin(),
            );
            CV.un[f] && CV.un[f].push(u);
          } catch (e) {
            "a" === k && fin();
          }
        });
      })
      .catch(() => fin()));
}
const ZEN = { m: [], av: [], sub: 0, L: null, ld: 0 };
/* compte admin reconnu par son uid (v1882, comme firestore.rules) */
const znAdm = () => !!(window.__fb && "mnBbwCi84nQIOEjcPpwRwXkr5Wh2" === __fb.id);
const znAv = () =>
  `<span class="av zav" aria-hidden="true"><svg viewBox="-29 -63.5 58 58">${qzGuy("").replace('<svg viewBox="-28 -66 56 68"', '<svg x="-28" y="-66" width="56" height="68" viewBox="-28 -66 56 68"')}</svg></span>`;
const cvNm = (f) => ("zeni" === f ? "Zeni" : (SO.P[f] && SO.P[f].name) || "Ami");
const cvAv = (f) => ("zeni" === f ? znAv() : socAv(f));
function znInit() {
  if (ZEN.sub || !window.__fb || !__fb.znSub || !SO.uid) return;
  ((ZEN.sub = 1),
    __fb.znSub((m) => {
      ((ZEN.m = (m || []).filter((x) => x && +x.t > 0 && "string" == typeof x.x).slice(-80)), cvUpd("zeni"));
    }));
}
/* mes avis envoyés à Zeni (av/<uid>) : lus seulement en ouvrant la discussion avec Zeni ou avant d'en envoyer un */
function znAvLoad() {
  if (!window.__fb || !__fb.avGet || !SO.uid) return Promise.resolve();
  return (
    ZEN.avP ||
    (ZEN.avP = __fb
      .avGet()
      .then((m) => {
        ((ZEN.av = (m || []).filter((x) => x && +x.t > 0).slice(-60)), cvUpd("zeni"));
      })
      .catch(() => {
        ZEN.avP = null;
      }))
  );
}
function cvPv(t, d) {
  const M = cvMsgs(t),
    x = M[M.length - 1],
    u = cvUnread(t);
  return `<small class="cvpv${u ? " scgo" : ""}">${x ? (x.me && "inv" !== x.k ? "Toi : " : "") + esc(cvTxt(x, cvNm(t))) : esc(d)}</small>`;
}
function znRow() {
  const u = cvUnread("zeni");
  return `<div class="fr-i"><button class="fr-o" data-a="cvOpen" data-v="zeni" aria-label="Discuter avec Zeni">${znAv()}<span class="fr-t"><b>Zeni</b>${cvPv("zeni", "L’équipe de Calmos")}</span></button><div class="fr-b"><button class="sb cvb" data-a="cvOpen" data-v="zeni" aria-label="Discuter avec Zeni"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v10H9l-4 3.5v-3.5H4z"/></svg>${u ? `<i>${u}</i>` : ""}</button></div></div>`;
}
function avBody() {
  const L = (ZEN.L || [])
    .filter((x) => x.m.length)
    .sort((a, b) => b.m[b.m.length - 1].t - a.m[a.m.length - 1].t);
  return `<section class="glass play soc-i cvw"><div class="cvh"><button class="back" data-a="cvBack">‹ Social</button><b>Avis reçus${L.length ? " · " + L.length : ""}</b></div><div class="cvl">${
    ZEN.ld
      ? '<p class="note cvn">Chargement…</p>'
      : L.length
        ? L.map(
            (x) =>
              `<div class="avu"><b>${esc(x.n || "Joueur")}</b>${x.m
                .slice(-20)
                .map(
                  (m) =>
                    `<div class="cvm">${m.r && ZNR[m.r] ? `<em class="cvrb">${ZNR[m.r].i} ${ZNR[m.r].n}</em>` : ""}<p>${esc(m.x)}</p><small>${cvTime(m.t)}</small></div>`,
                )
                .join("")}</div>`,
          ).join("")
        : '<p class="note cvn">Aucun avis pour l’instant.</p>'
  }</div></section>`;
}
const ZNQ = [
  [
    "Bien commencer",
    [
      [
        "Par où commencer ?",
        "Ouvre l’onglet Jeux et choisis celui qui te tente : chaque jeu a ses propres niveaux. L’onglet Histoire te fait suivre mon voyage vers le pôle Nord, étape par étape. Rien ne presse, Calmos se joue à ton rythme.",
      ],
      [
        "À quoi servent les onglets du bas ?",
        "Bassin : tes poissons. Jeux : tous les jeux, rangés par sections. Histoire : l’aventure à suivre étape par étape. Social : tes amis, vos discussions… et moi ! Réglages : le son, la musique et ton compte.",
      ],
    ],
  ],
  [
    "Bulles et aquarium",
    [
      [
        "C’est quoi les bulles 🫧 ?",
        "Ce sont les petites récompenses de Calmos. Tu les gagnes en terminant des niveaux. Tu peux les utiliser pour un indice quand tu bloques, ou pour la boutique de l’aquarium.",
      ],
      [
        "Comment gagner plus de bulles ?",
        "Termine des niveaux : chacun en rapporte. À Motuiles, chaque mot posé donne 2 🫧, et le gagnant de la partie en reçoit 10.",
      ],
      [
        "Comment marche l’aquarium ?",
        "Dans l’onglet Bassin, la Boutique te permet d’acheter des poissons et des décorations avec tes bulles. Pense à les nourrir et à prendre soin d’eux : ils te tiendront compagnie.",
      ],
    ],
  ],
  [
    "Les jeux",
    [
      [
        "Comment avoir un indice ?",
        "Dans la plupart des jeux, un bouton d’indice t’aide quand tu bloques. Chaque indice coûte 8 bulles. Motuiles, lui, se joue sans indice.",
      ],
      [
        "Les niveaux ont-ils une fin ?",
        "Pas pour tous ! La Roue des mots, l’Anagramme, les Mots cachés, les Mots croisés, les Phrases mystères et Relie les points créent de nouveaux niveaux à l’infini.",
      ],
      [
        "Comment ranger mes jeux ?",
        "Touche l’étoile d’un jeu pour l’ajouter à tes favoris. Dans l’onglet Jeux, touche Ranger : maintiens une carte et glisse-la où tu veux, ou touche son œil pour la cacher.",
      ],
      [
        "Comment jouer à Motuiles contre l’IA ?",
        "Ouvre Motuiles, choisis le mode Normal et touche Jouer. Bats l’IA pour passer au niveau suivant : elle devient plus forte à chaque niveau. Les jumelles te montrent le meilleur mot que tu aurais pu jouer au coup précédent.",
      ],
      [
        "C’est quoi Détente ?",
        "C’est le coin calme de Calmos : de vrais lieux qui bougent doucement, à regarder aussi longtemps que tu veux. Tu peux aussi y respirer au rythme du lieu, ou t’endormir avec un son qui s’arrête tout seul.",
      ],
    ],
  ],
  [
    "Amis et Social",
    [
      [
        "Comment ajouter un ami ?",
        "Dans le Social, choisis d’abord ton pseudo : ça débloque ton code ami. Donne ce code à ton ami, ou saisis le sien dans « Ajouter un ami ».",
      ],
      [
        "Comment défier un ami ?",
        "Ouvre votre discussion et touche Défier, puis choisis Motuiles, Échecs, HoHo ou Air hockey. Ton ami recevra l’invitation dans votre conversation.",
      ],
      [
        "Comment jouer avec un inconnu ?",
        "À Motuiles, passe en mode Social et touche « Chercher une partie ». Si personne n’attend, ta demande est gardée : le prochain joueur qui cherche tombera sur toi, même plus tard.",
      ],
      [
        "Comment envoyer un avis ?",
        "Ici même ! Touche « Envoyer un avis » en bas de notre discussion : l’équipe de Calmos lit tous les avis.",
      ],
    ],
  ],
  [
    "Compte et réglages",
    [
      [
        "Comment garder ma progression ?",
        "Crée un compte ou connecte-toi dans les Réglages : ta progression sera sauvegardée, et tu la retrouveras sur un autre appareil.",
      ],
      [
        "Comment régler le son et la musique ?",
        "Tout se passe dans l’onglet Réglages : tu peux y ajuster les sons et la musique comme tu préfères.",
      ],
    ],
  ],
];
const ZNW = "Salut, je suis Zeni ! Si tu es perdu comme moi et que tu as besoin de guidance, dis-le moi !";
function znLoc() {
  let w = st.get("zn:w", 0);
  w || ((w = Date.now()), st.set("zn:w", w));
  return [{ t: w, x: ZNW, w: 1, me: 0 }].concat(st.get("zn:tut", []));
}
function znAsk(qi, ai) {
  const q = ZNQ[qi] && ZNQ[qi][1][ai];
  if (!q || SO.znTy) return;
  const L = st
    .get("zn:tut", [])
    .concat([{ t: Date.now(), x: q[0], me: 1 }])
    .slice(-60);
  (st.set("zn:tut", L),
    (SO.cvPn = ""),
    (SO.znTy = 1),
    cvBot(),
    socRefresh(),
    cvScroll(),
    setTimeout(
      () => {
        const L = st
          .get("zn:tut", [])
          .concat([{ t: Date.now(), x: q[1], me: 0 }])
          .slice(-60);
        (st.set("zn:tut", L),
          (SO.znTy = 0),
          "zeni" === SO.cv && socOn() && cvRead("zeni"),
          socRefresh(),
          cvScroll(),
          socDot());
      },
      900 + Math.min(1400, 12 * q[1].length),
    ));
}
const STK = {
  salut: { z: "", t: "Salut !", c: "#6fa6ec", d: "wave", a: "stW" },
  oui: { z: "ok", t: "Oui !", c: "#3fbf7f", d: "spark", a: "stB" },
  omg: { f: "zv_globe", t: "OMG !", c: "#f2a33a", d: "excl", a: "stS" },
  jouer: { f: "zv_clown", t: "Tu veux jouer ?", c: "#a07cf0", d: "q", a: "stT" },
  youpi: { f: "zv_rouge", t: "Youpi !", c: "#ff7a59", d: "conf", a: "stB" },
  fache: { f: "zv_platy", t: "Fâché !", c: "#e0484f", d: "anger", a: "stS" },
  triste: { z: "no", t: "Triste…", c: "#5b7fd6", d: "tear", a: "stD" },
  bravo: { f: "zv_ange", t: "Bravo !", c: "#e8b23c", d: "stars", a: "stB" },
  merci: { z: "ok", t: "Merci !", c: "#ff7fb0", d: "hearts", a: "stF" },
  bisous: { f: "zv_betta", t: "Bisous !", c: "#ff6fa5", d: "hearts", a: "stF" },
  haha: { f: "zv_discus", t: "Haha !", c: "#2fb4b4", d: "haha", a: "stT" },
  nuit: { f: "zv_lune", t: "Bonne nuit", c: "#5a5fc8", d: "zzz", a: "stF" },
  oups: { f: "zv_hippo", t: "Oups !", c: "#f0a04a", d: "sweat", a: "stT" },
  hmm: { f: "zv_tortue", t: "Hmm…", c: "#7a8a5a", d: "dots", a: "stF" },
  bienjoue: { f: "zv_hockey", t: "Bien joué !", c: "#3f8fe6", d: "stars", a: "stB" },
  boude: { f: "zv_molly", t: "Je boude", c: "#6a5a8a", d: "cloud", a: "stD" },
  meduse: { f: "zv_meduse", t: "", l: "Méduse heureuse", d: "joy", a: "stF" },
  courage: { f: "zv_gardien", t: "Courage !", c: "#d9822b", d: "stars", a: "stB" },
  aplus: { f: "zv_manta", t: "À plus !", c: "#3a5fc0", d: "wave", a: "stF" },
  tropbien: { f: "zv_royal", t: "Trop bien !", c: "#8f5ee8", d: "spark", a: "stB" },
};
const STKD = {
  wave: '<g fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"><path d="M80 14q5 5 0 10"/><path d="M86 10q8 9 0 18"/></g>',
  spark:
    '<g fill="#ffe27a"><path d="M14 6l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/><path d="M86 0l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/><path d="M90 30l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/></g>',
  excl: '<g><path d="M60 4l-4-8M70 2l2-9M78 8l7-6" stroke="#ffd34d" stroke-width="2.4" stroke-linecap="round"/><text x="84" y="6" font-size="20" font-weight="900" fill="#ffd34d" stroke="#8a4a00" stroke-width="1.4" paint-order="stroke" font-family="Inter,system-ui,sans-serif">!!</text></g>',
  q: '<text x="80" y="6" font-size="22" font-weight="900" fill="#c9a8ff" stroke="#4a2a8a" stroke-width="1.4" paint-order="stroke" font-family="Inter,system-ui,sans-serif">?</text>',
  conf: '<g><rect x="12" y="-6" width="5" height="3" rx="1" fill="#ffd34d" transform="rotate(25 14 -4)"/><rect x="30" y="-10" width="5" height="3" rx="1" fill="#6fd0ff" transform="rotate(-20 32 -8)"/><rect x="62" y="-8" width="5" height="3" rx="1" fill="#ff7fb0" transform="rotate(40 64 -6)"/><rect x="84" y="-4" width="5" height="3" rx="1" fill="#8fe38f" transform="rotate(-35 86 -2)"/><circle cx="46" cy="-6" r="2" fill="#c9a8ff"/><circle cx="92" cy="12" r="2" fill="#ffd34d"/><circle cx="8" cy="12" r="2" fill="#ff7fb0"/></g>',
  anger:
    '<g fill="none" stroke="#ff3b4a" stroke-width="2.6" stroke-linecap="round"><path d="M80 -9c1.6 2.4 1.6 4.6 0 7"/><path d="M90 -9c-1.6 2.4-1.6 4.6 0 7"/><path d="M80.5 2c2.4-1.6 6.6-1.6 9 0"/><path d="M80.5 -12c2.4 1.6 6.6 1.6 9 0"/></g><g fill="#fff" opacity=".8"><circle cx="62" cy="2" r="3.6"/><circle cx="57" cy="-4" r="2.7"/><circle cx="53" cy="-9" r="1.8"/></g>',
  tear: '<path d="M66 28c-2 3-3 5-3 6.5a3 3 0 0 0 6 0c0-1.5-1-3.5-3-6.5z" fill="#7fc4ff" stroke="#3a7ad0" stroke-width=".8"/>',
  stars:
    '<g fill="#ffd34d" stroke="#a8740c" stroke-width=".8" stroke-linejoin="round"><path d="M14 -4l2 4.2 4.6.6-3.3 3.2.8 4.6-4.1-2.2-4.1 2.2.8-4.6-3.3-3.2 4.6-.6z"/><path d="M88 -8l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z"/><path d="M92 24l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4z"/></g>',
  hearts:
    '<g fill="#ff6fa5" stroke="#b02a62" stroke-width=".8"><path d="M86 2c-2-3-7-2-7 2 0 3 4 5 7 8 3-3 7-5 7-8 0-4-5-5-7-2z"/><path d="M16 -4c-1.4-2-5-1.4-5 1.4 0 2 2.8 3.5 5 5.6 2.2-2.1 5-3.6 5-5.6 0-2.8-3.6-3.4-5-1.4z"/><path d="M74 -8c-1-1.4-3.5-1-3.5 1 0 1.4 2 2.4 3.5 3.9 1.5-1.5 3.5-2.5 3.5-3.9 0-2-2.5-2.4-3.5-1z"/></g>',
  haha: '<g font-family="Inter,system-ui,sans-serif" font-weight="900" fill="#fff" stroke="#1f6f6f" stroke-width="1.2" paint-order="stroke"><text x="72" y="2" font-size="11" transform="rotate(-12 72 2)">ha</text><text x="84" y="14" font-size="9" transform="rotate(10 84 14)">ha</text></g>',
  zzz: '<g font-family="Inter,system-ui,sans-serif" font-weight="900" fill="#d8dcff" stroke="#3a3f9a" stroke-width="1" paint-order="stroke"><text x="72" y="8" font-size="8">z</text><text x="79" y="1" font-size="11">z</text><text x="88" y="-7" font-size="14">z</text></g><path d="M14 -6a8 8 0 1 0 8 11 6.5 6.5 0 0 1-8-11z" fill="#ffe7a0"/>',
  sweat:
    '<path d="M70 2c-2 3-3 5-3 6.5a3 3 0 0 0 6 0c0-1.5-1-3.5-3-6.5z" fill="#bfe6ff" stroke="#3a8ad0" stroke-width=".8"/>',
  dots: '<g fill="#fff" opacity=".85"><circle cx="76" cy="10" r="2"/><circle cx="82" cy="3" r="3"/><ellipse cx="91" cy="-6" rx="8" ry="5.5"/></g><g fill="#4a5a3a"><circle cx="87.5" cy="-6" r="1"/><circle cx="91" cy="-6" r="1"/><circle cx="94.5" cy="-6" r="1"/></g>',
  joy: '<g fill="#ffe27a"><path d="M86 2l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4z"/><path d="M10 4l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/><path d="M52 -10l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/></g><g fill="#ff8fc0" stroke="#b02a62" stroke-width=".7"><path d="M76 -6c-1.2-1.7-4.3-1.2-4.3 1.2 0 1.7 2.4 3 4.3 4.8 1.9-1.8 4.3-3.1 4.3-4.8 0-2.4-3.1-2.9-4.3-1.2z"/><path d="M24 -8c-1-1.4-3.5-1-3.5 1 0 1.4 2 2.4 3.5 3.9 1.5-1.5 3.5-2.5 3.5-3.9 0-2-2.5-2.4-3.5-1z"/></g>',
  cloud:
    '<g><path d="M70 -2a5 5 0 0 1 9-3 4.5 4.5 0 0 1 8 2.5 3.8 3.8 0 0 1-1 7.5H71a3.6 3.6 0 0 1-1-7z" fill="#9aa3c8"/><path d="M74 9l-1.5 4M79 9l-1.5 4M84 9l-1.5 4" stroke="#7fc4ff" stroke-width="1.6" stroke-linecap="round"/></g>',
};
function stkSvg(id) {
  const S = STK[id];
  if (!S) return "";
  let c = "";
  try {
    c =
      S.z != null
        ? `<svg x="20" y="-12" width="60" height="73" viewBox="-28 -66 56 68">${qzGuy(S.z)
            .replace(/^<svg[^>]*>/, "")
            .replace(/<\/svg>$/, "")}</svg>`
        : `<svg x="0" y="2" width="100" height="60" viewBox="0 0 100 60">${FSH[S.f]({})}</svg>`;
  } catch (e) {}
  const w = Math.min(98, 20 + 6.2 * [...S.t].length);
  return `<svg class="stkv" viewBox="0 -14 100 92" role="img" aria-label="Sticker ${esc(S.t || S.l || "")}"><g${S.t ? "" : ' transform="translate(-8 6) scale(1.16)"'}><g class="ch ${S.a}">${c}</g></g><g class="dc">${STKD[S.d] || ""}</g>${S.t ? `<g class="cap"><rect x="${50 - w / 2}" y="60" width="${w}" height="16.5" rx="8.25" fill="${S.c}" stroke="#fff" stroke-width="1.6"/><text x="50" y="71.8" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff" font-family="Inter,system-ui,sans-serif">${esc(S.t)}</text></g>` : ""}</svg>`;
}
function cvSync() {
  znInit();
  if (!SO.uid || !SO.got) return;
  const e = st.get("soc:me", null);
  if (!e || !e.fr) return;
  /* 1re fois sur cet appareil : toutes les discussions, pour remplir cv:act */
  const A = st.get("cv:act", null) || {},
    tout = !st.get("cv:sd", 0),
    now = Date.now(),
    J30 = 2592e6,
    ecrit = (t) => {
      const p = SO.P[t],
        c = p && p.cm && +p.cm[SO.uid];
      return c > 0 && now - c < J30;
    };
  Object.keys(e.fr)
    .filter((t) => e.fr[t] > 0 && (tout || now - (A[t] || 0) < J30 || ecrit(t)))
    .slice(0, 24)
    .forEach(cvWatch);
  tout && st.set("cv:sd", 1);
  SO.cv && "zeni" !== SO.cv && "__av" !== SO.cv && cvWatch(SO.cv);
}
const ZNR = {
  avis: { i: "💬", n: "Avis", p: "Ton avis sur Calmos…" },
  bug: { i: "🐞", n: "Bug", p: "Décris le bug : où, quand, ce qui se passe…" },
  coeur: { i: "💖", n: "Coup de cœur", p: "Ce que tu as adoré…" },
  frustr: { i: "😣", n: "Frustration", p: "Ce qui t’a frustré…" },
  all: { i: "📣", n: "Message à tous", p: "Message général à tous les joueurs…" },
};
const znRt = () => {
  const r = SO.znR || "avis";
  return "all" !== r || znAdm() ? r : "avis";
};
const cvBk = (f) => !!(st.get("blk", {}) || {})[f];
function cvMsgs(f) {
  if ("zeni" === f) {
    const A = znAdm();
    return ZEN.m
      .map((x) => Object.assign({}, x, { me: A ? 1 : 0 }))
      .concat(ZEN.av.map((x) => Object.assign({}, x, { me: 1 })))
      .concat(znLoc())
      .sort((x, y) => x.t - y.t);
  }
  const d = CV.D[f] || { a: [], b: [] };
  return d.a
    .map((x) => Object.assign({}, x, { me: 1 }))
    .concat((cvBk(f) ? [] : d.b).map((x) => Object.assign({}, x, { me: 0 })))
    .sort((x, y) => x.t - y.t);
}
function cvUnread(f) {
  if (cvBk(f) || !DVU.debut()) return 0; // lu sur un autre appareil ? (deja-vu.js)
  const r = st.get("cv:rd", {})[f] || 0;
  return (
    "zeni" === f ? (znAdm() ? [] : ZEN.m).concat(znLoc().filter((x) => !x.me)) : CV.D[f] ? CV.D[f].b : []
  ).filter((x) => x.t > r && !(x.w && r)).length; // x.w : le bonjour de Zeni a l'heure de chaque appareil, lu une fois suffit
}
const cvUnreadAll = () => Object.keys(CV.D).reduce((s, f) => s + cvUnread(f), cvUnread("zeni"));
function cvRead(f) {
  const m =
    "zeni" === f
      ? ZEN.m.concat(znLoc().filter((x) => !x.me)).sort((a, b) => a.t - b.t)
      : CV.D[f] && CV.D[f].b;
  if (!m || !m.length) return;
  const t = m[m.length - 1].t,
    r = Object.assign({}, st.get("cv:rd", {}));
  (r[f] || 0) < t && ((r[f] = t), st.set("cv:rd", r));
}
function cvUpd(f) {
  (SO.cv === f && socOn() && cvRead(f), socDot(), socRefresh(), SO.cv === f && cvScroll());
}
function cvScroll() {
  requestAnimationFrame(() => {
    const l = document.getElementById("cvl");
    l && (l.scrollTop = l.scrollHeight);
  });
}
async function cvSend(f, o) {
  if (!SO.uid) return !1;
  if ("zeni" !== f && cvBk(f))
    return ((SO.cvErr = "Tu as bloqué cet ami. Débloque-le pour lui écrire."), cvBot(), !1);
  if ("zeni" === f) {
    if (!window.__fb || !__fb.avPut)
      return ((SO.cvErr = "Disponible dans l’application Calmos, avec un compte."), cvBot(), !1);
    const A = znAdm() && "all" === znRt();
    A || ((o = Object.assign({}, o, { r: znRt() })), await znAvLoad());
    const m = (A ? ZEN.m : ZEN.av).concat([o]).slice(A ? -80 : -60);
    (A ? (ZEN.m = m) : (ZEN.av = m), socRefresh(), cvScroll());
    try {
      return (A ? await __fb.znPut(m) : await __fb.avPut(m, (st.get("soc:me", {}) || {}).name || ""), !0);
    } catch (e) {
      return ((SO.cvErr = (A ? "Message non envoyé. " : "Retour non envoyé. ") + scrWhy(e)), cvBot(), !1);
    }
  }
  cvWatch(f);
  try {
    await CV.ok[f];
  } catch (e) {}
  const d = CV.D[f] || (CV.D[f] = { a: [], b: [] }),
    m = d.a.concat([o]).slice(-60),
    der = Math.max(0, ...d.a.map((x) => +x.t || 0), ...d.b.map((x) => +x.t || 0)),
    t = +o.t || Date.now();
  /* cm[ami] = heure de mon dernier message, publiée avec mon profil ; après 7 jours de silence, tout de suite
     (l'ami ne suit peut-être plus cette discussion) */
  {
    const me = st.get("soc:me", null);
    me &&
      ((me.cm = Object.assign({}, me.cm, { [f]: t })),
      st.set("soc:me", me),
      Date.now() - der > 6048e5 && socLater());
  }
  cvAct(f, t);
  ((d.a = m), socRefresh(), cvScroll());
  try {
    const db = await scrDb();
    if (!db) throw 0;
    /* le nom de l'auteur voyage avec le dernier message : la fonction pushCv n'a plus à relire son profil */
    const nm = String((st.get("soc:me", {}) || {}).name || "").slice(0, 24),
      w = nm ? m.map((x, i) => (i === m.length - 1 ? Object.assign({}, x, { n: nm }) : x)) : m;
    return (await db.collection("cv").doc(cvId(f, SO.uid)).set({ m: w }), !0);
  } catch (e) {
    return ((SO.cvErr = "Message non envoyé. " + scrWhy(e)), cvBot(), !1);
  }
}
/* c = code de la table (air hockey, v1986) : « Jouer » sur l'invitation rejoint directement la partie.
   Départ depuis un salon (v2065) : pas d'invitation à ceux qui y sont déjà (__rmDeja, carcache/jeu.js). */
function socInv(f, g, c) {
  try {
    if (window.__rmDeja && window.__rmDeja(f, g)) return;
    f &&
      f !== SO.uid &&
      SOK.test(f) &&
      CVG[g] &&
      !CVX[g] &&
      cvSend(f, Object.assign({ t: Date.now(), k: "inv", g: g }, c && /^[a-z0-9]{4,24}$/.test(c) ? { c } : {}));
  } catch (e) {}
}
/* Réinviter (v2295, signalé : « il ne peut pas le réinviter »). INVR = heure du dernier envoi par jeu et par ami : 15 s entre deux.
   socReInv(jeu, ami, code) : touché par le joueur, avec un petit message. reInvB : bouton « Inviter » d'une partie en cours.
   invSiBesoin : « Jouer » sur une partie que l'ami n'a pas encore commencée, donc une invitation restée sans réponse. Elle repart,
   sauf si c'est lui qui vient de m'inviter. */
const INVR = {};
function socReInv(g, f, c) {
  const k = g + ":" + f;
  if (Date.now() - (INVR[k] || 0) < 15e3) return (gToast("Invitation déjà envoyée : laisse-lui un petit moment."), !1);
  INVR[k] = Date.now();
  socInv(f, g, c);
  gToast(T("Invitation envoyée à {n}", { n: cvNm(f) }));
  return !0;
}
/* HoHo : « Jouer » sur l'invitation entre dans la partie de f (v2295, avant : seulement le menu du jeu) */
function hohoRejoint(f) {
  let n = 0;
  unWatch(unGid([SO.uid, f])); // à deux, la table est connue d'avance ; à 3 ou 4, son profil la donne (publié après quelques secondes)
  const t = setInterval(() => {
    if ("hoho" !== cur || "room" === UN.scr || ++n > 90) return clearInterval(t);
    const g = ((SO.P[f] || {}).un || {}).g;
    g && unWatch(g);
    const m = unMine()
      .filter(([, x]) => x.h === f)
      .sort((x, y) => (+y[1].at || 0) - (+x[1].at || 0))[0];
    m && (clearInterval(t), act.unJoin(m[0]));
  }, 250);
}
const reInvB = (g, f) => `<button class="sb" data-a="reInv" data-v="${esc(g + ":" + f)}">${T("Inviter {n}", { n: esc(cvNm(f)) })}</button>`;
async function invSiBesoin(g, f) {
  const k = g + ":" + f;
  if (Date.now() - (INVR[k] || 0) < 15e3) return;
  cvWatch(f);
  try {
    await CV.ok[f]; // discussion lue : on sait qui a invité en dernier
  } catch (e) {}
  const L = cvMsgs(f).filter((x) => "inv" === x.k && x.g === g),
    x = L[L.length - 1];
  if (x && (x.me ? Date.now() - x.t < 15e3 : Date.now() - x.t < 9e5)) return;
  INVR[k] = Date.now();
  socInv(f, g);
  gToast(T("Invitation envoyée à {n}", { n: cvNm(f) }));
}
setTimeout(
  () =>
    (act.reInv = (v) => {
      const [g, f] = String(v).split(":");
      SOK.test(f || "") && socReInv(g, f);
    }),
  0,
);
const cvGoV = (x) => ("airhockey" === x.g && /^[a-z0-9]{4,24}$/.test(x.c || "") ? x.g + ":" + x.c : x.g);
function cvTime(t) {
  const d = new Date(t),
    n = new Date();
  return (
    (d.toDateString() === n.toDateString()
      ? ""
      : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) + " · ") +
    d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
  );
}
const cvTxt = (x, nm) =>
  "stk" === x.k
    ? "Sticker « " + (STK[x.s] ? STK[x.s].t || STK[x.s].l : "") + " »"
    : "inv" === x.k
      ? (x.me ? T("Tu as défié {n}", { n: nm }) : T("{n} te défie", { n: nm })) + " " + T(CVG[x.g])
      : x.x;
const cvFv = (f) => {
  const m = (st.get("soc:me", null) || {}).cf || {};
  return f in m ? m[f] > 0 : !!(st.get("cv:fav", {}) || {})[f];
};
function cvLive(g, f) {
  try {
    if (g === "scrabble") {
      typeof scrWatch === "function" && scrWatch(f);
      const e = SC.G[f];
      return !!e && !e.e;
    }
    if (g === "chess") {
      chWatch(f);
      const e = CH.G[f];
      return !!e && !chRes(e);
    }
    if (g === "draughts") {
      dmWatch(f);
      const e = DM.G[f];
      return !!e && !dmRes(e);
    }
  } catch (_) {}
  return !1;
}
function cvList(f) {
  const nm = cvNm(f),
    Z = "zeni" === f,
    M = cvMsgs(f),
    S = CV.seen[f] || (CV.seen[f] = new Map()),
    N = performance.now();
  let q = 0;
  const A = (x) => {
    const k = x.t + ":" + x.me;
    S.has(k) || S.set(k, N + 55 * Math.min(q++, 8));
    const el = N - S.get(k);
    return el > 650 ? "" : ` nw" style="--d:${Math.round(-el)}ms`;
  };
  return {
    k: M.map((x) => x.t + ":" + x.me).join(",") + "|" + (Z && SO.znTy ? 1 : 0) + "|" + M.length,
    h: M.length
      ? M.map((x) =>
          "bqt" === x.k && window.BQJ
            ? BQJ.message(x, A(x), cvTime(x.t))
            : "stk" === x.k
            ? `<div class="cvs${x.me ? " me" : ""}${A(x)}">${stkSvg(x.s)}<small>${cvTime(x.t)}</small></div>`
            : "inv" === x.k
              ? `<div class="cvi${x.me ? " me" : ""}${A(x)}"><span>🎲 ${esc(cvTxt(x, nm))}</span>${x.me ? ("ok" === CVD.etat(f, x) && cvLive(x.g, f) ? `<button class="sb buy" data-a="cvRes" data-v="${esc(x.g)}">Revenir à la partie</button>` : "") : CVX[x.g] ? `<small>${CVX[x.g]}</small>` : "ok" === CVD.etat(f, x) ? `<button class="sb buy" data-a="cvGo" data-v="${esc(cvGoV(x))}">Jouer</button>` : ""}<small>${cvTime(x.t)}</small></div>`
              : `<div class="cvm${x.me ? " me" : ""}${A(x)}">${x.r && ZNR[x.r] ? `<em class="cvrb">${ZNR[x.r].i} ${ZNR[x.r].n}</em>` : ""}<p>${esc(x.x)}</p>${!x.me && /Code\s*:\s*[A-Z0-9]{5}/.test(x.x || "") ? `<button class="sb buy" data-a="rmJoinMsg" data-v="${/Code\s*:\s*([A-Z0-9]{5})/.exec(x.x)[1]}">Rejoindre le salon</button>` : ""}${x.w ? '<button class="cvhelp" data-a="cvPn" data-v="help">J’ai besoin d’aide</button>' : ""}<small>${cvTime(x.t)}</small></div>`,
        ).join("") + (Z && SO.znTy ? '<div class="cvm cvty nw"><p><i></i><i></i><i></i></p></div>' : "")
      : Z
        ? '<p class="note cvn">Zeni te donnera ici des nouvelles de Calmos. Tu peux aussi lui envoyer ton avis.</p>'
        : '<p class="note cvn">Aucun message pour l’instant. Dis bonjour !</p>',
  };
}
function cvBot() {
  const b = document.getElementById("cvbt");
  if (!b || !SO.cv) return !1;
  b.innerHTML = cvBottom(SO.cv);
  return !0;
}
function cvBottom(f) {
  const Z = "zeni" === f;
  return `${SO.cvErr ? `<p class="note cve">${esc(SO.cvErr)}</p>` : ""}${(() => {
    const P = SO.cvPn || "",
      el = performance.now() - (SO.cvPt || 0),
      an = el < 520 ? ` style="--pd:${Math.round(-el)}ms"` : ' style="animation:none"',
      I = {
        crd: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="11" height="15" rx="2.2" transform="rotate(-10 9 12.5)"/><rect x="9" y="4" width="11" height="15" rx="2.2" fill="currentColor" fill-opacity=".25"/></svg>',
        def: '<svg viewBox="0 0 24 24"><path d="M5 19 15.5 8.5M15.5 8.5 17 4l3 3-4.5 1.5M8.5 15.5l-2-2M19 19 8.5 8.5M8.5 8.5 7 4 4 7l4.5 1.5M15.5 15.5l2-2"/></svg>',
        stk: '<svg viewBox="0 0 24 24"><path d="M4 5.5h16v11H10l-4.5 3.5v-3.5H4z"/><path d="M9 9.6v.4M15 9.6v.4M8.8 12.6c1.6 1.6 4.8 1.6 6.4 0"/></svg>',
        hlp: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.4"/><circle cx="12" cy="16.8" r=".9" fill="currentColor"/></svg>',
        msg: '<svg viewBox="0 0 24 24"><path d="M4 5.5h16v11H10l-4.5 3.5v-3.5H4z"/><circle cx="8.5" cy="11" r="1" fill="currentColor"/><circle cx="12" cy="11" r="1" fill="currentColor"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/></svg>',
      },
      B = (k, c, t) =>
        `<button class="cvbb ${c}${P === k ? " on" + (el < 520 ? " w" : "") : ""}" data-a="cvPn" data-v="${k}" aria-expanded="${P === k}"${t ? ` aria-label="${t}"` : ""}><i>${I[k]}</i>${t && k !== "stk" && k !== "msg" ? `<span>${t}</span>` : ""}</button>`;
    let pn = "";
    "msg" === P
      ? (pn = Z
          ? `<div class="cvpn cvzr"${an}><div class="cvrt">${Object.keys(ZNR)
              .filter((k) => "all" !== k || znAdm())
              .map(
                (k) =>
                  `<button class="cvrc${znRt() === k ? " on" : ""}" data-a="znR" data-v="${k}">${ZNR[k].i} ${ZNR[k].n}</button>`,
              )
              .join(
                "",
              )}</div><div class="cvf"><input class="ci" id="soc-cvin" type="text" maxlength="${Z ? 600 : 300}" autocomplete="off" placeholder="${Z ? (SO.sgn ? T("Que s’est-il passé avec {n} ?", { n: esc(SO.sgn.n) }) : ZNR[znRt()].p) : "Écris un message…"}" aria-label="Message" value="${esc(SO.cvIn || "")}" enterkeyhint="send"><button class="cvsend" data-a="cvSendB" aria-label="Envoyer"><svg viewBox="0 0 24 24"><path d="M4 12 20 4l-5 16-3-6.5z"/><path d="M12 13.5 20 4"/></svg></button></div></div>`
          : `<div class="cvpn cvf"${an}><input class="ci" id="soc-cvin" type="text" maxlength="${Z ? 600 : 300}" autocomplete="off" placeholder="${Z ? (SO.sgn ? T("Que s’est-il passé avec {n} ?", { n: esc(SO.sgn.n) }) : ZNR[znRt()].p) : "Écris un message…"}" aria-label="Message" value="${esc(SO.cvIn || "")}" enterkeyhint="send"><button class="cvsend" data-a="cvSendB" aria-label="Envoyer"><svg viewBox="0 0 24 24"><path d="M4 12 20 4l-5 16-3-6.5z"/><path d="M12 13.5 20 4"/></svg></button></div>`)
      : "def" === P
        ? (pn = `<div class="cvpn cvg"${an}>${[
            ["carcache", "Carcaché"],
            ["chess", "Échecs"],
            ["scrabble", "Motuiles"],
            ["draughts", "Dames"],
            ["hoho", "HoHo"],
            ["airhockey", "Air hockey"],
            ["billard", "Billard"],
          ]
            .map(([g, n], i) => {
              const s = ALL.find((e) => e.id === g);
              return `<button class="cvgb" style="--d:${i * 50}ms" data-a="cvPg" data-v="${g}:${esc(f)}"><i>${s ? gSv(s) : ""}</i><span>${n}</span></button>`;
            })
            .join("")}</div>`)
        : "help" === P
          ? (pn = `<div class="cvpn cvq"${an}>${ZNQ.map(([c, L], i) => `<div class="cvqc"><small>${c}</small>${L.map(([q], j) => `<button class="cvqb" data-a="znAsk" data-v="${i}:${j}">${q}</button>`).join("")}</div>`).join("")}</div>`)
          : "stk" === P
            ? (pn = `<div class="cvpn cvsk"${an}>${Object.keys(STK)
                .map(
                  (k, i) =>
                    `<button class="cvsb" style="--d:${i * 25}ms" data-a="stkSend" data-v="${k}" aria-label="Envoyer le sticker ${esc(STK[k].t || STK[k].l)}">${stkSvg(k)}</button>`,
                )
                .join("")}</div>`)
            : "crd" === P &&
              (pn = `<div class="cvpn cvsoon"${an}><b>Demande de cartes</b><span>Bientôt : demande des cartes à tes amis.</span></div>`);
    return (
      pn +
      `<div class="cvbar${Z ? " zn" : ""}${performance.now() - (SO.cvOt || 0) < 700 ? " in" : ""}">${Z ? `<button class="cvbb pu${"help" === P ? " on" + (el < 520 ? " w" : "") : ""}" data-a="cvPn" data-v="help" aria-expanded="${"help" === P}"><i>${I.hlp}</i><span>J’ai besoin d’aide</span></button><button class="cvbb bl2${"msg" === P ? " on" + (el < 520 ? " w" : "") : ""}" data-a="cvPn" data-v="msg" aria-expanded="${"msg" === P}"><i>${I.msg}</i><span>Envoyer un retour</span></button>` : `${B("crd", "or", "Demande de cartes")}${B("def", "pu", "Défier")}${B("stk", "bl", "Stickers")}${B("msg", "bl2", "Message")}`}</div>`
    );
  })()}`;
}
function cvBody(f) {
  const nm = cvNm(f),
    Z = "zeni" === f,
    M = cvMsgs(f),
    S = CV.seen[f] || (CV.seen[f] = new Map()),
    N = performance.now();
  let q = 0;
  const A = (x) => {
    const k = x.t + ":" + x.me;
    S.has(k) || S.set(k, N + 55 * Math.min(q++, 8));
    const el = N - S.get(k);
    return el > 650 ? "" : ` nw" style="--d:${Math.round(-el)}ms`;
  };
  const L = cvList(f);
  return `<section class="glass play soc-i cvw${performance.now() - (SO.cvOt || 0) < 500 ? " op" : ""}" data-f="${esc(f)}"><div class="cvh"><button class="back" data-a="cvBack">‹ Social</button>${Z ? "" : `<button class="cvpr" data-a="cvProf" data-v="${esc(f)}" aria-label="Voir le profil de ${esc(nm)}" style="all:unset;cursor:pointer;display:flex;align-items:center;gap:8px;min-width:0">`}${cvAv(f)}<b>${esc(nm)}</b>${Z ? "" : "</button>"}${Z ? '<small class="zns">L’équipe de Calmos</small>' : `<button class="cvfv${cvFv(f) ? " on" : ""}" data-a="cvFav" data-v="${esc(f)}" aria-pressed="${cvFv(f)}" aria-label="${cvFv(f) ? "Retirer des favoris" : "Mettre en favori"}">${cvFv(f) ? "★" : "☆"}</button>`}</div><div class="cvl" id="cvl" data-k="${esc(L.k)}">${L.h}</div><div class="cvbt" id="cvbt">${cvBottom(f)}</div></section>`;
}
function cvSec(r) {
  r = ["zeni"].concat(r);
  const L = r
    .filter((t) => cvMsgs(t).length)
    .map((t) => {
      const M = cvMsgs(t);
      return [t, M[M.length - 1]];
    })
    .sort((x, y) => cvFv(y[0]) - cvFv(x[0]) || y[1].t - x[1].t)
    .slice(0, 6);
  if (!L.length) return "";
  return `<h2 class="s">Discussions</h2><section class="glass play soc-i">${L.map(([t, x]) => {
    const nm = cvNm(t),
      u = cvUnread(t);
    return `<div class="fr-i"><button class="fr-o" data-a="cvOpen" data-v="${esc(t)}">${cvAv(t)}<span class="fr-t"><b>${cvFv(t) ? "★ " : ""}${esc(nm)}</b><small${u ? ' class="scgo"' : ""}>${x.me && "inv" !== x.k ? "Toi : " : ""}${esc(cvTxt(x, nm).slice(0, 60))}</small></span></button><div class="fr-b">${u ? `<span class="cvu">${u}</span>` : ""}<button class="sb${u ? " buy" : ""}" data-a="cvOpen" data-v="${esc(t)}">Ouvrir</button></div></div>`;
  }).join("")}</section>`;
}
