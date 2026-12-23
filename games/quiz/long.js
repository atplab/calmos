/* Qui veut gagner des bulles ? (mode long du quiz, maquettes validées « 1. accueil » à « 7. victoire »).
   15 questions de plus en plus dures sur le plateau de La Grande Bulle : 1 à 5 faciles (quiz normal, QZ),
   6 à 10 moyennes (QZN + QZL niveau 1), 11 à 15 difficiles (QZL niveau 2, propres au mode).
   Paliers aux questions 5 et 10 (son « vrai choix », 22 déc.) : on repart avec ses bulles (10 ou 40) ou on continue ;
   une erreur aux questions 1 à 10 donne 0, aux questions 11 à 15 elle ramène aux 10 bulles du premier palier. Trois jokers une fois par partie : 50/50, Demander à Zeni, Changer de question.
   Chaque réponse passe par « C’est ton dernier mot ? ». On peut repartir quand on veut avec ses bulles.
   Bulles (gains du quiz doublés) versées à la fin de la partie ; pas de bulles de temps.
   La partie en cours est gardée (st « qzl:p ») : on la reprend telle quelle, sans pouvoir retirer une question.
   Entrée : grand écran doré du salon (act.qzlOuvre) ; pQuiz passe la main à pQuizLong quand st « qz:mode » = « long ». */
