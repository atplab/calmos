(() => {
  try {
    let PAN = 0,
      last = null,
      dr = null,
      mv = 0;
    const $$ = (q) => document.querySelector(q);
    const _mp = window.sMapSVG;
    window.sMapSVG = function (e, t) {
      const r = _mp.apply(this, arguments);
      try {
        SGY.p = e.p;
      } catch (x) {}
      return r;
    };
    const _sw = window.sWalk;
    window.sWalk = function () {
      PAN = 0;
      return _sw.apply(this, arguments);
    };
    // v1732 : tailles gardées en cache (lire clientHeight à chaque image forçait un recalcul de la page)
    let TA = null,
      TV = 0,
      TH = 0,
      TW = 0;
    addEventListener("resize", () => (TA = null));
    const geo = () => {
      const a = document.getElementById("stg"),
        n = document.getElementById("smv");
      if (!a || !n || typeof SGY === "undefined" || !SGY || !SGY.NXY) return null;
      if (TA !== a || !TH) {
        TA = a;
        TH = a.clientHeight;
        TW = a.clientWidth;
      }
      const i = TH,
        r = TW / 390,
        l = (SGY.R * SH + 440) * r,
        t = SGY.cur[1],
        c0 = Math.max(0, Math.min(l - i + 230, (t - SGY.vb0) * r - 0.46 * i)),
        cHi = Math.max(c0, l - i + 40),
        p = SGY.p | 0,
        fog = p + 10 < (SGY.mx || SMX);
      let L = Math.min(p + 10, SGY.NXY.length - 1);
      while (L > 0 && !SGY.NXY[L]) L--;
      const yl = SGY.NXY[L] ? (SGY.NXY[L][1] - SGY.vb0) * r : 0,
        cLo = fog ? Math.max(0, Math.min(c0, yl - 0.42 * i)) : 0;
      return { a, n, i, r, c0, cHi, cLo, fog, yl };
    };
    // v1762 : les deux cartes (jour, nuit) ont ~1 800 animations CSS sur des éléments SVG. Une seule animation dans un
    // SVG fait repeindre TOUT ce SVG à chaque image (~9 000 éléments) : sur téléphone, des morceaux de l'écran
    // disparaissaient (carte, barre du bas). Les grandes cartes sont donc figées (CSS : #smv > svg:not(.sqa) *) et
    // ne sont plus jamais repeintes en continu. Ce qui bouge à l'écran (QMAX éléments visibles de la carte dominante)
    // est recopié dans un petit calque à part (svg.sqa, même viewBox) : seules ces copies s'animent ; l'original est
    // caché. Le calque est refait quand la carte s'arrête ailleurs. Toute nouvelle animation de la carte est prise en compte.
    const QMAX = 40,
      QA = new Map(),
      QNUL = 0;
    let SUN = 1,
      QOV = null;
    // positions mesurées seulement pour les éléments affichés (la carte masque ce qui est loin : cull) ; on ne
    // remesure que si la fenêtre voulue sort des zones déjà mesurées (u.cov)
    // v1767 : toutes les animations lues en UNE fois (document.getAnimations) et rangées par élément. Avant,
    // el.getAnimations({ subtree: true }) et p.getAnimations() parcouraient les ~1 800 animations à chaque appel :
    // ~7 s à la première ouverture de l'histoire (et à chaque retour quand la carte changeait).
    const qAnims = () => {
      const M = new Map();
      for (const a of document.getAnimations()) {
        const t = a.effect && a.effect.target;
        if (!t) continue;
        let l = M.get(t);
        l || M.set(t, (l = []));
        l.push(a);
      }
      return M;
    };
    // animations d'un élément et de ses descendants, dans l'ordre du document (comme getAnimations({ subtree: true }))
    const qSous = (M, el) => {
      const r = (M.get(el) || []).slice();
      for (const x of el.querySelectorAll("*")) {
        const l = M.get(x);
        l && r.push(...l);
      }
      return r;
    };
    const qListe = (sv, nr, lo, hi, i, M) => {
      let u = QA.get(sv);
      if (u && u.cov.some((z) => z[0] <= lo && z[1] >= hi)) return u;
      const vus = new Set(u ? u.l.map((x) => x[0]) : []);
      u = u || { l: [], cov: [] };
      M = M || qAnims();
      for (const [el, la] of M) {
        const an = la[0];
        if (!el.ownerSVGElement || vus.has(el) || !sv.contains(el)) continue;
        // un élément animé dans un autre élément animé : seul le plus haut est recopié (il emporte l'autre)
        let p = el.parentNode,
          dans = 0;
        while (p && p !== sv) {
          if (M.has(p)) {
            dans = 1;
            break;
          }
          p = p.parentNode;
        }
        if (dans) continue;
        const b = el.getBoundingClientRect();
        if (!b.height && !b.width) continue;
        vus.add(el);
        const nm = an.animationName || "";
        u.l.push([el, b.top - nr.top, b.bottom - nr.top, nm === "qsw" ? 2 : nm === "qrise" ? 1 : 0]);
      }
      // zone affichée par cull() au moment de la mesure
      u.cov.push([CU.lc - 1.5 * i, CU.lc + 2.5 * i]);
      QA.set(sv, u);
      for (const [k] of QA) k.isConnected || QA.delete(k);
      return u;
    };
    // chapitre encore dans la brume (rect url(#syfg…) posé par-dessus le décor) : ses animations restent figées
    const qBrume = (el, sv) => {
      let p = el;
      while (p.parentNode && p.parentNode !== sv) p = p.parentNode;
      return !!(p.querySelector && p.querySelector(':scope > rect[fill^="url(#syfg"]'));
    };
    // v1763 : les copies qui restent à l'écran ne sont plus refaites (elles repartaient de zéro à chaque arrêt).
    const QW = new Map(),
      QL = [];
    let QSV = null;
    const qTitres = () => {
      for (const [o, t] of QL) {
        o.style.removeProperty("visibility");
        t.remove();
      }
      QL.length = 0;
    };
    const qVider = (M) => {
      if (QW.size) M = M || qAnims();
      for (const [el, w] of QW) {
        qPose(w, el, M);
        el.style.removeProperty("visibility");
        w.remove();
      }
      QW.clear();
      qTitres();
      QSV = null;
    };
    // v1764 : passage original ↔ copie sans saut : la copie reprend la pose figée de l'original, et l'original
    // (figé) reprend la pose de la copie quand elle disparaît (avant, un poisson « se téléportait »).
    const qPose = (de, vers, M) => {
      const A = qSous(M, de),
        B = qSous(M, vers);
      for (let i = 0; i < Math.min(A.length, B.length); i++)
        try {
          A[i].currentTime != null && (B[i].currentTime = A[i].currentTime);
        } catch (e) {}
    };
    const qChoix = (g, c) => {
      const nr = g.n.getBoundingClientRect(),
        nuit = SUN < 0.5,
        sv = g.n.querySelector(nuit ? "svg.smn" : "svg.smd");
      let ov = g.a.querySelector(":scope > svg.sqa");
      if (
        !sv ||
        document.body.classList.contains("calm") ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        qVider();
        ov && ov.remove();
        return;
      }
      const M = qAnims();
      if (!ov || ov !== QOV || sv !== QSV) {
        qVider(M);
        ov && ov.replaceChildren();
      }
      const lo = c - 0.1 * g.i,
        hi = c + 1.1 * g.i,
        cand = qListe(sv, nr, lo, hi, g.i, M).l.filter(
          (e) =>
            e[2] > lo && e[1] < hi && e[0].isConnected && e[0].getClientRects().length && !qBrume(e[0], sv),
        );
      cand.sort((a, b) => a[3] - b[3] || a[1] - b[1]);
      const pris = cand.slice(0, QMAX).map((e) => e[0]),
        garde = new Set(pris);
      if (!ov) {
        ov = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        ov.setAttribute("class", "sqa");
        ov.setAttribute("aria-hidden", "true");
      }
      ov.setAttribute("viewBox", sv.getAttribute("viewBox"));
      ov.classList.toggle("nuit", nuit);
      ov.parentNode !== g.a && g.n.after(ov);
      ov.style.transform = g.n.style.transform;
      QOV = ov;
      QSV = sv;
      for (const [el, w] of QW)
        if (!garde.has(el)) {
          qPose(w, el, M);
          el.style.removeProperty("visibility");
          w.remove();
          QW.delete(el);
        }
      qTitres();
      // v1767 : toutes les mesures (matrices, opacités, titres) AVANT de toucher au document : chaque insertion
      // obligeait le navigateur à recalculer toute la carte à la mesure suivante (~5 s pour 40 copies).
      const inv = sv.getScreenCTM().inverse();
      // copies dans l'ordre du document (même ordre d'empilement que dans la carte) ; une copie gardée ne bouge pas
      pris.sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1));
      const mes = new Map();
      for (const el of pris) {
        if (QW.get(el)) continue;
        const m = inv.multiply(el.parentNode.getScreenCTM());
        let op = 1,
          p = el.parentNode;
        while (p && p !== sv) {
          op *= parseFloat(getComputedStyle(p).opacity) || 0;
          p = p.parentNode;
        }
        mes.set(el, [m, op]);
      }
      // titres des chapitres (dessinés en dernier dans la carte) recopiés par-dessus : un poisson passe dessous
      const tit = [];
      if (pris.length)
        for (const r of sv.querySelectorAll(':scope > g > rect[width="266"]')) {
          const b = r.getBoundingClientRect(),
            t = b.top - nr.top;
          if (!b.height || t + b.height < lo || t > hi) continue;
          tit.push(r.parentNode);
        }
      let ref = null;
      const nouv = [];
      for (const el of pris) {
        let w = QW.get(el);
        if (!w) {
          const [m, op] = mes.get(el);
          w = document.createElementNS("http://www.w3.org/2000/svg", "g");
          w.setAttribute("transform", `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`);
          op < 1 && w.setAttribute("opacity", op.toFixed(3));
          const k = el.cloneNode(true);
          k.removeAttribute("id");
          k.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
          w.appendChild(k);
          ref ? ref.after(w) : ov.prepend(w);
          nouv.push([el, w]);
          el.style.visibility = "hidden";
          QW.set(el, w);
        }
        ref = w;
      }
      for (const o of tit) {
        const t0 = o.cloneNode(true);
        t0.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
        ov.appendChild(t0);
        o.style.visibility = "hidden";
        QL.push([o, t0]);
      }
      // les animations des nouvelles copies n'existent qu'après leur insertion : une seule relecture pour toutes
      if (nouv.length) {
        const M2 = qAnims();
        for (const [el, w] of nouv) qPose(el, w, M2);
      }
    };
    const QC = { c: -1e9, sv: null, t: 0 };
    const qMaj = (g, c, bouge) => {
      if (bouge) return;
      const sv = g.n.querySelector(SUN >= 0.5 ? "svg.smd" : "svg.smn"),
        nw = Date.now();
      if (Math.abs(c - QC.c) > 0.15 * g.i || sv !== QC.sv || nw - QC.t > 3e4) {
        QC.c = c;
        QC.sv = sv;
        QC.t = nw;
        try {
          qChoix(g, c);
        } catch (x) {
          qVider();
        }
      }
    };
    // Masquage hors écran (v1718) : changer display dans la grande carte la fait repeindre en entier ; pendant un
    // glissement ça faisait clignoter les décors (Noël) et saccader la carte (normal). On ne touche donc à rien
    // tant que la carte bouge, sauf si elle sort de la zone déjà préparée (fenêtre large : 1,6 écran au-dessus,
    // 2,6 en dessous) ; on recentre quand elle s'arrête.
    const CU = { m: new Map(), lc: -1e9, hn: 0, hd: 0, t: 0 };
    const cull = (g, c, k) => {
      const i = g.i;
      if (Math.abs(c - CU.lc) < k * i && !CU.nw) return;
      CU.nw = 0;
      const nr = g.n.getBoundingClientRect(),
        o = -nr.top + g.a.getBoundingClientRect().top;
      g.n.querySelectorAll("svg.smd,svg.smn").forEach((sv) => {
        let u = CU.m.get(sv);
        if (!u) {
          const sr = sv.getBoundingClientRect();
          if (!sr.height) {
            getComputedStyle(sv).display !== "none" && (CU.nw = 1);
            return;
          }
          u = [];
          const w = (el) => {
            for (const k of el.children) {
              const t = k.tagName.toLowerCase();
              if (
                t === "defs" ||
                t === "style" ||
                t === "lineargradient" ||
                t === "radialgradient" ||
                t === "filter" ||
                t === "clippath" ||
                t === "mask" ||
                t === "pattern" ||
                t === "symbol"
              )
                continue;
              const b = k.getBoundingClientRect();
              if (!b.height && !b.width) continue;
              if (b.height > 0.5 * i && k.children.length) w(k);
              else if (b.height <= 1.5 * i) u.push([k, b.top - nr.top, b.bottom - nr.top, 1]);
            }
          };
          w(sv);
          CU.m.set(sv, u);
          for (const [k] of CU.m) k.isConnected || CU.m.delete(k);
        }
        const off = sv.classList.contains("smn") ? CU.hn : CU.hd,
          lo = c - 1.6 * i,
          hi = c + 2.6 * i;
        for (const e of u) {
          const v = !off && e[2] > lo && e[1] < hi ? 1 : 0;
          if (v !== e[3]) {
            e[3] = v;
            e[0].style.display = v ? "" : "none";
          }
        }
      });
      CU.lc = c;
    };
    setInterval(() => {
      document.getElementById("stg") && !document.hidden && sch();
    }, 2500);
    const EL = {};
    const apply = () => {
      const g = geo();
      if (!g) return;
      if (last !== SGY) {
        last = SGY;
        PAN = 0;
      }
      const c = Math.max(g.cLo, Math.min(g.cHi, g.c0 + PAN));
      PAN = c - g.c0;
      {
        const nw = Date.now();
        if (nw - (apply.ts || 0) > 1500) {
          apply.ts = nw;
          const sun = parseFloat(getComputedStyle(g.a).getPropertyValue("--sun")),
            d = g.n.querySelector("svg.smd"),
            nn = g.n.querySelector("svg.smn");
          isNaN(sun) || (SUN = sun);
          if (d && nn && !isNaN(sun)) {
            const hn = sun > 0.995,
              hd = sun < 0.005;
            nn.style.visibility = hn ? "hidden" : "";
            d.style.visibility = hd ? "hidden" : "";
            if (CU.hn !== hn || CU.hd !== hd) {
              CU.hn = hn;
              CU.hd = hd;
              CU.lc = -1e9;
            }
          }
        }
      }
      {
        const bouge = !!(dr && mv) || IN;
        cull(g, c, bouge ? 1.3 : 0.4);
        qMaj(g, c, bouge);
        clearTimeout(CU.t);
        bouge && (CU.t = setTimeout(sch, 260));
      }
      g.n.style.transform = "translate3d(0," + (-c).toFixed(1) + "px,0)";
      QOV && QOV.parentNode === g.a && (QOV.style.transform = g.n.style.transform);
      if (EL.n !== g.n || EL.a !== g.a) {
        EL.n = g.n;
        EL.a = g.a;
        g.n.querySelectorAll(".smfog").forEach((x) => x.remove());
        EL.f = g.a.querySelector(".smfog");
        EL.v = g.a.querySelector(".smav");
        EL.b = g.a.querySelector(".smrc");
      }
      let f = EL.f && EL.f.isConnected ? EL.f : (EL.f = null);
      if (g.fog) {
        if (!f) {
          f = document.createElement("div");
          f.className = "smfog";
          f.setAttribute("aria-hidden", "true");
          f.innerHTML =
            '<i class="l ln"></i><i class="l ld"></i><i class="fd fdn"></i><i class="fd fdd"></i><svg class="wv" viewBox="0 0 400 64" preserveAspectRatio="none" aria-hidden="true"><path class="n" d="M0 0V26Q50 58 100 26T200 26T300 26T400 26V0Z"/><path class="d" d="M0 0V26Q50 58 100 26T200 26T300 26T400 26V0Z"/></svg><svg class="wv b" viewBox="0 0 400 64" preserveAspectRatio="none" aria-hidden="true"><path class="n" d="M0 0V26Q50 58 100 26T200 26T300 26T400 26V0Z"/><path class="d" d="M0 0V26Q50 58 100 26T200 26T300 26T400 26V0Z"/></svg>';
          g.a.appendChild(f);
          EL.f = f;
        }
        f.style.transform = "translate3d(0," + (g.yl - c - 110 - 1e3).toFixed(1) + "px,0)";
      } else f && (f.remove(), (EL.f = null));
      let v = EL.v && EL.v.isConnected ? EL.v : (EL.v = null);
      if (g.fog) {
        if (!v) {
          v = document.createElement("div");
          v.className = "smav";
          v.setAttribute("aria-hidden", "true");
          v.innerHTML = "À venir !<small>Continue ton voyage</small>";
          g.a.appendChild(v);
          EL.v = v;
        }
        const op = Math.max(0, Math.min(1, 1 - (c - g.cLo) / 300)).toFixed(2);
        v.__op !== op && ((v.__op = op), (v.style.opacity = op));
      } else v && (v.remove(), (EL.v = null));
      let b = EL.b && EL.b.isConnected ? EL.b : (EL.b = null);
      if (!b) {
        b = document.createElement("button");
        b.className = "smrc";
        b.textContent = "⌖ Revenir";
        b.onclick = (e) => {
          e.stopPropagation();
          PAN = 0;
          apply();
        };
        g.a.appendChild(b);
        EL.b = b;
      }
      const on = Math.abs(PAN) > 40;
      b.__on !== on && ((b.__on = on), b.classList.toggle("on", on));
    };
    let q = 0;
    const sch = () => {
      q ||
        (q = requestAnimationFrame(() => {
          q = 0;
          try {
            apply();
          } catch (x) {}
        }));
    };
    const _pl = window.sPlace;
    window.sPlace = function () {
      const r = _pl.apply(this, arguments);
      try {
        apply();
      } catch (x) {}
      return r;
    };
    let vel = 0,
      lp = 0,
      lt = 0,
      IN = 0;
    const inert = () => {
      IN = 1;
      let t0 = performance.now();
      const f = () => {
        if (!IN) return;
        const n = performance.now(),
          dt = Math.min(40, n - t0);
        t0 = n;
        const p0 = PAN;
        PAN += vel * dt;
        try {
          apply();
        } catch (x) {
          IN = 0;
          return;
        }
        vel *= Math.exp(-dt / 380);
        if (Math.abs(vel) < 0.03 || Math.abs(PAN - p0) < 0.05) {
          IN = 0;
          return;
        }
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    };
    document.addEventListener(
      "pointerdown",
      (e) => {
        IN = 0;
        const a = e.target.closest && e.target.closest("#stg");
        mv = 0;
        if (!a || e.target.closest(".smrc,.shb,.shc,.sbk")) {
          dr = null;
          return;
        }
        dr = { y: e.clientY, p: PAN };
        mv = 0;
        vel = 0;
        lp = PAN;
        lt = performance.now();
      },
      { passive: true },
    );
    document.addEventListener(
      "pointermove",
      (e) => {
        if (!dr) return;
        const dy = e.clientY - dr.y;
        if (Math.abs(dy) > 9) mv = 1;
        if (mv) {
          PAN = dr.p - dy;
          const nn = performance.now();
          if (lt) {
            vel = 0.7 * vel + 0.3 * ((PAN - lp) / Math.max(1, nn - lt));
          }
          lp = PAN;
          lt = nn;
          sch();
        }
      },
      { passive: true },
    );
    const up = () => {
      const had = dr && mv;
      dr = null;
      mv = 0;
      if (had) {
        if (performance.now() - lt < 130 && Math.abs(vel) > 0.05) inert();
        const k = (e) => {
          e.stopPropagation();
          e.preventDefault();
        };
        document.addEventListener("click", k, { capture: !0, once: !0 });
        setTimeout(() => document.removeEventListener("click", k, !0), 60);
      }
    };
    document.addEventListener("pointerup", up, { passive: true });
    document.addEventListener(
      "pointercancel",
      () => {
        dr = null;
        mv = 0;
      },
      { passive: true },
    );
    addEventListener("blur", () => {
      dr = null;
      mv = 0;
    });
    document.addEventListener(
      "wheel",
      (e) => {
        if (!e.target.closest || !e.target.closest("#stg")) return;
        PAN += e.deltaY;
        sch();
      },
      { passive: true },
    );
  } catch (e) {}
})();
