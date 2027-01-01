/* Musiques des aquariums (déc. 2026, choisies par l'utilisateur) : une musique enregistrée par thème,
   musiques/aquarium/<thème>.ogg (Opus 48 kHz, boucle exacte : la fin se recolle au début sans saut).
   - Jouée dans l'aquarium ouvert (les Jardins prennent celle du Lagon), aussi en mode Noël (au lieu de la
     musique de Noël) ; fondu court en changeant d'aquarium (≈ 0,6 s) ; les fichiers des autres aquariums sont préchargés
     (compressés, ≈ 11 Mo) pour ne plus avoir qu'à décoder.
   - Jour et nuit (NUIT, idée de l'utilisateur, 24 déc.) : un aquarium peut avoir une deuxième musique, <thème>-nuit.ogg, jouée quand
     l'aquarium est de nuit (aqSky, donc aussi le mode choisi). Le jour continue pendant que la nuit se charge, puis fondu de 5 s.
     Seules les musiques du moment (jour ou nuit) sont préchargées.
   - Respecte « Musique » des réglages, le lecteur (une playlist choisie passe avant), ZNON, et se tait
     quand l'appli est en arrière-plan.
   - Pendant qu'elle joue : fond de l'appli baissé comme dans les jeux (aqMT.on lu par apply()), houle bsMu
     et musique de Noël coupées. Tant que le fichier n'est pas prêt (ou si le navigateur ne le lit pas),
     l'ancienne ambiance reste.
   - Un seul morceau décodé gardé en mémoire (≈ 55 Mo en PCM) ; libéré 3 min après la sortie de l'aquarium.
   - Revenir dans un aquarium dans les 3 minutes : sa musique reprend là où elle était (aqMT.P).
   - Les fichiers sont gardés dans le cache « aq-musique-1 » (hors ligne), sur le web comme dans l'app Android. Dans l'app, ils ne sont
     ni livrés avec elle ni dans ses mises à jour (elles les reprenaient à chaque fois, ≈ 22 Mo) : chacun est téléchargé une seule fois,
     à l'ouverture d'un aquarium, à l'adresse de son contenu (AQ_MUS, écrit par scripts/build-www.js ; fichiers publiés par build-update.js).
   - Musiques des aquariums de packs payants (PACK : thème → pack) : HORS de l'app, des mises à jour et du site (v1882) ;
     servies par la Cloud Function musiquePack, qui vérifie l'achat (buys/<uid>.pk) avec le jeton du joueur connecté,
     puis gardées dans le cache « aq-musique-1 » (aussi dans l'app). */
