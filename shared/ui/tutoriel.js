(() => {
  /* minuteries d'origine : le tutoriel continue quand il met le jeu en pause (shared/ui/pause.js) */
  const RW = window.__pzRaw || {},
    rAF = RW.rAF || requestAnimationFrame.bind(window),
    sT = RW.sT || setTimeout.bind(window),
    sI = RW.sI || setInterval.bind(window),
    now = RW.now || Date.now;
  const K = "tu:",
    get = (k, d) => st.get(K + k, d),
    set = (k, v) => st.set(K + k, v);
  const q = (s) => document.querySelector(s),
    qv = (s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length) || null,
    nv_ = (v) => `#nav>button[data-v="${v}"]`;
  const GUY = () =>
    `<svg viewBox="-29 -46 58 68" aria-hidden="true">${typeof GUYAQ === "string" ? ZJ.h(GUYAQ, { sans: "ami effet" }) : ""}</svg>`;
  /* l'aquarium, même si on regardait le jardin (à droite du bassin) */
  const bassin = () => {
    try {
      window.COINJ && COINJ.la() && COINJ.aquarium();
      act.aqmd("a");
    } catch (e) {}
  };
  const ST = [
    { go: "aqua", sel: nv_("aqua"), t: "Ici, le <b>Bassin</b> : un aquarium et un jardin à faire vivre." },
    {
      pre: () => (bassin(), AQVG.montrer(1, 0)),
      sel: "[data-a=aqmd][data-v=a]",
      t: "Voici ton <b>Aquarium</b> : tes poissons y nagent et te rapportent des <b>bulles</b> 🫧, la monnaie de Calmos.",
    },
    {
      sel: "[data-a=jdopen]",
      t: "Et voici le <b>Jardin</b>, juste à droite de l’aquarium : tu y fais pousser des plantes qui te donnent des bulles.",
    },
    {
      go: "games",
      sel: nv_("games"),
      t: "Ici, les <b>Jeux</b> : mots, énigmes, cartes, arcade… Chaque niveau terminé te donne des bulles.",
    },
    {
      go: "daily",
      sel: nv_("daily"),
      t: "Là, l’<b>Histoire</b> : mon grand voyage dans les profondeurs. Elle est en reconstruction, reviens bientôt !",
    },
    {
      go: "soc",
      sel: nv_("soc"),
      t: "Le <b>Social</b>, c’est pour jouer avec des amis : défis, salons avec un code…",
    },
    { go: "set", sel: nv_("set"), t: "Et les <b>Réglages</b> : musique, mode calme, apparence…" },
    {
      m: "t",
      t: "Voilà pour la visite ! Tu peux me retrouver quand tu veux dans les Réglages. Bonne détente !",
      end: 1,
    },
    {
      m: "f",
      t: "Assez parlé : à toi de jouer ! On va faire deux niveaux de <b>jeu de mots</b>. Je te dis quoi faire.",
    },
    {
      m: "f",
      go: "games",
      sel: '.tile[data-v="jeuxmots"]',
      click: 1,
      pre: () => {
        try {
          /* refermée si elle était restée ouverte : la toucher doit montrer ses jeux ; pas au rappel, 0,6 s plus tard */
          PJ.ouv && now() - S.t0 < 300 && act.pjCat(PJ.ouv);
        } catch (e) {}
      },
      t: "Touche la catégorie <b>Mots</b> : ses jeux s’ouvrent juste dessous.",
    },
    {
      m: "f",
      wait: 300,
      sel: '#pjx .tile[data-v="mots"]',
      click: 1,
      t: "Puis touche le <b>Jeu de mots</b>.",
    },
    {
      m: "f",
      sel: ".wlgo",
      click: 1,
      pos: "mid",
      pre: () => {
        try {
          act.wlSel("mots");
        } catch (e) {}
      },
      t: "Le <b>Jeu de mots</b> est déjà choisi en haut. Appuie sur <b>Jouer</b>.",
    },
    {
      m: "f",
      play: 1,
      until: () => st.get(ckey("mots") + ":0", !1),
      t: "<b>Niveau 1.</b> Fais glisser ton doigt sur les lettres de la roue pour former un mot, puis relâche. Chaque mot trouvé va dans la grille. Besoin d’aide ? Touche l’ampoule : c’est un indice.",
    },
    {
      m: "f",
      wait: 1200,
      sel: ".nxb",
      click: 1,
      g: 1,
      until: () => !qv(".nxb") && !!qv("#whl") && now() - S.t0 > 1500,
      t: "Bravo ! Tu gagnes des <b>bulles</b> 🫧. Passe au niveau suivant.",
    },
    {
      m: "f",
      play: 1,
      until: () => {
        try {
          return snap().got.length >= 4 || st.get(ckey("mots") + ":1", !1);
        } catch (e) {
          return !1;
        }
      },
      t: "<b>Niveau 2.</b> Même principe : relie les lettres pour retrouver tous les mots.",
    },
    {
      m: "f",
      sel: ".hintb",
      click: 1,
      g: 1,
      skip: () => st.get(ckey("mots") + ":1", !1),
      pre: () => {
        try {
          fl += 2;
          st.set("fl", fl);
          document.querySelectorAll(".chip").forEach((c) => {
            if (c.textContent.includes("🫧")) c.innerHTML = "🫧 " + FLX();
          });
        } catch (e) {}
      },
      t: "Déjà 4 mots trouvés ! Je t’offre 2 🫧. S’il te manque un mot, touche l’<b>ampoule</b> : un indice coûte 8 bulles et te révèle des lettres.",
    },
    {
      m: "f",
      play: 1,
      until: () => st.get(ckey("mots") + ":1", !1),
      t: "Voilà, tu sais demander un indice. Il ne reste plus qu’à terminer le niveau !",
    },
    {
      m: "f",
      wait: 1200,
      t: "Bien joué ! Allons maintenant voir l’aquarium.",
    },
    {
      m: "f",
      go: "aqua",
      pre: () => {
        try {
          act.aqmd("a");
          aqTab = "fish";
          /* de quoi adopter le poisson rouge : son prix suit celui de la boutique */
          const p = (FISH.find((f) => f.id === "rouge") || {}).p || 10;
          if (fl < p && !aqRead().f.rouge) {
            fl = p;
            st.set("fl", fl);
          }
        } catch (e) {}
      },
      sel: "[data-a=aqshop]",
      click: 1,
      /* la boutique s'ouvre dès que le doigt se lève (boutique-glisser.js) : le clic arrive alors sur son fond, pas sur le bouton */
      until: () => !!q("#aqsh.open"),
      skip: () => {
        try {
          return !!aqRead().f.rouge;
        } catch (e) {
          return !1;
        }
      },
      t: "Avec tes bulles, achetons mon premier compagnon. Ouvre la <b>boutique</b>.",
    },
    {
      m: "f",
      wait: 600,
      sel: '[data-a=aqbuy][data-v="f:rouge"]',
      click: 1,
      skip: () => {
        try {
          return !!aqRead().f.rouge;
        } catch (e) {
          return !1;
        }
      },
      t: "Voici le <b>poisson rouge</b> : touche sa carte pour l’adopter.",
    },
    {
      m: "f",
      wait: 600,
      sel: "[data-a=aqny]",
      hole: "#aqnm .aqadp",
      pos: "top",
      click: 1,
      skip: () => {
        try {
          return !!aqRead().f.rouge;
        } catch (e) {
          return !1;
        }
      },
      t: "Choisis un nom pour ton poisson, ou laisse vide pour un nom au hasard. Puis appuie sur <b>Adopter</b>.",
    },
    {
      m: "f",
      wait: 900,
      until: () => {
        try {
          return !!aqRead().f.rouge;
        } catch (e) {
          return !0;
        }
      },
      nocard: 1,
    },
    {
      m: "f",
      go: "aqua",
      skip: () => !aqRead().f.rouge,
      pre: () => {
        try {
          act.aqmd("a");
          const t = aqRead();
          /* pas s'il vient d'être nourri : cette préparation est rejouée 0,6 s après l'affichage */
          if (t.f.rouge && now() - t.f.rouge.t > 5000) {
            t.f.rouge.t = 0;
            aqSave(t);
            aqStatus();
          }
        } catch (e) {}
      },
      sel: "#aqb",
      click: 1,
      hole: "#aqb .aqrh",
      t: "Ton poisson a faim ! Appuie sur le bouton pour le <b>nourrir</b> : chaque repas te rapporte des bulles 🫧. Tu peux le faire régulièrement.",
    },
    {
      m: "f",
      wait: 700,
      nocard: 1,
      until: () => {
        try {
          return now() - aqRead().f.rouge.t < 5000;
        } catch (e) {
          return !0;
        }
      },
    },
    {
      m: "f",
      t: "Tu as tout compris : joue, gagne des bulles et des perles, fais grandir ton aquarium et avance dans l’histoire. Je compte sur toi, et bonne détente !",
      end: 1,
    },
  ];
  let S = null,
    O = null,
    R = null,
    C = null,
    H = null,
    B = null,
    T = 0,
    ent = 0,
    sel = null,
    tk = 0;
  const steps = () => S.list || ST.filter((s) => !s.m || s.m === (S.full ? "f" : "t"));
  const clear = () => {
    S && S.raf && cancelAnimationFrame(S.raf);
    [O, R, C, H, B].forEach((e) => e && e.remove());
    O = R = C = H = B = null;
    clearInterval(tk);
    tk = 0;
  };
  function end(done, why) {
    const own = S && S.list,
      o = S && S.o;
    clear();
    S = null;
    o && o.pause && window.__pzSil && __pzSil.off();
    if (done !== 0 && !own) set("done", 1);
    try {
      o && o.fin && o.fin(why || (done === 0 ? "abandon" : "ok"));
    } catch (e) {}
  }
  /* éclat doux quand une étape d'un tutoriel de jeu est réussie */
  function ok() {
    if (!S || !S.o) return;
    try {
      const t = sel || qv(S.s.hole || S.s.sel),
        /* là où l'étape le demande (okPos), sinon sous le doigt du joueur s'il a touché l'écran pendant l'étape,
           sinon au bout du geste montré */
        z =
          (S.s.okPos && S.s.okPos()) ||
          (S.dg && S.dg.t >= S.t0 && [S.dg.x, S.dg.y]) ||
          (S.s.trajet && S.tp && S.tp[S.tp.length - 1]) ||
          (H && H.style.display !== "none" && H.style.left && [parseFloat(H.style.left), parseFloat(H.style.top)]);
      const r = z
        ? { left: z[0], top: z[1], width: 0, height: 0 }
        : t
          ? t.getBoundingClientRect()
          : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
      const f = document.createElement("div");
      f.className = "tuok";
      f.style.left = r.left + r.width / 2 + "px";
      f.style.top = r.top + r.height / 2 + "px";
      document.body.appendChild(f);
      sT(() => f.remove(), 900);
      typeof sfx === "function" && (sfx(784, 0.05), sT(() => sfx(1046, 0.05), 90));
    } catch (e) {}
  }
  function offer() {
    if (S) return;
    set("asked", 1);
    S = { offer: 1 };
    clear();
    O = document.createElement("div");
    O.id = "tuo";
    document.body.appendChild(O);
    C = document.createElement("div");
    C.id = "tuc";
    C.className = "mid";
    C.innerHTML = `<div class="tuz">${GUY()}</div><div class="tub"><b class="tun">ZENI</b><p>Bienvenue ! Moi, c’est Zeni. Veux-tu une <b>petite visite guidée</b> de Calmos, un coin de calme où l’on joue sans se presser ? On joue même deux niveaux ensemble : ça prend quelques minutes.</p><div class="tur"><button class="tus" data-tu="no">Non merci</button><button class="tup" data-tu="yes">Oui, montre-moi</button></div></div>`;
    document.body.appendChild(C);
  }
  function start(full) {
    clear();
    S = { full: !!full, i: -1 };
    next();
  }
  function next() {
    if (!S) return;
    S.i++;
    const L = steps();
    if (S.i >= L.length) return end(1, "ok");
    const s = L[S.i];
    if (s.skip && s.skip()) return next();
    enter(s);
  }
  function enter(s) {
    S.s = s;
    S.t0 = now();
    S.hold = 0;
    S.lk = 0;
    S.tp = null;
    sel = null;
    clear();
    if (s.go) {
      try {
        act.tab(s.go);
      } catch (e) {}
    }
    try {
      s.pre && s.pre();
    } catch (e) {}
    if (s.go && s.pre)
      sT(() => {
        try {
          S && S.s === s && s.pre();
        } catch (e) {}
      }, 600);
    const dim = !s.play && !s.nocard;
    if (!s.nocard) {
      C = document.createElement("div");
      C.id = "tuc";
      C.className = s.sel
        ? s.below
          ? ""
          : s.pos || (s.g ? "bot2" : s.sel.startsWith("#nav") ? "bot" : "top")
        : s.play
          ? "bot2 cmp"
          : "mid";
      C.innerHTML = `<div class="tuz">${GUY()}</div><div class="tub">${s.nouveau ? '<b class="tunw">Nouveau !</b>' : ""}<b class="tun">${(S.o && S.o.nom) || "ZENI"}</b><p>${(s.pc && Appareil.souris() && s.pc) || s.t}</p><div class="tur"><button class="tus" data-tu="skip">${(S.o && S.o.skip) || "Passer la visite"}</button>${s.click || (s.until && !s.play) ? "" : `<button class="tup${s.play ? " alt" : ""}" data-tu="${s.play ? "hide" : "next"}">${s.btn || (s.end ? "Terminer" : s.play ? "Compris" : "Suivant")}</button>`}</div></div>`;
      document.body.appendChild(C);
    }
    if (dim) {
      O = document.createElement("div");
      O.id = "tuo";
      s.noblur && (O.className = "nb");
      document.body.appendChild(O);
      if (s.sel) {
        R = document.createElement("div");
        R.id = "tur";
        document.body.appendChild(R);
      }
    }
    /* tutoriel de jeu : pendant une étape d'explication (sans action attendue), le jeu ne répond pas */
    S.blk = !!(S.o && (s.bloque || (!s.until && !s.click && !s.play)));
    /* jeu en temps réel : figé pendant les explications, relancé pendant les actions */
    if (S.o && S.o.pause && window.__pzSil) S.blk ? __pzSil.on() : __pzSil.off();
    if (S.blk) {
      B = document.createElement("div");
      B.id = "tubk";
      B.style.cssText = "position:fixed;inset:0;z-index:9001;touch-action:none";
      document.body.appendChild(B);
      /* toucher le jeu pendant une explication : le bouton « Suivant » attire l'œil */
      B.addEventListener("pointerdown", () => {
        const b = C && C.querySelector(".tup");
        b && (b.classList.remove("tunu"), void b.offsetWidth, b.classList.add("tunu"));
      });
      C && C.classList.add("blk");
    }
    if (s.geste || s.trajet) {
      H = document.createElement("div");
      H.id = "tuh";
      H.className = s.trajet ? "g-trajet" : "g-" + (typeof s.geste === "function" ? s.geste() : s.geste);
      S.tk = "";
      s.wait && (H.style.display = "none");
      H.innerHTML =
        '<i></i><svg viewBox="0 0 48 56" aria-hidden="true"><path d="M20 54V36l-6-6c-2-2 0-5 3-4l4 3V8a3.2 3.2 0 0 1 6.4 0v14l9 2c3 .8 4.2 3 3.8 6l-2 13c-.8 6-4.6 11-10 11z" fill="rgba(255,255,255,.92)" stroke="rgba(40,30,90,.55)" stroke-width="2" stroke-linejoin="round"/></svg>';
      document.body.appendChild(H);
    }
    tk = sI(tick, 220);
    tick();
    if (!S || S.s !== s) return; // l'écran a changé entre-temps : tutoriel abandonné par tick()
    cancelAnimationFrame(S.raf);
    const fr = () => {
      if (!S || S.s !== s) return;
      if (s.sel && !(s.wait && now() - S.t0 < s.wait)) {
        const t = qv(s.hole || s.sel);
        t && place(t.getBoundingClientRect());
        if (H) {
          const r = t && t.getBoundingClientRect();
          if (typeof s.geste === "function") {
            let g = "";
            try {
              g = s.geste();
            } catch (e) {}
            H.className !== "g-" + g && (H.className = "g-" + g);
          }
          H.style.display = r && r.width ? "" : "none";
          r && ((H.style.left = r.left + r.width / 2 + "px"), (H.style.top = r.top + r.height / 2 + "px"));
          s.trajet && trajet(s.trajet);
          if (s.cible) {
            /* main posée sur un point précis qui bouge (un crabe qui sort…) */
            let c = null;
            try {
              c = s.cible();
            } catch (e) {}
            H.style.display = c ? "" : "none";
            c && ((H.style.left = c[0] + "px"), (H.style.top = c[1] + "px"));
          }
        }
      }
      S.raf = rAF(fr);
    };
    S.raf = rAF(fr);
  }
  /* main fantôme qui suit un trajet exact : s.trajet() renvoie des points [x, y] de l'écran */
  function trajet(f) {
    let p = null;
    try {
      p = f();
    } catch (e) {}
    const ok = p && p.length > 1;
    H.style.display = ok ? "" : "none";
    if (!ok) return;
    S.tp = p;
    H.style.left = p[0][0] + "px";
    H.style.top = p[0][1] + "px";
    const k = p.map((q) => Math.round(q[0]) + "," + Math.round(q[1])).join(" ");
    if (k === S.tk) return;
    S.tk = k;
    const v = H.querySelector("svg");
    v.getAnimations().forEach((a) => a.cancel());
    let L = 0;
    const d = [0];
    for (let i = 1; i < p.length; i++) d.push((L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])));
    const t = (i) => `translate(${p[i][0] - p[0][0]}px,${p[i][1] - p[0][1]}px)`,
      kf = [
        { offset: 0, transform: t(0) + " scale(1)", opacity: 0 },
        { offset: 0.08, transform: t(0) + " scale(1)", opacity: 1 },
        { offset: 0.14, transform: t(0) + " scale(.9)", opacity: 1 },
      ];
    for (let i = 1; i < p.length; i++)
      kf.push({ offset: 0.14 + (0.66 * d[i]) / (L || 1), transform: t(i) + " scale(.9)", opacity: 1 });
    kf.push({ offset: 0.88, transform: t(p.length - 1) + " scale(1)", opacity: 1 });
    kf.push({ offset: 1, transform: t(p.length - 1) + " scale(1)", opacity: 0 });
    const ms = Math.max(1800, Math.min(5200, 1100 + L * 7)) * (document.body.classList.contains("calm") ? 1.5 : 1);
    try {
      v.animate(kf, { duration: ms, iterations: Infinity });
    } catch (e) {}
  }
  function place(r) {
    const W = innerWidth,
      H = innerHeight,
      p = 8,
      x1 = Math.max(0, r.left - p),
      y1 = Math.max(0, r.top - p),
      x2 = Math.min(W, r.right + p),
      y2 = Math.min(H, r.bottom + p);
    let rd = 16;
    try {
      rd = (parseFloat(getComputedStyle(sel).borderRadius) || 0) + p;
      sel.getBoundingClientRect().width > 0 &&
        (rd = Math.max(14, Math.min(rd, (x2 - x1) / 2, (y2 - y1) / 2)));
    } catch (e) {
      rd = 16;
    }
    if (O)
      O.style.clipPath = `path(evenodd,"M0 0H${W}V${H}H0Z M${x1 + rd} ${y1}H${x2 - rd}A${rd} ${rd} 0 0 1 ${x2} ${y1 + rd}V${y2 - rd}A${rd} ${rd} 0 0 1 ${x2 - rd} ${y2}H${x1 + rd}A${rd} ${rd} 0 0 1 ${x1} ${y2 - rd}V${y1 + rd}A${rd} ${rd} 0 0 1 ${x1 + rd} ${y1}Z")`;
    if (R) {
      R.style.borderRadius = rd + "px";
      R.style.left = x1 + "px";
      R.style.top = y1 + "px";
      R.style.width = x2 - x1 + "px";
      R.style.height = y2 - y1 + "px";
    }
    if (C && !C.classList.contains("cmp")) {
      const z = S.s,
        top = (r.top + r.bottom) / 2 > H * 0.5 && !(z.sel || "").startsWith("#nav");
      if (z.below) C.style.top = Math.min(H - 170, r.bottom + 16) + "px";
      else if (S.o && !z.pos && !z.g && !S.lk && r.height > 0) {
        /* tutoriel de jeu : la bulle ne doit cacher ni la cible ni le chemin de la main ;
           elle garde le même côté qu'à l'étape d'avant quand c'est possible (pas de saut) */
        if (z.trajet && !S.tp) return;
        let a = r;
        if (z.trajet) {
          const X = S.tp.map((q) => q[0]),
            Y = S.tp.map((q) => q[1]);
          a = { top: Math.min(...Y) - 50, bottom: Math.max(...Y) + 50 };
        } else if (z.cible) {
          /* main posée sur un point : la bulle évite ce point, pas tout le cadre */
          let c = null;
          try {
            c = z.cible();
          } catch (e) {}
          if (!c) return;
          a = { top: c[1] - 60, bottom: c[1] + 60 };
        }
        S.lk = 1;
        const cote = (k) => {
            C.classList.remove("top", "bot", "mid", "bot2");
            C.classList.add(k);
            const c = C.getBoundingClientRect();
            return c.bottom <= a.top || c.top >= a.bottom;
          },
          k0 = S.pp || ((a.top + a.bottom) / 2 < H * 0.5 ? "bot" : "top"),
          k1 = k0 === "bot" ? "top" : "bot";
        S.pp = cote(k0) ? k0 : cote(k1) ? k1 : (cote(k0), k0);
      } else if (
        !S.o &&
        !z.pos &&
        !z.g &&
        !S.lk &&
        !(z.sel || "").startsWith("#nav") &&
        r.height > 0 &&
        r.top >= 0 &&
        r.bottom <= H
      ) {
        S.lk = 1;
        C.className = (r.top + r.bottom) / 2 < H * 0.5 ? "bot" : "top";
      }
    }
  }
  function tick() {
    if (!S || !S.s) return;
    const s = S.s;
    try {
      if (S.o && S.o.garde && !S.o.garde()) return end(0, "abandon");
    } catch (e) {}
    if (s.wait && now() - S.t0 < s.wait) return;
    if (s.until && s.until()) {
      if (!S.hold) {
        S.hold = 1;
        ok();
        return sT(next, s.play ? 900 : S.o ? 650 : 300);
      }
      return;
    }
    if (s.sel) {
      let t = qv(s.hole || s.sel);
      if (t) {
        O && (O.style.pointerEvents = "");
        if (t !== sel) {
          sel = t;
          const q0 = t.getBoundingClientRect();
          if (q0.bottom > innerHeight || q0.top < 0)
            try {
              t.scrollIntoView({ block: "center", behavior: "instant" });
            } catch (e) {}
        }
        place(t.getBoundingClientRect());
      } else {
        const d = now() - S.t0;
        if (O) {
          O.style.clipPath = "none";
          if (R) R.style.width = "0";
          if (d > 1800) O.style.pointerEvents = "none";
        }
        if (s.click && d > 7000 && !S.hold) {
          S.hold = 1;
          next();
        }
      }
    }
  }
  /* dernière position du doigt (ou de la souris appuyée) : l'éclat de réussite apparaît dessous */
  ["pointerdown", "pointermove", "pointerup"].forEach((k) =>
    addEventListener(
      k,
      (e) => {
        if (!S || !S.s || (k === "pointermove" && !e.buttons && e.pointerType === "mouse")) return;
        S.dg = { x: e.clientX, y: e.clientY, t: now() };
      },
      { capture: !0, passive: !0 },
    ),
  );
  document.addEventListener(
    "click",
    (e) => {
      if (!S) return;
      const b = e.target.closest && e.target.closest("[data-tu]");
      if (b) {
        const a = b.dataset.tu;
        if (a === "yes") return start(!0);
        if (a === "no") {
          end();
          return;
        }
        if (a === "skip") {
          end(1, "skip");
          return;
        }
        if (a === "next") return next();
        if (a === "hide") {
          C && (C.style.display = "none");
          return;
        }
        return;
      }
      const s = S.s;
      if (s && s.click && s.sel && !S.hold) {
        const t = qv(s.sel);
        if (t && t.contains(e.target)) {
          S.hold = 1;
          ok();
          sT(next, s.until ? 200 : 450);
        }
      }
    },
    !0,
  );
  addEventListener(
    "keydown",
    (e) => {
      if (!S || !S.blk) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      if (e.key === "Enter" && !e.repeat) next();
    },
    !0,
  );
  function run(list, o) {
    clear();
    S = { full: !0, i: -1, list, o };
    next();
  }
  window.TU = { start, offer, run, busy: () => !!S };
  try {
    const a = act.apSet;
    act.apSet = function () {
      const r = a.apply(this, arguments);
      set("done", 0);
      let seen = 0,
        n = 0,
        tr = 0;
      const w = sI(() => {
        try {
          if (q("#zjo")) return void (seen = 0); // écran « Ton Zeni » : la visite attend le prologue qui suit
          if (S || ++n > 140) {
            clearInterval(w);
            return;
          }
          if (q("#apm")) return;
          const b = q("#sfr.pro");
          if (b) {
            seen = 1;
            return;
          }
          if (seen) {
            clearInterval(w);
            sT(offer, 700);
            return;
          }
          if ((q("#stg, #srec") && n > 6) || n > 40) {
            clearInterval(w);
            offer();
            return;
          }
          if (!q("#stg, #srec") && tr < 5 && n % 4 === 1) {
            tr++;
            dayScreen();
          }
        } catch (e) {
          clearInterval(w);
        }
      }, 500);
      return r;
    };
  } catch (e) {}
  try {
    act.tuStart = () => start(!1);
    const p = prefScreen;
    prefScreen = function () {
      const r = p.apply(this, arguments);
      try {
        app.insertAdjacentHTML(
          "beforeend",
          '<section class="glass play pf"><button class="btn alt" data-a="tuStart">Visite guidée avec Zeni</button></section>',
        );
      } catch (e) {}
      return r;
    };
  } catch (e) {}
})();
