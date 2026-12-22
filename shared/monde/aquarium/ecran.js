const aqFmtD = (e) => {
  const t = Math.floor(e / 864e5),
    a = Math.floor((e % 864e5) / 36e5);
  return t ? t + " j" + (a ? " " + a + " h" : "") : aqFmt(e);
};
const aqFmt = (e) => {
  const t = Math.max(1, Math.ceil(e / 6e4)),
    a = Math.floor(t / 60),
    s = t % 60;
  return a ? (s ? a + " h " + String(s).padStart(2, "0") : a + " h") : t + " min";
};
let aqTab = "fish";
let aqEd = !1;
let AQR = 4 / 3;
/* copies d'un décor racheté dans le même aquarium : e.dc[id] = nombre de copies, leur état dans e.p[id + "#k"] */
/* décors rachetables à l'infini ; ceux d'un pack seulement si le pack est possédé (v1741, demandé) */
const aqDup = (t) => !!(t.p > 0 && (!t.pk || (window.aqPkHas && aqPkHas(t.pk))));
const aqDecN = (e) => Object.values(e.d || {}).filter((v) => 1 === v).length + Object.values(e.dc || {}).reduce((a, n) => a + n, 0);
const dget = (id) => {
  const [b, k] = String(id).split("#"),
    d = DECO.find((x) => x.id === b);
  return d && k ? { ...d, id: String(id), base: b, cp: +k, x: d.x + 4 * k } : d;
};
const aqDecList = (e) => {
  const l = DECO.filter((t) => e.d[t.id]);
  DECO.forEach((t) => {
    for (let k = 1; k <= ((e.dc && e.dc[t.id]) || 0); k++) l.push(dget(t.id + "#" + k));
  });
  return l;
};
/* bassin agrandi (vue.js) : un décor garde sa taille à l'écran ; e.w est en % de la largeur d'un écran */
const aqTl = () => (window.AQVUE && document.querySelector(".aqfs") ? AQVUE.taille() : [1, 1]);
/* décor posé sur le sable du bassin (bas du décor sous l'horizon du sol, pas trop penché) : classe d2sol, lue par
   decors-2.css (objet enfoui dans le sable, herbes et ombre au pied seulement sur le sable) */
