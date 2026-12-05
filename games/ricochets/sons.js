/* Ricochets : sons naturels synthétisés par le code (aucun enregistrement, aucun fichier), d'après la physique des vrais
 * sons. Une fonction autonome RC_SONS() (sans document ni window) que musique.js fait tourner dans un worker : chaque
 * texture est calculée une fois, échantillon par échantillon, puis jouée en boucle ou en variantes (vitesse, côté).
 *
 * Principes (inspirés d'enregistrements réels et des modèles de synthèse procédurale) :
 *   eau      un liquide sonne par ses bulles : chaque bulle qui se forme vibre à la fréquence de Minnaert
 *            (f ≈ 3,26 / rayon), s'amortit en quelques ms (d = 0,043 f + 0,0014 f^1,5) et monte un peu (f·(1 + ξ d t)).
 *            Clapotis = vague sourde + grappe de bulles + gouttes ; rivière = milliers de bulles + souffle grave ;
 *            ressac = la vague qui enfle, se brise, puis l'écume qui pétille (bulles très fines) et, sur les galets,
 *            le cliquetis des cailloux roulés par le retrait de la vague.
 *   vent     jamais constant : des rafales (bruit lisse à plusieurs échelles) pilotent à la fois le volume et la
 *            couleur ; grondement grave, souffle large, et sifflements étroits qui n'apparaissent qu'au fort des rafales.
 *   feuilles des milliers de petits froissements (clics très brefs) dont la densité suit les rafales du même vent
 *            (même graine, même durée : vent et feuillage restent synchronisés en boucle).
 *   pierre   rebond = « tsk » bref + petit choc sourd + bulles + gouttelettes ; plouf = choc, puis la cavité d'air qui
 *            se referme (grosse bulle dont la note monte vite : le « bloup »), gerbe et bulles qui remontent.
 *
 * RC_SONS().faire(nom) → { sr, ch: [Float32Array, …] } ; noms : vent, feuil, riv, cascade, grond, ressacN, ressacGN
 * (galets), clapotN, clapotGN (galets), splashN, ploufN, blopN, vapeur, sableN, glisseSable, glisseGlace, froissN,
 * swishN, tocN, gravN, boisN, pageN (N = variante). Même nom = même son (graine fixe).
 *   empilement  toc = pierre posée sur pierre : quelques modes de la pierre (fréquences non harmoniques, amortis en
 *            quelques dizaines de ms) et un petit choc sourd, attaque arrondie et filtre doux (pas de clic) ; un second
 *            contact plus faible, la pierre qui s'assied. grav = galets qui roulent sous une pierre : grains fenêtrés
 *            (sans arête), graves et serrés au début puis épars, filtrés sous 2,2 kHz (pas de souffle aigu).
 *   cabane   bois = pierre posée sur une planche (modes graves du bois, amortis très vite, et un petit « toc » de la
 *            pierre), sous 2 kHz ; page = page du carnet qui tourne (souffle feutré sous 1,8 kHz qui enfle et retombe,
 *            puis un « flop » grave quand elle se pose).
 */
