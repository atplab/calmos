/* Musiques des aquariums (déc. 2026, choisies par l'utilisateur) : une musique enregistrée par thème,
   musiques/aquarium/<thème>.ogg (Opus 48 kHz, boucle exacte : la fin se recolle au début sans saut).
   - Jouée dans l'aquarium ouvert (les Jardins prennent celle du Lagon), aussi en mode Noël (au lieu de la
     musique de Noël) ; fondu court en changeant d'aquarium (≈ 0,6 s) ; les fichiers des autres aquariums sont préchargés
     (compressés, ≈ 9 Mo) pour ne plus avoir qu'à décoder.
   - Respecte « Musique » des réglages, le lecteur (une playlist choisie passe avant), ZNON, et se tait
     quand l'appli est en arrière-plan.
   - Pendant qu'elle joue : fond de l'appli baissé comme dans les jeux (aqMT.on lu par apply()), houle bsMu
     et musique de Noël coupées. Tant que le fichier n'est pas prêt (ou si le navigateur ne le lit pas),
     l'ancienne ambiance reste.
   - Un seul morceau décodé gardé en mémoire (≈ 55 Mo en PCM) ; libéré 3 min après la sortie de l'aquarium.
   - Revenir dans un aquarium dans les 3 minutes : sa musique reprend là où elle était (aqMT.P).
   - Sur le web, les fichiers sont gardés dans le cache « aq-musique-1 » (hors ligne).
   - Musiques des aquariums de packs payants (PACK : thème → pack) : HORS de l'app, des mises à jour et du site (v1882) ;
     servies par la Cloud Function musiquePack, qui vérifie l'achat (buys/<uid>.pk) avec le jeton du joueur connecté,
     puis gardées dans le cache « aq-musique-1 » (aussi dans l'app). */