const QZLG = [2, 4, 6, 8, 10, 14, 18, 24, 30, 40, 50, 60, 80, 120, 200];
const qzlNiv = (i) => (i < 5 ? 0 : i < 10 ? 1 : 2);
const qzlPoche = (i) => (i > 0 ? QZLG[i - 1] : 0);
const qzlPalier = (i) => (i >= 10 ? QZLG[4] : 0);
function qzlIds(niv) {
  if (niv === 0) return QZ.map((_, i) => "q" + i);
  const L = [];
  QZL.forEach((q, i) => q && q[1] === niv && L.push("l" + i));
  niv === 1 && QZN.forEach((q, i) => q && !QZSAISON.includes(q[0]) && L.push("n" + i));
  return L;
}
const qzlAt = (id) => {
  if (id[0] !== "l") return qzAt(id);
  const q = QZL[+id.slice(1)];
  return q && [q[2], q[3], q[4], ""];
};
/* pioche par niveau : chaque question une fois avant de revoir la même */
function qzlTire(niv, sauf) {
  /* artifact Calmos : seulement les questions de l’échantillon de voix (celles du bon niveau s’il y en a assez) */
  const P0 = typeof QZV === "object" && QZV.pool();
  if (P0 && P0.length) {
    const lib = P0.filter((id) => !sauf.includes(id) && qzlAt(id)),
      bon = lib.filter((id) => qzlIds(niv).includes(id)),
      L = bon.length ? bon : lib;
    if (L.length) return L[Math.floor(Math.random() * L.length)];
  }
  const ids = qzlIds(niv),
    k = "qzl:d" + niv,
    neuf = () => ({ n: ids.length, i: 0, o: sh(ids.slice()) });
  let t = st.get(k, null);
  if (!t || !Array.isArray(t.o) || !Number.isInteger(t.i) || t.i < 0) t = neuf();
  /* questions ajoutées ou retirées depuis : les nouvelles se mêlent à celles qui restent à jouer, les déjà jouées ne reviennent pas avant */
  if (t.n !== ids.length) {
    const la = new Set(t.o),
      faites = t.o.slice(0, t.i).filter((x) => ids.includes(x)),
      reste = [...t.o.slice(t.i).filter((x) => ids.includes(x)), ...ids.filter((x) => !la.has(x))];
    t = { n: ids.length, i: faites.length, o: [...faites, ...sh(reste)] };
  }
  for (let g = 0; g < ids.length * 2; g++) {
    if (t.i >= t.o.length) t = neuf();
    const id = t.o[t.i++];
    if (ids.includes(id) && !sauf.includes(id) && qzlAt(id)) return st.set(k, t), id;
  }
  return st.set(k, t), ids[0];
}
const qzlOuvre = () => {
  st.set("qz:mode", "long");
  start("quiz", !1, 0);
};
function pQuizLong() {
  const BU = '<span class="qzl-bu" aria-hidden="true">🫧</span>';
  const ICO_CH =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 8a7.5 7.5 0 0 0-13-1.5M5 16a7.5 7.5 0 0 0 13 1.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5.5 3v4h4M18.5 21v-4h-4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let P = st.get("qzl:p", null),
    ecranA = "acc",
    rv = 4,
    dernier = -1,
    tRv = 0,
    qc = 0;
  const ok = (p) => p && Array.isArray(p.ids) && p.ids.length === 15 && Number.isInteger(p.i) && p.i >= 0 && p.i < 15 && p.ids.every((x) => typeof x === "string" && qzlAt(x));
  if (!ok(P) || P.e === "fin") ((P = null), st.set("qzl:p", null));
  const garde = () => P && st.set("qzl:p", P);
  const S = () => qzlAt(P.ids[P.i]);
  const nouvelle = () => {
    const ids = [];
    for (let i = 0; i < 15; i++) ids.push(qzlTire(qzlNiv(i), ids));
    P = { ids, i: 0, o: sh([0, 1, 2, 3]), j: [0, 0, 0], c: [], z: null, ch: -1, e: "q" };
    garde();
  };
  /* ---------- morceaux d’écran ---------- */
  const bande = () => {
    const pts = QZLG.map((_, k) => {
      const c = k < P.i || (k === P.i && P.e === "r" && P.ok) ? " f" : k === P.i ? " c" : "";
      return `<i class="${(c + (k === 4 || k === 9 ? " p" : "") + (k === 14 ? " d" : "")).trim()}">${k === P.i && c === " c" ? k + 1 : ""}</i>`;
    }).join("");
    return `<div class="qzl-bande"><div class="qzl-pts" aria-hidden="true">${pts}</div><div class="qzl-bt"><span>${T("Question {n} sur 15", { n: P.i + 1 })}</span><span>${T("pour")} <b>${QZLG[P.i]}</b> ${BU}</span></div></div>`;
  };
  const reps = () => {
    const s = S(),
      fait = P.e === "r";
    return P.o
      .map((v, k) => {
        if (P.c.includes(k)) return `<button class="qz-b qzl-off" disabled aria-hidden="true"><i>${"ABCD"[k]}</i><span class="x-tx"></span></button>`;
        if (k >= rv) return `<button class="qz-b qzl-cache" data-a="qlRv" aria-label="${T("Voir les réponses")}"><i>${"ABCD"[k]}</i><span class="x-tx"></span></button>`;
        const cl = (fait ? (v === 0 ? " ok" : k === P.ch ? " no" : " dim") : k === P.ch ? " or" : "") + (k === dernier ? " neuf" : "");
        return `<button class="qz-b qzl-vu${cl}" data-a="qa" data-v="${k}"${fait ? " disabled" : ""}><i>${"ABCD"[k]}</i><span class="x-tx">${qzFr(s[1][v])}</span></button>`;
      })
      .join("");
  };
  const zeniMini = () => `<span class="qzl-zm">${QZP.zeni("ask")}<b>?</b></span>`;
  const jokers = () => {
    const off = P.e !== "q" || P.ch >= 0;
    const jk = (n, ic, nom) =>
      `<button class="qzl-jk${P.j[n] ? " pris" : ""}" data-a="qlJ" data-v="${n}"${P.j[n] || off ? " disabled" : ""} aria-label="${T(nom)}${P.j[n] ? " : " + T("déjà utilisé") : ""}"><span class="r">${ic}</span><small>${T(nom)}</small></button>`;
    return `<div class="qzl-j">${jk(0, "<b>50:50</b>", "50 / 50")}${jk(1, zeniMini(), "Demander à Zeni")}${jk(2, ICO_CH, "Changer")}</div>`;
  };
  const dernierMot = () =>
    qc
      ? `<div class="qzl-dm" role="group"><span><b>${T("Tu repars avec {n} bulles ?", { n: qzlPoche(P.i) })}</b><small>${T("La partie s’arrête ici")}</small></span><button class="qzl-non" data-a="qlNon">${T("Non")}</button><button class="qzl-oui" data-a="qlPartOui">${T("Oui !")}</button></div>`
      : `<div class="qzl-dm" role="group"><span><b>${T("C’est ton dernier mot ?")}</b><small>${T("Zeni dévoile ensuite")}</small></span><button class="qzl-non" data-a="qlNon">${T("Non")}</button><button class="qzl-oui" data-a="qlOui">${T("Oui !")}</button></div>`;
  const avis = () => {
    if (!P.z || P.e !== "q") return "";
    const L = "ABCD"[P.z.v],
      t = P.z.p >= 80 ? T("Je suis presque sûr : c’est la {l} !", { l: L }) : P.z.p >= 60 ? T("Hmm… je pencherais pour la {l}, mais je ne suis pas tout à fait sûr.", { l: L }) : T("Aucune idée… peut-être la {l} ?", { l: L });
    return `<div class="qzl-avis" role="status"><p>${t}</p><span>${T("Sûr à")} <b>${P.z.p} %</b><i><u style="width:${P.z.p}%"></u></i></span></div>`;
  };
  const CHEV = QZP.chev;
  const ecranQ = () => {
    const s = S(),
      fait = P.e === "r",
      etat = fait ? (P.ok ? "ok" : "no") : "ask",
      arc = (fait ? (P.ok ? T("Bonne réponse !") : T("Oh non…")) : T("{n} bulles en jeu", { n: QZLG[P.i] })).toUpperCase();
    const res = fait
      ? `<div class="x-res qz-fb${P.ok ? "" : " rate"}" role="status" aria-live="polite"><span class="x-tx"><b>${P.ok ? qzFr(s[1][0]) : T("La bonne réponse : {r}", { r: qzFr(s[1][0]) })}</b>${s[2] ? qzFr(s[2]) : ""}</span></div><button class="re x-sv x-sv0 qz-next" data-a="qlSuite"><span>${T("Suivant")}</span>${CHEV}</button>`
      : `<p class="qz-q"><span class="x-tx">${qzFr(s[0])}</span></p>`;
    const bas = fait ? `<div class="qzl-j qzl-vide"></div>` : P.ch >= 0 || qc ? dernierMot() : jokers();
    return `${bande()}${QZP.bulle(etat, arc)}${avis()}<div class="x-dit">${res}</div><div class="x-sp"></div><div class="x-rep qz-ch" role="group" aria-label="${T("Réponses")}">${reps()}</div>${bas}`;
  };
  /* réglage de la voix de Zeni (games/quiz/voix-long.js) : affiché seulement quand une voix de cette langue est en ligne */
  let voixVue = 0;
  /* toujours affiché ; sans voix en ligne, il dit pourquoi */
  const voixLigne = () =>
    voixVue === 1
      ? `<button class="qzl-voix" data-a="qlVoix"><span><i aria-hidden="true">${QZV.choix() ? "🔊" : "🔇"}</i>${T("Voix de Zeni")}</span><b>${QZV.choix() ? `${T(QZV.nom())} <i class="qzl-g" role="img" aria-label="${QZV.genre()[1]}">${QZV.genre()[0]}</i>` : T("Coupée")}</b></button>`
      : `<button class="qzl-voix" disabled><span><i aria-hidden="true">🔇</i>${T("Voix de Zeni")}</span><b class="qzl-vx">${voixVue === 2 ? T("Pas encore en ligne") : T("Recherche…")}</b></button>`;
  /* télécharger la voix choisie (jouer sans internet) : seulement quand le joueur touche */
  const dlLigne = () => {
    if (voixVue !== 1 || !QZV.choix()) return "";
    const E = QZV.etatDl();
    const l = (t, b) => `<div class="qzl-dl"><span>${t}</span>${b || ""}</div>`;
    if (E.echant) return l(T("Dans cette page d’essai, la voix ne se télécharge pas."));
    if (E.ici) return l(T("Téléchargement… {p} %", { p: E.n ? Math.floor((E.f * 100) / E.n) : 0 }), `<button data-a="qlDlStop">${T("Annuler")}</button>`);
    if (E.fait) return l(`✓ ${T("Téléchargée : elle marche sans internet")}`, `<button data-a="qlDlRet">${T("Retirer")}</button>`);
    const err = E.err === "place" ? T("Pas assez de place sur le téléphone.") : E.err ? T("Arrêté. Touche pour reprendre.") : T("Pour l’entendre sans internet");
    return l(err, `<button data-a="qlDl"${E.en ? " disabled" : ""}>⬇ ${T("Télécharger ({n} Mo)", { n: E.mo })}</button>`);
  };
  let tDl = 0;
  const majDl = () => {
    if (tDl) return;
    tDl = setTimeout(() => {
      tDl = 0;
      ecranA === "acc" && $(".qzp.qzl") && montrer(1);
    }, 400);
  };
  QZV.enLigne().then(() => {
    voixVue = QZV.ici() ? 1 : 2;
    ecranA === "acc" && $(".qzp.qzl") && montrer(1);
  });
  const ecranAcc = () => {
    const bq = +st.get("qzl:bq", 0) || 0,
      bb = +st.get("qzl:bb", 0) || 0;
    const li = (n, t) => `<li><b>${n}</b><span>${t}</span></li>`;
    return `${qzModes("l")}${QZP.bulle("ask", T("Qui veut gagner").toUpperCase())}<div class="x-dit qzl-grand qzl-regles"><div class="qzl-acc"><h2>${T("Qui veut gagner des bulles ?")}</h2><ul>${li(15, T("questions, de plus en plus dures"))}${li(2, T("paliers, aux questions 5 et 10"))}${li(3, T("jokers, une fois par partie"))}${li(BU, T("Au palier, repars avec tes bulles ou risque-les"))}</ul></div></div>${voixLigne()}${dlLigne()}<div class="x-sp"></div><div class="qzl-accb"><button class="re x-sv x-sv0 qzl-go" data-a="qlGo"><span>${P ? T("Reprendre : question {n}", { n: P.i + 1 }) : T("Commencer")}</span>${CHEV}</button>${bq ? `<p class="qzl-best">${T("Ton meilleur : {q} sur 15, {b} bulles", { q: bq, b: bb })}</p>` : ""}</div>`;
  };
  const ecranEch = () => {
    const rows = QZLG.map((g, k) => {
      const cl = k < P.i ? "f" : k === P.i ? "c" : "";
      return `<li class="${cl}${k === 4 || k === 9 ? " p" : ""}"><b>${k + 1}</b><span>${k < P.i ? "✓" : ""}${k === P.i ? T("prochaine question") : k === 4 || k === 9 ? T("palier") : ""}</span><em>${g} <i class="qzl-bu" aria-hidden="true">🫧</i></em></li>`;
    })
      .reverse()
      .join("");
    return `<div class="qzl-ech-h"><div class="qzl-mini">${QZP.bulle("ok", T("Bravo").toUpperCase())}</div><div><b class="v">${T("Bonne réponse !")}</b><span>${T("Tu as maintenant")} <b>${qzlPoche(P.i)}</b> ${BU} ${T("en poche")}${P.i === 5 ? `<br><small>${T("Palier : repars avec ces bulles, ou continue. Une erreur avant la question 11 et tu n’as rien.")}</small>` : P.i === 10 ? `<br><small>${T("Palier : repars avec ces bulles, ou continue. Une erreur ensuite et tu repars avec 10.")}</small>` : ""}</span></div></div><ol class="qzl-ech">${rows}</ol><div class="qzl-ech-b"><button class="re x-sv x-sv0 qzl-go" data-a="qlSuite"><span>${T("Question {n} pour {g}", { n: P.i + 1, g: QZLG[P.i] })} ${BU}</span>${CHEV}</button><button class="qzl-rep2" data-a="qlPars">${T("Repartir avec {n}", { n: qzlPoche(P.i) })} ${BU}</button></div>`;
  };
  const ecranFin = () => {
    const F = P.fin,
      s = qzlAt(P.ids[P.i]),
      bonne = "ABCD"[P.o.indexOf(0)] + ", " + qzFr(s[1][0]);
    const etat = F.t === "perdu" ? "no" : "ok",
      arc = (F.t === "perdu" ? T("Oh non…") : F.t === "gagne" ? T("Bulle d’or !") : T("Bien joué !")).toUpperCase();
    const txt =
      F.t === "gagne"
        ? `<b class="v">${T("Tu as gagné la grande cagnotte !")}</b>`
        : F.t === "parti"
          ? `<b class="v">${T("Tu repars avec tes bulles !")}</b>${F.q ? T("La bonne réponse était {r}.", { r: bonne }) : ""}`
          : `<b>${T("Pas cette fois !")}</b>${T("La bonne réponse était {r}.", { r: bonne })} ${F.g ? T("Tu gardes les bulles du premier palier :") : T("Tu repars sans bulles cette fois.")}`;
    return `${bande()}${QZP.bulle(etat, arc)}<div class="x-dit qzl-grand"><div class="x-res qzl-fin${F.t === "perdu" ? " rate" : ""}" role="status" aria-live="polite"><span class="x-tx">${txt}<span class="qzl-gros">${F.g} ${BU}</span>${F.t === "gagne" ? `<small>${T("La foule de Zeni est en délire.")}</small>` : ""}</span></div></div><div class="x-sp"></div><div class="qzl-finb"><button class="re x-sv x-sv0 qzl-go" data-a="qlRejoue"><span>${T("Rejouer")}</span>${CHEV}</button><div><button class="qzl-b2" data-a="pick">${T("Changer de quiz")}</button><button class="qzl-b2" data-a="tab" data-v="games">${T("Accueil")}</button></div></div>`;
  };
  /* ---------- affichage ---------- */
  const montrer = (dejaVu) => {
    const sec = $(".play.pg-quiz");
    if (!sec) return;
    const html = ecranA === "acc" ? ecranAcc() : ecranA === "ech" ? ecranEch() : ecranA === "fin" ? ecranFin() : ecranQ();
    const p = QZP.monte(sec, null, html);
    p.classList.add("qzl");
    p.dataset.ecran = ecranA;
    const tl = $(".top .tl");
    tl && ((tl.textContent = T("Qui veut gagner des bulles ?")), tl.classList.add("qzl-tl"));
    const ch = $(".top .chip");
    ch && (ch.textContent = "🫧 " + FLX());
    if (!dejaVu) window.scrollTo(0, 0);
    const fs = ecranA === "q" ? (P.e === "r" ? ".qz-next" : P.ch >= 0 || qc ? ".qzl-oui" : "") : ".qzl-go",
      f = fs && $(fs);
    f && f.focus({ preventScroll: !0 });
  };
  const majRep = () => {
    const r = $(".qzp .x-rep");
    r && (r.innerHTML = reps());
    document.querySelectorAll(".qzp .x-rep .x-tx").forEach((e) => QZP.ajuste(e, 11));
  };
  /* les réponses apparaissent une à une, comme à la télé ; toucher une case vide les montre toutes */
  const devoile = (tout) => {
    clearTimeout(tRv);
    if (tout) rv = 4;
    else if (rv < 4) rv++;
    dernier = tout ? -1 : rv - 1;
    majRep();
    dernier = -1;
    rv < 4 && (tRv = setTimeout(() => devoile(), 900));
  };
  /* nouvelle question : Zeni la lit, puis chaque réponse apparaît quand il la lit ;
     sans voix (coupée, pas encore en ligne, pas de réseau), les réponses arrivent seules une à une */
  const nouvelleQuestion = () => {
    rv = 0;
    qc = 0;
    montrer();
    try {
      sfx(660, 0.08);
    } catch (e) {}
    const id = P.ids[P.i],
      ici = () => P && P.ids[P.i] === id && P.e === "q" && ecranA === "q",
      seul = () => (clearTimeout(tRv), (tRv = setTimeout(() => devoile(), 1300)));
    QZV.prepare(P.ids.slice(P.i + 1, P.i + 3));
    if (!QZV.active()) return seul();
    QZV.lire(id, P.o.slice(), (k) => {
      if (!ici() || k < rv) return;
      rv = k + 1;
      dernier = k;
      majRep();
      dernier = -1;
    }).then((tout) => ici() && rv < 4 && !tout && seul());
  };
  const record = (bonnes, g) => {
    const bq = +st.get("qzl:bq", 0) || 0,
      bb = +st.get("qzl:bb", 0) || 0;
    (bonnes > bq || (bonnes === bq && g > bb)) && (st.set("qzl:bq", bonnes), st.set("qzl:bb", g));
  };
  /* fin de partie : les bulles sont versées tout de suite (rien à perdre en quittant l’appli) */
  const finir = (t, g, bonnes) => {
    P.fin = { t, g, q: ecranA === "q" };
    g > 0 && ((fl += g), st.set("fl", fl), styGain(g));
    record(bonnes, g);
    st.set("qzl:p", null);
    st.set("last", { g: "quiz", daily: !1, lv: 0, date: today, done: 0 });
  };
  const allerFin = () => {
    ecranA = "fin";
    montrer();
    const gagne = P.fin.t === "gagne";
    QZP.reponse(P.fin.t !== "perdu");
    if (gagne || P.fin.t === "parti") {
      "object" == typeof qzMu && qzMu.fin();
      [523, 659, 784, 1047].forEach((e, t) => setTimeout(() => sfx(e, 0.5), 150 * t));
      vib([30, 60, 30]);
    }
  };
  /* ---------- départ ---------- */
  "object" == typeof qzMu && (qzMu.lv = 0);
  snap = null;
  frame("");
  if (P && P.e === "r") ecranA = "q";
  else if (P && P.e === "ech") ecranA = "ech";
  montrer();
  Object.assign(act, {
    qlGo: () => {
      if (ecranA !== "acc") return;
      const neuf = !P;
      neuf && nouvelle();
      ecranA = P.e === "ech" ? "ech" : "q";
      if (neuf) return nouvelleQuestion();
      rv = 4;
      montrer();
    },
    qlRv: () => ecranA === "q" && P.e === "q" && (QZV.stop(), devoile(!0)),
    qlVoix: () => {
      if (ecranA !== "acc") return;
      const n = QZV.suivante();
      montrer(1);
      n !== "off" && QZV.phrase("x-moi");
    },
    qlDl: () => ecranA === "acc" && QZV.telecharger(majDl),
    qlDlStop: () => QZV.arreteDl(),
    qlDlRet: () => ecranA === "acc" && QZV.retirer().then(() => montrer(1)),
    qa: (v) => {
      if (ecranA !== "q" || P.e !== "q" || qc) return;
      const k = +v;
      if (!(k >= 0 && k < 4) || k >= rv || P.c.includes(k)) return;
      P.ch = P.ch === k ? -1 : k;
      garde();
      if (rv < 4) (clearTimeout(tRv), (rv = 4));
      P.ch >= 0 ? QZV.phrase("x-dm") : QZV.stop();
      try {
        sfx(520, 0.06);
      } catch (e) {}
      montrer(1);
    },
    qlNon: () => {
      if (ecranA !== "q" || P.e !== "q") return;
      ((P.ch = -1), (qc = 0), garde(), montrer(1));
    },
    qlOui: () => {
      if (ecranA !== "q" || P.e !== "q" || P.ch < 0) return;
      clearTimeout(tRv);
      rv = 4;
      P.ok = P.o[P.ch] === 0;
      QZV.phrase(!P.ok ? "x-no" : P.i === 14 ? "x-gagne" : "x-ok");
      P.e = "r";
      P.z = null;
      if (!P.ok) finir("perdu", qzlPalier(P.i), P.i);
      else if (P.i === 14) finir("gagne", QZLG[14], 15);
      else garde();
      montrer(1);
      QZP.reponse(P.ok);
      const mu = "object" == typeof qzMu && qzMu.rep(P.ok);
      if (P.ok) (mu || [523, 659, 784].forEach((e, t) => setTimeout(() => sfx(e, 0.5), 130 * t)), vib([20, 40, 20]));
      else (mu || (sfx(262, 0.35), setTimeout(() => sfx(196, 0.5), 180)), vib(60));
    },
    qlSuite: () => {
      if (ecranA === "q" && P.e === "r") {
        if (P.fin) return allerFin();
        /* l’échelle (et le choix de repartir) seulement après un palier : questions 5 et 10 */
        const palier = P.i === 4 || P.i === 9;
        P.i++;
        P.e = palier ? "ech" : "q";
        Object.assign(P, { o: sh([0, 1, 2, 3]), c: [], z: null, ch: -1, ok: !1 });
        garde();
        QZP.suivant();
        if (!palier) return (ecranA = "q"), nouvelleQuestion();
        ecranA = "ech";
        return montrer();
      }
      if (ecranA === "ech") {
        P.e = "q";
        garde();
        ecranA = "q";
        nouvelleQuestion();
      }
    },
    qlPars: () => {
      if (!P || P.fin) return;
      if (ecranA === "ech") {
        P.ch = -1;
        finir("parti", qzlPoche(P.i), P.i);
        allerFin();
        return QZV.phrase("x-parti");
      }
      if (ecranA !== "q" || P.e !== "q") return;
      if (!qzlPoche(P.i)) return;
      QZV.stop();
      ((qc = 1), (P.ch = -1), (rv = 4), montrer(1));
    },
    qlPartOui: () => {
      if (ecranA !== "q" || P.e !== "q" || !qc) return;
      clearTimeout(tRv);
      qc = 0;
      finir("parti", qzlPoche(P.i), P.i);
      allerFin();
      QZV.phrase("x-parti");
    },
    qlJ: (v) => {
      const n = +v;
      if (ecranA !== "q" || P.e !== "q" || P.ch >= 0 || qc || P.j[n]) return;
      P.j[n] = 1;
      QZV.stop();
      try {
        sfx(880, 0.08);
      } catch (e) {}
      if (n === 0) {
        /* 50/50 : deux mauvaises réponses s’en vont (jamais celle que Zeni a conseillée, si elle est fausse) */
        rv = 4;
        clearTimeout(tRv);
        const m = [0, 1, 2, 3].filter((k) => P.o[k] !== 0 && !(P.z && P.z.v === k));
        P.c = sh(m).slice(0, 2);
      } else if (n === 1) {
        /* Zeni donne son avis : souvent juste au début, de moins en moins sûr ensuite */
        rv = 4;
        clearTimeout(tRv);
        const niv = qzlNiv(P.i),
          bon = P.o.indexOf(0),
          juste = Math.random() < [0.92, 0.75, 0.58][niv],
          autres = [0, 1, 2, 3].filter((k) => k !== bon && !P.c.includes(k)),
          v2 = juste || !autres.length ? bon : autres[Math.floor(Math.random() * autres.length)],
          p = juste ? [[75, 95], [60, 85], [45, 75]][niv] : [35, 60];
        P.z = { v: v2, p: Math.round(p[0] + Math.random() * (p[1] - p[0])) };
      } else {
        /* Changer de question : une autre du même niveau */
        P.ids[P.i] = qzlTire(qzlNiv(P.i), P.ids);
        Object.assign(P, { o: sh([0, 1, 2, 3]), c: [], z: null });
        garde();
        return nouvelleQuestion();
      }
      garde();
      montrer(1);
    },
    qlRejoue: () => {
      if (ecranA !== "fin") return;
      P = null;
      QZP.suivant();
      nouvelle();
      ecranA = "q";
      nouvelleQuestion();
    },
  });
  act.qn = act.qzRe = () => {};
  /* tutoriel (games/quiz/tuto.js) */
  window.QZLTU = () => ({ ecran: ecranA, e: P && P.e, rv, ch: P ? P.ch : -1, bon: P ? P.o.indexOf(0) : -1, perdu: !!(P && P.fin && P.fin.t !== "gagne" && ecranA !== "q") || !!(P && P.e === "r" && !P.ok) });
}