const aqSurSable = (b, r) => b > -6 && b < 30 / aqTl()[1] && Math.abs(((+r || 0) + 540) % 360 - 180) <= 15;
const dW = (e, z) => (e.w * (z || 1)) / aqTl()[0];
const dH = (e, z) => (dW(e, z) * AQR) / (e.ar || 1);
function dpos(e, t) {
  const a = t.p && t.p[e.id],
    o =
      a && "number" == typeof a.x && "number" == typeof a.b
        ? { x: a.x, b: a.b }
        : { x: e.x, b: "ceil" === e.k ? 100 - dH(e) : (void 0 === e.b ? 7 : e.b) / aqTl()[1] },
    z = a && a.z > 0 ? a.z : 1;
  /* un décor peut sortir du cadre : il reste au moins un quart visible */
  return ((o.z = z), (o.r = (a && +a.r) || 0), (o.x = Math.max(-0.75 * dW(e, z), Math.min(100 - 0.25 * dW(e, z), o.x))), o);
}
function dcl(e, t, a, z) {
  const s = 100 - dH(e, z);
  const w = dW(e, z),
    h = dH(e, z);
  return {
    x: Math.max(-0.75 * w, Math.min(100 - 0.25 * w, t)),
    b: Math.max(-0.75 * h, Math.min(100 - 0.25 * h, a)),
  };
}
const aqSig = (e) => {
  try {
    return JSON.stringify([aqOn(e).map((e) => e.id), e.d, e.dc, e.p, e.w, Object.keys(e.pl || {}), aqNames(e)]);
  } catch (t) {
    return "";
  }
};
let AQSIG = "";
let AQSR = 0;
function aqSyncRef() {
  clearTimeout(AQSR);
  const e = $("#tank");
  if (!e) return;
  const t = aqRead();
  if (aqSig(t) === AQSIG) return void (aqPanel(), aqStatus());
  if (AQS && Object.values(AQS.F).some((e) => "done" !== e.mode))
    return void (AQSR = setTimeout(aqSyncRef, 1200));
  aquaRefresh();
}
function tankHTML(e) {
  AQSIG = aqSig(e);
  const t = WATER.find((t) => t.id === e.w) || WATER[0],
    a = Date.now(),
    s = aqHg(e, a),
    n = new Set(s.map((e) => e.id)),
    o = aqGain(e, s).g,
    i = Object.fromEntries(s.map((e, t) => [e.id, o[t]])),
    r = aqNames(e);
  return `<div class="tank${aqEd ? " ed" : ""}" id="tank" style="--w1:${t.c1};--w2:${t.c2};--dt:${aqLv(e, a).dt.toFixed(3)};--gr:${aqLv(e, a).gr.toFixed(3)};${aqSkyStyle(a)}" data-ph="${aqSky(a).ph}" data-w="${e.w}" data-late="${aqMt(e, a).late ? 1 : 0}" data-dirty="${aqLv(e, a).dt > 0.01 ? 1 : 0}"><div class="skn" aria-hidden="true"></div>${"noel" === e.w ? XMBG : ""}<div class="rays"></div><div class="sky" aria-hidden="true"><div class="stars">${[
    [11, 8],
    [26, 22],
    [38, 5],
    [54, 17],
    [67, 9],
    [80, 24],
    [91, 13],
    [19, 32],
    [46, 29],
  ]
    .map(([e, t], a) => `<i style="left:${e}%;top:${t}%;--dl:${0.7 * -a}s"></i>`)
    .join(
      "",
    )}</div></div><div class="sand"></div>${aqPlHTML(e, a)}<div class="bubs">${[9, 24, 43, 62, 78, 91].map((e, t) => `<i style="left:${e}%;--dl:${1.9 * -t}s;--du:${7 + (t % 3) * 2}s"></i>`).join("")}</div>${aqDecList(e)
    .sort((a, b) => ((e.p[a.id] || {}).t || 0) - ((e.p[b.id] || {}).t || 0))
    .map((t) => {
      const a = dpos(t, e),
        s = aqEd && !t.fix;
      return `<svg class="dc ${t.k || ""}${s ? " mv" : ""}${aqSurSable(a.b, a.r) ? " d2sol" : ""}" data-id="${t.id}"${aqEd ? "" : ` data-a="aqdc" data-v="${t.id}"`} viewBox="${t.vb || "0 0 100 100"}" style="left:${a.x}%;width:${dW(t, a.z)}%;${"bottom:" + a.b + "%"};aspect-ratio:${t.ar || 1};${a.r ? "rotate:" + a.r + "deg;" : ""}${"float" === t.k ? "animation-delay:" + (-hs(t.id) % 7) + "s" : ""}" role="img" aria-label="${t.n}"${s ? ' tabindex="0"' : ""}><rect width="100%" height="100%" fill="transparent"/>${t.svg}</svg>${aqGlowEl(t, a)}`;
    })
    .join("")}${aqOn(e)
    .map((t, a) => {
      const s = hs(t.id),
        o = 8 + ((37 * a + (s % 11)) % 46),
        l = aqWan(t, s, 16 + (s % 10), a);
      return `<style>${l.css}</style><div class="fx ${n.has(t.id) ? "h" : ""}${(window.AQFD || {})[t.id] > Date.now() ? " feed" : ""}" data-id="${t.id}" data-a="aqfish" data-v="${t.id}" role="button" tabindex="0" aria-label="${esc(r[t.id] || T(t.n))} (${esc(T(t.n))})" style="--y:${o}%;--w:${(15 * t.sz).toFixed(1)}%;--tx:${(((96 - 15 * t.sz) / (15 * t.sz)) * 100).toFixed(2)}%;--d:${l.D}s;--dl:${l.dl}s;--p:${(s % 100) / 100}"><div class="fy"><div class="fr"><div class="fi">${fishSVG(t)}</div></div><span class="hg">+${i[t.id] ?? aqGain(e, [t]).g[0]} 🫧</span></div></div>`;
    })
    .join("")}<div class="aqm-haze"></div>${aqOn(e).length && aqMt(e, a).w <= 0 ? '<div class="aqstw" id="aqstw"></div>' : ""}</div>`;
}
function aqPanel0() {
  const e = aqRead(),
    t = $("#aql");
  if (t)
    if ("fish" === aqTab) {
      const a = aqOn(e).length,
        s = FISH.filter((t) => e.f[t.id]).length,
        n = aqNames(e);
      t.innerHTML =
        `<p class="aqc">Dans l’aquarium : <b id="aqc">${a} / ${aqMaxF()}</b> · ${s} débloqués sur ${FISH.length}</p>` +
        FISH.map((t) => {
          const a = e.f[t.id],
            s = a && a.on,
            hd = !a && t.pe && !UNL();
          return `<div class="ai ${a ? "" : "lock"}${hd ? " xlk sil" : ""}"><div class="ap">${fishSVG(t)}</div><div class="atx"><b>${a ? esc(n[t.id]) : hd ? "???" : t.n}</b><small>${hd ? "Se pêche dans le jeu Pêche" : (a ? esc(t.n) + " · " : "") + (a ? (s ? "Dans l’aquarium" : "En réserve") : "À débloquer") + " · +" + frN((fv(t) * aqM(e)) / 1e3) + " 🫧 par repas"}</small></div>${a ? `<button class="sb" data-a="aqtg" data-v="${t.id}">${s ? "Retirer" : "Remettre"}</button>` : t.pe && !UNL() ? '<button class="sb lkb" disabled>🔒 Pêche</button>' : `<button class="sb buy ${!UNL() && fl < t.p ? "low" : ""}" data-a="aqbuy" data-v="f:${t.id}">Acheter · ${t.p} 🫧</button>`}</div>`;
        }).join("");
    } else if ("care" === aqTab) ((t.innerHTML = aqCareHTML()), aqCare(e));
    else {
      const a = (t) => {
        const a = void 0 !== e.d[t.id],
          c = (e.dc && e.dc[t.id]) || 0,
          dup = a && aqDup(t);
        return `<div class="ai ${a ? "" : "lock"}"><div class="ap sq"><svg viewBox="${t.vb || "0 0 100 100"}" aria-hidden="true">${t.svg}</svg></div><div class="atx"><b>${t.n}</b><small>${a ? (e.d[t.id] ? "Dans l’aquarium" : "Rangé") + (c ? " · ×" + (c + 1) : "") : "À débloquer"} · +${frN((t.pb || t.p) / 10)} % de bulles${window.aqDecoIci && aqDecoIci(t.id) ? ' · <span class="aqth">✦ thème</span>' : ""}</small></div>${a && !dup ? `<button class="sb" data-a="aqdt" data-v="${t.id}">${e.d[t.id] ? "Ranger" : "Remettre"}</button>` : `<button class="sb buy ${!UNL() && fl < t.p ? "low" : ""}" data-a="aqbuy" data-v="d:${t.id}">${a ? "Racheter" : "Acheter"} · ${t.p} 🫧</button>`}</div>`;
      };
      t.innerHTML =
        `<p class="aqc">Les poissons sont plus heureux avec des décorations !</p><div class="aqf aqed"><div><b>${aqEd ? "Mode placement" : "Placer les décors"}</b><small>${aqEd ? "Glisse un décor dans l’aquarium, puis appuie sur Terminer." : "Déplace tes décors où tu veux."}</small></div><button class="btn" data-a="aqed">${aqEd ? "Terminer" : "Déplacer"}</button></div>${aqEd && Object.keys(e.p).length ? '<button class="lnk" data-a="aqpr">Remettre les décors à leur place</button>' : ""}` +
        DECO_G.map(
          ([e, t]) =>
            `<h3 class="aqh">${t}</h3>` +
            DECO.filter((t) => (t.g || "sea") === e)
              .map(a)
              .join(""),
        ).join("");
    }
}
const AQI = {
  f: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5v7M12 8.5v7M15.5 8.5v7"/>',
  w: '<path d="M12 3c3.6 4.6 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.4-6.4 6-11Z"/>',
};
const aqRow = (e, t, a) =>
  `<div class="ai aqm" id="aqm-${e}"><div class="ap sq"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AQI[e]}</svg></div><div class="atx"><b>${t}</b><small id="aqm-${e}t"></small><div class="aqm-bar"><i id="aqm-${e}b"></i></div></div><button class="sb" data-a="aqclean" data-v="${e}">${a}</button></div>`;
