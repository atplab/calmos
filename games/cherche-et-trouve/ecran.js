/* Cherche et trouve (refonte 2026-12) : écran du jeu.
 * act.open("cherche") → ctOuvrir() : le niveau s'ouvre directement.
 * Deux modes, chacun sa suite infinie de niveaux : « Cherche et trouve » (grande carte zoomable, objets à trouver)
 * et « Différences » (deux scènes fixes, vues ensemble). Scènes générées par le moteur window.CTM (moteur/).
 * Difficulté au choix par mode : Auto (suit la progression), Facile, Normal, Difficile, Expert.
 * Sauvegarde : "p:ctm" (mode, niveau de chaque mode, difficulté, objets trouvés du niveau en cours),
 * "c:ctm:<mode>:<N>" (niveau déjà réussi : récompense pleine une seule fois). */
(() => {
  const ID = "cherche";
  const DIFS = ["Auto", "Facile", "Normal", "Difficile", "Expert"];
  const SOUS = {
    c: ["Suit ta progression", "4 objets, peu cachés", "6 objets", "8 objets bien cachés", "10 objets, vraiment dur"],
    d: ["Suit ta progression", "4 différences évidentes", "6 différences", "8, plus fines", "10, très subtiles"],
  };
  const NS = "http://www.w3.org/2000/svg";
  let E = null; // état sauvegardé
  let V = null; // vue en cours : { m, N, monde, S, gone:Set, fin, arrets:[] }
  let OBS = null;

  const lire = () => {
    const e = st.get("p:ctm", null) || {},
      n = e.n || {},
      d = e.dif || {},
      ok = (x) => (DIFS.includes(x) ? x : "Auto");
    return {
      m: e.m === "d" ? "d" : "c",
      n: { c: Math.max(1, n.c | 0), d: Math.max(1, n.d | 0) },
      dif: { c: ok(d.c), d: ok(d.d) },
      f: e.f && Array.isArray(e.f.l) ? e.f : null,
    };
  };
  const garder = () => st.set("p:ctm", E);
  const mondeDe = (N) => CTM.ordre[(N - 1) % CTM.ordre.length];
  const vivant = (v) => v && V === v && document.getElementById("ctL");

  /* ---------- rendu des SVG en image (une file, la plus urgente d'abord) ---------- */
  const rast0 = (svg, w, h) =>
    new Promise((ok) => {
      try {
        const s = svg.replace("<svg ", `<svg width="${w}" height="${h}" `),
          img = new Image(),
          url = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" }));
        img.onload = () => {
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          c.getContext("2d").drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          ok(c);
        };
        img.onerror = () => (URL.revokeObjectURL(url), ok(null));
        img.src = url;
      } catch (e) {
        ok(null);
      }
    });
  const RQ = [];
  let RB = 0;
  const RN = () => {
    if (RB || !RQ.length) return;
    const j = RQ.shift();
    if (j.al && !j.al()) return (j.ok(null), RN());
    RB = 1;
    rast0(j.svg, j.w, j.h).then((c) => {
      RB = 0;
      j.ok(c);
      setTimeout(RN, 0);
    });
  };
  const rast = (svg, w, h, pr = 0, al) =>
    new Promise((ok) => {
      let i = RQ.findIndex((q) => q.pr < pr);
      i < 0 && (i = RQ.length);
      RQ.splice(i, 0, { svg, w, h, pr, al, ok });
      RN();
    });
  const put = (cv, c) => {
    if (!cv || !c) return;
    cv.width = c.width;
    cv.height = c.height;
    cv.getContext("2d").drawImage(c, 0, 0);
    cv.parentNode && cv.parentNode.classList.add("ok");
  };
  /* masque du calque animé : les animations passent derrière le décor */
  const MK = (el, svg, w, h, pr = 0) => {
    if (!el || !svg) return;
    rast(svg, w, h, pr, () => el.isConnected).then((c) => {
      if (!c || !el.isConnected) return;
      const x = c.getContext("2d");
      for (let i = 0; i < 3; i++) x.drawImage(c, 0, 0);
      const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/),
        bd = svg.match(/data-band="([\d.]+)"/),
        fr = vb && bd ? Math.min(1, +bd[1] / +vb[2]) : 1;
      x.globalCompositeOperation = "source-out";
      x.fillStyle = "#fff";
      x.fillRect(0, 0, w, h * fr);
      x.globalCompositeOperation = "source-over";
      fr < 1 && x.clearRect(0, h * fr, w, h);
      const u = c.toDataURL();
      el.style.webkitMaskImage = el.style.maskImage = `url(${u})`;
      el.style.webkitMaskSize = el.style.maskSize = "100% 100%";
      el.style.visibility = "visible";
    });
  };

  /* ---------- déplacement et zoom (Input : toucher, glisser, lâcher, molette) ---------- */
  function pz(zone, o) {
    // o : { taille:()=>[w,h] de base, s0, smin, smax, applique(tx,ty,s), tape(x,y), etat (partagé entre deux zones) }
    const Z = o.etat || {};
    let raf = 0,
      last = null,
      dep = null,
      mv = 0,
      lt = 0,
      lp = null;
    const P = new Map();
    const borne = () => {
      const [w, h] = o.taille(),
        W = zone.clientWidth,
        H = zone.clientHeight;
      Z.s = Math.max(o.smin(), Math.min(o.smax, Z.s));
      Z.tx = w * Z.s >= W ? Math.min(0, Math.max(W - w * Z.s, Z.tx)) : (W - w * Z.s) / 2;
      Z.ty = h * Z.s >= H ? Math.min(0, Math.max(H - h * Z.s, Z.ty)) : (H - h * Z.s) / 2;
    };
    const ap = () => {
      borne();
      raf ||
        (raf = requestAnimationFrame(() => {
          raf = 0;
          o.applique(Z.tx, Z.ty, Z.s);
        }));
    };
    const zoom = (k, cx, cy) => {
      const ns = Math.max(o.smin(), Math.min(o.smax, Z.s * k));
      Z.tx = cx - ((cx - Z.tx) * ns) / Z.s;
      Z.ty = cy - ((cy - Z.ty) * ns) / Z.s;
      Z.s = ns;
      ap();
    };
    const centre = () => {
      const [w, h] = o.taille();
      Z.tx = (zone.clientWidth - w * Z.s) / 2;
      Z.ty = (zone.clientHeight - h * Z.s) / 2;
    };
    const pos = (i) => {
      const b = zone.getBoundingClientRect();
      return [i.x - b.left, i.y - b.top];
    };
    const arr = Input.sur(
      ["toucher", "glisser", "lacher", "defiler"],
      (a, i) => {
        const e = i.evt;
        if (a === "defiler") {
          e && e.preventDefault();
          const q = pos(i);
          return zoom(i.dy < 0 ? 1.15 : 1 / 1.15, q[0], q[1]);
        }
        const id = e ? e.pointerId : 0;
        if (a === "toucher") {
          try {
            zone.setPointerCapture(id);
          } catch (x) {}
          P.set(id, pos(i));
          last = null;
          P.size === 1 ? ((dep = pos(i)), (mv = 0)) : (dep = null);
          return;
        }
        if (a === "glisser") {
          if (!P.has(id)) return;
          const q = pos(i),
            p = P.get(id);
          if (P.size === 1) {
            Z.tx += q[0] - p[0];
            Z.ty += q[1] - p[1];
            dep && (mv = Math.max(mv, Math.hypot(q[0] - dep[0], q[1] - dep[1])));
            P.set(id, q);
            return ap();
          }
          P.set(id, q);
          const [m, n] = [...P.values()],
            d = Math.hypot(m[0] - n[0], m[1] - n[1]);
          last && zoom(d / last, (m[0] + n[0]) / 2, (m[1] + n[1]) / 2);
          last = d;
          return;
        }
        // lâcher
        if (!P.has(id)) return;
        P.delete(id);
        last = null;
        if ((e && e.type !== "pointerup") || !dep || mv > 8 || P.size) return;
        const q = pos(i),
          t = performance.now();
        if (t - lt < 320 && lp && Math.hypot(q[0] - lp[0], q[1] - lp[1]) < 30) {
          lt = 0;
          return Z.s > o.s0() * 1.05 ? ((Z.s = o.s0()), centre(), ap()) : zoom(2.2, q[0], q[1]);
        }
        lt = t;
        lp = q;
        o.tape(i.x, i.y);
      },
      { cible: zone, annulation: !0, passive: !1 },
    );
    const vise = (x, y, ns) => {
      // amène le point (x, y) de la taille de base au centre de la zone
      Z.s = Math.max(Z.s, ns);
      Z.tx = zone.clientWidth / 2 - x * Z.s;
      Z.ty = zone.clientHeight / 2 - y * Z.s;
      ap();
    };
    const raz = () => ((Z.s = o.s0()), centre(), ap());
    Z.s == null ? raz() : ap();
    return { arr, ap, vise, raz };
  }

  /* ---------- écran ---------- */
  const planche = (h) =>
    `<svg class="ctDsh" viewBox="0 0 116 ${h}" aria-hidden="true"><defs><linearGradient id="ctdwg" x2="0" y2="1"><stop offset="0" stop-color="#9a6a40"/><stop offset=".55" stop-color="#7a4c2a"/><stop offset="1" stop-color="#5a3720"/></linearGradient><pattern id="ctdwp" width="26" height="46" patternUnits="userSpaceOnUse"><rect x="9" width="1" height="46" fill="#0000001a"/><rect x="17" width="1" height="46" fill="#ffffff0d"/></pattern></defs>${["url(#ctdwg)", "url(#ctdwp)"].map((f) => `<path d="M6 0H110Q116 0 116 6V22Q116 28 110 28H104Q98 28 98 34V38Q98 46 90 46H26Q18 46 18 38V34Q18 28 12 28H6Q0 28 0 22V6Q0 0 6 0Z" fill="${f}"/>`).join("")}<path d="M6 1.2H110" stroke="#d9a36a66" stroke-width="1"/><path d="M20 28.5H96" stroke="#00000030" stroke-width="1"/><path d="M6 0H110Q116 0 116 6V22Q116 28 110 28H104Q98 28 98 34V38Q98 46 90 46H26Q18 46 18 38V34Q18 28 12 28H6Q0 28 0 22V6Q0 0 6 0Z" fill="none" stroke="#3a2213" stroke-width="1.5"/></svg>`;
  const menuDif = (m) =>
    DIFS.map(
      (d, i) =>
        `<button role="menuitemradio" aria-checked="${E.dif[m] === d}" data-a="ctDv" data-v="${d}"${E.dif[m] === d ? ' class="on"' : ""}><span>${d}<small>${SOUS[m][i]}</small></span>${i ? `<i class="pp">${[1, 2, 3, 4].map((k) => `<u${k > i ? ' class="o"' : ""}></u>`).join("")}</i>` : '<i class="pp au">A</i>'}</button>`,
    ).join("");

  function rendre() {
    arreter();
    const m = E.m,
      N = E.n[m],
      monde = mondeDe(N),
      M = CTM.MONDES[monde],
      v = (V = { m, N, monde, d: E.dif[m], gone: new Set(), arrets: [], fin: 0 });
    // musique et ambiance du monde (forêt = chMu, autres = CTSND)
    window.ctMondeSon = monde;
    "function" == typeof chMus && window.ctMusOn != null && chMus(window.ctMusOn);
    let corps = "",
      bas = "";
    if (m === "c") {
      v.S = CTM.cherche(monde, N, E.dif.c);
      corps = `<div class="ctmv ctMw" id="ctMw"><canvas></canvas>${v.S.anim}</div>`;
      bas = `<div class="ctTray" id="ctTray">${v.S.objets.map((g) => `<div data-t="${g[0]}"><svg viewBox="0 0 40 40" aria-hidden="true">${CTM.icone(g[0], g[2], M.o())}</svg><span>${g[1]}</span></div>`).join("")}</div>`;
    } else {
      // proportions des scènes calées sur l'écran en plein écran (menu masqué), pour qu'elles le remplissent
      const Wv = innerWidth,
        Hv = innerHeight - 30,
        lgv = Wv > Hv * 1.25,
        a = Math.min(2.2, Math.max(0.6, (lgv ? Hv : (Hv - 2) / 2) / (lgv ? (Wv - 2) / 2 : Wv)));
      v.W = 282;
      v.H = Math.round(282 * a);
      const ok = VUS.get([monde, N, v.d, v.W, v.H].join("|"));
      v.S = ok ? avec(CTM.differences(monde, N, v.d, v.W, v.H, ok.sauf), ok.ote) : CTM.differences(monde, N, v.d, v.W, v.H);
      v.vu = !!ok;
      const sc = (X, k) =>
        `<div class="ctSc" aria-label="${k ? "Scène à corriger" : "Scène de départ"}"><div class="ctmv ctZw"><canvas></canvas>${X.anim}</div></div>`;
      corps = `<div class="ctDf" id="ctDf">${sc(v.S.A, 0)}${sc(v.S.B, 1)}</div>`;
      bas = `<div class="ctCnt" id="ctCnt"><span><b>0</b> sur ${v.S.diffs.length}</span></div>`;
    }
    app.innerHTML = `<div class="ctL ctMo-${m}" id="ctL">
<div class="ctV" id="ctV">${corps}<div class="ctLd" id="ctLd">${M.nom}…</div></div>
<div class="ctHaut" id="ctHaut">
<div class="top stk ctTop">${bk("home")}<button class="tl tlk" data-a="ctSkip" aria-label="Niveau ${N} : toucher pour passer ce niveau"><span class="tlf">Niveau&nbsp;${N}</span><span class="tls">Niv.${N}</span><i aria-hidden="true">⏭</i></button><div class="tr"><button class="hb hintb" data-a="ctHint" aria-label="Indice : coûte ${PXI} bulles">${HBI(PXI)}</button><div class="chip">🫧 ${FLX()}</div></div></div>
<div class="ctModes" role="tablist" aria-label="Modes de jeu"><button role="tab" data-a="ctMode" data-v="c" aria-selected="${m === "c"}">Cherche et trouve</button><button role="tab" data-a="ctMode" data-v="d" aria-selected="${m === "d"}">Différences</button></div>
<div class="ctDif">${planche(46)}<button class="ctDt" data-a="ctDd" aria-haspopup="menu" aria-expanded="false" aria-label="Difficulté : ${E.dif[m]}">Difficulté</button><button class="ctDm" data-a="ctRepli" aria-label="Masquer le menu"><svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1.2 5L5 1.4 8.8 5"/></svg>Masquer</button></div>
<div class="ctDd x" id="ctDd" role="menu" aria-label="Difficulté">${menuDif(m)}</div>
<div class="ctSkw" id="ctSkw"></div>
<p class="m ctMsg" id="m" role="status" aria-live="polite"></p>
</div>
<button class="ctBord" data-a="ctDeplie" aria-label="Afficher le menu"><i></i></button>
${bas}
<div class="ctWin" id="ctWin" hidden></div>
</div>`;
    mt = "m";
    m === "c" ? carte(v) : differences(v);
    // reprise : objets ou différences déjà trouvés dans ce niveau
    // v:2 : différences vérifiées à l'écran (v1969) ; une partie commencée avant n'a plus les mêmes numéros
    const f = E.f && E.f.m === m && E.f.N === N && E.f.d === E.dif[m] && (m === "c" || E.f.v === 2) ? E.f.l : [];
    E.f = { m, N, d: E.dif[m], l: f.slice(), v: 2 };
    garder();
    v.reprise = f;
  }

  function trouve(v, cle) {
    E.f.l.includes(cle) || E.f.l.push(cle);
    garder();
    ("object" == typeof CTSND && CTSND.trouve()) || sfx(660 + 60 * Math.min(6, v.gone.size), 0.35);
    vib(18);
  }

  /* ---------- Cherche et trouve : la grande carte ---------- */
  function carte(v) {
    const S = v.S,
      zone = $("#ctV"),
      mw = $("#ctMw"),
      cv = mw.querySelector("canvas"),
      an = mw.querySelector(".an");
    let CS = null,
      w0 = 0;
    const base = () => {
      // la carte occupe toute la hauteur : les zones sans objet (haut et bas) restent sous le menu et la barre
      w0 = (zone.clientHeight * 1000) / 1400;
      mw.style.width = w0 + "px";
      mw.style.height = w0 * 1.4 + "px";
    };
    base();
    const cle = (q) => q.t;
    const crop = (x0, y0, w, h) => {
      CS || (CS = S.propre().svg);
      const k = 1.9;
      return rast(
        CS.replace(/viewBox="[^"]*"/, `viewBox="${x0 / k} ${y0 / k} ${w / k} ${h / k}"`).replace(
          /preserveAspectRatio="[^"]*"/,
          'preserveAspectRatio="none"',
        ),
        w,
        h,
        3,
        () => cv.isConnected,
      );
    };
    const BB = (t) => {
      if (t.bb !== undefined) return t.bb;
      t.bb = null;
      try {
        const s2 = document.createElementNS(NS, "svg");
        s2.setAttribute("viewBox", "0 0 1000 1400");
        s2.setAttribute("style", "position:absolute;left:-9999px;top:0;width:100px;height:140px");
        s2.innerHTML = CTM.dessin(t.t, t.X, t.Yb, t.S, t.o);
        document.body.appendChild(s2);
        const b = s2.getBBox();
        s2.remove();
        b.width > 0 && (t.bb = { x: b.x, y: b.y, width: b.width, height: b.height });
      } catch (e) {}
      return t.bb;
    };
    // effacement : le décor sans l'objet apparaît en fondu (instant = reprise d'une partie)
    const efface = (t, instant) => {
      if (!cv.width) return;
      const k = 1.9,
        R2 = t.r * 1.35,
        b = BB(t),
        ax = Math.min(t.x - R2, b ? b.x - 12 : 1e9),
        ay = Math.min(t.y - R2 * 1.1, b ? b.y - 12 : 1e9),
        ex = Math.max(t.x + R2, b ? b.x + b.width + 12 : -1e9),
        ey = Math.max(t.y + R2 * 1.1, b ? b.y + b.height + 12 : -1e9),
        x0 = Math.max(0, Math.floor(ax * k)),
        y0 = Math.max(0, Math.floor(ay * k)),
        w = Math.min(cv.width - x0, Math.ceil((ex - ax) * k)),
        h = Math.min(cv.height - y0, Math.ceil((ey - ay) * k)),
        ctx = cv.getContext("2d"),
        o = document.createElement("canvas");
      if (w < 2 || h < 2) return;
      o.width = w;
      o.height = h;
      o.getContext("2d").drawImage(cv, x0, y0, w, h, 0, 0, w, h);
      const T0 = performance.now() + (instant ? 0 : 650),
        D0 = instant ? 1 : 1400;
      crop(x0, y0, w, h).then((CL) => {
        if (!CL || !cv.isConnected) return;
        const t0 = Math.max(T0, performance.now()),
          pas = (n) => {
            const q = Math.max(0, Math.min(1, (n - t0) / D0)),
              e2 = q * q * (3 - 2 * q);
            ctx.drawImage(CL, 0, 0, w, h, x0, y0, w, h);
            ctx.save();
            ctx.globalAlpha = 1 - e2;
            ctx.drawImage(o, 0, 0, w, h, x0, y0, w, h);
            ctx.restore();
            q < 1 && requestAnimationFrame(pas);
          };
        instant ? pas(t0 + D0) : requestAnimationFrame(pas);
      });
    };
    const sortTray = (t, instant) => {
      const it = document.querySelector(`#ctTray [data-t="${t}"]`);
      if (!it) return;
      if (instant) return it.remove();
      setTimeout(() => {
        it.classList.add("ok");
        setTimeout(() => {
          it.style.maxWidth = it.offsetWidth + "px";
          requestAnimationFrame(() => it.classList.add("out"));
          setTimeout(() => it.remove(), 700);
        }, 500);
      }, 700);
    };
    rast(S.svg, 1900, 2660, 2, () => cv.isConnected).then((c) => {
      if (!vivant(v)) return;
      put(cv, c);
      const l = $("#ctLd");
      l && (c ? l.remove() : (l.textContent = "Le décor n’a pas pu s’afficher."));
      // reprise
      (v.reprise || []).forEach((k) => {
        const t = S.tg.find((q) => cle(q) === k);
        t && !v.gone.has(k) && (v.gone.add(k), efface(t, 1), sortTray(k, 1));
      });
      fini(v);
    });
    S.msk && MK(mw.querySelector(".anb"), S.msk, 500, 700, 1);
    mw.querySelectorAll(".anw").forEach((el, i) => MK(el, (S.wm || [])[i], 500, 700, 1));
    const vue = pz(zone, {
      taille: () => [w0, w0 * 1.4],
      s0: () => 1,
      smin: () => 1,
      smax: 4,
      applique: (tx, ty, s) => (mw.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${s})`),
      tape: (cx, cy) => {
        if (v.fin) return;
        const b = mw.getBoundingClientRect(),
          mx = ((cx - b.left) / b.width) * 1000,
          my = ((cy - b.top) / b.height) * 1400;
        // l'objet le plus proche du doigt gagne (pas le premier de la liste qui touche la zone)
        let t = null,
          best = 1e9;
        S.tg.forEach((q) => {
          if (v.gone.has(cle(q))) return;
          const R = Math.max(q.r * 1.15, 28),
            d = Math.hypot(q.x - mx, q.y - my);
          let sc = d < R ? d / R : 1e9;
          const bb = BB(q);
          if (bb && mx > bb.x - 10 && mx < bb.x + bb.width + 10 && my > bb.y - 10 && my < bb.y + bb.height + 6)
            sc = Math.min(sc, Math.hypot(mx - bb.x - bb.width / 2, my - bb.y - bb.height / 2) / (Math.hypot(bb.width, bb.height) / 2 + 10));
          sc < best && ((best = sc), (t = q));
        });
        if (!t) return;
        v.gone.add(cle(t));
        trouve(v, cle(t));
        const g = document.createElementNS(NS, "g"),
          si = CTM.silhouette(t.t, t.X, t.Yb, t.S, t.o);
        let sp = `<g class="ctSilh" filter="url(#sil)">${si.g}</g><defs>${si.defs}</defs>`;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * 6.28 + Math.random() * 0.5,
            d = t.r * (0.3 + Math.random() * 0.7);
          sp += `<circle cx="${(t.x + Math.cos(a) * d).toFixed(1)}" cy="${(t.y + Math.sin(a) * d * 0.8).toFixed(1)}" r="${(2 + Math.random() * 2.5).toFixed(1)}" fill="#fff6c8" class="ctFsp" style="animation-delay:${(0.6 + Math.random() * 0.5).toFixed(2)}s"/>`;
        }
        g.innerHTML = sp;
        an.appendChild(g);
        setTimeout(() => g.remove(), 3000);
        efface(t);
        sortTray(t.t);
        fini(v);
      },
    });
    v.vue = vue;
    v.arrets.push(vue.arr);
    v.indice = () => {
      const t = S.tg.find((q) => !v.gone.has(cle(q)));
      if (!t) return !1;
      const k = w0 / 1000;
      vue.vise(t.x * k, t.y * k, 2);
      anneau(an, t.x, t.y, Math.max(t.r * 1.3, 34), 5);
      return !0;
    };
    // pour le tutoriel : cible, position à l'écran, recentrer
    const tg = (c) => S.tg.find((q) => cle(q) === c);
    v.tu = {
      n: () => S.tg.length - v.gone.size,
      k: () => (S.tg.find((q) => !v.gone.has(cle(q))) || {}).t,
      nom: (c) => (S.objets.find((g) => g[0] === c) || [])[1] || "",
      xy: (c) => {
        const t = tg(c),
          b = mw.getBoundingClientRect();
        return t ? [b.left + (t.x / 1000) * b.width, b.top + (t.y / 1400) * b.height] : null;
      },
      vise: (c) => {
        const t = tg(c);
        t && vue.vise((t.x * w0) / 1000, (t.y * w0) / 1000, 2);
      },
      ok: (c) => v.gone.has(c),
    };
    v.redim = () => (base(), vue.raz());
  }

  const anneau = (an, x, y, r, sw) => {
    if (!an) return;
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `<circle class="ctHi" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" stroke-width="${sw}"/>`;
    an.appendChild(g);
    setTimeout(() => g.remove(), 4200);
  };

  /* ---------- Différences : vérifier que chaque différence se voit ----------
   * Certains changements ne se voient pas une fois dessinés (objet caché, poisson qui nage ailleurs, couleur trop proche…).
   * Avant d'afficher, les deux scènes sont dessinées en petit et comparées : un changement invisible est écarté et la
   * scène refaite sans lui (même graine, donc même résultat à chaque ouverture). Résultat gardé en mémoire (VUS). */
  const VUS = new Map();
  const avec = (S, ote) => (ote && ote.length ? { ...S, diffs: S.diffs.filter((q) => !ote.includes(q.i)) } : S);
  const invisibles = async (S, W, H, al) => {
    const k = 2,
      w = W * k,
      h = H * k,
      [a, b] = await Promise.all([rast(S.A.svg, w, h, 3, al), rast(S.B.svg, w, h, 3, al)]);
    if (!a || !b) return null;
    const pa = a.getContext("2d").getImageData(0, 0, w, h).data,
      pb = b.getContext("2d").getImageData(0, 0, w, h).data;
    // au début, une différence doit trancher nettement sur ce qu'il y avait (pas de vert sur vert) : assez de pixels
    // qui changent franchement ; plus tard, le simple seuil d'origine suffit
    const dd = (S.cfg && S.cfg.d) || 0,
      seuil = dd < 0.6 ? 120 : dd < 1.5 ? 90 : 60,
      min = dd < 0.6 ? 500 : dd < 1.5 ? 250 : 20;
    return S.diffs.filter((q) => {
      const R = Math.max(q.r, 18) * k * 1.1;
      let n = 0;
      for (let y = Math.max(0, Math.floor(q.y * k - R)); y < Math.min(h, q.y * k + R); y++)
        for (let x = Math.max(0, Math.floor(q.x * k - R)); x < Math.min(w, q.x * k + R); x++) {
          if ((x - q.x * k) ** 2 + (y - q.y * k) ** 2 > R * R) continue;
          const j = (y * w + x) * 4;
          const e = Math.abs(pa[j] - pb[j]) + Math.abs(pa[j + 1] - pb[j + 1]) + Math.abs(pa[j + 2] - pb[j + 2]);
          // un pixel qui change beaucoup compte plus (un objet fin mais de couleur franche se voit bien)
          if (e > seuil && (n += min > 20 ? e / seuil : 1) >= min) return !1;
        }
      return !0;
    });
  };
  async function verifier(v) {
    const al = () => vivant(v);
    let S = v.S,
      sauf = [];
    for (let t = 0; t < 8; t++) {
      const bad = await invisibles(S, v.W, v.H, al);
      if (!bad) return null;
      if (!bad.length) return { S, sauf, ote: [] };
      sauf = sauf.concat(bad.map((q) => q.i));
      S = CTM.differences(v.monde, v.N, v.d, v.W, v.H, sauf);
    }
    // toujours pas : on retire ce qui ne se voit pas (le compteur en tient compte)
    const bad = await invisibles(S, v.W, v.H, al);
    if (!bad) return null;
    const ote = bad.map((q) => q.i);
    return { S: avec(S, ote), sauf, ote };
  }
  function differences(v) {
    if (v.vu) return differences0(v);
    verifier(v).then((r) => {
      if (!vivant(v)) return;
      if (r) {
        VUS.set([v.monde, v.N, v.d, v.W, v.H].join("|"), { sauf: r.sauf, ote: r.ote });
        if (r.S !== v.S) {
          v.S = r.S;
          const zw = document.querySelectorAll("#ctDf .ctZw");
          [r.S.A, r.S.B].forEach((X, i) => zw[i] && (zw[i].innerHTML = `<canvas></canvas>${X.anim}`));
          const c = $("#ctCnt span");
          c && (c.innerHTML = `<b>0</b> sur ${r.S.diffs.length}`);
        }
      }
      differences0(v);
    });
  }

  /* ---------- Différences : deux scènes, zoom en même temps ---------- */
  function differences0(v) {
    const D = v.S,
      zone = $("#ctDf"),
      sc = [...zone.querySelectorAll(".ctSc")],
      zw = sc.map((s) => s.querySelector(".ctZw")),
      cvs = zw.map((z) => z.querySelector("canvas")),
      ans = zw.map((z) => z.querySelector(".an")),
      tot = D.diffs.length;
    let sw = 282,
      sh = 297;
    const S0 = 1.6;
    // place les deux scènes entre le menu et le compteur (côte à côte si l'écran est en largeur)
    const place = () => {
      const L = $("#ctL");
      if (!L) return;
      // même taille menu ouvert ou masqué : le menu se pose par-dessus le haut des scènes
      const hb = 0,
        W = innerWidth,
        H = innerHeight - hb - 30,
        lg = W > H * 1.25,
        g = 2,
        k = v.H / v.W;
      sw = lg ? Math.min((W - g) / 2, H / k) : Math.min(W, (H - g) / 2 / k);
      sw = Math.max(120, Math.floor(sw));
      sh = Math.floor(sw * k);
      zone.style.top = hb + "px";
      zone.style.height = H + "px";
      zone.classList.toggle("lg", lg);
      sc.forEach((s) => ((s.style.width = sw + "px"), (s.style.height = sh + "px")));
    };
    place();
    // rendu plus fin : les scènes s'ouvrent déjà agrandies (coupées serré)
    const px = Math.min(1800, Math.max(846, Math.round(sw * S0 * (window.devicePixelRatio || 1)))),
      py = Math.round((px * v.H) / v.W);
    [D.A, D.B].forEach((X, i) => {
      X.msk && MK(zw[i].querySelector(".anb"), X.msk, v.W, v.H, 1);
      rast(X.svg, px, py, 2, () => cvs[i].isConnected).then((c) => {
        if (!vivant(v)) return;
        put(cvs[i], c);
        if (i) {
          const l = $("#ctLd");
          l && l.remove();
          (v.reprise || []).forEach((k) => (k | 0) === k && k < tot && !v.gone.has(k) && marque(k, 1));
          fini(v);
        }
      });
    });
    const marque = (k, instant) => {
      v.gone.add(k);
      const q = D.diffs[k];
      ans.forEach((a, j) => {
        if (!a) return;
        a.querySelector("#dout") || a.insertAdjacentHTML("beforeend", CTM.DOUT);
        const w = j ? q.dB || q.dA : q.dA;
        let mk = CTM.marque(w),
          g = mk.g;
        g.length < 30 && (g = `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(q.r * 0.45).toFixed(1)}"/>`);
        a.insertAdjacentHTML(
          "beforeend",
          `<g class="ctDok${j && !q.dB ? " fant" : ""}${instant ? " vu" : ""}" filter="url(#dout)"><defs>${mk.defs}</defs>${g}</g>`,
        );
      });
      const b = $("#ctCnt b");
      b && (b.textContent = v.gone.size);
    };
    const appl = (tx, ty, s) => zw.forEach((z) => (z.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${s})`));
    const tape = (i) => (cx, cy) => {
      if (v.fin) return;
      const b = zw[i].getBoundingClientRect(),
        x = ((cx - b.left) / b.width) * v.W,
        y = ((cy - b.top) / b.height) * v.H,
        // la différence la plus proche du doigt (rapportée à sa taille) gagne, pas la première de la liste
        k = D.diffs.reduce((m, q, j) => {
          const d = Math.hypot(q.x - x, q.y - y) / Math.max(q.r, 18);
          return !v.gone.has(j) && d < 1 && (m < 0 || d < Math.hypot(D.diffs[m].x - x, D.diffs[m].y - y) / Math.max(D.diffs[m].r, 18)) ? j : m;
        }, -1);
      if (k < 0) return;
      marque(k);
      trouve(v, k);
      fini(v);
    };
    // une vue par scène, au même état : bouger ou zoomer l'une fait pareil sur l'autre
    const Z = {},
      vues = sc.map((s, i) => pz(s, { taille: () => [sw, sh], s0: () => S0, smin: () => 1, smax: 6, applique: appl, tape: tape(i), etat: Z }));
    vues.forEach((u) => v.arrets.push(u.arr));
    v.indice = () => {
      const k = D.diffs.findIndex((q, j) => !v.gone.has(j));
      if (k < 0) return !1;
      const q = D.diffs[k];
      ans.forEach((a) => anneau(a, q.x, q.y, Math.max(q.r * 1.25, 16), 2.2));
      vues[0].vise((q.x * sw) / v.W, (q.y * sh) / v.H, S0);
      return !0;
    };
    v.redim = () => {
      place();
      vues[0].raz();
    };
    v.tu = {
      n: () => tot - v.gone.size,
      k: () => D.diffs.findIndex((q, j) => !v.gone.has(j)),
      xy: (k) => {
        const q = D.diffs[k],
          b = zw[0].getBoundingClientRect();
        return q ? [b.left + (q.x / v.W) * b.width, b.top + (q.y / v.H) * b.height] : null;
      },
      vise: (k) => {
        const q = D.diffs[k];
        q && vues[0].vise((q.x * sw) / v.W, (q.y * sh) / v.H, S0);
      },
      ok: (k) => v.gone.has(k),
    };
  }

  /* ---------- fin du niveau ---------- */
  function fini(v) {
    const tot = v.m === "c" ? v.S.tg.length : v.S.diffs.length;
    if (v.fin || v.gone.size < tot) return;
    v.fin = 1;
    setTimeout(() => vivant(v) && gagne(v), v.reprise && v.reprise.length >= tot ? 300 : 2600);
  }
  function gagne(v) {
    const k = "c:ctm:" + v.m + ":" + v.N,
      prem = !st.get(k, !1),
      s = prem ? rw(ID, v.N - 1) : 1,
      n = dmR(ID, s);
    fl += n;
    st.set("fl", fl);
    "function" == typeof styGain && styGain(s);
    st.set(k, !0);
    E.n[v.m] = v.N + 1;
    E.f = null;
    garder();
    st.set("last", { g: ID, daily: !1, lv: v.N - 1, date: today, done: 1 });
    "function" == typeof rjAdd && rjAdd(ID, v.N - 1, 1);
    ("object" == typeof CTSND && CTSND.fin()) || [523, 659, 784].forEach((e, t) => setTimeout(() => sfx(e, 0.7), 200 * t));
    vib([30, 60, 30]);
    const c = $(".ctL .chip");
    c && (c.textContent = "🫧 " + FLX());
    const w = $("#ctWin"),
      nom = CTM.MONDES[v.monde].nom;
    if (!w) return;
    const gt = n ? (prem ? "+" : "Niveau refait : +") + n + " bulle" + (n > 1 ? "s" : "") : "Mode calme : ce jeu ne donne pas de bulles";
    if ("undefined" != typeof VW) {
      w.innerHTML = `<div class="vw vwct">${VW.contenu({ gain: VW.gain(gt), texte: `${v.m === "c" ? "Tous les objets sont trouvés" : "Toutes les différences sont trouvées"} : ${nom.charAt(0).toLowerCase() + nom.slice(1)}.`, suivant: { a: "ctNext" }, salon: null })}</div>`;
      w.hidden = !1;
      return;
    }
    w.innerHTML = `<section class="glass story ctWinB" role="dialog" aria-label="Niveau réussi"><h2>Bien joué</h2><p>${v.m === "c" ? "Tous les objets sont trouvés" : "Toutes les différences sont trouvées"} : ${nom.charAt(0).toLowerCase() + nom.slice(1)}.</p><p class="big">${n ? (prem ? "+" : "Niveau refait : +") + n + " bulle" + (n > 1 ? "s" : "") : "Mode calme : ce jeu ne donne pas de bulles"}</p><button class="nxb" data-a="ctNext"><span>Niveau suivant</span><span class="nxi" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></button><button class="hmb" data-a="tab" data-v="games"><span class="hmi" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/></svg></span>Accueil</button></section>`;
    w.hidden = !1;
  }

  /* ---------- ouverture, fermeture ---------- */
  function arreter() {
    V && V.arrets.forEach((f) => f());
    V = null;
  }
  function fermer() {
    arreter();
    OBS && (OBS.disconnect(), (OBS = null));
    removeEventListener("resize", redim);
    document.body.classList.remove("ctOn", "ctRepli");
  }
  let rt = 0;
  function redim() {
    clearTimeout(rt);
    rt = setTimeout(() => V && V.redim && V.redim(), 150);
  }
  function ctOuvrir() {
    if (!window.CTM) return hub(ID);
    cur = ID;
    daily = !1;
    playing = !1;
    snap = null;
    nv("games");
    theme(ID);
    const nav = $("#nav");
    nav && (nav.hidden = !0);
    E = lire();
    lv = E.n[E.m] - 1;
    document.body.classList.add("ctOn");
    document.body.classList.toggle("ctRepli", !!st.get("ctm:repli", !1));
    rendre();
    removeEventListener("resize", redim);
    addEventListener("resize", redim);
    OBS && OBS.disconnect();
    OBS = new MutationObserver(() => document.getElementById("ctL") || fermer());
    OBS.observe(app, { childList: !0 });
    window.scrollTo(0, 0);
  }
  let repliT = 0;
  const repli = (x) => {
    // pas d'aller-retour : un second ordre dans la foulée (double toucher, geste + clic) est ignoré
    if (!!x !== document.body.classList.contains("ctRepli") && Date.now() - repliT < 450) return;
    repliT = Date.now();
    document.body.classList.toggle("ctRepli", !!x);
    st.set("ctm:repli", x ? 1 : 0);
    const d = $("#ctDd");
    d && d.classList.add("x");
  };
  Object.assign(act, {
    ctMode: (m) => {
      if (!E || m === E.m) return;
      E.m = m === "d" ? "d" : "c";
      // Différences s'ouvre en plein écran (menu masqué) pour des scènes plus grandes
      E.m === "d" && (document.body.classList.add("ctRepli"), st.set("ctm:repli", 1));
      lv = E.n[E.m] - 1;
      garder();
      rendre();
    },
    ctDd: () => {
      const d = $("#ctDd"),
        b = $(".ctDt");
      if (!d) return;
      const o = d.classList.toggle("x");
      b && b.setAttribute("aria-expanded", !o);
    },
    ctDv: (x) => {
      if (!E || !DIFS.includes(x)) return;
      const d = $("#ctDd");
      if (x === E.dif[E.m]) return d && d.classList.add("x");
      E.dif[E.m] = x;
      E.f = null;
      garder();
      rendre();
    },
    ctRepli: () => repli(1),
    ctDeplie: () => repli(0),
    ctSkip: () => {
      const e = $("#ctSkw");
      e &&
        (e.innerHTML = `<span>Passer ce niveau pour ${PXS} 🫧, sans récompense ?</span><div><button class="skp y" data-a="ctSkipY">Passer</button><button class="skp" data-a="ctSkipN">Rester</button></div>`);
    },
    ctSkipN: () => {
      const e = $("#ctSkw");
      e && (e.innerHTML = "");
    },
    ctSkipY: () => {
      if (!E || !V || !spend(PXS)) return act.ctSkipN();
      E.n[E.m] = V.N + 1;
      E.f = null;
      lv = E.n[E.m] - 1;
      garder();
      rendre();
      msg("Niveau passé, sans bulles.");
    },
    ctHint: () => {
      if (!V || V.fin || !V.indice) return;
      if (!spend(PXI)) return;
      V.indice() || msg("Tout est déjà trouvé.");
    },
    ctNext: () => {
      if (!E) return;
      lv = E.n[E.m] - 1;
      rendre();
    },
  });
  window.ctOuvrir = ctOuvrir;
  // état du niveau pour le tutoriel (games/cherche-et-trouve/tuto.js)
  window.CTTU = () => (cur === ID && V && V.tu && !V.fin && document.getElementById("ctL") && !document.getElementById("ctLd") ? V : null);
})();
