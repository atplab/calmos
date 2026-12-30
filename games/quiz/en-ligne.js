/* À vos bulles ! (quiz en ligne, 2 à 8 joueurs ; maquettes validées « 1. onglet » à « 8. podium »).
   La salle est le salon commun de l'app (rm/<CODE>, games/carcache/jeu.js, jeu « avb ») : même code à 5 caractères, mêmes boutons.
   Quand l'hôte lance, rmGo2 appelle AVB.depart(salon). L'hôte est relié à chaque joueur par un lien direct (AHNET, reseau.js de
   l'air hockey, o.libre) ; un joueur dont le lien direct ne passe pas joue par Firestore, lui seul (ahr/<code>r/p/h et p/g) :
   mêmes règles Firestore que l'air hockey, rien à publier.
   L'hôte fait foi : il envoie les 25 questions (identifiants), reçoit les réponses { i, c, ms } et renvoie un résultat « R » par question.
   Chaque téléphone mesure son propre temps de réponse, l'hôte refuse un temps trop beau pour être vrai.
   Messages : invité → hôte { t:"salut" } { t:"r", i, c, ms } ; hôte → invités { t:"x" } état complet, { t:"R" } résultat,
   { t:"v" } qui a répondu, { t:"fin" } l'hôte part. */
const AVB = (() => {
  const NQ = 25, // questions
    LECT = 3000, // lecture, sans les réponses
    DUR = 20000, // temps pour répondre
    GRACE = 1500, // l'hôte attend encore un peu les réponses en route
    REV = 5500, // la réponse et l'explication
    PAUSE = 9000, // classement complet
    PAS = 5, // toutes les 5 questions
    PRIME = [30, 20, 10],
    MAXJ = 8;
  const q1 = (s) => document.querySelector(s);
  const nf = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, Langue.code === "en" ? "," : "\u202f");
  const PLACES = ["1re place", "2e place", "3e place", "4e place", "5e place", "6e place", "7e place", "8e place"];
  const place = (k) => T(PLACES[k] || PLACES[7]);
  const son = (f, d) => {
    try {
      sfx(f, d);
    } catch (e) {}
  };
  let G = null; // partie en cours

  /* ---------- questions ---------- */
  const niveau = (id) => (id[0] === "d" ? (QZD[+id.slice(1)] || [])[3] - 1 || 0 : id[0] === "n" ? 1 : 0);
  const themes = () => ["tout", ...QZFAM.map((f) => "f:" + f[0])].filter((c) => qzSelOk(c) && qzIds(c).length >= NQ);
  const themeOk = (c) => (themes().includes(c) ? c : "tout");
  const signature = () => [QZ.length, QZN.length, QZD.length, QZX.length].join(".");
  /* 25 questions du thème, jamais vues récemment dans ce mode si possible, de plus en plus dures */
  function tirage(c) {
    const vus = st.get("avb:vu", []),
      tous = sh(qzIds(themeOk(c)).filter((id) => qzAt(id)));
    let ids = tous.filter((x) => !vus.includes(x));
    if (ids.length < NQ) ids = ids.concat(tous.filter((x) => vus.includes(x)));
    let L;
    if (themeOk(c) === "tout") {
      const f = ids.filter((x) => niveau(x) === 0).slice(0, 10);
      L = f.concat(ids.filter((x) => niveau(x) > 0).slice(0, NQ - f.length));
      L.length < NQ && (L = L.concat(ids.filter((x) => !L.includes(x)).slice(0, NQ - L.length)));
    } else L = ids.slice(0, NQ);
    st.set("avb:vu", [...L, ...vus.filter((x) => !L.includes(x))].slice(0, 300));
    return L.map((id) => [id, niveau(id)])
      .sort((a, b) => a[1] - b[1])
      .map((x) => x[0]);
  }

  /* ---------- Zeni des joueurs ---------- */
  const hache = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const ZENIS = QZP.zenis;
  /* un Zeni différent par joueur : son choix s'il est libre, sinon un autre toujours pareil pour tout le monde ;
     « j… » = le Zeni qu'il a créé (ZJ.pid), toujours accepté, même si deux joueurs ont le même */
  function zenisDe(ps) {
    const pris = [];
    return ps.map((p) => {
      let z = ZJ.lire(p.z) || (ZENIS.includes(p.z) && !pris.includes(p.z)) ? p.z : "";
      for (let k = hache(p.u); !z; k++) {
        const x = ZENIS[k % ZENIS.length];
        pris.includes(x) || ps.some((o) => o.z === x) || ZIA.L.some((l) => l[1] === x) || (z = x); // les têtes de zeni-ia.js sont réservées
      }
      pris.push(z);
      return z;
    });
  }
  const zeni = (z, cl, sans) => `<span class="avb-z${cl ? " " + cl : ""}" aria-hidden="true">${QZP.seul(z, sans)}</span>`;
  const DEFS = () => `<svg class="avb-defs" width="0" height="0" aria-hidden="true"><defs>${QZP.defs}</defs></svg>`;

  /* ---------- écran ---------- */
  const TITRE = () => T("À vos bulles !");
  function poser(html, o) {
    o = o || {};
    let p = q1(".qzp.avb");
    if (!p) {
      cur = "avb";
      playing = !1;
      snap = null;
      nv("games");
      try {
        theme("quiz");
      } catch (e) {}
      const nb = $("#nav");
      nb && (nb.hidden = !0);
      app.innerHTML = `<div class="top stk"><button class="back" data-a="avbQuit">‹ ${T("Quitter")}</button><span class="tl"></span><div class="chip"></div></div><section class="glass play pg-quiz" aria-label="${TITRE()}"><div class="qzp avb"><div class="qzp-fond" aria-hidden="true"><div class="bokeh"></div><div class="led"></div></div>${DEFS()}<div class="qzp-dyn"></div><div class="avb-banc"></div><div class="qzp-conf"></div></div></section>`;
      p = q1(".qzp.avb");
    }
    p.dataset.ecran = o.ecran || "";
    p.querySelector(".qzp-dyn").innerHTML = html;
    const chip = q1("#app .top .chip");
    chip && (chip.innerHTML = o.bulles ? "🫧 " + FLX() : `<span class="avb-et" aria-hidden="true">★</span> ${nf(G ? G.p[G.moi] || 0 : 0)}`);
    const tl = q1("#app .top .tl");
    tl && (tl.textContent = o.titre || "");
    p.querySelectorAll(".x-dit .qz-q,.x-dit .x-res,.x-rep .x-tx").forEach((e) => QZP.ajuste(e, 11));
    o.garde || window.scrollTo(0, 0);
    return p;
  }
  /* le banc : chaque joueur est un Zeni ; coche = a répondu, « jo » = bonne réponse */
  function banc(msg) {
    const b = q1(".avb-banc");
    if (!b) return;
    const rev = G.ph === "revele",
      att = G.ph === "lect" || G.ph === "rep" || G.ph === "env";
    b.style.setProperty("--n", Math.max(4, G.js.length));
    b.innerHTML = `<p role="status">${msg || ""}</p><div>${G.js
      .map((j, k) => {
        const rep = att && G.vus.has(k),
          ok = rev && G.R && G.R.ok[k];
        return `<span class="avb-j${k === G.moi ? " moi" : ""}${att && !rep ? " att" : ""}${G.parti.has(k) ? " parti" : ""}">${ok ? `<em>+${G.R.g[k]}</em>` : rep ? '<em class="co">✓</em>' : ""}${zeni(j.z, ok ? "jo" : "")}<b translate="no">${esc(k === G.moi ? T("Toi") : j.n)}</b></span>`;
      })
      .join("")}</div>`;
  }
  const ANNEAU = () =>
    `<svg class="x-cadre avb-an" viewBox="0 0 236 222" aria-hidden="true"><circle cx="118" cy="114" r="112" class="f"/><circle cx="118" cy="114" r="112" class="t" pathLength="100" stroke-dasharray="100 100" transform="rotate(-90 118 114)"/><g class="s"><circle cx="211" cy="48" r="20"/><text x="211" y="55" text-anchor="middle">${DUR / 1000}</text></g></svg>`;
  const bulle = (etat, arc, an) => QZP.bulle(etat, arc.toUpperCase(), false).replace(/<\/div>\s*$/, (an ? ANNEAU() : "") + "</div>");
  const rangs = (P) =>
    G.js
      .map((_, k) => k)
      .sort((a, b) => P[b] - P[a] || G.n[b] - G.n[a] || a - b);
  const monRang = () => rangs(G.p).indexOf(G.moi);
  const entete = () =>
    `<div class="avb-ent"><i><u style="width:${((G.i + 1) / G.qs.length) * 100}%"></u></i><span>${T("Question {n} sur {t}", { n: G.i + 1, t: G.qs.length })}</span><b>${G.i > 0 || G.ph === "revele" ? place(monRang()) : ""}</b></div>`;
  const Q = () => qzAt(G.qs[G.i]);
  const ordre = () => [...G.os[G.i]].map(Number);
  const reps = () => {
    const s = Q(),
      rev = G.ph === "revele",
      cache = G.ph === "lect" || G.ph === "compte";
    return `<div class="x-rep qz-ch" role="group" aria-label="${T("Réponses")}">${ordre()
      .map((v, k) => {
        if (cache) return `<button class="qz-b qzl-cache" disabled aria-hidden="true"><i>${"ABCD"[k]}</i><span class="x-tx"></span></button>`;
        const cl = rev ? (v === 0 ? " ok" : k === G.ch ? " no" : " dim") : G.ch < 0 ? (G.ph === "rep" ? " avb-vient" : " dim") : k === G.ch ? " or" : " dim";
        return `<button class="qz-b${cl}" data-a="avbRep" data-v="${k}"${G.ph !== "rep" ? " disabled" : ""}><i>${"ABCD"[k]}</i><span class="x-tx">${qzFr(s[1][v])}</span></button>`;
      })
      .join("")}</div>`;
  };
  const combien = () => {
    const n = G.vus.size,
      t = G.js.length - G.parti.size;
    return n ? T(n > 1 ? "{n} joueurs sur {t} ont répondu" : "{n} joueur sur {t} a répondu", { n, t: Math.max(n, t) }) : "";
  };
  function dessiner() {
    if (!G) return;
    const f = ECRANS[G.ph];
    f && f();
  }
  const ecranQ = () => {
    const s = Q(),
      env = G.ph === "env",
      note = env ? (G.ch < 0 ? T("Temps écoulé") : T("Répondu en {s} s", { s: T("{e},{d}", { e: Math.floor(G.ms / 1000), d: Math.floor((G.ms % 1000) / 100) }) })) : "";
    poser(
      `${entete()}${bulle("ask", env && G.ch >= 0 ? T("Bien reçu !") : TITRE(), 1)}<div class="x-dit"><p class="qz-q"><span class="x-tx">${qzFr(s[0])}</span></p>${s[3] ? qzImg(s[3]) : ""}</div><div class="x-sp"></div>${reps()}<p class="avb-note" role="status">${note}</p>`,
      { ecran: G.ph },
    );
    banc(combien());
    anneau();
  };
  const ECRANS = {
    liens: () => {
      const n = G.on.size + (G.hote ? 1 : 0);
      poser(
        `${bulle("ask", TITRE())}<div class="x-dit qzl-grand"><div class="x-res qzl-fin" role="status"><span class="x-tx"><b class="v">${T("On installe tout le monde…")}</b>${G.hote ? T("{n} joueurs sur {t} sont prêts", { n, t: G.js.length }) : G.msg || T("La partie commence dans un instant.")}</span></div></div><div class="x-sp"></div>`,
        { ecran: "liens" },
      );
      banc("");
    },
    compte: () => {
      poser(
        `${bulle("ask", TITRE())}<div class="x-dit qzl-grand"><div class="x-res qzl-fin" role="status"><span class="x-tx"><b class="v">${T("C’est parti !")}</b>${T("{n} questions. Lis bien, puis touche la bonne réponse le plus vite possible.", { n: G.qs.length })}</span></div></div><div class="x-sp"></div>`,
        { ecran: "compte" },
      );
      banc("");
    },
    lect: ecranQ,
    rep: ecranQ,
    env: ecranQ,
    revele: () => {
      const s = Q(),
        R = G.R,
        ok = R.ok[G.moi],
        g = R.g[G.moi],
        se = R.s[G.moi],
        bo = ok ? serieBonus(se) : 0;
      const txt = ok
        ? `<span class="qzl-gros">+${nf(g)}</span>${bo ? T("{v} de vitesse et {b} de série", { v: g - bo, b: bo }) : T("{v} de vitesse", { v: g })}${se > 1 ? `<em>${T("{n} bonnes réponses de suite", { n: se })}</em>` : ""}`
        : `<b>${G.ch < 0 ? T("Temps écoulé") : T("Pas cette fois !")}</b>${T("La bonne réponse : {r}", { r: qzFr(s[1][0]) })}`;
      poser(
        `${entete()}${bulle(ok ? "ok" : "no", ok ? T("Bravo !") : T("Oh non…"))}<div class="x-dit qzl-grand avb-rev"><div class="x-res qzl-fin${ok ? "" : " rate"}" role="status" aria-live="polite"><span class="x-tx">${txt}</span></div></div><div class="x-sp"></div>${reps()}${s[2] ? `<p class="avb-exp">${qzFr(s[2])}</p>` : ""}`,
        { ecran: "revele" },
      );
      banc("");
    },
    pause: () => {
      const L = rangs(G.p),
        A = rangs(G.pa),
        max = Math.max(1, G.p[L[0]]);
      poser(
        `${entete()}<div class="avb-tp"><h2>${T("Petite pause !")}</h2><p>${T("Classement après {n} questions", { n: G.i + 1 })}</p></div><ol class="avb-cl">${L.map((k, r) => {
          const d = A.indexOf(k) - r;
          return `<li class="${k === G.moi ? "moi" : ""}${G.parti.has(k) ? " parti" : ""}"><b>${r + 1}</b>${zeni(G.js[k].z, r ? "" : "jo")}<span><strong translate="no">${esc(k === G.moi ? T("Toi") : G.js[k].n)}</strong><i><u style="width:${(G.p[k] / max) * 100}%"></u></i></span><small class="${d > 0 ? "h" : d < 0 ? "b" : ""}">${d ? (d > 0 ? "▲" : "▼") + Math.abs(d) : ""}</small><em>${nf(G.p[k])}</em></li>`;
        }).join("")}</ol><p class="avb-note" role="status">${T("La suite arrive…")}</p><div class="avb-att" style="--t:${Math.max(0, G.t1 - Date.now())}ms"><i></i></div>`,
        { ecran: "pause" },
      );
      q1(".avb-banc").innerHTML = "";
    },
    podium: () => {
      const L = rangs(G.p),
        r = L.indexOf(G.moi),
        colonne = (k, x) =>
          k == null
            ? ""
            : `<div class="p${x}">${zeni(G.js[k].z, "jo", "")}<div><b translate="no">${esc(k === G.moi ? T("Toi") : G.js[k].n)}</b><small>${nf(G.p[k])}</small><strong>${x}</strong></div></div>`;
      const mot = G.coupe ? T("L’hôte a quitté : voici le podium.") : r === 0 ? T("Tu gagnes la partie !") : r < 3 ? T("Tu es sur le podium !") : T("Belle partie !");
      poser(
        `<h2 class="avb-gt">${mot}</h2><div class="avb-pod">${colonne(L[1], 2)}${colonne(L[0], 1)}${colonne(L[2], 3)}</div>${
          L.length > 3 ? `<div class="avb-reste">${L.slice(3).map((k, i) => `<span class="${k === G.moi ? "moi" : ""}">${zeni(G.js[k].z, "jo")}<b translate="no">${i + 4}. ${esc(k === G.moi ? T("Toi") : G.js[k].n)}</b><small>${nf(G.p[k])}</small></span>`).join("")}</div>` : ""
        }<dl class="avb-gain"><dt>${T(G.n[G.moi] > 1 ? "{n} bonnes réponses" : "{n} bonne réponse", { n: G.n[G.moi] })}</dt><dd>+${G.n[G.moi]} 🫧</dd>${G.prime ? `<dt>${G.js.some((j) => j.b) ? T("Prime du podium") : place(r)}</dt><dd>+${G.prime} 🫧</dd>` : ""}<dt class="t">${T("Tes bulles")}</dt><dd class="t">${G.n[G.moi] + G.prime} 🫧</dd></dl><div class="avb-bts">${
          G.hote
            ? `<button class="re x-sv x-sv0 qzl-go" data-a="rmBack"><span>${T("Rejouer avec ce salon")}</span>${QZP.chev}</button>`
            : G.coupe
              ? ""
              : `<p class="avb-note">${T("L’hôte peut relancer une partie : reste ici pour rejouer.")}</p>`
        }<button class="qzl-b2" data-a="avbSort">${T("Quitter le salon")}</button></div>`,
        { ecran: "podium", bulles: 1, titre: TITRE() },
      );
      const b = q1(".avb-banc");
      b && (b.innerHTML = "");
      const c = q1(".qzp.avb .qzp-conf");
      if (c && r < 3 && !c.innerHTML)
        c.innerHTML = `<div class="confettis">${Array.from({ length: 30 }, (_, i) => `<i class="${i % 4 ? "" : "bu"}" style="left:${(i * 53) % 100}%;background:${["#7fe8ff", "#ffd36a", "#ff8fb8", "#7fe0a8", "#b48cff"][i % 5]};--x:${((i * 37) % 120) - 60}px;--d:${((i * 0.07) % 1).toFixed(2)}s"></i>`).join("")}</div>`;
    },
  };
  /* temps qui reste, sans tic-tac ni rouge */
  function anneau() {
    const t = q1(".avb-an .t"),
      x = q1(".avb-an text");
    if (!t || !G) return;
    const r = G.ph === "lect" ? DUR : Math.max(0, Math.min(DUR, G.t0 + LECT + DUR - Date.now()));
    t.setAttribute("stroke-dasharray", ((r / DUR) * 100).toFixed(1) + " 100");
    t.classList.toggle("court", r < DUR * 0.3); /* pas « fin » : c'est le fondu d'arrivée de l'app */
    const s = String(Math.ceil(r / 1000));
    x.textContent !== s && (x.textContent = s);
  }

  /* ---------- points ---------- */
  const serieBonus = (s) => (s > 1 ? Math.min(200, 50 * (s - 1)) : 0);
  const points = (ms) => Math.round((1000 - (500 * Math.min(DUR, ms)) / DUR) / 10) * 10;

  /* ---------- déroulement (pareil chez l'hôte et les invités) ---------- */
  function initier(go) {
    const n = go.js.length;
    Object.assign(G, { id: go.id, js: go.js, qs: go.qs, os: go.os, i: -1, R: null, p: Array(n).fill(0), pa: Array(n).fill(0), s: Array(n).fill(0), n: Array(n).fill(0), prime: 0, coupe: 0 });
    G.moi = go.js.findIndex((j) => j.u === G.uid);
  }
  function lancer(i, el) {
    /* el = temps écoulé depuis le début de la question (négatif : elle commence plus tard) */
    G.i = i;
    G.t0 = Date.now() - el;
    G.ch = -1;
    G.ms = 0;
    G.vus = new Set();
    G.recu = {};
    G.hote && zeniVontRepondre();
    G.ph = el < 0 ? "compte" : "lect";
    if (i > 0 && G.ph === "compte") G.ph = "lect";
    dessiner();
    if (G.ph === "lect") son(660, 0.08);
  }
  /* Zeni ajoutés au salon (zeni-ia.js) : l'hôte tire leur réponse et leur temps au début de chaque question */
  function zeniVontRepondre() {
    const o = ordre(),
      d = niveau(G.qs[G.i]);
    G.zr = {};
    G.js.forEach((j, k) => {
      if (!j.b) return;
      const ok = Math.random() < [0.22, 0.6, 0.93][j.q] - 0.07 * d,
        faux = [0, 1, 2, 3].filter((x) => o[x] !== 0);
      G.zr[k] = { c: ok ? o.indexOf(0) : faux[(Math.random() * 3) | 0], ms: Math.round([6000, 4000, 2200][j.q] + Math.random() * [9000, 8000, 5000][j.q]) };
    });
  }
  function repondre(c) {
    if (!G || G.ph !== "rep" || !(c >= 0 && c < 4)) return;
    G.ms = Math.max(0, Math.min(DUR, Date.now() - G.t0 - LECT));
    G.ch = c;
    G.ph = "env";
    son(520, 0.06);
    if (G.hote) recevoir(G.moi, G.i, c, G.ms);
    else {
      G.vus.add(G.moi);
      dire({ t: "r", i: G.i, c, ms: Math.round(G.ms) });
    }
    dessiner();
  }
  function resultat(R, el, dejaPaye) {
    if (R.i !== G.i) {
      G.i = R.i;
      G.ch = -1;
    }
    G.R = R;
    G.pa = G.p;
    ((G.p = R.p), (G.s = R.s), (G.n = R.n));
    G.parti = new Set(R.a || []);
    G.tR = Date.now() - (el || 0);
    G.t1 = G.tR + R.sui;
    G.ph = "revele";
    const ok = R.ok[G.moi];
    /* 1 bulle par bonne réponse, versée tout de suite comme au quiz normal */
    if (ok && !dejaPaye) ((fl += 1), st.set("fl", fl), styGain(1));
    const id = G.qs[R.i];
    st.set("qz:vu", [...qzVus().add(id)]);
    ok && st.set("qz:ok", [...new Set(st.get("qz:ok", [])).add(id)]);
    dessiner();
    const mu = "object" == typeof qzMu && qzMu.rep(ok);
    if (ok) (mu || [523, 659, 784].forEach((e, t) => setTimeout(() => sfx(e, 0.5), 130 * t)), vib([20, 40, 20]));
    else (mu || son(262, 0.35), vib(40));
  }
  function podium() {
    if (!G || G.ph === "podium") return;
    /* les Zeni ne comptent pas pour la prime : le rang est celui parmi les vraies personnes, à deux au moins */
    const r = rangs(G.p).filter((k) => !G.js[k].b).indexOf(G.moi);
    G.prime = G.R && G.R.i >= 9 && G.js.filter((j) => !j.b).length > 1 && G.p[G.moi] > 0 ? PRIME[r] || 0 : 0;
    if (G.prime) ((fl += G.prime), st.set("fl", fl));
    G.ph = "podium";
    dessiner();
    try {
      "object" == typeof qzMu && qzMu.fin();
    } catch (e) {}
    vib([30, 60, 30]);
  }
  /* battement : 10 fois par seconde, tout se décide à l'heure (rien ne se décale si un minuteur saute) */
  function tic() {
    if (!G) return;
    const t = Date.now();
    if (G.ph === "liens") return G.hote ? attendre(t) : t > G.tL && abandon();
    if (G.ph === "podium") return;
    if (!q1(".qzp.avb")) return arreter(); // un autre écran a pris la place
    if (G.ph === "compte" && t >= G.t0) ((G.ph = "lect"), dessiner(), son(660, 0.08));
    if (G.ph === "lect" && t >= G.t0 + LECT) ((G.ph = "rep"), dessiner());
    if (G.ph === "rep" && t >= G.t0 + LECT + DUR) ((G.ph = "env"), dessiner());
    if (G.ph === "rep" || G.ph === "env") anneau();
    if (G.hote && G.i >= 0 && (G.ph === "rep" || G.ph === "env")) {
      for (const k in G.zr) t >= G.t0 + LECT + G.zr[k].ms && !(k in G.recu) && recevoir(+k, G.i, G.zr[k].c, G.zr[k].ms);
      /* tout le monde a répondu (on n'attend pas ceux qui sont partis, ni celui qui a manqué les deux dernières) */
      const reste = G.js.some((_, k) => !(k in G.recu) && (k === G.moi || (G.on.has(k) && (G.abs[k] || 0) < 2)));
      if ((!reste && t - (G.dern || 0) > 500) || t >= G.t0 + LECT + DUR + GRACE) clore();
    }
    if (G.ph === "revele") {
      if (G.R.fin) t >= G.tR + REV && podium();
      else if (G.R.pau && t >= G.tR + REV) ((G.ph = "pause"), dessiner());
    }
    if ((G.ph === "revele" || G.ph === "pause") && !G.R.fin && t >= G.t1) lancer(G.R.i + 1, t - G.t1);
    /* invité : l'hôte ne dit plus rien */
    if (!G.hote) {
      const muet = G.ph === "env" && t > G.t0 + LECT + DUR + GRACE + 6000;
      if (muet && !G.muet) ((G.muet = t), banc(T("On attend l’hôte…")));
      if (!muet) G.muet = 0;
      if (G.muet && t - G.muet > 25000) couper();
    }
  }
  function couper() {
    if (!G || G.ph === "podium") return;
    if (!G.R) return abandon();
    G.coupe = 1;
    fermerLiens();
    podium();
  }
  function abandon() {
    const h = G && G.hote;
    arreter();
    gToast(h ? T("Personne n’a pu se connecter. Réessaie dans un instant.") : T("La connexion avec l’hôte n’a pas marché."));
    act.rmHome();
    onglet();
  }

  /* ---------- hôte ---------- */
  function attendre(t) {
    const n = G.js.length - 1;
    if (G.on.size >= n || (G.js.some((j, k) => !j.b && G.on.has(k)) && t > G.tD + 32000)) debut();
    else if (t > G.tD + 60000) abandon();
  }
  function debut() {
    G.i = 0;
    const el = -3500;
    lancer(0, el);
    diffuser(etat());
  }
  const etat = () => ({
    t: "x",
    go: G.go,
    i: G.i,
    ph: G.ph === "revele" || G.ph === "pause" || G.ph === "podium" ? "R" : "q",
    R: G.R,
    el: G.ph === "revele" || G.ph === "pause" || G.ph === "podium" ? Date.now() - G.tR : Date.now() - G.t0,
  });
  function recevoir(k, i, c, ms) {
    if (!G || !G.hote || i !== G.i || k in G.recu || !(c >= 0 && c < 4) || !["rep", "env"].includes(G.ph)) return;
    const e = Date.now() - G.t0 - LECT;
    if (k !== G.moi) {
      const marge = G.L[k] && G.L[k].st === "relais" ? 5000 : 2500;
      ms = Math.max(150, Math.min(DUR, Math.max(+ms || 0, e - marge)));
    }
    G.recu[k] = { c, ms };
    G.dern = Date.now();
    G.abs[k] = 0;
    G.vus.add(k);
    G.js.forEach((_, j) => G.L[j] && G.L[j].st === "direct" && envoyer(j, { t: "v", i, a: [...G.vus] }));
    banc(combien());
  }
  function clore() {
    const i = G.i,
      o = ordre(),
      R = { t: "R", i, ok: [], g: [], p: G.p.slice(), s: [], n: G.n.slice(), a: [] };
    G.js.forEach((_, k) => {
      const r = G.recu[k],
        ok = !!r && o[r.c] === 0;
      if (!r) G.abs[k] = (G.abs[k] || 0) + 1;
      R.ok[k] = ok ? 1 : 0;
      R.s[k] = ok ? (G.s[k] || 0) + 1 : 0;
      R.g[k] = ok ? points(r.ms) + serieBonus(R.s[k]) : 0;
      R.p[k] += R.g[k];
      ok && R.n[k]++;
      k !== G.moi && !G.on.has(k) && R.a.push(k);
    });
    R.fin = i === G.qs.length - 1 ? 1 : 0;
    R.pau = !R.fin && (i + 1) % PAS === 0 ? 1 : 0;
    R.sui = R.fin ? 0 : REV + (R.pau ? PAUSE : 0);
    G.R = R;
    G.tR = Date.now();
    G.js.forEach((_, k) => k !== G.moi && G.on.has(k) && G.L[k] && envoyer(k, G.L[k].st === "relais" ? { t: "x", go: G.go, i, ph: "R", R, el: 0 } : R));
    resultat(R, 0);
  }
  /* liens de l'hôte : un par joueur ; L[k] = { st: "", "direct" ou "relais", n: lien AHNET, r: écoute du relais } */
  const col = () => G.db.collection("ahr");
  const code = (k) => G.base + k;
  function envoyer(k, m) {
    const l = G.L[k];
    if (!l) return;
    if (l.st === "direct") l.n && l.n.envoyerCtl(m);
    else if (l.st === "relais") {
      l.ecrit = 1;
      col().doc(code(k) + "r/p/h").set(Object.assign({ z: ++G.seq }, m)).catch(() => {});
    }
  }
  const diffuser = (m) => G.js.forEach((_, k) => k !== G.moi && G.on.has(k) && envoyer(k, m));
  function entendre(k, m, st) {
    if (!G || !G.hote || !m) return;
    const l = G.L[k];
    if (m.t === "salut") {
      if (m.v !== signature()) return envoyer2(k, st, { t: "vieux" });
      l.st = st;
      G.on.add(k);
      G.parti.delete(k);
      G.abs[k] = 0;
      if (G.ph === "liens") dessiner();
      else envoyer(k, etat());
    } else if (m.t === "r") recevoir(k, m.i, m.c, m.ms);
    else if (m.t === "ciao") ((l.ciao = 1), partir(k));
  }
  const envoyer2 = (k, s, m) => {
    G.L[k].st = s;
    envoyer(k, m);
  };
  function partir(k) {
    if (!G) return;
    G.on.delete(k);
    G.parti.add(k);
    G.ph === "liens" ? dessiner() : G.ph !== "podium" && G.ph !== "pause" && banc(combien());
  }
  function lien(k, essai) {
    const g = G,
      l = g.L[k];
    const relais = () => g === G && ecouterRelais(k);
    const tR = setTimeout(() => g === G && l.st !== "direct" && relais(), 20000);
    AHNET.creer({
      code: code(k),
      moi: g.uid,
      ami: g.js[k].u,
      db: g.db,
      libre: 1,
      onCtl: (m) => g === G && entendre(k, m, "direct"),
      onFermer: (r) => {
        if (g !== G) return;
        l.n = null;
        clearTimeout(tR);
        if (l.st === "direct") {
          l.st = "";
          partir(k);
        }
        relais();
        /* il peut revenir : une nouvelle invitation l'attend (« delai » = 5 min sans personne, on arrête) */
        r === "perdu" && !l.ciao && essai < 4 && G.ph !== "podium" && setTimeout(() => g === G && !l.n && lien(k, essai + 1), 600);
      },
    })
      .then((n) => {
        if (g !== G) return n.fermer();
        l.n = n;
      })
      .catch(relais);
  }
  function ecouterRelais(k) {
    const l = G.L[k],
      g = G;
    if (l.r) return;
    let der = 0;
    l.r = col()
      .doc(code(k) + "r/p/g")
      .onSnapshot(
        (d) => {
          if (g !== G || (d.metadata && d.metadata.fromCache)) return;
          const m = (typeof d.exists === "function" ? d.exists() : d.exists) && d.data();
          if (!m || !(m.z > der)) return;
          der = m.z;
          if (l.st === "direct") return;
          /* le relais n'a qu'un document : la réponse porte aussi le salut */
          l.st !== "relais" && entendre(k, { t: "salut", v: m.v }, "relais");
          m.t !== "salut" && entendre(k, m, "relais");
        },
        () => {},
      );
  }

  /* ---------- invité ---------- */
  function dire(m) {
    if (!G) return;
    if (G.st === "direct") G.n1 && G.n1.envoyerCtl(m);
    else if (G.st === "relais")
      col()
        .doc(code(G.k) + "r/p/g")
        .set(Object.assign({ z: Date.now(), v: signature() }, m))
        .catch(() => {});
  }
  function entendreHote(m) {
    if (!G || G.hote || !m) return;
    G.muet = 0;
    if (m.t === "vieux") {
      arreter();
      gToast(T("Vous n’avez pas la même version de Calmos. Fermez l’app, rouvrez-la, puis réessayez."));
      act.rmHome();
      return onglet();
    }
    if (m.t === "x") {
      if (!m.go || !Array.isArray(m.go.js)) return;
      const frais = G.id !== m.go.id;
      if (frais) {
        initier(m.go);
        if (G.moi < 0) return abandon();
      }
      if (G.ph === "podium") return;
      if (m.ph === "R") {
        if (!m.R || (G.R && G.R.i >= m.R.i)) return;
        resultat(m.R, m.el, frais);
      } else if (m.i > G.i) {
        if (m.R) ((G.R = m.R), (G.p = m.R.p), (G.pa = m.R.p), (G.s = m.R.s), (G.n = m.R.n));
        lancer(m.i, m.el);
      }
    } else if (!G.id) return;
    else if (m.t === "R") (!G.R || m.i > G.R.i) && resultat(m, 0);
    else if (m.t === "v" && m.i === G.i && (G.ph === "rep" || G.ph === "env" || G.ph === "lect")) ((G.vus = new Set(m.a)), banc(combien()));
    else if (m.t === "fin") G.ph !== "podium" ? couper() : ((G.coupe = 1), fermerLiens(), dessinerFin());
  }
  const dessinerFin = () => {
    const p = q1(".avb-bts .avb-note");
    p && (p.textContent = T("L’hôte est parti."));
  };
  function relier(essai) {
    const g = G;
    if (!AHNET.dispo()) return relais();
    let ouvert = 0;
    AHNET.rejoindre({
      code: code(G.k),
      moi: G.uid,
      ami: G.hu,
      db: G.db,
      libre: 1,
      attente: essai ? 18000 : 25000,
      onOuvert: () => {
        if (g !== G) return;
        ouvert = 1;
        G.st = "direct";
        dire({ t: "salut", v: signature() });
        redire();
      },
      onCtl: (m) => g === G && entendreHote(m),
      onFermer: () => {
        if (g !== G) return;
        G.n1 = null;
        G.st = "";
        if (G.ph === "podium") return;
        if (ouvert) setTimeout(() => g === G && relier(1), 800);
        else relais();
      },
    })
      .then((n) => {
        if (g !== G) return n.fermer();
        G.n1 = n;
      })
      .catch(() => g === G && relais());
  }
  function relais() {
    if (!G || G.st === "relais" || G.ph === "podium") return;
    const g = G;
    let der = 0;
    G.st = "relais";
    G.ur = col()
      .doc(code(G.k) + "r/p/h")
      .onSnapshot(
        (d) => {
          if (g !== G || (d.metadata && d.metadata.fromCache)) return;
          const m = (typeof d.exists === "function" ? d.exists() : d.exists) && d.data();
          if (!m || !(m.z > der)) return;
          der = m.z;
          entendreHote(m);
        },
        () => {},
      );
    dire({ t: "salut" });
    redire();
  }
  /* le lien a sauté pendant la question : la réponse déjà donnée repart */
  const redire = () => G.id && G.ph === "env" && G.ch >= 0 && dire({ t: "r", i: G.i, c: G.ch, ms: Math.round(G.ms) });

  /* ---------- départ, arrêt ---------- */
  function depart(r, env, C) {
    arreter();
    const ps = r.p.slice(0, MAXJ),
      zs = zenisDe(ps),
      js = ps.map((p, i) => ({ u: p.u, n: String(p.n || "").slice(0, 16), z: zs[i] })).concat(ZIA.duSalon(r).map(({ n, z, q }) => ({ u: "", n, z, b: 1, q }))),
      k = js.findIndex((j) => j.u === env.uid);
    if (k < 0) return;
    G = {
      hote: r.h === env.uid, uid: env.uid, hu: r.h, db: env.db, k, moi: k, js, base: ("qz" + C + ((r.at || 0) % 1e6).toString(36) + "k").toLowerCase(),
      ph: "liens", tD: Date.now(), tL: Date.now() + 75000, on: new Set(), parti: new Set(), vus: new Set(), abs: {}, recu: {}, L: {}, seq: Date.now(), i: -1, p: js.map(() => 0), n: js.map(() => 0), s: js.map(() => 0), id: "", st: "", R: null,
    };
    try {
      "object" == typeof qzMu && (qzMu.lv = 0);
    } catch (e) {}
    if (G.hote) {
      const qs = tirage(r.o && r.o.c);
      G.go = { id: G.base + "-" + Date.now().toString(36), js, qs, os: qs.map(() => sh([0, 1, 2, 3]).join("")) };
      initier(G.go);
      js.forEach((x, j) => {
        if (x.b) return void G.on.add(j);
        if (j === k) return;
        G.L[j] = { st: "", n: null, r: null };
        lien(j, 0);
      });
    } else relier(0);
    dessiner();
    G.iv = setInterval(tic, 100);
  }
  function fermerLiens() {
    if (!G) return;
    const g = G;
    for (const k in g.L) {
      const l = g.L[k];
      try {
        l.r && l.r();
        l.n && l.n.fermer();
      } catch (e) {}
      if (l.ecrit) {
        const d = g.db.collection("ahr").doc(g.base + k + "r/p/h");
        setTimeout(() => d.delete().catch(() => {}), 15000);
      }
      g.L[k] = { st: "", n: null, r: null };
    }
    g.on.clear();
    try {
      g.ur && g.ur();
      g.n1 && g.n1.fermer();
      g.ur && g.db.collection("ahr").doc(g.base + g.k + "r/p/g").delete().catch(() => {});
    } catch (e) {}
    g.ur = g.n1 = null;
    g.st = "fermé";
  }
  function arreter() {
    if (!G) return;
    const g = G;
    clearInterval(g.iv);
    fermerLiens();
    G = null;
    document.getElementById("avbq") && document.getElementById("avbq").remove();
  }
  /* départ volontaire : l'hôte prévient les autres (podium), un invité prévient l'hôte */
  function partirVraiment() {
    const g = G;
    if (!g) return;
    try {
      g.hote ? diffuser({ t: "fin" }) : dire({ t: "ciao" });
    } catch (e) {}
    clearInterval(g.iv);
    const el = document.getElementById("avbq");
    el && el.remove();
    G = null;
    setTimeout(() => {
      const garde = G;
      G = g;
      fermerLiens();
      G = garde;
    }, 500);
  }

  /* ---------- onglet du quiz ---------- */
  function onglet() {
    ((cur = "quiz"), (playing = !1), (snap = null), nv("games"));
    st.set("qz:mode", "");
    const nb = $("#nav");
    nb && (nb.hidden = !0);
    try {
      theme("quiz");
    } catch (e) {}
    const li = (n, t) => `<li><b>${n}</b><span>${t}</span></li>`;
    app.innerHTML = `<div class="top stk">${bk("home")}<span class="tl">${T("Quiz")}</span><div class="chip">🫧 ${FLX()}</div></div><section class="glass play pg-quiz" aria-label="${TITRE()}"><div class="qzp avb-acc"><div class="qzp-fond" aria-hidden="true"><div class="bokeh"></div><div class="led"></div></div>${qzModes("e")}${bulle("ask", TITRE())}<div class="x-dit qzl-grand qzl-regles"><div class="qzl-acc"><ul>${li("2–8", T("joueurs, chacun sur son téléphone"))}${li(NQ, T("questions, les mêmes pour tous"))}${li("20 s", T("plus tu es rapide, plus tu marques"))}${li("🫧", T("Des bulles pour tout le monde à la fin"))}</ul></div></div><div class="qzl-accb avb-go"><button class="re x-sv x-sv0 qzl-go" data-a="rmNew" data-v="avb"><span>${T("Créer un salon")}</span>${QZP.chev}</button><button class="qzl-b2" data-a="rmCode">${T("Entrer un code")}</button>${typeof SO !== "undefined" && SO.uid ? "" : `<p class="qzl-best">${T("Il faut être connecté à son compte pour jouer en ligne.")}</p>`}</div><div class="foule" aria-hidden="true">${QZP.foule()}</div></div></section>`;
    window.scrollTo(0, 0);
  }

  Object.assign(act, {
    avbRep: (v) => repondre(+v),
    avbQuit: () => {
      if (!G) return onglet();
      if (G.ph === "podium") return act.avbSort();
      document.getElementById("avbq") && document.getElementById("avbq").remove();
      const d = document.createElement("div");
      d.id = "avbq";
      d.className = "ccov";
      d.innerHTML = `<div class="glass ccbox" role="dialog" aria-modal="true"><h2>${T("Quitter la partie ?")}</h2><p class="note">${G.hote ? T("C’est ton salon : la partie s’arrête pour tout le monde, sur le podium.") : T("Tu gardes les bulles déjà gagnées. Les autres continuent.")}</p><button class="btn" data-a="avbReste">${T("Continuer à jouer")}</button><button class="btn alt" data-a="avbSort">${T("Oui, quitter")}</button></div>`;
      document.body.appendChild(d);
    },
    avbReste: () => {
      const d = document.getElementById("avbq");
      d && d.remove();
    },
    avbSort: () => {
      partirVraiment();
      act.rmHome();
      onglet();
    },
  });
  /* RM_ : ce que le salon commun (games/carcache/jeu.js) demande au jeu */
  return {
    depart,
    arreter,
    onglet,
    themes,
    themeOk,
    ZENIS,
    zenisDe,
    zeni,
    DEFS,
    test: () => G,
    regle: { LECT, DUR, REV, PAUSE },
  };
})();
window.AVB = AVB;
