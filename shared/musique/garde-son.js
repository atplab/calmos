/* La garde du son : aucun « tic », dans aucun jeu, même un jeu écrit plus tard. Chargée avant tout le reste.
   Un tic vient toujours d'une de ces quatre choses ; chacune est réglée ici, une fois pour toutes :
   1. le téléphone n'a pas fini de calculer le petit bout de son suivant : trou de 10 ms → tampons plus longs (SONLAT) ;
   2. un volume neuf vaut 1 : un bout de note passe à plein volume juste avant l'heure, ou la note posée en retard commence au milieu → il part de zéro ;
   3. un volume qui saute d'une valeur à l'autre pendant qu'on l'entend → il glisse ;
   4. un bruit de fond en boucle dont la fin ne rejoint pas le début → la couture est fondue.
   Les musiques ont leur propre sortie (AM, mgm) ; les effets gardent la leur (AC, mg), plus rapide. Vérifier : outils/tics/. */
(() => {
  const B = window.BaseAudioContext && BaseAudioContext.prototype,
    P = window.AudioParam && AudioParam.prototype,
    D = P && Object.getOwnPropertyDescriptor(P, "value"),
    lire = (k, d) => {
      try {
        return +localStorage.getItem(k) || d;
      } catch (e) {
        return d;
      }
    };
  /* 1. les tampons, en secondes : musiques (personne n'attend une musique) et effets (ils doivent suivre le doigt).
     Si le téléphone rate quand même des bouts de son, il les allonge tout seul pour la prochaine ouverture. */
  const MAX = { mus: 0.18, fx: 0.08 },
    lat = { mus: Math.min(MAX.mus, lire("sonlat:mus", 0.12)), fx: Math.min(MAX.fx, lire("sonlat:fx", 0.04)) };
  window.SONLAT = {
    ...lat,
    suivre(ctx, k) {
      let n = 0;
      setInterval(() => {
        const s = ctx.playbackStats,
          u = (s && (s.underrunEvents ?? s.fallbackFramesEvents)) || 0;
        if (document.hidden || u - n < 3) return void (document.hidden && (n = u));
        n = 1 / 0;
        try {
          localStorage.setItem("sonlat:" + k, Math.min(MAX[k], lat[k] * 1.4).toFixed(3));
        } catch (e) {}
      }, 15e3);
    },
  };
  for (const k of ["AudioContext", "webkitAudioContext"]) {
    const C = window[k];
    /* un jeu qui ne demande rien aurait des tampons de 10 ms */
    if (C)
      window[k] = new Proxy(C, {
        construct: (c, [o], n) => new c({ ...o, latencyHint: o && "number" == typeof o.latencyHint ? o.latencyHint : lat.fx }),
      });
  }
  if (!B || !P || !D || !D.set) return;

  const V = new WeakMap(), // chaque volume : son contexte, sa naissance, déjà programmé ou non
    cg = B.createGain,
    sv = P.setValueAtTime,
    ca = P.cancelScheduledValues;
  B.createGain = function () {
    const g = cg.call(this);
    V.set(g.gain, { c: this, t: this.currentTime, p: 0 });
    return g;
  };
  /* 2. */
  P.setValueAtTime = function (v, t) {
    const n = V.get(this);
    if (!n) return sv.call(this, v, t);
    const h = n.c.currentTime;
    n.r = 0;
    if (!n.p) {
      n.p = 1;
      if (v <= 1e-3 && 1 === this.value && h - n.t < 0.1) (D.set.call(this, v), t < h && ((t = h), (n.r = 1))); // note en retard : elle s'ouvre maintenant, sans sauter son début
    }
    ((n.t0 = t), (n.v0 = v));
    return sv.call(this, v, t);
  };
  /* une note de musique s'ouvre en 4 ms au moins, et droit : plus courte, son début claque */
  for (const k of ["linearRampToValueAtTime", "exponentialRampToValueAtTime"]) {
    const f = P[k];
    P[k] = function (v, t) {
      const n = V.get(this),
        d = n && (n.c.__mus || n.r) && n.v0 <= 1e-3 && v > 1e-3 ? t - n.t0 : 1;
      n && (n.v0 = 1);
      return d < 0.015 ? this.linearRampToValueAtTime(v, n.t0 + Math.max(d, 0.004)) : f.call(this, v, t);
    };
  }
  /* 3. */
  Object.defineProperty(P, "value", {
    ...D,
    set(v) {
      const n = V.get(this);
      n && "running" === n.c.state && n.c.currentTime - n.t > 0.05 && Math.abs(v - this.value) > 1e-3
        ? this.setTargetAtTime(v, n.c.currentTime, 0.006)
        : D.set.call(this, v);
    },
  });
  P.cancelAndHoldAtTime &&
    (P.cancelScheduledValues = function (t) {
      return V.has(this) ? this.cancelAndHoldAtTime(t) : ca.call(this, t);
    });
  /* 4. la fin glisse vers le début, et la boucle reprend juste après ce début : seulement les bruits de fond (0,2 à 20 s) */
  const S = window.AudioBufferSourceNode && AudioBufferSourceNode.prototype,
    st = S && S.start,
    vus = new WeakMap(),
    coudre = (b) => {
      const n = Math.round(0.03 * b.sampleRate),
        L = b.length,
        x = b.getChannelData(0);
      let m = 0;
      for (let i = 1; i < 2000 && i < L; i++) m += Math.abs(x[i] - x[i - 1]);
      if (Math.abs(x[0] - x[L - 1]) < (2 * m) / Math.min(L, 2000)) return 0;
      for (let c = 0; c < b.numberOfChannels; c++) {
        const y = b.getChannelData(c);
        for (let i = 0; i < n; i++) {
          const a = (((i + 1) / n) * Math.PI) / 2;
          y[L - n + i] = y[L - n + i] * Math.cos(a) + y[i] * Math.sin(a);
        }
      }
      return n / b.sampleRate;
    };
  /* une longue musique en boucle : on ne touche pas à sa durée, ses 5 dernières millisecondes rejoignent juste la première note */
  const rejoindre = (b, s, e) => {
    const d = Math.round(s * b.sampleRate),
      f = Math.min(b.length, Math.round(e * b.sampleRate)),
      n = Math.round(0.005 * b.sampleRate);
    for (let c = 0; c < b.numberOfChannels; c++) {
      const y = b.getChannelData(c),
        k = y[d] - y[f - 1];
      for (let i = 0; i < n; i++) y[f - n + i] += k * (0.5 - 0.5 * Math.cos((Math.PI * (i + 1)) / n));
    }
  };
  S &&
    (S.start = function (...a) {
      const b = this.buffer,
        fin = b && (this.loopEnd || b.duration);
      if (this.loop && b && fin - this.loopStart > 20 && !vus.has(b)) (vus.set(b, 0), rejoindre(b, this.loopStart, fin));
      if (this.loop && b && !this.loopStart && !this.loopEnd && b.duration > 0.2 && b.duration <= 20) {
        vus.has(b) || vus.set(b, coudre(b));
        const n = vus.get(b);
        n && ((this.loopStart = n), (this.loopEnd = b.duration));
      }
      return st.apply(this, a);
    });
})();