const aqCareHTML = () =>
  '<p class="aqc">Nettoie le filtre tous les 4 jours et change l’eau chaque semaine : l’eau se trouble avec le filtre et verdit avec le temps. Sans entretien, les poissons ne donnent plus de bulles.</p>' +
  aqRow("f", "Filtre", "Nettoyer") +
  aqRow("w", "Eau", "Changer");
function aqCare(e, t = Date.now()) {
  const a = aqMt(e, t);
  [
    ["f", a.f, FILT, "Dans ", "À nettoyer maintenant"],
    ["w", a.w, WAT, "Dans ", "À changer maintenant"],
  ].forEach(([e, t, a, s, n]) => {
    const o = $("#aqm-" + e);
    o &&
      (o.classList.toggle("late", t <= 0),
      ($("#aqm-" + e + "t").textContent = t > 0 ? s + aqFmtD(t) : n),
      ($("#aqm-" + e + "b").style.width = Math.max(0, Math.min(100, (t / a) * 100)).toFixed(1) + "%"));
  });
}
function aqDot(e) {
  const t = $("#nav .ndot");
  t && t.hidden !== !e && (t.hidden = !e);
}
/* v1792 (vidéo : micro-gels chaque seconde) : n'écrire dans la page que si le texte change ; réécrire un texte
   identique toutes les secondes forçait un recalcul de la page et réveillait l'observateur des lueurs (panneau.js) */