var aqMT = {
  on: !1,
  V: 1,
  /* version du fichier de chaque musique (à monter quand on remplace son .ogg) ; 1 par défaut */
  VF: { lagon: 2, atlantide: 2, zen: 2, abysses: 2, recif: 2, etoiles: 2, "mangrove-nuit": 2 },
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
  NV: {
    lagon: 0.6,
    "lagon-nuit": 0.6,
    atlantide: 0.6,
    "atlantide-nuit": 0.6,
    zen: 0.6,
    "zen-nuit": 0.6,
    abysses: 0.6,
    "abysses-nuit": 0.6,
    recif: 0.6,
    "recif-nuit": 0.6,
    etoiles: 0.6,
    "etoiles-nuit": 0.6,
    mangrove: 0.6,
    "mangrove-nuit": 0.6,
    polaire: 0.52,
  },
  NUIT: {
    lagon: "lagon-nuit",
    atlantide: "atlantide-nuit",
    zen: "zen-nuit",
    abysses: "abysses-nuit",
    recif: "recif-nuit",
    etoiles: "etoiles-nuit",
    mangrove: "mangrove-nuit",
  },
  PACK: { polaire: "polaire" },
  natif() {
    return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  },
  FN: "https://us-central1-calmonus.cloudfunctions.net/musiquePack",
  SITE: "https://atplab.github.io/calmos-updates/f/",
  /* app Android : empreinte SHA-256 du fichier, qui est aussi son nom sur le site (rien sur le web) */
  empreinte(id) {
    return (this.natif() && window.AQ_MUS && AQ_MUS[id]) || "";
  },
  url(id) {
    const em = this.empreinte(id);
    return this.PACK[id]
      ? this.FN + "?p=" + encodeURIComponent(id) + "&v=" + this.V
      : em
        ? this.SITE + em + "?m=" + id
        : "musiques/aquarium/" + id + ".ogg?v=" + (this.VF[id] || this.V);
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
  monde() {
    try {
      return (window.AQCAP && AQCAP().id) || "lagon";
    } catch (e) {
      return "lagon";
    }
  },
  /* musique d'un aquarium à cette heure : celle de nuit s'il en a une (et si elle se lit), sinon la sienne */
  morceau(m) {
    const n = this.NUIT[m];
    try {
      return n && (this.ko[n] || 0) <= 2 && aqSky().s < 0.5 ? n : m;
    } catch (e) {
      return m;
    }
  },
  theme() {
    return this.morceau(this.monde());
  },
  peut() {
    return (
      typeof AM !== "undefined" &&
      !!AM &&
      typeof mgm !== "undefined" &&
      !!mgm &&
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
      const buf = await new Promise((ok, ko) => AM.decodeAudioData(ab.slice(0), ok, ko));
      /* un seul morceau en mémoire : on garde celui qui joue */
      Object.keys(this.B).forEach((k) => k !== id && this.B[k] && k !== this.cur && delete this.B[k]);
      this.B[id] = buf;
      return buf;
    } catch (e) {
      delete this.B[id];
      this.ko[id] = (this.ko[id] || 0) + 1;
      /* app Android sans réseau : on réessaie plus tard, sans quitter l'aquarium */
      this.ko[id] > 2 && this.empreinte(id) && setTimeout(() => delete this.ko[id], 3e4);
      this.ko[id] > 2 && this.maj();
      return null;
    }
  },
  /* fichier compressé (≈ 1,3 Mo), gardé pour décoder vite au changement d'aquarium */
  async octets(id) {
    if (this.Z[id]) return this.Z[id];
    if (!this.permis(id)) return null;
    const u = this.url(id),
      em = this.empreinte(id),
      local = this.natif() && !this.PACK[id] && !em;
    let c = null;
    try {
      let r = null;
      if (!local && window.caches) {
        try {
          c = await caches.open("aq-musique-1");
          r = await c.match(u);
        } catch (e) {}
      }
      const neuf = !r;
      if (neuf) {
        let h = {};
        if (this.PACK[id]) {
          const j = window.fbShop && fbShop.jeton && (await fbShop.jeton());
          if (!j) throw 0;
          h = { Authorization: "Bearer " + j };
        }
        /* au plus 90 s : un réseau figé ne bloque pas la musique pour toute la partie */
        r = await fetch(u, em ? { cache: "no-store", signal: window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(9e4) : null } : { headers: h });
        if (!r.ok) throw 0;
        /* reçu d'un autre site : gardé seulement si c'est bien le bon fichier, en entier */
        if (em) {
          const ab = await r.arrayBuffer(),
            d = new Uint8Array(await crypto.subtle.digest("SHA-256", ab));
          if (Array.from(d, (x) => x.toString(16).padStart(2, "0")).join("") !== em) throw 0;
          r = new Response(ab);
        }
      }
      /* musique remplacée : l'ancien fichier quitte le cache, une fois le nouveau reçu en entier */
      c &&
        (neuf ? c.put(u, r.clone()) : Promise.resolve())
          .then(() => this.anciens(c, id))
          .then((L) => Promise.all(L.map((x) => c.delete(x))))
          .catch(() => {});
      return (this.Z[id] = await r.arrayBuffer());
    } catch (e) {
      /* pas de réseau et le nouveau pas encore reçu : l'ancien, gardé jusque-là, joue encore */
      try {
        for (const x of c ? await this.anciens(c, id) : []) {
          const r = await c.match(x);
          if (r) return await r.arrayBuffer();
        }
      } catch (e) {}
      return null;
    }
  },
  /* adresses des versions remplacées d'une musique, la plus récente d'abord */
  async anciens(c, id) {
    const L = [],
      u = this.url(id);
    if (this.empreinte(id)) {
      for (const k of await c.keys()) k.url !== u && k.url.endsWith("?m=" + id) && L.unshift(k.url);
      return L;
    }
    for (let v = (this.PACK[id] ? 1 : this.VF[id] || this.V) - 1; v > 0; v--) L.push("musiques/aquarium/" + id + ".ogg?v=" + v);
    return L;
  },
  /* une musique remplacée encore gardée (celle du jour, chez qui n'ouvre que la nuit) : la nouvelle arrive, l'ancienne s'en va */
  async renouveler() {
    if (!window.caches) return;
    try {
      const c = await caches.open("aq-musique-1");
      for (const id of Object.keys(this.natif() ? window.AQ_MUS || {} : this.VF)) {
        const [x] = await this.anciens(c, id);
        if (this.Z[id] || !x || !(await c.match(x))) continue;
        await this.octets(id);
        delete this.Z[id];
      }
    } catch (e) {}
  },
  /* précharge (sans décoder) les musiques des autres aquariums, une par une, au calme */
  precharger() {
    if (this.pre) return;
    /* app Android en données mobiles : seulement la musique de l'aquarium ouvert ; les autres attendent le wifi */
    if (this.natif() && navigator.connection && navigator.connection.type === "cellular") return;
    this.pre = 1;
    const L = ["lagon", "atlantide", "zen", "abysses", "recif", "etoiles", "mangrove", "polaire"].map((m) => this.morceau(m));
    const un = (i) =>
      i < L.length
        ? setTimeout(() => (this.permis(L[i]) ? this.octets(L[i]) : Promise.resolve()).then(() => un(i + 1)), 400)
        : this.renouveler();
    setTimeout(() => un(0), 3000);
  },
  sortie() {
    if (!this.out) {
      this.out = AM.createGain();
      this.out.gain.value = 0;
      this.out.connect(mgm);
    }
    return this.out;
  },
  jouer(id, buf) {
    const A = AM,
      o = this.sortie(),
      m = this.monde(),
      av = this.src,
      /* même aquarium, le jour devient la nuit (ou l'inverse) : fondu long, à peine croisé */
      doux = !!av && av.m === m && av.id !== id,
      t = A.currentTime + (doux ? 2 : 0);
    this.arreter(doux ? 3 : 0.6);
    doux && setTimeout(() => this.cur !== av.id && delete this.B[av.id], 6e3);
    const g = A.createGain(),
      s = A.createBufferSource();
    s.buffer = buf;
    s.loop = !0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(this.NV[id] || 0.52, t + (doux ? 3 : 0.7));
    s.connect(g);
    g.connect(o);
    /* reprise là où elle était si on revient dans les 3 minutes */
    const q = this.P[id],
      off = q && Date.now() - q.t < 18e4 ? q.p % buf.duration : 0;
    s.start(t + 0.02, off);
    this.src = { s, g, id, m, t0: t + 0.02 - off, d: buf.duration };
    this.cur = id;
  },
  arreter(d) {
    const x = this.src;
    if (!x) return;
    this.src = null;
    try {
      const t = AM.currentTime;
      this.P[x.id] = { p: Math.max(0, t - x.t0) % x.d, t: Date.now() };
      x.g.gain.cancelScheduledValues(t);
      x.g.gain.setValueAtTime(x.g.gain.value, t);
      x.g.gain.linearRampToValueAtTime(0, t + d);
      x.s.stop(t + d + 0.05);
    } catch (e) {}
  },
  /* où en est la musique qu'on entend : [nom, seconde], ou null (les pétales de Sakura tombent sur ses notes) */
  ou() {
    const x = this.src;
    return x && this.on && AM.currentTime > x.t0 ? [x.id, (AM.currentTime - x.t0) % x.d] : null;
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
    if (typeof AM === "undefined" || !AM) return;
    if ((this.ko[id] || 0) > 2) return this.etat(!1);
    const
      buf = this.B[id];
    if (!buf) {
      this.src && this.src.id !== id && this.src.m !== this.monde() && this.arreter(0.5);
      buf !== 0 && this.charger(id).then((b) => b && this.maj());
      return;
    }
    (!this.src || this.src.id !== id) && this.jouer(id, buf);
    this.etat(!0);
    this.precharger();
  },
  /* un poisson joue d'un instrument (harpe.js) : la musique s'efface un moment, puis revient (k = 1) */
  baisse(k, d = 0.5) {
    this.bas = k;
    if (!this.out || !this.on) return;
    const t = AM.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(0.9 * k, t, d);
  },
  /* volume selon les réglages ; on = notre musique s'entend vraiment */
  etat(veut) {
    const on = !!(veut && this.src && this.peut());
    if (this.out) {
      const t = AM.currentTime;
      this.out.gain.cancelScheduledValues(t);
      this.out.gain.setTargetAtTime(on ? 0.9 * (this.bas || 1) : 0, t, on ? 0.5 : 0.35);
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
      typeof apply === "function" && typeof AM !== "undefined" && AM && apply();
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
