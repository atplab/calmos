/* Social, refonte « Le port des amis » — étape 8 : visite d'aquarium.
   - Vitrine : mes aquariums ouverts, en version courte, dans un document séparé vitrine/<uid>
     ({v: 1, t, <aquarium>: {f: [[id, nom?]], d: [décors posés], c: {copies}, p: {id: [x, b, z?, r?]}}}).
     Écrit seulement quand il change (clé vt:k, au plus une fois toutes les 2 min, seulement si j'ai des amis),
     à chaque passage de socMine. Lu une fois par visite ; si le document n'existe pas encore (ami sur une ancienne
     version), le Lagon est repris de l'ancien champ q du profil.
   - Visite : plein écran avec l'aquarium et le moteur 3D d'ici. Pendant la visite (V), aqRead renvoie le bassin de
     l'ami, st.get("aq:md") son aquarium (thème, taille, musique) ; rien n'est enregistré (aqSave, aq:md, objet du
     bassin, aqRewards bloqués) ; socMine/socPush lisent mes vraies données (V.pause). Les animaux de packs que je
     n'ai pas sont ajoutés à FISH le temps de la visite. L'interface du propriétaire est cachée (body.vitr).
   - Nourrir : +XP au propriétaire, une fois par jour : nr = {"<propriétaire>": jour} dans MON profil ; le
     propriétaire le lit dans les profils de ses amis et crédite une fois par (ami, jour) (vt:nr) : 3 % du niveau.
   - Bravo : un par aquarium pour toujours : va = {"<propriétaire>": "abcdefhp"} dans mon profil ; reçus comptés
     dans nw:br (« N bravos reçus » de mon profil).
   - Ouverte par « Son aquarium » (profil d'un ami), les hublots et « Visiter » des nouvelles « a accueilli … ». */