function aqTx(el, s) {
  el && el.textContent !== s && (el.textContent = s);
}
function aqStatus() {
  const e = aqRead(),
    t = Date.now(),
    a = aqOn(e),
    s = aqHg(e, t),
    n = aqMt(e, t).late,
    o = $("#tank");
  if (o && Date.now() >= aqBusy) {
    if (("1" === o.dataset.late) !== n) return void aquaRefresh();
    aqVars(o, e, t);
  }
  document.querySelectorAll(".tank .fx").forEach((e) =>
    e.classList.toggle(
      "h",
      s.some((t) => t.id === e.dataset.id),
    ),
  );
  const i = n && a.length > 0,
    r = !a.length || s.length || i ? 0 : Math.min(...a.map((t) => e.f[t.id].t + HR)) - t,
    l = $("#aqs");
  if (l) {
    (aqTx(l, a.length
      ? i
        ? "Aquarium sale"
        : s.length
          ? 1 === s.length
            ? "1 poisson a faim"
            : s.length + " poissons ont faim"
          : "Tout le monde est rassasié"
      : FISH.some((t) => e.f[t.id])
        ? "Aucun poisson dans l’aquarium"
        : "Ton aquarium est vide"),
      aqTx($("#aqn"), a.length
        ? i
          ? "Essuie-le pour récupérer des bulles"
          : s.length
            ? 1 === s.length
              ? "+" + aqGain(e, s).g[0] + " 🫧 à récolter"
              : "Chacun donne selon sa valeur"
            : "Prochain repas dans " + aqFmt(r)
        : FISH.some((t) => e.f[t.id])
          ? "Remets un poisson à l’eau."
          : "Ton premier poisson coûte " + FISH[0].p + " 🫧."));
    const t = $("#aqb"),
      n = UNL() && a.length && !s.length;
    (((dis) => t.disabled !== dis && (t.disabled = dis))(!i && !s.length && !n),
      t.classList.toggle("uf", !!n),
      aqTx(t, i
        ? "Nourrir"
        : n
          ? "Nourrir"
          : s.length
            ? "Nourrir · +" + aqGain(e, s).g.reduce((e, t) => e + t, 0) + " 🫧"
            : a.length
              ? "Dans " + aqFmt(r)
              : "Nourrir"));
  }
  const c = $("#aqc");
  aqTx(c, a.length + " / " + aqMaxF());
  const d = $("#aqm-pt");
  (d && d.hidden !== !aqMt(e, t).slow && (d.hidden = !aqMt(e, t).slow), $("#aqm-f") && aqCare(e, t), aqDot(0));
}
function aquaRefresh() {
  const e = $("#tank");
  if (!e) return;
  const ow = e.querySelector("#aqstw"),
    t = {},
    Q = AQS && AQS.t === e ? AQS : null;
  (e.querySelectorAll(".fx").forEach((e) => {
    t[e.dataset.id] = e.getAnimations({ subtree: !0 }).map((e) => [e.animationName, +e.currentTime]);
  }),
    (e.outerHTML = tankHTML(aqRead())),
    Q &&
      (() => {
        const e = $("#tank");
        ((Q.t = e),
          Q.P.forEach((t) => t.state < 2 && e.appendChild(t.e)),
          Object.values(Q.F).forEach((t) => {
            const a = e.querySelector('.fx[data-id="' + t.el.dataset.id + '"]');
            a
              ? ((a.style.transform = t.el.style.transform),
                (t.el = a),
                (t.fr = a.querySelector(".fr")),
                (t.fi = a.querySelector(".fi")))
              : (t.mode = "done");
          }));
      })(),
    document.querySelectorAll("#tank .fx").forEach((e) => {
      const a = t[e.dataset.id];
      a &&
        e.getAnimations({ subtree: !0 }).forEach((e) => {
          const t = a.find((t) => t[0] === e.animationName);
          t && isFinite(t[1]) && (e.currentTime = t[1]);
        });
    }),
    aqStainSync(ow),
    aqPanel(),
    aqStatus(),
    chip());
}
function aqTabTo(e) {
  const t = aqEd,
    a = document.querySelectorAll("[data-a=aqtab]");
  if (((aqTab = e), (aqEd = !1), aqOpenSh(e), !$("#tank") || !a.length)) return aquaScreen();
  a.forEach((t) => t.classList.toggle("on", t.dataset.v === e));
  const s = $("#m-aq");
  (s && (s.textContent = ""), t ? aquaRefresh() : (aqPanel(), aqStatus()));
}
function aquaScreen() {
  ((cur = null),
    (origin = "home"),
    nv("aqua"),
    (mt = "m-aq"),
    (aqEd = !1),
    (aqBusy = 0),
    (aqTab = "fish"),
    (AQR = innerWidth / innerHeight),
    (app.innerHTML = `<div class="aqfs"><header class="top aqhd"><h1 class="aqh1">Aquarium</h1><div class="chip">🫧 ${FLX()}</div></header>${tankHTML(aqRead())}<div class="aqst"><b id="aqs"></b><small id="aqn"></small></div><p class="m" id="m-aq" role="status" aria-live="polite"></p><button class="aqrb aqinv" data-a="aqinv"><span class="aqri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8l8-4 8 4v9l-8 4-8-4V8Z"/><path d="M4 8l8 4 8-4M12 12v9"/></svg></span><b>Inventaire</b></button><div class="aqbar"><button class="aqrb" data-a="aqshop"><span class="aqri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg></span><b>Boutique</b></button><button class="aqfeedb" id="aqb" data-a="aqfeed"></button><button class="aqrb" data-a="aqfilt"><span class="aqri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c3.6 4.6 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.4-6.4 6-11Z"/><path d="M9 14.5a3 3 0 0 0 3 3"/></svg><i class="aqm-pt" id="aqm-pt" hidden></i></span><b>Entretien</b></button></div><button class="btn aqedb" data-a="aqed">Terminer le<br>placement</button><div class="aqbd" id="aqbd" data-a="aqclose"></div><section class="aqsh glass" id="aqsh" data-tab="${aqTab}" aria-label="Boutique et entretien"><div class="aqsht"><div class="seg"><button class="${"fish" === aqTab ? "on" : ""}" data-a="aqtab" data-v="fish">Poissons</button><button class="${"deco" === aqTab ? "on" : ""}" data-a="aqtab" data-v="deco">Décors</button><button class="${"pack" === aqTab ? "on" : ""}" data-a="aqtab" data-v="pack">Packs</button><button class="${"plant" === aqTab ? "on" : ""}" data-a="aqtab" data-v="plant">Plantes</button></div><h2 class="aqtc">Entretien</h2><button class="aqx" data-a="aqclose" aria-label="Fermer">×</button></div><div id="aql"></div></section></div>`),
    aqPanel(),
    aqStatus(),
    aqStainSync(),
    window.scrollTo(0, 0));
}
