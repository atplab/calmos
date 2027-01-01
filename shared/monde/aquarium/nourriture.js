const aqFx0 = aqFx;
aqFx = function (e, t) {
  try {
    const a = (t || e).includes("hockey") && e.includes("hockey") && !!$("#tank .fx[data-id=hockey]"),
      s = (t || e).includes("gardien") && e.includes("gardien") && !!$("#tank .fx[data-id=gardien]");
    if (!wRM && (a || s)) {
      const n = e.filter((e) => !((a && "hockey" === e) || (s && "gardien" === e)));
      return (n.length && aqFx0(n, t), void aqRink(a, s));
    }
  } catch (e) {}
  return aqFx0(e, t);
};
let AQGN = 0;
let AQGI = 0;
let AQGT = 0;
function aqNear(e, t, a) {
  let s = null,
    n = 1e9;
  for (const o of e) {
    if (1 !== o.state) continue;
    const e = Math.hypot(o.xs - t, o.y - a) + 90 * o.n;
    e < n && ((n = e), (s = o));
  }
  return s;
}
function aqStep(e) {
  const t = AQS;
  if (!t) return;
  t.raf = 0;
  const a = t.t;
  if (!a.isConnected || a !== $("#tank")) return aqStop();
  const s = Math.min(0.05, t.last ? (e - t.last) / 1e3 : 0.016);
  t.last = e;
  const n = a.clientWidth,
    o = a.clientHeight;
  let i = 0;
  for (const e of t.P)
    2 !== e.state &&
      (i++,
      e.wait > 0
        ? (e.wait -= s)
        : ((e.state = 1),
          (e.ag = (e.ag || 0) + s),
          (e.ph += 2.2 * s),
          (e.y += e.vy * (0.5 + 4 * Math.exp(-2.6 * e.ag)) * s),
          (e.xs = e.x + 4 * Math.sin(e.ph)),
          (e.e.style.transform = "translate(" + e.xs.toFixed(1) + "px," + e.y.toFixed(1) + "px)"),
          e.y > 0.72 * o && ((e.state = 2), e.e.classList.add("x"), setTimeout(() => e.e.remove(), 400))));
  for (const e in t.F) {
    const r = t.F[e];
    if ("done" === r.mode) continue;
    i++;
    const l = r.el,
      G = getComputedStyle(l),
      Z = parseFloat(G.scale) || 1,
      c =
        (parseFloat(G.left) || 0) +
        ((parseFloat(G.translate) || 0) / 100) * l.offsetWidth +
        (l.offsetWidth * (1 - Z)) / 2,
      d = l.offsetTop + (l.offsetHeight * (1 - Z)) / 2;
    let f = 0;
    if ("rush" === r.mode) {
      let e = r.tg;
      if (
        ((e && 1 === e.state) ||
          (e && e.n--, (e = r.tg = aqNear(t.P, r.px + r.fw / 2, r.py + r.fh / 2)), e && e.n++),
        e)
      ) {
        const t = r.px + r.fw / 2,
          i = r.py + r.fh / 2;
        Math.abs(e.xs - t) > 0.45 * r.fw && (r.dir = e.xs > t ? 1 : -1);
        {
          const t = (t) => e.xs - t * r.fw * 0.4 - r.fw / 2;
          (t(r.dir) < -1 || t(r.dir) > n - r.fw + 1) && (r.dir = -r.dir);
        }
        const c = window.aqMouth && aqMouth(l, a),
          d = c ? c.x : t + 0.4 * r.dir * r.fw,
          u = c ? c.y : i,
          h = e.xs - d,
          p = Math.max(e.y, 0.2 * o) - u,
          m = Math.hypot(h, p),
          b = Math.hypot(h, e.y - u);
        r.rt += s;
        const g = r.vmax * Math.min(1, 0.3 + r.rt / 0.35);
        if (b <= Math.max(5, g * s))
          ((e.state = 2),
            e.n--,
            (r.tg = null),
            e.e.classList.add("x"),
            "meduse" === l.dataset.id && window.aqMedEat && ((e.e.style.opacity = 0), aqMedEat(l)),
            setTimeout(() => e.e.remove(), 320),
            r.eaten++,
            (r.mode = "eat"),
            (r.et = 0),
            r.fed && "meduse" === l.dataset.id && window.aqMedGl && aqMedGl(r.eaten),
            r.fr &&
              (r.fr.classList.remove("nom"),
              r.fr.offsetWidth,
              r.fr.classList.add("nom"),
              setTimeout(() => r.fr.classList.remove("nom"), 380)),
            r.lab || ((r.lab = !0), aqLab(a, l, 0), sfx(700 + 18 * r.k, 0.1)));
        else if (m > 0.5) {
          const e = Math.min(m, g * s);
          ((f = (h / m) * e), (r.px += f), (r.py += (p / m) * e));
        }
      } else t.P.some((e) => 0 === e.state) || (r.mode = "back");
    }
    if (
      ("eat" === r.mode &&
        ((r.et += s),
        r.et > 0.4 &&
          ((r.rt = 0),
          (r.mode =
            r.eaten < r.max &&
            t.P.filter((e) => e.state < 2).length >
              Object.values(t.F).filter((e) => 0 === e.eaten && "done" !== e.mode).length
              ? "rush"
              : "back"))),
      "back" === r.mode)
    ) {
      r.bk || ((r.bk = 1), (r.ox = r.px - c), (r.oy = r.py - d));
      const e = 0.8 * r.vmax * s,
        t = Math.exp(2.4 * -s),
        a = (t, a) => (Math.abs(a - t) > e ? t + Math.sign(a - t) * e : a),
        n = (r.ox = a(r.ox, r.ox * t)),
        o = (r.oy = a(r.oy, r.oy * t)),
        i = c + n;
      if (((f = i - r.px), (r.px = i), (r.py = d + o), Math.abs(n) < 1.5 && Math.abs(o) < 1.5)) {
        ((r.mode = "done"),
          (l.style.transform = ""),
          l.classList.remove("rush"),
          ((window.AQFD = window.AQFD || {})[l.dataset.id] = Date.now() + 12e4),
          clearTimeout(l._fd),
          (l._fd = setTimeout(() => {
            const e = document.querySelector('.tank .fx[data-id="' + l.dataset.id + '"]');
            e && (window.AQFD[l.dataset.id] || 0) <= Date.now() && e.classList.remove("feed");
          }, 12e4 + 50)),
          r.fr && r.fr.classList.remove("x"));
        continue;
      }
    }
    if (
      ("hk" !== r.mode &&
        "back" !== r.mode &&
        (() => {
          const e = Math.max(1.5, r.vmax * s),
            t = Math.max(0, Math.min(n - r.fw, r.px)) - r.px,
            a = Math.max(0, Math.min(0.8 * o - r.fh, r.py)) - r.py;
          ((r.px += Math.max(-e, Math.min(e, t))), (r.py += Math.max(-e, Math.min(e, a))));
        })(),
      l.classList.toggle("rush", "rush" === r.mode || "hk" === r.mode),
      l.classList.add("feed"),
      (l.style.transform =
        "translate(" + ((r.px - c) / Z).toFixed(1) + "px," + ((r.py - d) / Z).toFixed(1) + "px)"),
      r.fr && r.fi)
    ) {
      const e = "back" === r.mode ? (Math.abs(f) > 0.3 ? Math.sign(f) : r.face || 1) : r.dir,
        t = getComputedStyle(r.fi).transform,
        a = (t && "none" !== t && Math.sign(parseFloat(t.slice(t.indexOf("(") + 1)))) || 1;
      ((r.face = e), r.fr.classList.toggle("x", e !== a));
    }
  }
  i ? (t.raf = requestAnimationFrame(aqStep)) : aqStop();
}
/* repas : les bulles des poissons sont versées telles quelles, sans le bonus de palier (niveaux-xp.js) */
const aqVerse = () => {
  const b = window.__flBrut;
  window.__flBrut = 1;
  try {
    st.set("fl", fl);
  } finally {
    window.__flBrut = b;
  }
};
function aqFeed(e) {
  mt = "m-aq";
  const t = aqRead(),
    a = Date.now(),
    s = [],
    n = [];
  if (aqMt(t, a).late && aqOn(t).length) return (msg(aqLateMsg(t, a)), !1);
  if (
    (aqOn(t).forEach((o) => {
      const i = t.f[o.id];
      (e && e !== o.id) || (n.push(o.id), (a - i.t < HR && !UNL()) || ((i.t = a), s.push(o.id)));
    }),
    !s.length)
  )
    return !1;
  const o = aqGain(
      t,
      s.map((e) => FISH.find((t) => t.id === e)),
    ),
    i = o.g.reduce((e, t) => e + t, 0);
  return (
    aqM(t),
    o.r ? (t.r = o.r) : delete t.r,
    (AQG = Object.fromEntries(s.map((e, t) => [e, o.g[t]]))),
    (fl += i),
    aqVerse(),
    aqSave(t),
    chip(),
    aqStatus(),
    aqFx(n, s),
    sfx(660, 0.45),
    vib([15, 30, 15]),
    window.aqGainShow ? aqGainShow(i) : msg("✦ +" + i + " 🫧"),
    !0
  );
}
function aqBuy(e) {
  mt = "m-aq";
  const [t, a] = e.split(":"),
    s = aqRead(),
    n = ("f" === t ? FISH : "d" === t ? DECO : WATER).find((e) => e.id === a);
  if (aqGLk(n))
    return msg(
      n.ad
        ? "Offert par le calendrier de l’avent, le " + n.ad + " décembre."
        : n.xx
          ? "Ce poisson se débloquera plus tard."
          : n.sl
            ? "Atteins l’étape " + n.sl + " de l’histoire pour le débloquer."
            : "Termine le niveau " + n.gl + " de Galacfish pour le débloquer.",
    );
  if ("f" === t) {
    const e = FISH.find((e) => e.id === a);
    if (!e) return;
    return s.f[a]
      ? msg("Tu as déjà ce poisson : on ne peut pas le racheter.")
      : !UNL() && fl < e.p
        ? msg("Il te manque quelques bulles.")
        : aqNameOpen(e);
  }
  if ("d" === t) {
    const e = DECO.find((e) => e.id === a);
    if (!e) return;
    if (void 0 !== s.d[a]) {
      if (!aqDup(e)) return msg("Tu as déjà ce décor.");
      if (aqDecN(s) >= aqMaxD()) return msg("L’aquarium est plein (" + aqMaxD() + " décors max) : retire d’abord un décor.");
      if (!spend(e.p)) return;
      return ((s.dc = s.dc || {}), (s.dc[a] = (s.dc[a] || 0) + 1), ((s.dct = s.dct || {})[a] = Date.now()), aqSave(s), aquaRefresh(), msg("✦ " + e.n + " : une copie de plus."), sfx(740, 0.3));
    }
    if (!spend(e.p)) return;
    ((s.d[a] = aqDecN(s) >= aqMaxD() ? 0 : 1), aqSave(s), aquaRefresh(), msg("✦ " + e.n + " ajouté" + (s.d[a] ? "." : " (aquarium plein : " + aqMaxD() + " décors max, il est en réserve).")));
  } else if ("w" === t) {
    const e = WATER.find((e) => e.id === a);
    if (!e) return;
    if (s.ws.includes(a)) return;
    if (!spend(e.p)) return;
    (s.ws.push(a), (s.w = a), aqSave(s), aquaRefresh(), msg("✦ " + e.n + "."));
  }
  sfx(740, 0.3);
}
