/* Mot du jour avec les amis (maquettes « Choix final », déc. 2026).
   Fin de partie : ton résultat à côté de la grille, puis un tiroir de sable (vague) avec
   - onglets Aujourd'hui / Hier, boutons Amis / Global, roue = qui voit mes résultats ;
   - Amis : mes amis (profils déjà lus par le Social : SO.P, aucune lecture Firebase de plus) ;
   - Global : tous les joueurs qui partagent en « Global » (hs.v === "p" dans leur profil) ;
   - Hier : le mot d'hier, un podium en marches de sable, puis la liste (champ wy du profil) ;
   - Bravo : comme dans Social (bv de mon profil, clé "<ami>~wdAAAAMMJJ"), un par ami et par jour.
   Partage : même réglage que les scores des autres jeux (inf:sh : p Global, f Amis, n Privé).
   Couleurs : caramel le jour, caramel profond la nuit (réglage « Jour et nuit », comme l'aquarium). */
const WDT = { d: "t", s: "a", g: 0, k: "" };
const WDPOUCE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 10.5h2.6l2.6-6.2c1.7 0 2.7 1.2 2.4 2.9l-.6 3.3h4.6c1.3 0 2.2 1.2 1.9 2.4l-1.6 6.6c-.2 1-1.1 1.7-2.1 1.7H7.5z" fill="#ffd16a" stroke="#4a2210" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/><rect x="2.8" y="10" width="4.4" height="11" rx="1.2" fill="#5fc0ec" stroke="#4a2210" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const WDIC = {
  a: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.4-3.4 3-5.2 6-5.2s5.6 1.8 6 5.2"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.4.2 3.8 1.8 4 4.5"/></svg>',
  g: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="3.4" transform="rotate(-22 12 12)"/></svg>',
  n: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  r: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>',
};
const wdHier = () => new Date(Date.now() - 864e5).toLocaleDateString("sv");
const wdNuit = () => {
  try {
    return aqSky().s < 0.5;
  } catch (e) {
    return !1;
  }
};
const wdAmisOk = () => {
  try {
    const f = window.CalmosFamily && CalmosFamily.get();
    return !(f && !CalmosFamily.socialAllowed());
  } catch (e) {
    return !0;
  }
};
const wdSh = () => {
  try {
    return infShr();
  } catch (e) {
    return "";
  }
};
const wdMoi = () => st.get("soc:me", null) || {};
const wdNom = (u) => (u === SO.uid ? wdMoi().name || "Toi" : (SO.P[u] && SO.P[u].name) || "Ami");
const wdCle = (u, d) => u + "~wd" + d.replace(/-/g, "");
const wdBravos = (k) =>
  Object.entries(SO.P || {}).filter(([u, p]) => u !== SO.uid && p && p.bv && p.bv[k]).length +
  (wdMoi().bv && wdMoi().bv[k] ? 1 : 0);
/* Mon résultat (toujours visible pour moi, même en Privé) */
function wdMien(j) {
  if ("t" === j) {
    const e = wdRead(),
      k = wKey(e.d);
    return { d: e.d, r: e.r, n: e.g.length, p: e.g.map((g) => wdEval(g, k).join("")), g: e.g, t: e.t || 0 };
  }
  const y = st.get("wdy", null);
  return y && y.d === wdHier() ? { d: y.d, r: y.r, n: y.p.length, p: y.p, g: y.g, t: y.t || 0 } : null;
}
/* Liste triée : trouvé (moins d'essais, puis le plus tôt), pas trouvé, en cours, pas encore joué */
function wdListe(j, s) {
  const d = "t" === j ? wToday() : wdHier(),
    fr = wdMoi().fr || {},
    out = [];
  let prive = 0;
  const ids = "g" === s ? Object.keys(SO.P || {}) : Object.keys(fr);
  ids.forEach((u) => {
    if (u === SO.uid) return;
    const p = SO.P[u];
    if (!p) return;
    const w = "t" === j ? p.w : p.wy,
      sh = p.hs && p.hs.v;
    if ("g" === s && "p" !== sh) return;
    if ((w && w.x) || ("p" !== sh && "f" !== sh)) {
      "a" === s && prive++;
      return;
    }
    const ok = w && w.d === d && (w.n || w.r);
    if (!ok && ("g" === s || "h" === j)) return;
    out.push({ u, w: ok ? w : null, fr: !!fr[u] });
  });
  const m = wdMien(j);
  m && (m.n || "t" === j) && ("a" === s || "p" === wdSh()) && out.push({ u: SO.uid || "moi", w: m, moi: 1 });
  const cl = (e) => (!e.w ? 4 : 1 === e.w.r ? 0 : 2 === e.w.r ? 2 : e.w.n ? 3 : 4);
  out.sort((a, b) => cl(a) - cl(b) || (a.w && b.w ? a.w.n - b.w.n || (a.w.t || 9e12) - (b.w.t || 9e12) : 0));
  let r = 0;
  out.forEach((e) => (e.rg = e.w && 1 === e.w.r ? ++r : 0));
  return { L: out, prive, d };
}
/* Mini grille : couleurs, et les lettres en transparence quand on les connaît */
const wdMini = (p, g) =>
  `<span class="wdt-mg" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => {
    const q = p && p[i],
      m = g && g[i];
    return q ? [...q].map((c, j) => `<i class="m${c}">${m ? m[j] : ""}</i>`).join("") : '<i class="mx"></i>'.repeat(5);
  }).join("")}</span>`;