var aqMT = {
  on: !1,
  V: 1,
  B: {},
  cur: null,
  src: null,
  out: null,
  libre: 0,
  T: 0,
  ici: !1,
  ko: {},
  Z: {},
  P: {},
  /* niveau de chaque musique enregistrée : même force que les musiques des jeux (polaire : moyenne des autres) */
  NV: { lagon: 0.42, atlantide: 0.45, zen: 0.62, abysses: 0.63, recif: 0.45, etoiles: 0.6, polaire: 0.52 },
  PACK: { polaire: "polaire" },
  /* pas encore de musique à elle : la Mangrove joue celle du Jardin zen */
  AL: { mangrove: "zen" },
  natif() {
    return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  },
  FN: "https://us-central1-calmonus.cloudfunctions.net/musiquePack",
  url(id) {
    return this.PACK[id] ? this.FN + "?p=" + encodeURIComponent(id) + "&v=" + this.V : "musiques/aquarium/" + id + ".ogg?v=" + this.V;
  },
  /* musique d'un aquarium de pack : seulement si le pack est possédé */
  permis(id) {
    const k = this.PACK[id];
    if (!k) return !0;
    try {
      return (typeof UNL === "function" && UNL()) || !!st.get("pk:" + k, 0);
    } catch (e) {
      return !1;
    }
  },
  dedans() {
    return !!document.querySelector(".aqfs") && document.body.dataset.xt === "aqua";
  },
  theme() {
    try {
      const id = (window.AQCAP && AQCAP().id) || "lagon";
      return this.AL[id] || id;
    } catch (e) {
      return "lagon";
    }
  },
  peut() {
    return (
      typeof AC !== "undefined" &&
      !!AC &&
      typeof mg !== "undefined" &&
      !!mg &&
      prefs().music &&
      !window.ZNON &&
      !(typeof PLK !== "undefined" && PLK && !PLPA) &&
      !document.hidden
    );
  },
  async charger(id) {
    if (this.B[id]) return this.B[id];
    if (!this.permis(id)) return null;
    if (this.B[id] === 0) return null;
    this.B[id] = 0;
    const u = this.url(id),
      natif = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform();
    try {
      let ab = this.Z[id];
      if (!ab) ab = await this.octets(id);
      if (!ab) throw 0;
      const buf = await new Promise((ok, ko) => AC.decodeAudioData(ab.slice(0), ok, ko));
      /* un seul morceau en mémoire : on garde celui qui joue */
      Object.keys(this.B).forEach((k) => k !== id && this.B[k] && k !== this.cur && delete this.B[k]);
      this.B[id] = buf;
      return buf;
    } catch (e) {
      delete this.B[id];
      this.ko[id] = (this.ko[id] || 0) + 1;
      this.ko[id] > 2 && this.maj();
      return null;
    }
  },
  /* fichier compressé (≈ 1,3 Mo), gardé pour décoder vite au changement d'aquarium */
  async octets(id) {
    if (this.Z[id]) return this.Z[id];
    if (!this.permis(id)) return null;
    const u = this.url(id),
      natif = this.natif() && !this.PACK[id];
    try {
      let r = null,
        c = null;
      if (!natif && window.caches) {
        try {
          c = await caches.open("aq-musique-1");
          r = await c.match(u);
        } catch (e) {}
      }
      if (!r) {
        let h = {};
        if (this.PACK[id]) {
          const j = window.fbShop && fbShop.jeton && (await fbShop.jeton());
          if (!j) throw 0;
          h = { Authorization: "Bearer " + j };
        }
        r = await fetch(u, { headers: h });
        if (!r.ok) throw 0;
        c && c.put(u, r.clone()).catch(() => {});
      }
      return (this.Z[id] = await r.arrayBuffer());
    } catch (e) {
      return null;
    }
  },
  /* précharge (sans décoder) les musiques des autres aquariums, une par une, au calme */
  precharger() {
    if (this.pre) return;
    this.pre = 1;
    const L = ["lagon", "atlantide", "zen", "abysses", "recif", "etoiles", "polaire"];
    const un = (i) =>
      i < L.length &&
      setTimeout(() => (this.permis(L[i]) ? this.octets(L[i]) : Promise.resolve()).then(() => un(i + 1)), 400);
    setTimeout(() => un(0), 3000);
  },
  sortie() {
    if (!this.out) {
      this.out = AC.createGain();
      this.out.gain.value = 0;
      this.out.connect(mg);
    }
    return this.out;
  },
  jouer(id, buf) {
    const A = AC,
      t = A.currentTime,
      o = this.sortie();
    this.arreter(0.6);
    const g = A.createGain(),
      s = A.createBufferSource();
    s.buffer = buf;
    s.loop = !0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(this.NV[id] || 0.52, t + 0.7);
    s.connect(g);
    g.connect(o);
    /* reprise là où elle était si on revient dans les 3 minutes */
    const q = this.P[id],
      off = q && Date.now() - q.t < 18e4 ? q.p % buf.duration : 0;
    s.start(t + 0.02, off);
    this.src = { s, g, id, t0: t + 0.02 - off, d: buf.duration };
    this.cur = id;
  },
  arreter(d) {
    const x = this.src;
    if (!x) return;
    this.src = null;
    try {
      const t = AC.currentTime;
      this.P[x.id] = { p: Math.max(0, t - x.t0) % x.d, t: Date.now() };
      x.g.gain.cancelScheduledValues(t);
      x.g.gain.setValueAtTime(x.g.gain.value, t);
      x.g.gain.linearRampToValueAtTime(0, t + d);
      x.s.stop(t + d + 0.05);
    } catch (e) {}
  },
  /* appelée à l'ouverture et au changement d'aquarium, en sortant, et toutes les secondes */
  maj() {
    clearTimeout(this.T);
    const ici = this.dedans();
    if (ici || this.src) this.T = setTimeout(() => this.maj(), 1000);
    if (!ici) {
      if (this.src || this.on) {
        this.arreter(1.2);
        this.cur = null;
        this.etat(!1);
      }
      this.libre ||
        (this.libre = setTimeout(() => {
          this.libre = 0;
          this.dedans() || (this.B = {});
        }, 18e4));
      return;
    }
    clearTimeout(this.libre);
    this.libre = 0;
    const id = this.theme();
    if (typeof AC === "undefined" || !AC) return;
    if ((this.ko[id] || 0) > 2) return this.etat(!1);
    const
      buf = this.B[id];
    if (!buf) {
      this.src && this.src.id !== id && this.arreter(0.5);
      buf !== 0 && this.charger(id).then((b) => b && this.maj());
      return;
    }
    (!this.src || this.src.id !== id) && this.jouer(id, buf);
    this.etat(!0);
    this.precharger();
  },
  /* volume selon les réglages ; on = notre musique s'entend vraiment */
  etat(veut) {
    const on = !!(veut && this.src && this.peut());
    if (this.out) {
      const t = AC.currentTime;
      this.out.gain.cancelScheduledValues(t);
      this.out.gain.setTargetAtTime(on ? 0.9 : 0, t, on ? 0.5 : 0.35);
    }
    if (on === this.on) return;
    this.on = on;
    try {
      typeof bsMu === "object" && bsMu.set(!on && this.dedans());
    } catch (e) {}
    try {
      this.bloqueNoel() && typeof xmMu === "object" && xmMu.on && xmMu.set(!1);
      !on && !this.bloqueNoel() && this.dedans() && typeof xmMu === "object" && xmMu.want && !xmMu.on && xmMus(!0);
    } catch (e) {}
    try {
      typeof apply === "function" && typeof AC !== "undefined" && AC && apply();
    } catch (e) {}
  },
  /* en mode Noël, la musique de Noël ne joue pas dans l'aquarium (sauf si notre fichier ne se lit pas) */
  bloqueNoel() {
    return this.ici && (this.ko[this.theme()] || 0) <= 2;
  },
  vol() {
    this.src && this.etat(this.dedans());
  },
};
(() => {
  /* entrée et changement d'aquarium (themes.js enrobe déjà ces fonctions ; on passe après) */
  const _as = aquaScreen;
  aquaScreen = function () {
    const r = _as.apply(this, arguments);
    aqMT.maj();
    return r;
  };
  const _ar = aquaRefresh;
  aquaRefresh = function () {
    const r = _ar.apply(this, arguments);
    aqMT.maj();
    return r;
  };
  /* sortie de l'aquarium : nv() vers un autre écran */
  const _nv = nv;
  nv = function (e) {
    aqMT.ici = "aqua" === e;
    const r = _nv.apply(this, arguments);
    "aqua" !== e && setTimeout(() => aqMT.maj(), 0);
    return r;
  };
  /* la musique de Noël ne repart pas par-dessus (lecteur arrêté, histoire…) tant que la nôtre joue */
  if (typeof xmMus === "function") {
    const _xm = xmMus;
    xmMus = function (e) {
      const r = _xm.apply(this, arguments);
      aqMT.bloqueNoel() && typeof xmMu === "object" && xmMu.on && xmMu.set(!1);
      return r;
    };
  }
  document.addEventListener("visibilitychange", () => aqMT.src && aqMT.etat(aqMT.dedans()));
})();