(() => {
  const P = window.PORT;
  if (!P || typeof aquaScreen !== "function" || !window.AQJ) return;
  const { avatar, ci, esc2, NOMAQ } = P;
  const MODES = ["a", "b", "c", "d", "e", "f", "h", "po"],
    LET = { a: "a", b: "b", c: "c", d: "d", e: "e", f: "f", h: "h", po: "p" },
    COURT = { a: "Lagon", b: "Atlantide", c: "Zen", d: "Abysses", e: "Récif", f: "Étoiles", h: "Mangrove", po: "Polaire" },
    LR = { "001": 1, "002": 1, "011": 1, "012": 1, 101: 1, 102: 1, 111: 1, 112: 1 },
    JOUR = 864e5;
  /* animaux du Pack Crustacés (copie de CRU de boutique-v2.js, qui n'est pas exposé) */
  const CRUX = [
    { id: "crabe", n: "Crabe", p: 280, sh: "zv_crabe", b: "#e05a2a", f: "#fbe8d8", sz: 0.9 },
    { id: "crevette", n: "Crevette nettoyeuse", p: 230, sh: "zv_crevette", b: "#ffc890", f: "#d8302a", sz: 0.8 },
    { id: "bernard", n: "Bernard-l'ermite", p: 310, sh: "zv_bernard", b: "#f2e6d0", f: "#d83a24", sz: 0.9 },
    { id: "homard", n: "Homard", p: 430, sh: "zv_homard", b: "#6b5228", f: "#d8582a", sz: 1.1 },
  ].map((e) => ({ ...e, pk: "crustaces", pack: "crustaces", nv: 1 }));
  const K = 'stroke="#4a2210" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"',
    POUCE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 10.5h2.6l2.6-6.2c1.7 0 2.7 1.2 2.4 2.9l-.6 3.3h4.6c1.3 0 2.2 1.2 1.9 2.4l-1.6 6.6c-.2 1-1.1 1.7-2.1 1.7H7.5z" fill="#ffd16a" ${K}/><rect x="2.8" y="10" width="4.4" height="11" rx="1.2" fill="#5fc0ec" ${K}/></svg>`,
    FLOC = `<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-28 10 9)"><rect x="5" y="4.5" width="9" height="12" rx="2.2" fill="#ffd16a" ${K}/><rect x="4.4" y="2.4" width="10.2" height="3.4" rx="1.3" fill="#e8743a" ${K}/><path d="M7.5 9.5h4M7.5 12.5h3" stroke="#e8743a" stroke-width="1.4" stroke-linecap="round"/></g><path d="M15.6 14.2l1.8.6-.9 1.6zM19 17.4l1.7.2-.6 1.6zM15.4 19.6l1.6.5-.9 1.4z" fill="#ff8a2a" ${K}/></svg>`,
    RET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="#123a63" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    VIS = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.8" y="6" width="18.4" height="13" rx="2" fill="#5fc0ec"/><path d="M3 18.4c2.6-1.8 5.2-2 7.8-1.2s5.6.7 10.2-1V19H3z" fill="#f2c57c"/><path d="M10.5 12.6c1.5-2.2 3.8-2.8 5.8-1.4l2.1-1.3v5.4l-2.1-1.3c-2 1.4-4.3.8-5.8-1.4z" fill="#ff8a2a" ${K}/><rect x="2.8" y="6" width="18.4" height="13" rx="2" fill="none" stroke="#4a2210" stroke-width="1.6"/></svg>`;
  const moi = () => st.get("soc:me", null);
  const jour = () => {
    const d = new Date();
    return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / JOUR);
  };
  const nomDe = (f) => {
    try {
      return cvNm(f);
    } catch (e) {
      return (SO.P[f] && SO.P[f].name) || "Ton ami";
    }
  };
  const toast = (s) => {
    try {
      shToast(s);
    } catch (e) {}
  };
  const r1 = (x) => Math.round(x * 10) / 10;

  /* ---------- ma vitrine ---------- */
  function court(e) {
    const f = [],
      d = [],
      c = {},
      p = {};
    FISH.forEach((F) => {
      const x = e.f && e.f[F.id];
      x && x.on && f.push(x.n ? [F.id, aqClN(x.n)] : [F.id]);
    });
    Object.entries(e.d || {}).forEach(([id, v]) => 1 === v && DECO.some((t) => t.id === id && !t.cache) && d.push(id));
    Object.entries(e.dc || {}).forEach(([id, n]) => (n = Math.min(30, Math.floor(+n) || 0)) > 0 && DECO.some((t) => t.id === id) && (c[id] = n));
    Object.entries(e.p || {})
      .filter(([id, q]) => {
        const [b, k] = id.split("#");
        return q && "number" == typeof q.x && "number" == typeof q.b && (k ? +k <= (c[b] || 0) : d.includes(b));
      })
      .sort((x, y) => (x[1].t || 0) - (y[1].t || 0))
      .forEach(([id, q]) => {
        const z = q.z > 0 && 1 !== q.z ? Math.round(q.z * 100) / 100 : 1,
          r = Math.round(+q.r || 0),
          a = [r1(q.x), r1(q.b)];
        (1 !== z || r) && a.push(z);
        r && a.push(r);
        p[id] = a;
      });
    const o = { f, d, p };
    Object.keys(c).length && (o.c = c);
    return o;
  }
  function monDoc() {
    const o = { v: 1 };
    let qs = [];
    try {
      qs = pjAqs();
    } catch (e) {}
    qs.forEach((q) => {
      try {
        const e = "a" === q.v ? st.get("aq", null) : st.get(AQJ.AKF(q.v), null);
        e && e.f && (o[q.v] = court(e));
      } catch (x) {}
    });
    /* la maison de son Zeni, pour la ville des amis (éteint : VILLE_EN_LIGNE, games/demenagement/pont.js) */
    const z = window.VILLE_EN_LIGNE && (st.get("dg:s", null) || {}).zeni;
    z && (o.mz = { mur: z.mur, sol: z.sol, vue: z.vue, o: z.o });
    return o;
  }
  let db = null,
    pub = 0;
  const base = async () => db || (db = await window.claude.use("db"));
  async function publier() {
    if ((V && !V.pause) || pub || !SO.got || !SO.can || !SO.uid || !window.claude) return;
    const me = moi();
    if (!me || !me.code || !Object.values(me.fr || {}).some((x) => x > 0)) return; /* pas d'ami : personne pour la voir */
    const D = monDoc(),
      k = SO.uid + JSON.stringify(D);
    if (k === st.get("vt:k", "") || Date.now() - (+st.get("vt:t", 0) || 0) < 12e4) return;
    pub = 1;
    try {
      const b = await base();
      if (!b) return;
      await b.collection("vitrine").doc(SO.uid).set(Object.assign(D, { t: Date.now() }));
      st.set("vt:k", k);
      st.set("vt:t", Date.now());
    } catch (e) {
    } finally {
      pub = 0;
    }
  }

  /* ---------- vitrine d'un ami ---------- */
  async function lire(uid) {
    if (window.VITRINE && VITRINE.test) return VITRINE.test(uid);
    const b = await base();
    if (!b) return null;
    const r = await b.collection("vitrine").doc(uid).get();
    return r && r.exists ? r.data() : null;
  }
  /* aquariums lisibles (validés) ; ancien profil : le Lagon d'après q */
  function aquariums(doc, p) {
    const A = {},
      okF = (id) => "string" == typeof id && /^[a-z0-9_]{1,24}$/.test(id),
      okD = (id) => "string" == typeof id && DECO.some((t) => t.id === id),
      n = (x) => (isFinite(+x) ? Math.max(-200, Math.min(300, +x)) : 0);
    const net = (c) => {
      if (!c || "object" != typeof c || !Array.isArray(c.f)) return null;
      const o = { f: [], d: [], c: {}, p: {} };
      c.f.slice(0, 40).forEach((x) => Array.isArray(x) && okF(x[0]) && o.f.push([x[0], "string" == typeof x[1] ? aqClN(x[1]) : ""]));
      (Array.isArray(c.d) ? c.d : []).slice(0, 80).forEach((id) => okD(id) && o.d.push(id));
      c.c && "object" == typeof c.c && Object.entries(c.c).forEach(([id, k]) => okD(id) && (k = Math.min(30, Math.floor(+k) || 0)) > 0 && (o.c[id] = k));
      c.p &&
        "object" == typeof c.p &&
        Object.entries(c.p)
          .slice(0, 200)
          .forEach(([id, q]) => {
            const [b, k] = String(id).split("#");
            Array.isArray(q) && okD(b) && (!k || /^\d{1,2}$/.test(k)) && (o.p[id] = [n(q[0]), n(q[1]), q[2] > 0 ? Math.min(4, +q[2]) : 1, n(q[3])]);
          });
      return o;
    };
    doc && "object" == typeof doc && MODES.forEach((v) => {
      const o = net(doc[v]);
      o && (A[v] = o);
    });
    if (!Object.keys(A).length && p && p.q && Array.isArray(p.q.f))
      A.a = net({ f: p.q.f, d: p.q.d, p: Object.fromEntries(Object.entries(p.q.p || {}).map(([k, q]) => [k, q])) });
    return A;
  }
  function bassin(c) {
    const t = Date.now(),
      e = { f: {}, d: {}, dc: {}, p: {}, pl: {}, ws: ["nuit"], w: "nuit", fc: t, wc: t, at: t, rb: 1, lr: Object.assign({}, LR), lt: 3 };
    c.f.forEach(([id, n]) => (e.f[id] = { on: 1, t, n: n || "" }));
    c.d.forEach((id) => (e.d[id] = 1));
    Object.assign(e.dc, c.c);
    Object.entries(c.p).forEach(([id, q], i) => (e.p[id] = { x: q[0], b: q[1], t: i + 1, z: q[2] || 1, r: q[3] || 0 }));
    return e;
  }
  const injecter = (ids) => {
    const L = [];
    ids.forEach((id) => {
      if (FISH.some((x) => x.id === id)) return;
      const x = (window.PKFISH || []).concat(CRUX).find((y) => y.id === id);
      x && (FISH.push(x), L.push(x));
    });
    return L;
  };
  const retirer = (L) =>
    (L || []).forEach((x) => {
      const i = FISH.indexOf(x);
      i >= 0 && FISH.splice(i, 1);
    });

  /* ---------- bac à sable de la visite ---------- */
  let V = null;
  const actif = () => !!(V && V.e && !V.pause);
  {
    const rd = aqRead;
    aqRead = function () {
      if (actif()) {
        try {
          V.e.w = aqThemeW();
        } catch (x) {}
        return V.e;
      }
      return rd.apply(this, arguments);
    };
    const sv = aqSave;
    aqSave = function () {
      if (actif()) return;
      return sv.apply(this, arguments);
    };
    const g0 = st.get;
    st.get = function (k) {
      if ("aq:md" === k && actif()) return V.v;
      return g0.apply(this, arguments);
    };
    const s0 = st.set;
    st.set = function (k, t) {
      if (V && ("aq:md" === k || (V.e && t === V.e))) return;
      return s0.apply(this, arguments);
    };
    if ("function" == typeof aqRewards) {
      const rw = aqRewards;
      aqRewards = function () {
        if (actif()) return;
        return rw.apply(this, arguments);
      };
    }
    /* mes données publiées restent les miennes pendant la visite */
    const pause = (fn) =>
      function () {
        if (!V) return fn.apply(this, arguments);
        const p0 = V.pause;
        V.pause = 1;
        try {
          return fn.apply(this, arguments);
        } finally {
          V && (V.pause = p0);
        }
      };
    const mine = window.socMine;
    socMine = pause(function () {
      const r = mine.apply(this, arguments);
      try {
        recus();
        V || credit();
        publier();
      } catch (e) {}
      return r;
    });
    socPush = pause(socPush);
    "function" == typeof pjAqs && (window.pjAqs = pause(pjAqs));
    const fsh = act.aqfish;
    fsh && (act.aqfish = function () {
      if (V) return;
      return fsh.apply(this, arguments);
    });
    /* tout autre écran (onglet, notification…) termine la visite */
    const as = aquaScreen;
    aquaScreen = function () {
      V && !V.int && nettoyer();
      return as.apply(this, arguments);
    };
    const nv0 = nv;
    nv = function (e) {
      V && "aqua" !== e && nettoyer();
      return nv0.apply(this, arguments);
    };
  }

  /* ---------- XP reçue (amis qui ont nourri mes poissons) et bravos reçus ---------- */
  const ok = (f) => {
    const me = moi() || {};
    try {
      return me.fr && me.fr[f] > 0 && !cvBk(f);
    } catch (e) {
      return !!(me.fr && me.fr[f] > 0);
    }
  };
  const deja = () => {
    const r = {};
    Object.keys(st.get("vt:nr", {}) || {}).forEach((k) => {
      const [f, d] = k.split("|");
      +d > (r[f] || 0) && (r[f] = +d);
    });
    return r;
  };
  function credit() {
    const uid = SO.uid;
    if (!uid || !window.AQXP || !DVU.debut()) return;
    /* vt:nd = dernier jour déjà compté, par ami, sur l'un ou l'autre de mes appareils (deja-vu.js) */
    const nd = Object.assign({}, st.get("vt:nd", null) || deja()),
      vu = Object.assign({}, st.get("vt:nr", {}) || {}),
      j = jour(),
      Q = [];
    let ch = 0;
    Object.entries(SO.P || {}).forEach(([f, p]) => {
      const d = f !== uid && p && p.nr && p.nr[uid];
      if (!(d > 0) || vu[f + "|" + d]) return;
      vu[f + "|" + d] = Date.now();
      ch = 1;
      if (d <= (nd[f] || 0)) return;
      nd[f] = d;
      j - d <= 7 && ok(f) && Q.push(f);
    });
    if (!ch) return;
    st.set("vt:nr", Object.fromEntries(Object.entries(vu).sort((a, b) => b[1] - a[1]).slice(0, 300)));
    st.set("vt:nd", nd);
    if (!Q.length) return;
    let x = 0;
    try {
      x = AQXP.gagner(Q.length * Math.max(5, Math.round(AQXP.niveau().besoin * 0.03))) || 0;
    } catch (e) {}
    x && toast((1 === Q.length ? nomDe(Q[0]) + " a nourri" : Q.length + " amis ont nourri") + " tes poissons · +" + x + " XP");
  }
  function recus() {
    const uid = SO.uid;
    if (!uid) return;
    const vu = Object.assign({}, st.get("nw:br", {}) || {});
    let ch = 0;
    Object.entries(SO.P || {}).forEach(([f, p]) => {
      const s = f !== uid && p && p.va && p.va[uid];
      s && [...s].forEach((c) => {
        const k = f + "|aq" + c;
        k in vu || ((vu[k] = Date.now()), (ch = 1));
      });
    });
    ch && st.set("nw:br", vu);
  }

  /* ---------- visite ---------- */
  const nourri = (uid) => {
    const me = moi();
    return !!(me && me.nr && me.nr[uid] === jour());
  };
  const applaudi = (uid, v) => {
    const me = moi();
    return !!(me && me.va && (me.va[uid] || "").includes(LET[v]));
  };
  const bravos = (uid, v) => {
    const L = Object.entries(SO.P || {}).filter(([f]) => f !== SO.uid && f !== uid).map(([, p]) => p);
    moi() && L.push(moi());
    return L.filter((p) => p && p.va && (p.va[uid] || "").includes(LET[v])).length;
  };
  let charge = 0;
  async function ouvrir(arg) {
    const [uid, x] = String(arg || "").split("|");
    if (V || charge || !SOK.test(uid) || uid === SO.uid || !SO.P[uid]) return;
    const p = SO.P[uid],
      nom = nomDe(uid);
    charge = 1;
    document.body.classList.add("vt-att");
    let doc = null;
    try {
      doc = await lire(uid);
    } catch (e) {}
    charge = 0;
    document.body.classList.remove("vt-att");
    const A = aquariums(doc, p),
      L = MODES.filter((v) => A[v]);
    if (!L.length) return toast("L'aquarium de " + nom + " n'est pas encore visible : " + nom + " doit ouvrir Calmos avec la dernière version.");
    let v = L[0];
    if (x && 0 === x.indexOf("f:")) v = L.find((m) => A[m].f.some((y) => y[0] === x.slice(2))) || v;
    else if (x && A[x]) v = x;
    else {
      try {
        const f = pjFond(p);
        A[f] && (v = f);
      } catch (e) {}
    }
    const R = { vw: SO.vw, pf: SO.pf, cv: SO.cv, y: scrollY };
    V = { uid, p, nom, A, L, v, e: null, add: [], R };
    poser(v);
    document.body.classList.add("vitr");
    (V.bk = window.__calmosBack), (window.__calmosBack = V.fn = () => (quitter(), !0));
    ecran();
    try {
      vib(10);
    } catch (e) {}
  }
  function poser(v) {
    retirer(V.add);
    V.v = v;
    V.e = bassin(V.A[v]);
    V.add = injecter(Object.keys(V.e.f));
  }
  function ecran() {
    V.int = 1;
    try {
      aquaScreen();
    } finally {
      V && (V.int = 0);
    }
    habiller();
  }
  function habiller() {
    const fs = document.querySelector(".aqfs");
    if (!V || !fs) return;
    fs.classList.add("vt");
    let u = fs.querySelector(".vt-ui");
    u || (fs.insertAdjacentHTML("beforeend", '<div class="vt-ui"></div>'), (u = fs.querySelector(".vt-ui")));
    const { uid, p, nom, v, L } = V,
      n = V.A[v].f.length,
      nr = nourri(uid),
      bv = applaudi(uid, v),
      nb = bravos(uid, v),
      lv = p.g && p.g.x;
    u.innerHTML =
      `<div class="vt-hd"><button class="vt-ret" data-a="vtX" aria-label="Revenir au port">${RET}</button><div class="vt-id">${avatar(uid, p, " vt-av")}<span><b>Aquarium de ${esc2(nom)}</b><small>${esc2(NOMAQ[v] || "Aquarium")} · ${n} ${n > 1 ? "animaux" : "animal"}${lv ? " · palier " + lv : ""}</small></span></div></div>` +
      (L.length > 1
        ? `<div class="vt-tabs" role="tablist" aria-label="Aquariums de ${esc2(nom)}">${L.map((m) => `<button role="tab" aria-selected="${m === v}" class="${m === v ? "on" : ""}" data-a="vtAq" data-v="${m}">${COURT[m]}</button>`).join("")}</div>`
        : "") +
      `<div class="vt-bas">${
        nr
          ? `<div class="pt-btn vt-b vt-fait" aria-disabled="true">${ci(FLOC, 34)}<span><b>Nourris aujourd'hui</b><small>Reviens demain</small></span></div>`
          : `<button class="pt-btn tea vt-b" data-a="vtNr">${ci(FLOC, 34)}<span><b>Nourrir</b><small>1 fois par jour · +XP</small></span></button>`
      }${
        bv
          ? `<div class="pt-btn vt-b vt-fait vt-bvo" aria-disabled="true">${ci(POUCE, 34)}<span><b>Bravo envoyé${nb > 1 ? " · " + nb : ""}</b><small>Pour cet aquarium</small></span></div>`
          : `<button class="pt-btn vio vt-b" data-a="vtBv">${ci(POUCE, 34)}<span><b>Bravo${nb ? " · " + nb : ""}</b><small>Une fois par aquarium</small></span></button>`
      }</div>`;
    const t = u.querySelector(".vt-tabs .on");
    t && t.scrollIntoView && requestAnimationFrame(() => t.scrollIntoView({ block: "nearest", inline: "center" }));
  }
  function nettoyer() {
    if (!V) return;
    const W = V;
    V = null;
    retirer(W.add);
    window.__calmosBack === W.fn && (window.__calmosBack = W.bk);
    document.body.classList.remove("vitr");
    return W;
  }
  function quitter() {
    const W = nettoyer();
    if (!W) return;
    try {
      act.tab("soc");
    } catch (e) {
      socScreen();
    }
    SO.vw = W.R.vw;
    SO.pf = W.R.pf;
    SO.h = "";
    try {
      socRefresh();
    } catch (e) {}
    requestAnimationFrame(() => scrollTo(0, W.R.y || 0));
  }
  const ecrire = (fn) => {
    const me = moi();
    if (!me || !SO.got || !SO.can) return void toast("Connexion au port nécessaire.");
    fn(me);
    st.set("soc:me", me);
    try {
      socMine();
    } catch (e) {}
    return 1;
  };
  document.addEventListener("keydown", (e) => "Escape" === e.key && V && !document.querySelector(".aqnv,.clz-nv,.clz-vo,#ptleg") && quitter());

  Object.assign(act, {
    vtOpen: (v) => ouvrir(v),
    vtX: () => quitter(),
    vtAq: (v) => {
      if (!V || !V.A[v] || v === V.v) return;
      poser(v);
      ecran();
      try {
        sfx(v === "a" ? 440 : 560, 0.12);
      } catch (e) {}
    },
    vtNr: () => {
      if (!V || nourri(V.uid)) return;
      const uid = V.uid,
        j = jour();
      if (
        !ecrire((me) => {
          const m = Object.fromEntries(Object.entries(me.nr || {}).filter(([, d]) => j - d < 8));
          m[uid] = j;
          me.nr = m;
        })
      )
        return;
      try {
        const ids = Object.keys(V.e.f).filter((id) => AQ3.vivant(id));
        ids.length && AQ3.nourrir(ids, ids);
      } catch (e) {}
      try {
        sfx(660, 0.15);
        vib(15);
      } catch (e) {}
      toast("Miam ! " + V.nom + " gagne de l'XP.");
      habiller();
    },
    vtBv: () => {
      if (!V || applaudi(V.uid, V.v)) return;
      const uid = V.uid,
        c = LET[V.v];
      if (
        !ecrire((me) => {
          me.va = Object.assign({}, me.va || {}, { [uid]: [...new Set((((me.va || {})[uid] || "") + c).split(""))].sort().join("") });
        })
      )
        return;
      try {
        vib(15);
      } catch (e) {}
      habiller();
    },
    /* mes hublots : ouvrent mon aquarium */
    vtMoi: (v) => {
      try {
        if ("a" !== v && !(AQJ.OK[v] && AQJ.OK[v]())) return;
        st.set("aq:md", v);
        act.tab("aqua");
      } catch (e) {}
    },
  });
  window.VITRINE = { ouvrir, quitter, publier, monDoc, aquariums, lire, actif: () => !!V, test: null, ICON: VIS };
})();
