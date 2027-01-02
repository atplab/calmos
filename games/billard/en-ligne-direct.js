/* Billard en ligne en direct (v1977, demandé). Quand les deux joueurs sont à la table en même temps, lien WebRTC
   direct avec le module AHNET du air hockey (games/air-hockey/reseau.js, o.libre : n'interrompt pas le air hockey).
   Firestore = signalisation seulement (ahr/<rc>/p/h|g, écrits une fois puis effacés).
   - canal « etat » (non fiable) : la visée de celui qui joue (angle, puissance, effet, blanche en main), 20 i/s au plus ;
   - canal « ctl » (fiable) : « tir » au moment de la frappe (l'autre rejoue la même frappe en même temps), aussitôt suivi de
     « r » (v2208, biPrevoir) = l'état final calculé par le tireur, qui fait foi (même enregistrement que sc/<gid>), puis
     « ok » après sauvegarde.
   En direct, sc/<gid> n'est écrit qu'au début d'une partie, à la fin, tous les BI_SAUVE coups, en quittant la table,
   quand l'appli passe en arrière-plan et quand le lien tombe. Sans lien (réseau strict en 4G, ancienne version,
   adversaire absent) : une écriture par coup (coup + état final du tireur), envoyée dès la frappe, que l'autre rejoue.
   rc = code secret du salon direct, rangé dans la partie (seuls les deux joueurs lisent sc/<gid>) ; l = [0|1, 0|1] :
   chaque joueur a une version qui sait faire le direct. Hôte WebRTC = p[0] (6 offres au plus tant que l[1] = 0) ; p[1] écoute. */
const BI_SAUVE = 8;
function biDirect() {
  const o = BG && BG.mode === "online" && BG.on;
  return !!(o && o.lk && o.lk.ouvert && !o.lk.ferme);
}
// Visée de l'adversaire reçue il y a moins de 3 s.
function biVu() {
  const o = BG && BG.on;
  return !!(biDirect() && o.vt && performance.now() - o.vt < 3000);
}
function biLien(force) {
  const o = BG && BG.mode === "online" && BG.on;
  if (!o || o.lk || o.fini || !o.rc || document.hidden || !window.AHNET || !AHNET.dispo()) return;
  // Adversaire pas encore vu avec une version « direct » (nouvelle partie, ou ancienne version) : 6 offres au plus.
  if (o.me === 0 && !(o.l && o.l[1]) && (o.essais || 0) >= 6) return;
  if ((o.essais || 0) >= 20) return;
  const t = Date.now();
  /* Un réseau qui ne passe pas n'est plus abandonné pour toute la partie après 2 échecs (v2295, signalé : « on le voit pas
     positionner son bâton ») : on réessaie, de plus en plus rarement (biLienFin). */
  if (t < (o.pas || 0)) return;
  if (!force && t - (o.lt || 0) < 2e4) return;
  o.lt = t;
  o.essais = (o.essais || 0) + 1;
  const p = { attente: 1 },
    cb = {
      code: o.rc,
      moi: SO.uid,
      ami: o.opp,
      libre: 1,
      attente: 6e5,
      sauf: o.sauf || "",
      onOuvert: () => biLienOk(o),
      onFermer: (r, d, n) => biLienFin(o, r, n),
      onEtat: (m) => {
        o.rt = performance.now();
        BG && BG.on === o && biVueRecue(o, m);
      },
      onCtl: (m) => BG && BG.on === o && biCtl(o, m),
    };
  o.lk = p;
  (o.me === 0 ? AHNET.creer(cb) : AHNET.rejoindre(cb)).then(
    (n) => {
      o.lkn = n;
      if (o.lk === p && !o.fini) o.lk = n;
      else n.fermer();
    },
    () => o.lk === p && (o.lk = null),
  );
}
// Lien encore en attente (jamais ouvert) devenu inutile : on repart sur la bonne table, sans compter un essai de plus.
function biRelier(o) {
  const k = o.lk;
  if (!k || biDirect() || o.fini) return;
  o.pas = 0;
  o.lk = null;
  k.fermer && k.fermer();
  o.essais = Math.max(0, (o.essais || 0) - 1);
  setTimeout(() => BG && BG.on === o && cur === "billard" && biLien(1), 0);
}
function biLienOk(o) {
  o.ot = Date.now();
  o.pas = o.echec = 0;
  o.rt = performance.now();
  o.lk.envoyerCtl({ k: "salut", n: 2 });
  clearInterval(o.bt);
  o.bt = setInterval(() => biBattre(o), 2000);
  o.ve = 0;
  o.vj = "";
  if (BG && BG.on === o) {
    biUI();
    biDraw();
  }
}
/* Lien mort sans le dire (v2295) : WebRTC met jusqu'à 30 s à s'en rendre compte, et un coup parti dans ce vide ne se voyait pas.
   Les deux disent « je suis là » toutes les 2 s (rien sur Firebase). Silence de 7 s, ou coup sans accusé de réception après 2,5 s :
   le coup passe par Firestore et le lien se refait. Seulement avec une version qui répond (o.lv, appris par « salut »). */
