/* HoHo en ligne par liens directs (v2234, demandé), même principe que Carcaché (« Liens directs », games/carcache/jeu.js) :
   module AHNET (games/air-hockey/reseau.js), relais Cloudflare compris. L'hôte (g.h) se relie à chaque ami et fait suivre
   les coups ; en cas de deux coups en même temps, celui de l'hôte compte.
   sc/<gid> n'est écrit par l'hôte qu'au début, à la fin, tous les UN_SAUVE coups, quand quelqu'un quitte la table ou met
   l'appli en arrière-plan, et quand un lien coupe. Tant qu'un joueur encore en jeu n'a pas de lien (réseau fermé, version
   plus vieille, table quittée) : à chaque coup, comme avant. Hôte muet plus de 10 s, endormi ou parti : les invités
   reviennent au document, et y remettent la partie si elle y est en retard.
   Reprise plus tard (8 h) : qui revient à la table lit le document, puis « toque » (ahr/<rc>k/p/g) : si l'hôte est là, il
   enregistre l'état exact et refait une offre à ce joueur ; sinon l'invité attend son offre et joue par le document.
   rc = code secret du lien, rangé dans la partie (seuls ses joueurs la lisent) ; l = { uid: 1 } : qui sait faire le direct.
   Messages « ctl » : S = état, h = battement de l'hôte (n, a = dernier coup), p = « tu es là ? », z = appli en
   arrière-plan, q = un invité quitte la table, x = l'hôte la quitte. */
const UN_SAUVE = 8;
const unRc = () => (window.AHNET ? "hh" + AHNET.code8() + AHNET.code8().slice(0, 4) : "");
const unCle = (S) => S.id + ":" + S.n + ":" + (S.at2 || 0);
/* a remplace-t-il c ? eg : à nombre de coups égal aussi (l'hôte, ou le document, a raison) */
const unNeuf = (a, c, eg) =>
  !c || (a.id !== c.id ? (a.at || 0) > (c.at || 0) : a.n > c.n || (!!eg && a.n === c.n && (a.at2 || 0) !== (c.at2 || 0)));