function RC_SONS() {
  const PI2 = Math.PI * 2;
  const alea = (g) => {
    let a = g >>> 0 || 1;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const logu = (r, a, b) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * r());
  // filtre à variables d'état (forme « TPT », stable même quand la fréquence change)
  function Svf(sr) {
    let ic1 = 0,
      ic2 = 0,
      a1 = 0,
      a2 = 0,
      a3 = 0,
      k = 1;
    const o = { lp: 0, bp: 0, hp: 0 };
    o.regler = (f, q) => {
      const g = Math.tan((Math.PI * Math.min(Math.max(f, 10), sr * 0.45)) / sr);
      k = 1 / q;
      a1 = 1 / (1 + g * (g + k));
      a2 = g * a1;
      a3 = g * a2;
      return o;
    };
    o.pas = (x) => {
      const v3 = x - ic2,
        v1 = a1 * ic1 + a2 * v3,
        v2 = ic2 + a2 * ic1 + a3 * v3;
      ic1 = 2 * v1 - ic1;
      ic2 = 2 * v2 - ic2;
      o.lp = v2;
      o.bp = v1;
      o.hp = x - k * v1 - v2;
      return o;
    };
    return o;
  }
  const blanc = (r) => () => r() * 2 - 1;
  function rose(r) {
    let b0 = 0,
      b1 = 0,
      b2 = 0;
    return () => {
      const w = r() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099;
      b1 = 0.963 * b1 + w * 0.2965;
      b2 = 0.57 * b2 + w * 1.0526;
      return (b0 + b1 + b2 + w * 0.1848) * 0.2;
    };
  }
  function brun(r) {
    let b = 0;
    return () => (b = b * 0.996 + (r() * 2 - 1) * 0.05);
  }
  // bruit de valeur lisse et périodique (n nœuds sur la période ; x en nœuds)
  function lisse(r, n) {
    const v = [];
    for (let i = 0; i < n; i++) v.push(r());
    return (x) => {
      x = ((x % n) + n) % n;
      const i = Math.floor(x),
        f = x - i,
        u = f * f * (3 - 2 * f);
      return v[i] + (v[(i + 1) % n] - v[i]) * u;
    };
  }
  // bulle : vibration de Minnaert amortie, qui monte un peu ; boucle = l'écriture repart au début
  function bulle(d, sr, t0, f0, a, xi, boucle, dmp) {
    dmp = dmp || 0.043 * f0 + 0.0014 * Math.pow(f0, 1.5);
    const n = d.length,
      i0 = Math.floor(t0 * sr),
      len = Math.min(boucle ? n : n - i0, Math.ceil((sr * 5.5) / dmp)),
      q = Math.exp(-dmp / sr),
      att = Math.max(4, Math.round(sr * 0.0004));
    let e = a,
      ph = 0;
    for (let i = 0; i < len; i++) {
      const f = f0 * (1 + (xi * dmp * i) / sr);
      ph += (PI2 * f) / sr;
      const j = boucle ? (i0 + i) % n : i0 + i;
      d[j] += e * Math.sin(ph) * (i < att ? i / att : 1);
      e *= q;
    }
  }
  // clic : petite résonance très brève (caillou, grain de sable, feuille)
  function clic(d, sr, t0, f, tau, a, r, bruit, boucle) {
    const n = d.length,
      i0 = Math.floor(t0 * sr),
      len = Math.min(boucle ? n : n - i0, Math.ceil(sr * tau * 6)),
      q = Math.exp(-1 / (sr * tau)),
      w = (PI2 * f) / sr,
      att = Math.max(3, Math.round(sr * 0.0004));
    let e = a;
    for (let i = 0; i < len; i++) {
      const j = boucle ? (i0 + i) % n : i0 + i;
      d[j] += e * (Math.sin(w * i) * (1 - bruit) + (r() * 2 - 1) * bruit) * (i < att ? i / att : 1);
      e *= q;
    }
  }
  // grain : sinus dans une fenêtre de Hann (aucune arête, donc aucun clic)
  function grain(d, sr, t0, f, dur, a) {
    const i0 = Math.floor(t0 * sr),
      len = Math.min(d.length - i0, Math.max(8, Math.floor(dur * sr))),
      w = (PI2 * f) / sr;
    for (let i = 0; i < len; i++) d[i0 + i] += a * Math.sin(w * i) * (0.5 - 0.5 * Math.cos((PI2 * i) / len));
  }
  // passe-bas doux (deux fois), pour arrondir un son court
  function adoucirAigus(d, sr, fc) {
    const f = Svf(sr).regler(fc, 0.6),
      g = Svf(sr).regler(fc, 0.6);
    for (let i = 0; i < d.length; i++) d[i] = g.pas(f.pas(d[i]).lp).lp;
    return d;
  }
  // fin de boucle : les X derniers échantillons se fondent dans le début (bruits filtrés)
  function boucler(d, n, X) {
    const o = new Float32Array(n);
    for (let i = 0; i < n; i++) o[i] = d[i];
    for (let i = 0; i < X; i++) {
      const u = i / X;
      o[i] = d[i] * Math.sqrt(u) + d[n + i] * Math.sqrt(1 - u);
    }
    return o;
  }
  function normaliser(ch, pk) {
    let m = 1e-9;
    ch.forEach((d) => {
      for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
    });
    const k = pk / m;
    ch.forEach((d) => {
      for (let i = 0; i < d.length; i++) d[i] *= k;
    });
    // bords adoucis (pas de clic au départ ni à la fin des sons courts)
    return ch;
  }
  function adoucir(ch, sr, ms) {
    const X = Math.round((sr * ms) / 1000);
    ch.forEach((d) => {
      for (let i = 0; i < X && i < d.length; i++) d[d.length - 1 - i] *= i / X;
    });
    return ch;
  }

  // ---------- rafales (communes au vent et au feuillage : même graine, même durée) ----------
  const DUR_VENT = 16;
  function rafales() {
    const r = alea(9177),
      a = lisse(r, 6),
      b = lisse(r, 20),
      c = lisse(r, 64),
      w = lisse(r, 48);
    return {
      g: (t) => {
        const x = t / DUR_VENT,
          s = 0.68 * a(x * 6) + 0.27 * b(x * 20) + 0.05 * c(x * 64),
          u = Math.max(0, Math.min(1, (s - 0.22) / 0.6));
        return Math.pow(u, 1.4);
      },
      w: (t) => w((t / DUR_VENT) * 48),
    };
  }

  const F = {
    vent() {
      const sr = 22050,
        n = DUR_VENT * sr,
        X = sr * 0.6,
        R = rafales(),
        ch = [];
      for (let c = 0; c < 2; c++) {
        const r = alea(101 + c),
          bl = blanc(r),
          ro = rose(r),
          br = brun(r),
          f1 = Svf(sr),
          f2 = Svf(sr),
          f3 = Svf(sr),
          f4 = Svf(sr),
          f5 = Svf(sr),
          d = new Float32Array(n + X);
        let G = 0,
          wh = 0;
        for (let i = 0; i < n + X; i++) {
          if (!(i & 31)) {
            const t = i / sr - c * 0.22; // l'autre oreille entend la rafale un peu plus tard : elle passe
            G = R.g(t);
            wh = 380 + 560 * G + 90 * (R.w(t) - 0.5);
            f1.regler(90 + 130 * G, 0.7);
            f2.regler(160 + 240 * G, 0.9);
            f3.regler(500 + 900 * G, 0.7);
            f4.regler(wh, 14);
            f5.regler(wh * 1.57, 22);
          }
          const sB = br() * 6,
            sP = ro(),
            sW = bl(),
            s1 = Math.max(0, G - 0.42),
            s2 = Math.max(0, G - 0.56);
          d[i] =
            f1.pas(sB).lp * 0.55 * (0.3 + G) +
            f2.pas(sP).bp * 1.1 * G +
            f3.pas(sW).bp * 0.07 * G * G +
            f4.pas(sW).bp * 5 * s1 * s1 +
            f5.pas(sW).bp * 3.5 * s2 * s2;
        }
        ch.push(boucler(d, n, X));
      }
      return { sr, ch: normaliser(ch, 0.9) };
    },
    // le feuillage, tel qu'on l'entend depuis la berge : la forêt d'en face murmure. Un souffle doux et sombre (les
    // aigus se perdent avec la distance) qui enfle un peu après chaque rafale, avec le frémissement des feuilles
    // (petites variations rapides et irrégulières du volume) ; aucun clic, aucun aigu.
    feuil() {
      const sr = 22050,
        n = DUR_VENT * sr,
        R = rafales(),
        ch = [];
      for (let c = 0; c < 2; c++) {
        const r = alea(201 + c),
          ro = rose(r),
          fr = lisse(r, DUR_VENT * 7), // frémissement : ~7 variations par seconde
          f1 = Svf(sr),
          f2 = Svf(sr).regler(2200, 0.7),
          f3 = Svf(sr).regler(2600, 0.6),
          o = new Float32Array(n),
          pass = () => {
            for (let i = 0; i < n; i++) {
              const t = i / sr;
              let G = 0;
              if (!(i & 63)) f1.regler(650 + 500 * R.g(t - 0.45 - c * 0.35), 0.5);
              G = R.g(t - 0.45 - c * 0.35); // les arbres répondent un peu après la rafale, pas tous en même temps
              const a = (0.04 + Math.pow(G, 1.6)) * (0.72 + 0.28 * fr((t / DUR_VENT) * DUR_VENT * 7));
              o[i] = f3.pas(f2.pas(f1.pas(ro()).bp * a).lp).lp;
            }
          };
        pass();
        pass(); // deuxième tour : la boucle repart sans couture (filtres déjà en régime)
        ch.push(o);
      }
      return { sr, ch: normaliser(ch, 0.9) };
    },
    riv() {
      const sr = 32000,
        D = 10,
        n = D * sr,
        X = sr * 0.5,
        ch = [];
      for (let c = 0; c < 2; c++) {
        const r = alea(301 + c),
          ro = rose(r),
          br = brun(r),
          f1 = Svf(sr).regler(650, 0.5),
          f2 = Svf(sr).regler(260, 0.7),
          m = lisse(r, 25),
          d = new Float32Array(n + X);
        for (let i = 0; i < n + X; i++) {
          const g = 0.75 + 0.5 * m(((i % n) / n) * 25);
          d[i] = (f1.pas(ro()).bp * 0.5 + f2.pas(br() * 6).lp * 0.35) * g;
        }
        const o = boucler(d, n, X);
        // gargouillis : des milliers de bulles (quelques grosses « bloup »), et des petites éclaboussures
        for (let k = 0; k < 230 * D; k++) {
          const a = Math.min(0.16, 0.022 * Math.pow(1 / (0.12 + r()), 0.8));
          bulle(o, sr, r() * D, logu(r, 280, 1500), a, 0.12, 1);
        }
        for (let k = 0; k < 35 * D; k++)
          bulle(o, sr, r() * D, logu(r, 2000, 4500), 0.012 * (0.5 + r()), 0.1, 1);
        ch.push(o);
      }
      return { sr, ch: normaliser(ch, 0.9) };
    },
    cascade() {
      const sr = 24000,
        D = 10,
        n = D * sr,
        X = sr * 0.5,
        ch = [];
      for (let c = 0; c < 2; c++) {
        const r = alea(401 + c),
          ro = rose(r),
          f1 = Svf(sr).regler(1700, 0.6),
          f2 = Svf(sr).regler(480, 0.7),
          f3 = Svf(sr).regler(2200, 0.5),
          m = lisse(r, 40),
          d = new Float32Array(n + X);
        for (let i = 0; i < n + X; i++) {
          const s = ro(),
            g = 0.85 + 0.15 * m(((i % n) / n) * 40);
          d[i] = (f1.pas(s).lp * 0.7 + f2.pas(s).bp * 0.5) * g;
        }
        const o = boucler(d, n, X);
        for (let k = 0; k < 400 * D; k++)
          bulle(o, sr, r() * D, logu(r, 700, 3000), 0.01 * (0.4 + r()), 0.1, 1);
        // le lointain : on n'entend plus les aigus
        for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) o[i] = f3.pas(o[i]).lp;
        ch.push(o);
      }
      return { sr, ch: normaliser(ch, 0.9) };
    },
    grond() {
      const sr = 22050,
        D = 16,
        n = D * sr,
        X = sr,
        ch = [];
      for (let c = 0; c < 2; c++) {
        const r = alea(501 + c),
          br = brun(r),
          ro = rose(r),
          f1 = Svf(sr).regler(55, 0.8),
          f2 = Svf(sr).regler(160, 0.7),
          m = lisse(alea(509), 5),
          d = new Float32Array(n + X);
        for (let i = 0; i < n + X; i++) {
          const g = 0.55 + 0.45 * m(((i % n) / n) * 5);
          d[i] = f1.pas(br() * 8).lp * g + f2.pas(ro()).lp * 0.35 * g * g;
        }
        const o = boucler(d, n, X),
          rt = alea(511);
        // quelques coups sourds, très loin
        for (let k = 0; k < 3; k++) bulle(o, sr, rt() * D, 38 + rt() * 18, 0.5, 0, 1, 1.6);
        ch.push(o);
      }
      return { sr, ch: normaliser(ch, 0.9) };
    },
    // la vague : elle enfle, se brise, puis l'écume pétille (et les galets roulent au retrait)
    ressac(v, galets) {
      const sr = 32000,
        D = 8,
        n = D * sr,
        r = alea(601 + v * 13 + (galets ? 7 : 0)),
        tc = 2.3 + r() * 0.5,
        ro = rose(r),
        bl = blanc(r),
        br = brun(r),
        f1 = Svf(sr),
        f2 = Svf(sr).regler(900, 0.5),
        f3 = Svf(sr).regler(3400, 0.9),
        f4 = Svf(sr).regler(380, 0.7),
        fl = lisse(r, 400),
        d = new Float32Array(n);
      const A = (t) => (t < tc ? Math.pow(t / tc, 2.2) : Math.exp(-(t - tc) / 1.1)),
        C = (t) => (t < tc ? 0 : Math.exp(-(t - tc) / 0.3) * Math.min(1, (t - tc) / 0.04)),
        W = (t) => (t < tc ? 0 : (1 - Math.exp(-(t - tc) / 0.25)) * Math.exp(-(t - tc) / 1.8)),
        Rg = (t) => (t < tc + 1.1 ? 0 : Math.exp(-(t - tc - 1.1) / 1.7) * Math.min(1, (t - tc - 1.1) / 0.4));
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        if (!(i & 31)) f1.regler(180 + 900 * A(t) + 1500 * C(t), 0.7);
        const a = A(t),
          cr = C(t),
          w = W(t),
          s = ro(),
          wb = bl();
        d[i] =
          f1.pas(s).lp * (0.8 * a + 0.6 * cr) +
          f2.pas(wb).bp * 0.25 * cr +
          f3.pas(wb).bp * 0.1 * w * (0.7 + 0.3 * fl((t / D) * 400)) +
          (galets ? f4.pas(br() * 6).lp * 0.25 * Rg(t) : 0);
      }
      // écume : bulles très fines qui pétillent
      for (let t = tc; t < D; t += 0.004) {
        let k = Math.floor(6 * W(t) + r());
        while (k-- > 0) bulle(d, sr, t + r() * 0.004, logu(r, 1500, 7000), 0.011 * (0.4 + r()), 0.1);
      }
      // galets roulés par le retrait de la vague : clics par petits groupes
      if (galets)
        for (let t = tc + 1.1; t < D - 0.2; t += 0.02) {
          if (r() < 1.6 * Rg(t)) {
            const g = 2 + Math.floor(r() * 6);
            for (let j = 0; j < g; j++)
              clic(
                d,
                sr,
                t + j * (0.006 + r() * 0.03),
                1400 + r() * 2600,
                0.002 + r() * 0.003,
                0.04 + r() * 0.08,
                r,
                0.05,
              );
          }
        }
      const ch = adoucir(normaliser([d], 0.9), sr, 60);
      return { sr, ch };
    },
    // une vaguelette contre la berge : vague sourde + bulles + gouttes (+ cailloux sur une plage de galets)
    clapot(v, galets) {
      const sr = 32000,
        D = 1.6,
        n = Math.floor(D * sr),
        r = alea(701 + v * 17 + (galets ? 5 : 0)),
        ro = rose(r),
        bl = blanc(r),
        f1 = Svf(sr),
        f2 = Svf(sr),
        d = new Float32Array(n),
        ta = 0.2 + r() * 0.12,
        tau = 0.3 + r() * 0.2;
      // houle sourde (pas de souffle qui monte dans l'aigu : c'était le « woosh »)
      const E = (t) => (t < ta ? Math.sin(((t / ta) * Math.PI) / 2) ** 2 : Math.exp(-(t - ta) / tau));
      f2.regler(900, 0.7);
      for (let i = 0; i < n; i++) {
        const t = i / sr,
          e = E(t);
        if (!(i & 31)) f1.regler(110 + 330 * e, 0.6);
        d[i] = f1.pas(ro()).lp * 0.55 * e + f2.pas(bl()).lp * 0.015 * e;
      }
      // la vaguelette touche la berge : petite tape d'eau, grave
      clic(d, sr, ta * 0.9, 140 + r() * 90, 0.03, 0.07 + r() * 0.05, r, 0);
      const nb = 6 + Math.floor(r() * 16);
      for (let k = 0; k < nb; k++) {
        const rm = logu(r, 0.0008, 0.006);
        bulle(
          d,
          sr,
          ta * 0.6 + 0.45 * Math.pow(r(), 1.7),
          3.26 / rm,
          0.06 * Math.pow(rm / 0.003, 0.7) * (0.3 + r()),
          0.1,
        );
      }
      for (let k = Math.floor(r() * 4); k > 0; k--)
        bulle(d, sr, 0.5 + r() * 0.8, 1200 + r() * 1200, 0.02 * (0.5 + r()), 0.12);
      if (galets)
        for (let g = 1 + Math.floor(r() * 2); g > 0; g--) {
          let t = 0.4 + r() * 0.8;
          for (let j = 2 + Math.floor(r() * 4); j > 0; j--) {
            clic(d, sr, t, 1000 + r() * 1600, 0.003 + r() * 0.003, 0.025 + r() * 0.035, r, 0.03);
            t += 0.008 + r() * 0.035;
          }
        }
      const lp1 = Svf(sr).regler(2800, 0.6),
        lp2 = Svf(sr).regler(3200, 0.6);
      for (let i = 0; i < n; i++) d[i] = lp2.pas(lp1.pas(d[i]).lp).lp;
      return { sr, ch: adoucir(normaliser([d], 0.85), sr, 40) };
    },
    // la pierre touche l'eau et repart : « tsk » + petit choc + bulles + gouttelettes
    splash(v) {
      const sr = 32000,
        n = Math.floor(0.4 * sr),
        r = alea(801 + v * 19),
        bl = blanc(r),
        f1 = Svf(sr).regler(1500 + r() * 1000, 0.9),
        d = new Float32Array(n),
        q = Math.exp(-1 / (sr * 0.005));
      let e = 1;
      for (let i = 0; i < n && e > 1e-4; i++) ((d[i] = f1.pas(bl()).bp * e), (e *= q));
      clic(d, sr, 0.002, 260 + r() * 220, 0.014, 0.55, r, 0.1);
      for (let k = 1 + Math.floor(r() * 3); k > 0; k--)
        bulle(d, sr, 0.005 + r() * 0.055, 700 + r() * 1100, 0.25 * (0.5 + r()), 0.1);
      for (let k = 4 + Math.floor(r() * 9); k > 0; k--)
        bulle(d, sr, 0.02 + r() * 0.2, 2500 + r() * 3500, 0.05 + r() * 0.07, 0.1);
      return { sr, ch: adoucir(normaliser([d], 0.9), sr, 20) };
    },
    // la pierre coule : choc, la cavité d'air se referme (« bloup » qui monte), gerbe, bulles qui remontent
    plouf(v) {
      const sr = 32000,
        n = Math.floor(1.2 * sr),
        r = alea(901 + v * 23),
        bl = blanc(r),
        f1 = Svf(sr).regler(1500, 0.7),
        d = new Float32Array(n),
        q = Math.exp(-1 / (sr * 0.012));
      let e = 0.8;
      for (let i = 0; i < n && e > 1e-4; i++) ((d[i] = f1.pas(bl()).lp * e), (e *= q));
      bulle(d, sr, 0.03 + r() * 0.03, 170 + r() * 120, 0.9, 0.9, 0, 16);
      for (let k = 6 + Math.floor(r() * 9); k > 0; k--)
        bulle(d, sr, 0.04 + r() * 0.31, 2000 + r() * 3000, 0.06 + r() * 0.09, 0.1);
      for (let k = 4 + Math.floor(r() * 7); k > 0; k--)
        bulle(d, sr, 0.15 + r() * 0.75, 500 + r() * 900, 0.05 + r() * 0.07, 0.15);
      return { sr, ch: adoucir(normaliser([d], 0.9), sr, 40) };
    },
    // bulle de boue (lac volcanique) : grosse bulle grave qui monte, puis petit « pop » en crevant
    blop(v) {
      const sr = 24000,
        n = Math.floor(0.6 * sr),
        r = alea(1001 + v * 29),
        d = new Float32Array(n),
        tp = 0.12 + r() * 0.18;
      bulle(d, sr, 0.005, 110 + r() * 120, 0.8, 0.35, 0, 14 + r() * 8);
      clic(d, sr, tp, 900 + r() * 700, 0.004, 0.35, r, 0.6);
      bulle(d, sr, tp + 0.004, 600 + r() * 300, 0.15, 0.2);
      return { sr, ch: adoucir(normaliser([d], 0.8), sr, 30) };
    },
    // jet de vapeur de la fumerolle : souffle turbulent (pas un bruit égal)
    vapeur() {
      const sr = 32000,
        n = Math.floor(1.4 * sr),
        r = alea(1101),
        bl = blanc(r),
        ro = rose(r),
        f1 = Svf(sr).regler(2800, 0.6),
        f2 = Svf(sr).regler(6000, 0.7),
        f3 = Svf(sr).regler(500, 0.7),
        tu = lisse(r, 84),
        d = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const t = i / sr,
          e = t < 0.06 ? t / 0.06 : t < 0.5 ? 1 : Math.exp(-(t - 0.5) / 0.3),
          T = 0.55 + 0.45 * tu((t / 1.4) * 84),
          w = bl();
        d[i] = e * (f1.pas(w).bp * 0.7 * T + f2.pas(w).hp * 0.25 + f3.pas(ro()).lp * 0.3 * T);
      }
      return { sr, ch: adoucir(normaliser([d], 0.85), sr, 40) };
    },
    // grains de sable : clics serrés, de plus en plus rares
    sable(v) {
      const sr = 32000,
        D = 0.4,
        n = Math.floor(D * sr),
        r = alea(1201 + v * 31),
        d = new Float32Array(n);
      for (let k = 40 + Math.floor(r() * 50); k > 0; k--)
        clic(
          d,
          sr,
          Math.pow(r(), 1.8) * (D - 0.03),
          1500 + r() * 3500,
          0.0006 + r() * 0.0009,
          0.2 + r() * 0.8,
          r,
          0.5,
        );
      return { sr, ch: adoucir(normaliser([d], 0.85), sr, 20) };
    },
    glisseSable() {
      const sr = 32000,
        D = 1.2,
        n = Math.floor(D * sr),
        r = alea(1301),
        d = new Float32Array(n);
      for (let k = 0; k < 260; k++) {
        const t = Math.pow(r(), 1.6) * (D - 0.03);
        clic(d, sr, t, 1500 + r() * 3500, 0.0006 + r() * 0.0009, (0.2 + r() * 0.8) * (1 - t / D), r, 0.5);
      }
      return { sr, ch: adoucir(normaliser([d], 0.85), sr, 40) };
    },
    // glisse sur la glace : frottement aigu qui crépite, et la glace qui résonne un peu
    glisseGlace() {
      const sr = 32000,
        D = 1.4,
        n = Math.floor(D * sr),
        r = alea(1401),
        bl = blanc(r),
        f1 = Svf(sr).regler(4600, 5),
        f2 = Svf(sr).regler(2400, 1.2),
        ch = lisse(r, 180),
        d = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const t = i / sr,
          e = Math.min(1, t / 0.01) * Math.exp(-t / 0.55),
          w = bl(),
          c = 0.4 + 0.6 * ch((t / D) * 180);
        d[i] = e * c * (f1.pas(w).bp * 1.2 + f2.pas(w).bp * 0.25);
      }
      [1870, 3010, 4480].forEach((f, k) => bulle(d, sr, 0.002, f, 0.06 / (k + 1), 0, 0, 3 + k));
      return { sr, ch: adoucir(normaliser([d], 0.85), sr, 40) };
    },
    // grande feuille touchée : froissement sec + petite tape mouillée
    froiss(v) {
      const sr = 32000,
        n = Math.floor(0.32 * sr),
        r = alea(1501 + v * 37),
        d = new Float32Array(n);
      for (let k = 25 + Math.floor(r() * 25); k > 0; k--)
        clic(
          d,
          sr,
          Math.pow(r(), 1.5) * 0.24,
          2400 + r() * 4500,
          0.0004 + r() * 0.001,
          0.2 + r() * 0.8,
          r,
          0.8,
        );
      clic(d, sr, 0.003, 420 + r() * 200, 0.01, 0.6, r, 0.3);
      return { sr, ch: adoucir(normaliser([d], 0.8), sr, 20) };
    },
    // pierre posée sur une autre pierre : « toc » mat et rond
    toc(v) {
      const sr = 32000,
        n = Math.floor(0.3 * sr),
        r = alea(1701 + v * 53),
        d = new Float32Array(n),
        f0 = 480 + v * 95 + r() * 40,
        att = Math.round(sr * 0.0025);
      const coup = (t0, a) => {
        [
          [1, 1, 0.045],
          [2.32, 0.55, 0.03],
          [3.91, 0.3, 0.02],
          [5.7, 0.14, 0.013],
        ].forEach(([k, g, tau]) => {
          const f = f0 * k * (1 + (r() - 0.5) * 0.04),
            i0 = Math.floor(t0 * sr),
            w = (PI2 * f) / sr;
          for (let i = 0; i < Math.min(n - i0, sr * tau * 7); i++)
            d[i0 + i] +=
              a *
              g *
              Math.sin(w * i) *
              Math.exp(-i / (sr * tau)) *
              (i < att ? 0.5 - 0.5 * Math.cos((Math.PI * i) / att) : 1);
        });
        // choc sourd (le poids de la pierre)
        const fb = 150 + r() * 70,
          i0 = Math.floor(t0 * sr),
          ab = Math.round(sr * 0.004);
        for (let i = 0; i < Math.min(n - i0, sr * 0.2); i++)
          d[i0 + i] +=
            a *
            0.9 *
            Math.sin((PI2 * fb * i) / sr) *
            Math.exp(-i / (sr * 0.03)) *
            (i < ab ? 0.5 - 0.5 * Math.cos((Math.PI * i) / ab) : 1);
      };
      coup(0.004, 1);
      coup(0.022 + r() * 0.015, 0.22);
      adoucirAigus(d, sr, 2500);
      return { sr, ch: adoucir(normaliser([d], 0.8), sr, 60) };
    },
    // galets qui roulent sous une pierre (prise ou posée sur la plage)
    grav(v) {
      const sr = 32000,
        D = 0.34,
        n = Math.floor(D * sr),
        r = alea(1801 + v * 59),
        d = new Float32Array(n);
      for (let k = 40 + Math.floor(r() * 20); k > 0; k--) {
        const t = Math.pow(r(), 2.2) * (D - 0.05);
        grain(d, sr, t, logu(r, 380, 1500), 0.003 + r() * 0.006, (0.25 + r() * 0.75) * Math.exp(-t / 0.12));
      }
      grain(d, sr, 0.002, 110 + r() * 40, 0.05, 0.5);
      adoucirAigus(d, sr, 2200);
      return { sr, ch: adoucir(normaliser([d], 0.75), sr, 40) };
    },
    // Cabane : une pierre posée sur une planche (étagère), ou la porte de bois qui se referme doucement :
    // modes graves de la planche (bois : amortis très vite), petit « toc » de la pierre, attaque arrondie, rien d'aigu
    bois(v) {
      const sr = 32000,
        n = Math.floor(0.32 * sr),
        r = alea(1901 + v * 61),
        d = new Float32Array(n),
        f0 = 170 + v * 28 + r() * 20,
        att = Math.round(sr * 0.003);
      const mode = (t0, f, a, tau, at) => {
        const i0 = Math.floor(t0 * sr),
          w = (PI2 * f) / sr;
        for (let i = 0; i < Math.min(n - i0, sr * tau * 7); i++)
          d[i0 + i] +=
            a *
            Math.sin(w * i) *
            Math.exp(-i / (sr * tau)) *
            (i < at ? 0.5 - 0.5 * Math.cos((Math.PI * i) / at) : 1);
      };
      const coup = (t0, a) => {
        [
          [1, 1, 0.05],
          [2.71, 0.45, 0.022],
          [5.2, 0.18, 0.009],
        ].forEach(([k, g, tau]) => mode(t0, f0 * k * (1 + (r() - 0.5) * 0.05), a * g, tau, att));
        // la pierre elle-même, plus discrète
        mode(t0 + 0.001, 620 + r() * 120, a * 0.22, 0.014, att);
      };
      coup(0.004, 1);
      coup(0.03 + r() * 0.02, 0.18);
      adoucirAigus(d, sr, 2000);
      return { sr, ch: adoucir(normaliser([d], 0.8), sr, 60) };
    },
    // Cabane : une page du carnet qui tourne : papier qui glisse (souffle feutré, sous 1,8 kHz, qui enfle et retombe
    // en douceur) puis la page qui se pose (petit « flop » grave). Aucun aigu.
    page(v) {
      const sr = 32000,
        D = 0.55,
        n = Math.floor(D * sr),
        r = alea(2001 + v * 67),
        bl = rose(r),
        f1 = Svf(sr),
        tp = 0.16 + r() * 0.05,
        d = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const t = i / sr,
          u = t < tp ? 0.5 - 0.5 * Math.cos((Math.PI * t) / tp) : Math.exp(-(t - tp) / 0.07);
        if (!(i & 15)) f1.regler(420 + 700 * u, 0.7);
        d[i] = f1.pas(bl()).bp * u * (0.85 + 0.15 * Math.sin(t * 37 + v));
      }
      const i0 = Math.floor((tp + 0.05) * sr),
        fb = 95 + r() * 25,
        ab = Math.round(sr * 0.006);
      for (let i = 0; i < Math.min(n - i0, sr * 0.15); i++)
        d[i0 + i] +=
          0.5 *
          Math.sin((PI2 * fb * i) / sr) *
          Math.exp(-i / (sr * 0.03)) *
          (i < ab ? 0.5 - 0.5 * Math.cos((Math.PI * i) / ab) : 1);
      adoucirAigus(d, sr, 1800);
      return { sr, ch: adoucir(normaliser([d], 0.7), sr, 30) };
    },
    // la pierre fend l'air au lancer
    swish(v) {
      const sr = 32000,
        D = 0.45,
        n = Math.floor(D * sr),
        r = alea(1601 + v * 41),
        bl = blanc(r),
        f1 = Svf(sr),
        tp = 0.15 + r() * 0.06,
        d = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const t = i / sr,
          u = t < tp ? t / tp : Math.exp(-(t - tp) / 0.08);
        if (!(i & 15)) f1.regler(t < tp ? 300 + 900 * (t / tp) ** 2 : 500 + 700 * u, 1);
        d[i] = f1.pas(bl()).bp * u * u;
      }
      return { sr, ch: adoucir(normaliser([d], 0.8), sr, 20) };
    },
  };
  return {
    faire(nom) {
      const m = /^([a-zA-Z]+?)(G?)(\d*)$/.exec(nom);
      if (!m || !F[m[1]]) throw new Error("son inconnu : " + nom);
      return F[m[1]](+(m[3] || 0), m[2] === "G");
    },
  };
}