function biBattre(o) {
  if (!BG || BG.on !== o || o.fini || !biDirect()) return clearInterval(o.bt);
  const t = performance.now();
  if (t - (o.bp || t) > 4000) o.rt = t; // c'est cet appareil qui dormait : on laisse à l'autre le temps de répondre
  o.bp = t;
  o.lk.envoyerEtat({ k: "p" });
  o.lv && t - o.rt > 7000 && biCouper(o);
}
function biCouper(o) {
  const k = o.lk;
  if (!k || !k.fermer) return;
  k.fermer();
  biLienFin(o, "perdu");
}
function biVerifie(o, r) {
  clearTimeout(o.vr);
  o.ok = 0;
  if (!o.lv) return;
  o.vr = setTimeout(() => {
    if (!BG || BG.on !== o || o.fini || (o.ok || 0) >= r.seq || document.hidden) return;
    o.ns && biSauve(o);
    biDirect() && biCouper(o);
  }, 2500);
}
function biLienFin(o, r, n) {
  o.lk = null;
  o.vt = 0;
  o.lv = 0;
  clearInterval(o.bt);
  clearTimeout(o.vr);
  if (o.fini) return;
  // Un lien qui a tenu plus d'une minute prouve que le réseau passe : on oublie les essais et les échecs d'avant.
  if (o.ot && Date.now() - o.ot > 6e4) o.essais = o.echec = 0;
  o.ot = 0;
  let d = o.me ? 1500 : 2500;
  n = n || o.lkn;
  o.me === 0 && n && n.distant && o.l && (o.l[1] = 1); // il a répondu : sa version sait faire le direct
  o.me === 1 && n && n.s && (o.sauf = n.s); // cette offre a servi : on attend la suivante
  if (r === "reseau") {
    // Connexion directe impossible : l'invité se remet tout de suite à l'écoute, l'hôte espace ses offres (5 s, 10 s, 20 s… 2 min).
    o.echec = (o.echec || 0) + 1;
    o.me || (d = Math.min(12e4, 5000 * 2 ** (o.echec - 1)));
  } else if (r === "relance") d = 0;
  o.pas = Date.now() + d - 50;
  clearTimeout(o.ltm);
  o.ltm = setTimeout(() => BG && BG.on === o && cur === "billard" && biLien(1), d);
  if (o.ns) {
    // Le joueur qui doit jouer sauvegarde tout de suite ; l'autre seulement s'il ne voit rien arriver.
    const s = o.ns;
    s.turn === o.me ? biSauve(o) : setTimeout(() => o.ns === s && biSauve(o), 5000);
  }
  if (!BG || BG.on !== o) return;
  if (BG.rp && BG.rp.att) setTimeout(() => BG && BG.on === o && BG.rp && BG.rp.att && biRecharger(o), 8000);
  biUI();
  biDraw();
}
// Sauvegarde Firestore de l'état en direct non encore écrit.
function biSauve(o) {
  const r = o.ns;
  if (!r) return;
  o.ns = null;
  o.nt = 0;
  o.sid = r.id;
  biEcrire(o, r, 0);
  o.lk && o.lk.envoyerCtl && o.lk.envoyerCtl({ k: "ok", id: r.id, seq: r.seq });
}
async function biEcrire(o, r, n) {
  try {
    const d = await scrDb();
    if (!d) throw 0;
    await d.collection("sc").doc(o.gid).set(r);
  } catch (e) {
    n < 6 && setTimeout(() => biEcrire(o, r, n + 1), 2500 * (n + 1));
  }
}
// Coup de l'adversaire perdu en route (lien tombé, rien sauvegardé) : on reprend l'état enregistré.
async function biRecharger(o) {
  try {
    const d = await scrDb(),
      s = d && (await d.collection("sc").doc(o.gid).get()),
      r = s && s.exists ? biClean(s.data()) : null;
    if (r && BG && BG.on === o && BG.rp && BG.rp.att) {
      BG.rp = null;
      biApply(r);
    }
  } catch (e) {}
}
const BI_VST = ["aim", "pow", "place"];
function biVueEnvoi() {
  const o = BG.on;
  if (!biDirect() || BG.turn !== o.me || !BI_VST.includes(BG.st)) return;
  const c = BG.b[0],
    m = {
      k: "v",
      s: o.seq,
      st: BG.st,
      a: +BG.aim.toFixed(4),
      p: +BG.pow.toFixed(3),
      sp: [+BG.sp[0].toFixed(2), +BG.sp[1].toFixed(2)],
      c: BG.hand ? [+c.x.toFixed(1), +c.y.toFixed(1)] : null,
    },
    j = JSON.stringify(m),
    t = performance.now(),
    dt = t - (o.ve || 0);
  if (j === o.vj && dt < 400) return; // rien de neuf (sinon rappel toutes les 0,4 s : canal non fiable)
  if (dt < 50) {
    clearTimeout(o.vtm);
    o.vtm = setTimeout(() => BG && BG.on === o && biVueEnvoi(), 55 - dt);
    return;
  }
  o.ve = t;
  o.vj = j;
  o.lk.envoyerEtat(m);
}
function biVueRecue(o, m) {
  const N = Number.isFinite,
    C = (v, a, b) => Math.max(a, Math.min(b, v));
  if (
    !m ||
    m.k !== "v" ||
    m.s !== o.seq ||
    BG.turn === o.me ||
    !BI_VST.includes(BG.st) ||
    !BI_VST.includes(m.st) ||
    !N(m.a) ||
    !N(m.p) ||
    !Array.isArray(m.sp) ||
    !N(m.sp[0]) ||
    !N(m.sp[1])
  )
    return;
  BG.st = m.st;
  BG.aim = m.a;
  BG.pow = C(m.p, 0, 1);
  BG.sp = [C(m.sp[0], -1, 1), C(m.sp[1], -1, 1)];
  if (BG.hand && Array.isArray(m.c) && N(m.c[0]) && N(m.c[1])) {
    BG.b[0].x = C(m.c[0], 0, BI.W);
    BG.b[0].y = C(m.c[1], 0, BI.H);
  }
  const was = o.vt && performance.now() - o.vt < 3000;
  o.vt = performance.now();
  was || biUI();
  biDraw();
}
function biCtl(o, m) {
  if (!m || "object" != typeof m) return;
  o.rt = performance.now();
  if (m.k === "salut") return void (o.lv = +m.n || 0);
  if (m.k === "vu") return void (o.ok = Math.max(o.ok || 0, +m.seq || 0));
  if (m.k === "tir") {
    const sh = biCleanSh(m.sh);
    if (
      !sh ||
      m.id !== o.id ||
      m.seq !== o.seq ||
      BG.turn === o.me ||
      BG.st === "moving" ||
      BG.st === "strike" ||
      BG.st === "over"
    )
      return;
    // Même frappe, tout de suite ; l'état final du tireur arrive ensuite (« r ») et fait foi.
    BG.rp = { att: 1 };
    BG.b = biBalls(sh.pb);
    BG.brk = !!sh.brk;
    BG.pk = [];
    BG.aim = BG.da = sh.a;
    BG.sp = sh.sp.slice();
    o.vt = 0;
    biStrike(sh.pw, () => {
      biShoot(sh.pw, sh.a, sh.sp);
      biUI();
      biRun();
    });
    return;
  }
  if (m.k === "r") {
    const r = biClean(m.r);
    if (!r) return;
    o.lk && o.lk.envoyerCtl && o.lk.envoyerCtl({ k: "vu", seq: r.seq });
    biRecv(r);
    o.ns = r; // pas encore sauvegardé : chacun peut l'écrire si le lien tombe
    o.nt = r.id === o.sid ? (o.nt || 0) + 1 : 0;
    return;
  }
  if (m.k === "ok" && o.ns && o.ns.id === m.id && o.ns.seq <= m.seq) {
    o.ns = null;
    o.nt = 0;
    o.sid = m.id;
  }
}
// Appli en arrière-plan : on sauvegarde ce qui ne l'est pas ; au retour, on retente le direct.
document.addEventListener("visibilitychange", () => {
  const o = typeof BG !== "undefined" && BG && BG.mode === "online" && BG.on;
  if (!o || o.fini || cur !== "billard") return;
  if (document.hidden) {
    o.ht = Date.now();
    BG.pv && BG.pv(0);
    o.ns && biSauve(o);
    return;
  }
  o.pas = 0;
  // L'hôte endormi a pu rater la réponse à son offre, et l'invité n'essaie pas deux fois la même : nouvelle offre.
  if (o.me === 0 && o.lk && o.ht && Date.now() - o.ht > 8000) biRelier(o);
  biLien(1);
});