/* les autres vrais joueurs de la table ; actifs : sans ceux qu'un bot remplace */
const unAutres = (S, actifs) => S.S.filter((p) => p.u && p.u !== SO.uid && !(actifs && p.b)).map((p) => p.u);
const unRelieA = (o, u) => !!(o.L[u] && o.L[u].st);
/* chez l'invité : le lien vers l'hôte fait foi */
const unTenu = (o) => !!(o && !o.host && o.st && !o.muet);
/* hôte : tous ceux qui jouent ou qui viennent de revenir ont un lien */
function unTous(o, S) {
  const t = Date.now();
  return (
    unAutres(S, 1).every((u) => unRelieA(o, u)) && Object.keys(o.P).every((u) => t - o.P[u] > 3e5 || unRelieA(o, u))
  );
}
/* faut-il écouter le document ? hôte : sauf si tout le monde est relié (ou remplacé, et capable de toquer) */
function unDoitOuir(o, S) {
  if (!o.host) return !unTenu(o);
  return !(unTous(o, S) && unAutres(S).every((u) => unRelieA(o, u) || (S.l && S.l[u])));
}
function unOreille() {
  const o = UN.on,
    s = o && UN.subs[o.gid];
  if (!o || !UN.g) return;
  if (unDoitOuir(o, UN.g)) return void (s ? unOuir(o.gid) : unWatch(o.gid));
  clearTimeout(o.ht);
  if (s && s.un) {
    const f = s.un;
    s.un = null;
    f();
  }
}
const unBots = (S) => S.S.map((p) => (p.b ? 1 : 0)).join("");
/* enregistre la partie dans sc/<gid> */
function unEcrit(o, S) {
  o.cles.push(unCle(S));
  o.cles.length > 40 && o.cles.shift();
  ((o.nw = S.n), (o.nid = S.id), (o.et = Date.now()), (o.bo = unBots(S)));
  return o.ref.set(S).catch(() => {
    ((o.nw = -1), (o.nid = "")); // l'hôte réessaie (battement)
  });
}
const unRetard = (o, S) => o.nid !== S.id || o.nw < S.n;
const unSauve = (o, S) => unRetard(o, S) && unEcrit(o, S);
/* hôte : après chaque coup, d'où qu'il vienne */
function unNote(o, S) {
  (S.st === "end" || o.nid !== S.id || S.n - o.nw >= UN_SAUVE || o.bo !== unBots(S) || !unTous(o, S)) && unSauve(o, S);
  unOreille();
}
/* aux amis reliés, sauf celui de qui ça vient */
function unEnvoie(o, m, sauf) {
  for (const u in o.L) u !== sauf && unRelieA(o, u) && o.L[u].n && o.L[u].n.envoyerCtl(m);
}
/* mon coup (unCommit) est posé : le faire partir */
function unDiffuse(S) {
  const o = UN.on;
  o.mien = S.n;
  if (!o.host) return void o.n1.envoyerCtl({ t: "S", S });
  unEnvoie(o, { t: "S", S });
  unNote(o, S);
}
/* un état reçu devient la partie en cours */
function unPrend(o, S) {
  UN.G[o.gid] = S;
  UN.got[o.gid] = !0;
  o.S = S;
  clearTimeout(o.ht);
  unRoomSync(S);
  unTileUp();
}
/* instantané de sc/<gid> pendant que je suis à la table */
function unDocVient(a) {
  const o = UN.on,
    C = UN.g;
  if (o.host && o.cles.includes(unCle(a)) && !unNeuf(a, C)) return; // mon propre enregistrement
  if (unNeuf(a, C, !o.host)) {
    ((o.nw = a.n), (o.nid = a.id), (o.bo = unBots(a)));
    unPrend(o, a);
    if (UN.on === o && o.host) {
      unEnvoie(o, { t: "S", S: a });
      unOreille();
    }
    return;
  }
  if (unCle(a) === unCle(C)) return void ((o.nw = a.n), (o.nid = a.id));
  // le document est en retard sur la table (ou deux coups en même temps) : l'hôte le corrige ; sans lui, un invité à la fois
  if (o.host) return void unEcrit(o, C);
  ((o.nw = a.n), (o.nid = a.id), clearTimeout(o.ht));
  const rang = unAutres(C)
    .concat(SO.uid)
    .filter((u) => u !== o.hu)
    .sort()
    .indexOf(SO.uid);
  o.ht = setTimeout(
    () => o === UN.on && UN.g && !unTenu(o) && unSauve(o, UN.g),
    C.n === o.mien ? 300 : 1000 + 900 * rang,
  );
}
/* arrivée à la table (ou nouvelle partie du salon) */
async function unLie() {
  const g = UN.g;
  if (UN.on && (UN.scr !== "room" || UN.on.gid !== UN.room || !g || g.rc !== UN.on.rc)) unDelie();
  const s = UN.subs[UN.room];
  if (UN.on || UN.loc || UN.scr !== "room" || !g || !g.rc || !s || !s.ref) return;
  const t = Date.now(),
    frais = t - (g.at || 0) < 2e4 && g.n < 8,
    o = (UN.on = {
      gid: UN.room,
      rc: g.rc,
      ref: s.ref,
      host: g.h === SO.uid,
      hu: g.h,
      S: g,
      rtc: !!window.AHNET && AHNET.dispo(),
      L: {}, // hôte : { uid : { st, n, es, ec } }
      P: {}, // hôte : qui a toqué et n'est pas encore relié
      st: 0,
      n1: null, // invité : le lien vers l'hôte
      es: 0,
      ec: 0,
      nw: g.n, // dernier coup connu dans le document
      nid: g.id,
      bo: unBots(g), // … et qui y est remplacé par un bot
      cles: [],
      mien: -1,
      re: !frais && g.st === "play", // je reviens à une partie déjà commencée
      tq: frais ? t + 16000 : g.st === "play" ? t : 0, // quand toquer
      nk: 0,
      cal: frais ? 0 : t + (g.h === SO.uid ? 1200 : 3000), // le temps de savoir où en est la table
    });
  try {
    o.db = await scrDb();
  } catch (e) {}
  if (o !== UN.on || !o.db) return;
  if (!o.host) return unRejoint();
  o.uk = unPorte(o).onSnapshot(
    (d) => {
      if (o !== UN.on || !d.exists) return;
      const m = d.data() || {};
      unPorte(o).delete().catch(() => {});
      if (!g.p.includes(m.u) || m.u === SO.uid || Math.abs(Date.now() - (+m.t || 0)) > 9e5) return;
      unToc(m.u, m.r);
    },
    () => {},
  );
  UN.g.st === "play" && unAutres(UN.g, 1).forEach(unRelie);
}
const unPorte = (o) => o.db.collection("ahr").doc(o.rc + "k/p/g");
/* hôte : un ami revient à la table */
function unToc(u, r) {
  const o = UN.on,
    l = (o.L[u] = o.L[u] || { st: 0, n: null, es: 0, ec: 0 });
  l.v = 1;
  o.P[u] = Date.now();
  unSauve(o, UN.g);
  unOreille();
  if (!r) return; // ce téléphone n'a pas de lien direct
  if (l.j && !l.st && Date.now() - l.t < 6e4) return; // une offre récente l'attend déjà
  unLache(l);
  ((l.es = 0), (l.ec = Math.min(l.ec, 1)));
  unRelie(u);
}
function unLache(l) {
  const n = l.n;
  ((l.st = 0), (l.n = null), (l.j = null));
  n && n.fermer();
}
/* hôte : offre à un ami. Jamais vu avec une version « direct » : 2 offres au plus */
function unRelie(u) {
  const o = UN.on;
  if (!o || !o.rtc || !UN.g) return;
  const l = (o.L[u] = o.L[u] || { st: 0, n: null, es: 0, ec: 0 });
  if (l.j || l.ec >= 2 || l.es >= (l.v || (UN.g.l && UN.g.l[u]) ? 10 : 2)) return;
  const j = (l.j = {}),
    la = () => o === UN.on && l.j === j;
  let ot = 0;
  l.es++;
  l.t = Date.now();
  AHNET.creer({
    code: o.rc + UN.g.p.indexOf(u),
    moi: SO.uid,
    ami: u,
    db: o.db,
    libre: 1,
    onOuvert: () => {
      if (!la() || !l.n) return;
      ((ot = Date.now()), (l.st = l.v = 1), (l.ec = 0));
      delete o.P[u];
      l.n.envoyerCtl({ t: "S", S: UN.g });
      unOreille();
    },
    onCtl: (m) => la() && UN.g && unEntend(m, u),
    onFermer: (r) => {
      if (!la()) return;
      ((l.st = 0), (l.n = null), (l.j = null));
      ot && Date.now() - ot > 6e4 && (l.es = 0);
      r === "reseau" && l.ec++;
      if (UN.g) {
        ot && UN.g.st === "play" && unSauve(o, UN.g);
        unOreille();
      }
      /^(perdu|reseau|annule)$/.test(r) &&
        setTimeout(() => o === UN.on && !l.j && unRelie(u), r === "perdu" ? 600 : 1500);
    },
  }).then(
    (n) => {
      if (!la()) return n.fermer();
      l.n = n;
    },
    () => l.j === j && (l.j = null),
  );
}
/* invité : attend l'offre de l'hôte (10 min, puis se remet à l'écoute) */
function unRejoint() {
  const o = UN.on;
  if (!o || o.host || !o.rtc || o.j || o.ec >= 2 || o.es >= 12) return;
  const j = (o.j = {}),
    la = () => o === UN.on && o.j === j;
  let ot = 0;
  o.es++;
  AHNET.rejoindre({
    code: o.rc + UN.g.p.indexOf(SO.uid),
    moi: SO.uid,
    ami: o.hu,
    db: o.db,
    libre: 1,
    attente: 6e5,
    sauf: o.sauf || "",
    onOuvert: () => {
      if (!la() || !o.n1) return;
      ot = o.vuH = Date.now();
      ((o.st = 1), (o.muet = o.dodo = o.ec = o.nk = o.tq = o.kn = 0));
      o.n1.envoyerCtl({ t: "S", S: UN.g });
      unOreille();
    },
    onCtl: (m) => la() && UN.g && unEntend(m),
    onFermer: (r) => {
      if (!la()) return;
      r === "reseau" && (o.ec++, o.n1 && o.n1.s && (o.sauf = o.n1.s)); // cette offre-là ne passe pas
      ot && Date.now() - ot > 6e4 && (o.es = 0);
      ot && (o.tq = Date.now() + 8000);
      ((o.st = 0), (o.n1 = null), (o.j = null), (o.muet = 0));
      UN.g && unOreille();
      setTimeout(() => o === UN.on && unRejoint(), 900);
    },
  }).then(
    (n) => {
      if (!la()) return n.fermer();
      o.n1 = n;
    },
    () => o.j === j && ((o.j = null), (o.ec = 2)),
  );
}
/* invité : prévenir l'hôte que je suis (de nouveau) à la table */
function unToque(o) {
  const ab = UN.g.S.some((p) => p.u === SO.uid && p.b),
    r = o.rtc && o.ec < 2 ? 1 : 0;
  if (!r && !ab && !(o.re && !o.nk)) return void (o.tq = 0); // sans lien, l'hôte écrit déjà chaque coup
  o.nk++;
  o.kn = 1;
  o.tq = o.nk < 2 ? Date.now() + 12000 : ab ? Date.now() + 24e4 : 0; // remplacé par un bot, sans lien : rester signalé
  unPorte(o)
    .set({ v: 1, u: SO.uid, r, t: Date.now() })
    .catch(() => {});
}
/* message d'un lien ; u = l'ami (chez l'hôte) */
function unEntend(m, u) {
  const o = UN.on,
    C = UN.g;
  if (!m || typeof m !== "object") return;
  let S = null;
  try {
    S = m.S ? unClean(m.S, o.gid) : null;
  } catch (e) {}
  if (S && !(/^(play|end)$/.test(S.st) && S.rc === o.rc && S.h === o.hu && Number.isFinite(S.n))) S = null;
  if (u) {
    if (m.t === "p") return o.L[u].n.envoyerCtl(unBat());
    if (m.t === "q") {
      unLache(o.L[u]);
      unSauve(o, C);
      return unOreille();
    }
    if (S && unNeuf(S, C)) {
      unPrend(o, S);
      if (o !== UN.on) return;
      unEnvoie(o, { t: "S", S }, u);
      unNote(o, S);
    } else if (S && unCle(S) !== unCle(C)) o.L[u].n.envoyerCtl({ t: "S", S: C }); // en retard, ou deux coups en même temps
    m.t === "z" && unSauve(o, UN.g);
    return;
  }
  o.vuH = Date.now();
  S && unNeuf(S, C, 1) && unPrend(o, S);
  if (o !== UN.on) return;
  if (m.t === "z") {
    // l'hôte met l'appli en arrière-plan : le document prend le relais tout de suite
    ((o.muet = o.dodo = 1), unOreille());
  } else if (m.t === "x") {
    const n = o.n1;
    ((o.st = 0), (o.n1 = null), (o.j = null), (o.muet = o.tq = 0));
    n && n.fermer();
    unOreille();
    setTimeout(() => o === UN.on && unRejoint(), 1500); // s'il revient
  } else {
    m.t === "h" && (o.dodo = 0);
    const av = o.muet && !o.dodo;
    if (av) ((o.muet = o.tq = 0), unOreille());
    if (av || (m.t === "h" && (m.i !== UN.g.id || m.n !== UN.g.n || m.a !== (UN.g.at2 || 0))))
      o.n1.envoyerCtl({ t: "S", S: UN.g }); // l'un de nous deux a manqué un coup : l'hôte tranche
  }
}
const unBat = () => ({ t: "h", i: UN.g.id, n: UN.g.n, a: UN.g.at2 || 0 });
/* je quitte la table (la partie, elle, continue) */
function unDelie() {
  const o = UN.on;
  if (!o) return;
  UN.on = null;
  clearTimeout(o.ht);
  const S = o.S;
  if (o.host) {
    unSauve(o, S);
    unEnvoie(o, { t: "x", S });
  } else {
    unTenu(o) && Date.now() - o.vuH > 5000 && unEcrit(o, S); // l'hôte ne répond peut-être plus
    o.st && o.n1.envoyerCtl({ t: "q", S });
    o.kn && unPorte(o).delete().catch(() => {});
  }
  try {
    o.uk && o.uk();
  } catch (e) {}
  setTimeout(() => {
    // le temps que le dernier message parte
    o.n1 && o.n1.fermer();
    for (const u in o.L) o.L[u].n && o.L[u].n.fermer();
  }, 1500);
  unOuir(o.gid); // « À toi de jouer » continue de suivre la partie
}
/* chaque seconde : l'hôte dit qu'il est là (4 s), l'invité s'en assure (10 s) */
setInterval(() => {
  const o = UN.on,
    t = Date.now();
  if (!o) return;
  if (cur !== "hoho" || UN.scr !== "room" || UN.room !== o.gid || !$("#ung")) return unDelie();
  if (document.hidden || !UN.g || !o.db) return;
  if (o.host) {
    if (t - (o.hb || 0) > 4000) {
      o.hb = t;
      unEnvoie(o, unBat());
      o.nw < 0 && t - o.et > 5000 && unEcrit(o, UN.g);
    }
  } else {
    if (unTenu(o) && t - o.vuH > 10000) {
      ((o.muet = 1), (o.tq = t), (o.nk = 0));
      unOreille();
    }
    o.tq || o.dodo || unTenu(o) || (UN.g.S.some((p) => p.u === SO.uid && p.b) && (o.tq = t));
    o.tq && t >= o.tq && !unTenu(o) && !o.dodo && unToque(o);
  }
  if (t - (o.ou || 0) > 5000) ((o.ou = t), unOreille());
}, 1000);
document.addEventListener("visibilitychange", () => {
  const o = UN.on,
    t = Date.now();
  if (!o || !UN.g) return;
  if (document.hidden) {
    o.hid = t;
    if (o.host) {
      unSauve(o, UN.g);
      unEnvoie(o, { t: "z", S: UN.g });
    } else if (o.st && o.n1) o.n1.envoyerCtl({ t: "z", S: UN.g });
    return;
  }
  o.cal = t + 1200; // les nouvelles d'abord, avant de jouer pour les absents
  if (o.host) {
    o.hb = t;
    // relu une fois (les amis ont pu continuer par le document), puis l'écoute s'arrête d'elle-même
    if (t - (o.hid || t) > 5000) ((o.ou = t), unOuir(o.gid));
    unEnvoie(o, unBat());
  } else if (o.st && o.n1) {
    o.vuH = Math.max(o.vuH, t - 7000);
    o.n1.envoyerCtl({ t: "p" });
  }
});