/* Grille complète d'un joueur (on touche sa ligne) */
const wdGrand = (w) =>
  w && w.p && w.p.length
    ? `<div class="wdt-gd">${w.p
        .map((q, i) => `<div>${[...q].map((c, j) => `<i class="m${c}">${w.g ? w.g[i][j] : ""}</i>`).join("")}</div>`)
        .join("")}${w.g ? "" : '<p>Ses lettres s’afficheront quand il aura la dernière version de Calmos.</p>'}</div>`
    : "";
const wdRes = (w) =>
  !w
    ? "Pas encore joué"
    : 1 === w.r
      ? `Trouvé en ${w.n} essai${w.n > 1 ? "s" : ""}`
      : 2 === w.r
        ? "Pas trouvé cette fois"
        : `En cours · ${w.n} / 6`;
function wdLigne(e, j, d) {
  const med = e.rg && e.rg < 4 ? ` md${e.rg}` : "",
    rk = e.rg ? e.rg : "·";
  let bv = "";
  if ("t" === j && e.w && 1 === e.w.r) {
    const k = wdCle(e.moi ? SO.uid : e.u, d),
      n = wdBravos(k);
    bv = e.moi
      ? n
        ? `<span class="nw-re wdt-rec" aria-label="${n} bravo${n > 1 ? "s" : ""} reçu${n > 1 ? "s" : ""}">${WDPOUCE}${n}</span>`
        : ""
      : wdMoi().bv && wdMoi().bv[k]
        ? `<span class="nw-re on" aria-label="Bravo envoyé">${WDPOUCE}Bravo · ${n}</span>`
        : `<button class="nw-re" data-a="wdBv" data-v="${esc(e.u)}" aria-label="Dire bravo à ${esc(wdNom(e.u))}">${WDPOUCE}Bravo</button>`;
  }
  const id = e.moi ? "moi" : e.u,
    ouv = WDT.o === id && e.w && e.w.p && e.w.p.length,
    nom = esc(e.moi ? "Toi" : wdNom(e.u)),
    cor = `<span class="wdt-rk${med}">${rk}</span>${socAv(e.moi ? SO.uid : e.u)}<span class="wdt-nm"><span><b>${nom}</b>${"g" === WDT.s && e.fr ? '<em class="wdt-ami">ami</em>' : ""}</span><small>${wdRes(e.w)}</small></span>${wdMini(e.w && e.w.p, e.w && e.w.g)}`;
  return `<div class="wdt-l${e.moi ? " moi" : ""}${e.w ? "" : " vide"}${ouv ? " ouv" : ""}">${
    e.w && e.w.p && e.w.p.length
      ? `<button class="wdt-vo" data-a="wdVoir" data-v="${esc(id)}" aria-expanded="${!!ouv}" aria-label="${ouv ? "Cacher" : "Voir"} la grille de ${nom}">${cor}</button>`
      : `<span class="wdt-vo">${cor}</span>`
  }<span class="wdt-bv">${bv}</span>${ouv ? wdGrand(e.w) : ""}</div>`;
}
function wdPodium(L) {
  const T = L.filter((e) => e.rg && e.rg < 4);
  if (T.length < 2) return "";
  const c = (e, dy) =>
    e
      ? `<div class="wdt-pc${e.moi ? " moi" : ""}" style="transform:translateY(${dy}px)">${socAv(e.moi ? SO.uid : e.u)}<b>${esc(e.moi ? "Toi" : wdNom(e.u))}</b><small>${e.w.n} essai${e.w.n > 1 ? "s" : ""}</small></div>`
      : '<div class="wdt-pc"></div>';
  return `<div class="wdt-pod"><div class="wdt-pr">${c(T[1], 26)}${c(T[0], 0)}${c(T[2], 46)}</div><svg viewBox="0 0 360 86" preserveAspectRatio="none" aria-hidden="true"><path class="s" d="M6 86 V40 Q6 32 14 32 H112 Q120 32 122 24 L124 12 Q126 6 134 6 H228 Q236 6 238 14 L240 44 Q242 52 250 52 H346 Q354 52 354 60 V86 Z"/><path class="h" d="M16 38 H110 M136 12 H226 M252 58 H344"/><text x="64" y="70" font-size="24">2</text><text x="181" y="56" font-size="28">1</text>${T[2] ? '<text x="298" y="78" font-size="20">3</text>' : ""}</svg></div>`;
}
const WDSH = [
  ["p", "Global", "Tout Calmos voit ton résultat dans le classement du jour."],
  ["f", "Amis", "Seulement tes amis, qui peuvent t’envoyer un Bravo."],
  ["n", "Privé", "Personne ne voit ton résultat."],
];
function wdPartage(prem) {
  const v = wdSh();
  return `<div class="wdt-sh"><h3>${prem ? "Partager tes résultats ?" : "Qui voit mes résultats ?"}</h3><p>Ta grille et ton nombre d’essais, visibles seulement quand l’autre a fini sa partie. ${prem ? "Tu pourras changer ça dans les réglages." : "C’est le même réglage que pour les scores des autres jeux."}</p><div class="wdt-shc" role="radiogroup" aria-label="Partage des résultats">${WDSH.map(
    ([k, n, t]) =>
      `<button role="radio" aria-checked="${v === k}" class="${v === k ? "on" : ""}" data-a="wdSh" data-v="${k}"><i>${WDIC[{ p: "g", f: "a", n: "n" }[k]]}</i><span><b>${n}</b><small>${t}</small></span></button>`,
  ).join("")}</div><p class="wdt-note">Pas d’indice : les grilles des autres s’affichent quand tu as fini.</p></div>`;
}
function wdTir() {
  const nuit = wdNuit(),
    vague = `<svg class="wdt-vg" viewBox="0 0 416 38" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="M1 38 V30 C 60 6, 120 4, 190 16 S 330 34, 415 10 V38 Z"/><path class="l" d="M1 38 V30 C 60 6, 120 4, 190 16 S 330 34, 415 10 V38"/></svg>`,
    cls = `wdt${nuit ? " nuit" : ""}`;
  if (!wdAmisOk())
    return `<div class="${cls}" id="wdtir">${vague}<p class="wdt-vide">Les résultats des amis s’ouvrent à 14 ans. En attendant, reviens demain pour un nouveau mot !</p></div>`;
  if ("" === wdSh() || WDT.g)
    return `<div class="${cls}" id="wdtir">${vague}${wdPartage("" === wdSh())}${"" === wdSh() ? "" : '<button class="wdt-ok" data-a="wdShX">C’est noté</button>'}</div>`;
  const tb = (k, n) => `<button role="tab" aria-selected="${WDT.d === k}" class="${WDT.d === k ? "on" : ""}" data-a="wdTb" data-v="${k}">${n}</button>`,
    ch = (k, n) => `<button aria-pressed="${WDT.s === k}" class="${WDT.s === k ? "on" : ""}" data-a="wdSc" data-v="${k}">${WDIC[k]}${n}</button>`,
    tete = `<div class="wdt-tb"><div class="wdt-tbs" role="tablist">${tb("t", "Aujourd’hui")}${tb("h", "Hier")}</div><button class="wdt-rg" data-a="wdShO" aria-label="Qui voit mes résultats">${WDIC.r}</button></div>`;
  if (!SO.got) {
    try {
      window.socInit && !SO.col && socInit();
    } catch (e) {}
    return `<div class="${cls}" id="wdtir">${vague}${tete}<p class="wdt-vide">${"na" === SO.st || "err" === SO.st ? "Connecte-toi au Social pour voir les résultats de tes amis." : "Connexion au port…"}</p></div>`;
  }
  const { L, prive, d } = wdListe(WDT.d, WDT.s),
    nb = "g" === WDT.s ? `${L.length} joueur${L.length > 1 ? "s" : ""} ${"t" === WDT.d ? "aujourd’hui" : "hier"}` : `${Object.keys(wdMoi().fr || {}).length} amis`;
  let mil = "";
  if ("h" === WDT.d) {
    const pod = wdPodium(L),
      reste = pod ? L.filter((e) => !(e.rg && e.rg < 4)) : L;
    mil = `<div class="wdt-mot"><span><small>${new Date(d + "T12:00").toLocaleDateString("fr", { weekday: "long", day: "numeric", month: "long" })}</small><b>Le mot était</b></span><span class="wdt-mt">${[...wAns(d).toUpperCase()].map((c) => `<i>${c}</i>`).join("")}</span></div>${pod}${reste.map((e) => wdLigne(e, "h", d)).join("")}`;
  } else mil = L.map((e) => wdLigne(e, "t", d)).join("");
  const vide = L.length < 2 && "a" === WDT.s && !Object.keys(wdMoi().fr || {}).length ? '<p class="wdt-vide">Ajoute des amis dans Social pour comparer vos parties.</p>' : !L.length ? `<p class="wdt-vide">Personne pour l’instant.</p>` : "";
  const pied = "h" === WDT.d ? "Classement figé à minuit" : prive ? `${prive} ami${prive > 1 ? "s gardent leur" : " garde son"} résultat privé` : "";
  return `<div class="${cls}" id="wdtir">${vague}${tete}<div class="wdt-ch">${ch("a", "Amis")}${ch("g", "Global")}<span>${nb}</span></div>${mil}${vide}${pied ? `<p class="wdt-pied">${pied}</p>` : ""}</div>`;
}
function wdTirR() {
  const e = $("#wdtir");
  if (!e) return;
  const h = wdTir();
  h !== WDT.k && ((WDT.k = h), (e.outerHTML = h));
}
/* Le tiroir se met à jour quand les profils des amis changent (instantané du Social déjà ouvert) */
setInterval(() => {
  try {
    $("#wdtir") && !document.hidden && wdTirR();
  } catch (e) {}
}, 3e3);
Object.assign(act, {
  wdVoir: (v) => {
    ((WDT.o = WDT.o === v ? "" : v), wdTirR());
  },
  wdTb: (v) => {
    /^[th]$/.test(v) && ((WDT.d = v), wdTirR());
  },
  wdSc: (v) => {
    /^[ag]$/.test(v) && ((WDT.s = v), wdTirR());
  },
  wdShO: () => {
    ((WDT.g = 1), wdTirR());
  },
  wdShX: () => {
    ((WDT.g = 0), wdTirR());
  },
  wdSh: (v) => {
    if (!/^[pfn]$/.test(v)) return;
    try {
      (st.set("inf:sh", v), socMine());
    } catch (e) {}
    try {
      infLbSync();
    } catch (e) {}
    ((WDT.g = 0), wdTirR());
  },
  wdBv: (u) => {
    const me = wdMoi(),
      k = wdCle(u, wToday());
    if (!me.code || !SO.P[u] || (me.bv && me.bv[k])) return;
    if (!SO.got || !SO.can) {
      try {
        shToast("Connexion au port nécessaire.");
      } catch (e) {}
      return;
    }
    ((me.bv = Object.assign({}, me.bv || {}, { [k]: Date.now() })), st.set("soc:me", me));
    try {
      socMine();
    } catch (e) {}
    (vib && vib(15), wdTirR());
  },
});
