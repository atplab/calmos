const bkVig = (e, t) => {
  const a = CHP[e];
  return `<svg class="bkv" viewBox="0 0 300 96" aria-hidden="true"><defs><linearGradient id="bkg${e}${t ? "n" : "d"}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${(t ? SKN : SKD)[e + 1]}"/><stop offset="1" stop-color="${(t ? SKN : SKD)[e]}"/></linearGradient></defs><rect width="300" height="96" rx="14" fill="url(#bkg${e}${t ? "n" : "d"})"/>${t ? '<g fill="#fff"><circle cx="40" cy="22" r="1.4"/><circle cx="92" cy="12" r="1"/><circle cx="262" cy="46" r="1.3"/><circle cx="214" cy="14" r="1"/></g>' : '<ellipse cx="70" cy="26" rx="30" ry="8" fill="#fff" opacity=".7"/>'}<circle cx="236" cy="28" r="13" fill="${t ? "#fff6d8" : "#fff"}" opacity="${t ? 0.95 : 0.85}"/><ellipse cx="150" cy="88" rx="104" ry="20" fill="${a.L[1]}"/><ellipse cx="150" cy="82" rx="104" ry="19" fill="${a.L[0]}"/><path d="M90 80V56M90 66Q78 60 76 46M90 62Q102 56 104 42" stroke="${a.c[1]}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M90 80V56M90 66Q78 60 76 46M90 62Q102 56 104 42" stroke="${a.c[0]}" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="76" cy="44" r="4" fill="${a.c[0]}"/><circle cx="104" cy="40" r="4" fill="${a.c[0]}"/><ellipse cx="190" cy="66" rx="7" ry="9" fill="#efe9ff" stroke="#b9acec" stroke-width="1"/><path d="M190 57Q194 51 193 47" stroke="#a79bdc" stroke-width="1.4" fill="none" stroke-linecap="round"/><polygon points="${sStar(193, 45, 4.4, 2.1)}" fill="#ff9a6a"/><path d="M185 66q2 2 4 0M191 66q2 2 4 0" stroke="#4a4290" stroke-width="1" fill="none" stroke-linecap="round"/></svg>`;
};
let BKG = null;
const BKMS = 800;
const BKE = "cubic-bezier(.65,0,.35,1)";
function bkGhost(e) {
  const t = app.getBoundingClientRect(),
    a = document.createElement("div");
  const S = new Map();
  try {
    document.getAnimations().forEach((n) => {
      const l = n.effect && n.effect.target;
      l &&
        n.animationName &&
        l.closest &&
        l.closest(".qfs") &&
        app.contains(l) &&
        (S.get(l) || S.set(l, []).get(l)).push([n.animationName, n.currentTime]);
    });
  } catch (_) {}
  for (
    a.className = "bkg " + (e ? "c" : "o"),
      a.setAttribute("aria-hidden", "true"),
      a.inert = !0,
      a.style.cssText = `left:${t.left}px;top:${t.top}px;width:${t.width}px`;
    app.firstChild;
  )
    a.appendChild(app.firstChild);
  return (
    a.querySelectorAll("[data-a]").forEach((e) => e.removeAttribute("data-a")),
    a
      .querySelectorAll("#bk,#bkc,#vv,input[id],textarea[id],select[id]")
      .forEach((e) => e.removeAttribute("id")),
    e ? document.body.appendChild(a) : app.after(a),
    (() => {
      try {
        document.getAnimations().forEach((n) => {
          const l = n.effect && n.effect.target,
            r = l && S.get(l),
            m = r && n.animationName && r.find((x) => x[0] === n.animationName);
          m && (n.currentTime = m[1]);
        });
      } catch (_) {}
    })(),
    a
  );
}
function bkFly(e, t, a, s) {
  const n = e.getBoundingClientRect(),
    o = Math.max(0.04, t.width / n.width),
    i = `translate(${(t.left + t.width / 2 - n.left - n.width / 2).toFixed(1)}px,${(t.top + t.height / 2 - n.top - n.height / 2).toFixed(1)}px) scale(${o.toFixed(4)})`,
    r = { transform: "none", opacity: 1 },
    l = { transform: i, opacity: 0 };
  return e.animate(
    a ? [r, { ...r, opacity: 1, offset: 0.7 }, l] : [l, { ...r, transform: i, opacity: 1, offset: 0.3 }, r],
    { duration: 800, easing: BKE, fill: s ? "both" : "backwards" },
  );
}
function bkEnd(e, t) {
  let a = 0;
  const s = () => {
      a ||
        ((a = 1),
        clearTimeout(n),
        e.remove(),
        (window.__bkAn = 0),
        window.__bkEnd === s && (window.__bkEnd = null));
    },
    n = setTimeout(s, 1300);
  ((window.__bkEnd = s), (t.onfinish = s), (t.oncancel = s));
}
function bkStop() {
  window.__bkAn &&
    (document.getAnimations().forEach((e) => {
      const t = e.effect && e.effect.getComputedTiming();
      t && 800 === t.duration && t.iterations !== 1 / 0 && e.finish();
    }),
    window.__bkEnd && window.__bkEnd(),
    (window.__bkAn = 0));
}
function bookOpen() {
  if (!sxOn()) return storyBook();
  bkStop();
  const e = $("[data-a=sbook]");
  if (!e || !$("#stg") || wRM || !document.body.animate) return storyBook();
  const t = e.getBoundingClientRect(),
    a = bkGhost(!1);
  storyBook();
  const s = $("#bk");
  s
    ? ((window.__bkAn = 1),
      bkEnd(a, a.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, easing: BKE, fill: "forwards" })),
      bkFly(s, t, !1),
      document.querySelectorAll("#app>.top.stk,#app>.bkn").forEach((e) =>
        e.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], {
          duration: 800,
          easing: BKE,
          fill: "backwards",
        }),
      ))
    : a.remove();
}
function bookClose() {
  bkStop();
  const e = $("#bk");
  if ("book" !== cur || !e || wRM || !document.body.animate) return dayScreen();
  const t = bkGhost(!0);
  dayScreen();
  const a = $("[data-a=sbook]"),
    s = t.querySelector(".bk");
  if (!a || !s) return void t.remove();
  const n = a.getBoundingClientRect();
  ((window.__bkAn = 1),
    bkEnd(t, bkFly(s, n, !0, !0)),
    t.querySelectorAll(".top.stk,.bkn").forEach((e) =>
      e.animate([{ opacity: 1 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], {
        duration: 800,
        easing: BKE,
        fill: "forwards",
      }),
    ),
    app.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, easing: BKE, fill: "backwards" }));
}
function bkStrip(n) {
  const f = {};
  n.forEach((e, t) => {
    if ("fr" === e.k) {
      const c = sCh(e.n);
      void 0 === f[c] && (f[c] = t);
    }
  });
  const L = [
    [0, "Couverture"],
    [1, "Prologue"],
  ];
  Object.keys(f).forEach((c) => L.push([f[c], "ch." + (+c + 1)]));
  return `<div class="bkch" id="bkch" role="group" aria-label="Aller à un chapitre">${L.map(([i, t]) => `<button type="button" data-i="${i}" aria-label="${t}${CHP[L.length > 0 ? 0 : 0] && /^Chap/.test(t) ? " : " + CHP[+t.slice(9) - 1].t : ""}">${/^Chap/.test(t) ? t.slice(9) : t}</button>`).join("")}</div>`;
}
function storyBook(e) {
  if (!e && !sxOn()) return sBookAll();
  (!e && sxOn() && (e = xBookS()),
    (cur = e ? "dbook" : "book"),
    nv(e && e.tab ? e.tab : e ? "games" : "daily"),
    e && "daily" === e.tab && xmMus(!0));
  const t = e ? null : styRead(),
    a = e
      ? e.ks
      : Object.keys(STORY)
          .map(Number)
          .filter((e) => e <= t.p && (e % 10 != 0 || t.bw >= e)),
    s = e
      ? 0
      : Object.keys(STORY)
          .map(Number)
          .find((e) => !a.includes(e)),
    n = e
      ? e.P
      : [
          { k: "cov" },
          { k: "pro" },
          ...a.map((e) => ({ k: "fr", n: e })),
          s ? { k: "lk", n: s } : { k: "end" },
        ],
    o = n.length,
    i = a.length + 1;
  let r = e && null != e.r ? e.r : a.length ? i : 0;
  const l = e
      ? (t, a) => e.pg(t, a, `<span class="bkf">${a} / ${o - 1}</span>`)
      : (e, t) => {
          const a = `<span class="bkf">${t} / ${o - 1}</span>`;
          return "cov" === e.k
            ? `<div class="bki"><svg viewBox="-30 -30 60 60" width="64" height="64" aria-hidden="true"><polygon points="${sStar(0, 0, 24, 11.5)}" fill="#ffd45a" stroke="#ffe9a0" stroke-width="3" stroke-linejoin="round"/></svg><h2>Le voyage du petit bonhomme</h2><p>à la recherche de la paix intérieure</p><p class="bkh">Fais glisser ou touche un bord pour ouvrir</p></div>`
            : "pro" === e.k
              ? `<div class="bki"><span class="bke">Prologue</span>${bkVig(0, 1)}<p class="bkt">${SPRO}</p>${a}</div>`
              : "fr" === e.k
                ? `<div class="bki"><span class="bke">Étape ${e.n} · ${CHP[sCh(e.n)].t}</span>${bkVig(sCh(e.n), 0)}<p class="bkt">${STORY[e.n]}</p>${a}</div>`
                : "lk" === e.k
                  ? `<div class="bki"><span class="bke">Étape ${e.n}</span><p class="bkt" style="margin-top:34px">Cette page s’écrira plus loin sur le chemin, quand le petit bonhomme y sera arrivé.</p>${a}</div>`
                  : `<div class="bki"><span class="bke">Fin du premier voyage</span><p class="bkt" style="margin-top:34px">Bonne nuit, petit bonhomme. D’autres pages viendront.</p>${a}</div>`;
        },
    c = (e) => e < r - 3 || e > r + 3;
  app.innerHTML = `<div class="top stk">${e ? e.bk || '<button class="back" data-a="dbk">‹ Déménagement</button>' : bk("day")}<span class="tl">Le livre</span><div class="tr"><div class="chip">🫧 ${FLX()}</div></div></div><div class="bk" id="bk" role="group" aria-label="Livre de l’histoire">${n.map((e, t) => `<article class="bkp ${e.k}${t < r ? " tn" : ""}${c(t) ? " far" : ""}" data-i="${t}" style="z-index:${t < r ? t + 1 : o - t}"${t === r ? "" : ' aria-hidden="true"'}><div class="bkq bkF">${l(e, t)}${((e) => ("fr" === e.k && e.n === a[a.length - 1] ? '<i class="bkm"></i>' : ""))(e)}</div><div class="bkq bkB" aria-hidden="true"></div></article>`).join("")}</div>${e ? "" : bkStrip(n)}<div class="bkn"><button data-a="bkp" aria-label="Page précédente"${r ? "" : " disabled"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><span id="bkc" aria-live="polite"></span><button data-a="bkn" aria-label="Page suivante"${r < o - 1 ? "" : " disabled"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>`;
  const d = $("#bk"),
    f = () => {
      const e = $("#bkc");
      e && (e.textContent = r ? `Page ${r} / ${o - 1}` : "Couverture");
      const q = $("#bkch");
      if (q) {
        let a = null;
        (q.querySelectorAll("button").forEach((e) => {
          +e.dataset.i <= r && (a = e);
        }),
          q.querySelectorAll("button").forEach((e) => e.classList.toggle("on", e === a)),
          a &&
            q.scrollTo &&
            q.scrollTo({ left: a.offsetLeft - q.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" }));
      }
    },
    u = () =>
      d.querySelectorAll(".bkp").forEach((e, t) => {
        e.style.zIndex = t < r ? t + 1 : o - t;
      }),
    h = (e) => {
      if (!$("#bk")) return;
      const t = Math.max(0, Math.min(o - 1, r + e));
      if (t === r) return;
      const a = r;
      ((r = t),
        d.querySelectorAll(".bkp").forEach((e, t) => {
          (t < a != t < r &&
            (e.classList.add("fl"),
            clearTimeout(e._f),
            (e._f = setTimeout(() => {
              (e.classList.remove("fl"), u());
            }, 1050))),
            e.classList.toggle("tn", t < r),
            e.classList.toggle("far", c(t)),
            t === r ? e.removeAttribute("aria-hidden") : e.setAttribute("aria-hidden", "true"));
        }),
        u());
      const s = $("[data-a=bkp]"),
        n = $("[data-a=bkn]");
      (s && (s.disabled = !r), n && (n.disabled = r >= o - 1), f(), sfx(330, 0.12), vib(8));
    };
  ((BKG = h), f());
  {
    const q = $("#bkch");
    q &&
      q.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        b && h(+b.dataset.i - r);
      });
  }
  const p = () => {
    const e = $("#bk");
    e &&
      e.querySelectorAll(".bkF .bki").forEach((e) => {
        const t = e.querySelector(".bkt");
        if (!t) return;
        ((t.style.fontSize = ""), (t.style.lineHeight = ""));
        let a = parseFloat(getComputedStyle(t).fontSize);
        for (; e.scrollHeight > e.clientHeight + 1 && a > 12;)
          ((a -= 0.5), (t.style.fontSize = a + "px"), (t.style.lineHeight = "1.5"));
      });
  };
  ((window.__bkFit = p),
    p(),
    document.fonts &&
      document.fonts.ready &&
      document.fonts.ready.then(() => {
        $("#bk") && p();
      }),
    window.__bkR ||
      ((window.__bkR = 1),
      addEventListener("resize", () => {
        $("#bk") && window.__bkFit && window.__bkFit();
      })));
  let m = 0,
    b = 0,
    g = 0;
  (d.addEventListener("pointerdown", (e) => {
    ((m = e.clientX), (b = e.clientY), (g = Date.now()));
  }),
    d.addEventListener("pointerup", (e) => {
      const t = e.clientX - m,
        a = e.clientY - b;
      if (Math.abs(t) > 40 && Math.abs(t) > 1.3 * Math.abs(a)) return h(t < 0 ? 1 : -1);
      if (Math.abs(t) < 10 && Math.abs(a) < 10 && Date.now() - g < 500) {
        const t = d.getBoundingClientRect();
        h(e.clientX - t.left > 0.45 * t.width ? 1 : -1);
      }
    }),
    window.__bkK ||
      ((window.__bkK = 1),
      document.addEventListener("keydown", (e) => {
        $("#bk") &&
          BKG &&
          "INPUT" !== e.target.tagName &&
          ("ArrowRight" === e.key
            ? (e.preventDefault(), BKG(1))
            : "ArrowLeft" === e.key && (e.preventDefault(), BKG(-1)));
      })),
    window.scrollTo(0, 0));
}
