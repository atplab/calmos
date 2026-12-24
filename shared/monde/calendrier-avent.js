const ADVF = [
  0, 0, 10, 15, 0, 10, 15, 0, 20, 15, 25, 15, 0, 20, 20, 30, 20, 20, 25, 0, 30, 30, 25, 30, 50, 0, 20, 20,
  25, 25, 30, 0,
];
const ADVS = { 19: "deco", 25: "fish", 31: "fw" };
const ADVI = { neige: "⛄", air: "🏒", rico: "🪨", canal: "⛵", dem: "🏠", deco: "🎄", fish: "🐟", fw: "🎆", tuque: "🎅" };
function advY() {
  const e = new Date();
  return 0 === e.getMonth() ? e.getFullYear() - 1 : e.getFullYear();
}
function advOn() {
  if (UNL()) return !0;
  const e = new Date(),
    t = e.getMonth();
  return 11 === t || (0 === t && e.getDate() <= 1);
}
function advOk(d) {
  if (ADVS[d] && !advSame(d)) {
    const e = new Date();
    return !!advOn() && (11 !== e.getMonth() || e.getDate() >= d);
  }
  return advSame(d);
}
function advPast(d) {
  if (UNL()) return !1;
  const e = new Date(),
    t = e.getMonth(),
    a = e.getDate();
  return 11 === t
    ? a > d && !ADVS[d]
    : 0 === t && !ADVS[d] && !(31 === d && 1 === a) && d <= 31;
}
function advSame(d) {
  if (UNL()) return !0;
  const e = new Date(),
    t = e.getMonth(),
    a = e.getDate();
  return (
    (11 === t && (a === d || (a === d + 1 && (19 === d || 25 === d)))) || (31 === d && 0 === t && 1 === a)
  );
}
function advRw(d) {
  const t = ADVS[d] || "fl";
  let n = ADVF[d];
  if (("air" === t && 2026 !== advY()) || ("dem" === t && !1)) return { t: "fl", n: 40, ic: "🫧" };
  /* 24 : la tuque du Zeni (demandé, déc. 2026) ; 50 bulles s'il l'a déjà achetée une année d'avant */
  if (24 === d && (advSt().d[24] || !ZJ.gagnes().includes("tuque"))) return { t: "tuque", n: 0, ic: ADVI.tuque };
  return { t: t, n: n, ic: ADVI[t] || "🫧" };
}
function advSt() {
  return st.get("adv:" + advY(), { d: {} });
}
function advWait() {
  const A = advSt();
  for (let d = 1; d <= 31; d++) if (advOk(d) && !A.d[d]) return !0;
  return !1;
}
function advBtn() {
  const w = advWait();
  return `<button class="xmfl adv${w ? " wait" : ""}" data-a="adv" aria-label="Calendrier de l’avent${w ? " : un cadeau t’attend" : ""}"><svg class="advgf" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="58" rx="20" ry="3.5" fill="rgba(0,0,0,.28)"/><rect x="10" y="29" width="44" height="28" rx="3.5" fill="#d8283a"/><rect x="10" y="29" width="44" height="6" fill="rgba(0,0,0,.14)"/><rect x="28" y="29" width="8" height="28" fill="#ffd25a"/><g class="advlid"><rect x="6" y="20" width="52" height="11" rx="3.5" fill="#ee4a58"/><rect x="28" y="20" width="8" height="11" fill="#ffe08a"/><path d="M32 20C24 6 11 10 20 20Z" fill="#ffd25a"/><path d="M32 20C40 6 53 10 44 20Z" fill="#ffc23a"/><circle cx="32" cy="19" r="3.6" fill="#ffe9a0"/></g><g class="advsp" fill="#fff6c8"><path class="s1" d="M8 10l1.3 3 3 1.3-3 1.3L8 18.6 6.7 15.6 3.7 14.3l3-1.3z"/><path class="s2" d="M56 6l1.1 2.6 2.6 1.1-2.6 1.1L56 13.4l-1.1-2.6-2.6-1.1 2.6-1.1z"/><path class="s3" d="M58 36l1 2.2 2.2 1-2.2 1L58 42.4l-1-2.2-2.2-1 2.2-1z"/></g></svg><span class="advl">Calendrier</span>${w ? '<i class="advbd" aria-hidden="true">!</i>' : ""}</button>`;
}
function advScreen() {
  ((cur = null), (origin = "day"), nv("daily"));
  const A = advSt(),
    k = Object.keys(A.d).length,
    D = [];
  for (let d = 1; d <= 31; d++) {
    const o = !!A.d[d],
      r = advOk(d),
      w = ADVS[d],
      g = advRw(d),
      ms = !o && !r && advPast(d);
    D.push(
      `<button class="advd${o ? " o" : r ? " rd" : ms ? " ms" : " lk"}${w ? " sp" : ""}" data-a="advD" data-v="${d}" aria-label="Jour ${d}${o ? ", ouvert" : r ? ", à ouvrir" : ms ? ", manqué" : ", pas encore disponible"}"><b>${d}</b><i aria-hidden="true">${o ? g.ic : ms ? "✖" : w ? ADVI[w] : r ? "🎁" : "🔒"}</i></button>`,
    );
  }
  ((app.innerHTML = `<div class="top stk">${bk("day")}<div class="chip">🫧 ${FLX()}</div></div><section class="glass story"><h2>Calendrier de l’avent</h2><p>Un cadeau chaque jour du 1<sup>${"fr" === Langue.code ? "er" : ""}</sup> au 31 décembre. Ouvre chaque case le jour même : un jour manqué est perdu (les cases du 19, 25 et 31 restent ouvrables le lendemain). ${k} / 31 ouverts.</p></section><div class="advg">${D.join("")}</div>${A.d[31] || (UNL() && A.d[31]) ? '<button class="btn" style="margin-top:16px" data-a="advFw">🎆 Revoir les feux d’artifice</button>' : ""}`),
    window.scrollTo(0, 0));
}
function advModal(h) {
  const e = document.getElementById("advm");
  e && e.remove();
  const t = document.createElement("div");
  ((t.id = "advm"),
    t.setAttribute("role", "dialog"),
    t.setAttribute("aria-modal", "true"),
    (t.innerHTML = `<div class="advb">${h}<button class="btn" data-a="advX">Super !</button></div>`),
    document.body.appendChild(t));
  try {
    (sfx(660, 0.12),
      setTimeout(() => sfx(880, 0.12), 130),
      setTimeout(() => sfx(1175, 0.25), 260),
      vib([15, 30, 15]),
      confetti(t.querySelector(".advi")));
  } catch (e) {}
}
function advDo(d) {
  const A = advSt(),
    g = advRw(d),
    dt = g.t;
  if (A.d[d]) {
    let m = "Jour " + d + " · ";
    return gToast(
      m +
        ("fl" === dt
          ? "+" + g.n + " bulles"
          : {
              neige: "Boule de neige",
              air: "Air hockey",
              rico: "Ricochets",
              canal: "Bouchons au ponton",
              dem: "Déménagement",
              deco: "Couronne de Noël",
              fish: "Poisson boule de Noël",
              tuque: "Tuque pour ton Zeni",
              fw: "Feux d’artifice + décor lumineux",
            }[dt]),
    );
  }
  if (!advOk(d))
    return gToast(
      advPast(d) ? "Jour manqué : il fallait l’ouvrir le jour même" : "Disponible le " + d + " décembre",
    );
  let n = g.n,
    ic = g.ic,
    ti,
    tx = "",
    go = "";
  if ("fl" === dt) ti = "+" + n + " bulles";
  else if ("air" === dt)
    ((ti = "Nouveau jeu : Air hockey"),
      (tx = "La table de air hockey est ouverte dans tes jeux."),
      (go = '<button class="btn alt" data-a="advGo" data-v="airhockey">Y jouer</button>'));
  else if ("neige" === dt)
    ((ti = "Nouveau jeu : Boule de neige"),
      (tx = "La bataille de boules de neige est ouverte dans tes jeux."),
      (go = '<button class="btn alt" data-a="advGo" data-v="neige">Y jouer</button>'));
  else if ("rico" === dt)
    ((ti = "Nouveau jeu : Ricochets"),
      (tx = "Fais ricocher des pierres sur l’eau : le jeu est ouvert dans tes jeux."),
      (go = '<button class="btn alt" data-a="advGo" data-v="ricochets">Y jouer</button>'));
  else if ("canal" === dt)
    ((ti = "Nouveau jeu : Bouchons au ponton"),
      (tx = "Les bateaux du canal t’attendent dans tes jeux."),
      (go = '<button class="btn alt" data-a="advGo" data-v="canal">Y jouer</button>'));
  else if ("dem" === dt) {
    if (advOk(d)) {
      const e = st.get("g:unl", []);
      (e.includes("demenage") || (e.push("demenage"), st.set("g:unl", e)),
        (ti = "Nouveau jeu : Déménagement"),
        (tx = "Ouvert tout de suite, parce que tu es là le jour même !"),
        (go = '<button class="btn alt" data-a="advGo" data-v="demenage">Y jouer</button>'));
    } else
      ((ti = "Déménagement"),
        (tx = "Tu as raté le jour même : Déménagement s’ouvrira à l’étape 80 de l’histoire."));
  } else if ("deco" === dt) {
    const e = aqRead();
    (void 0 === e.d.xcouronne && ((e.d.xcouronne = 1), aqSave(e)),
      (ti = "Décoration de Noël"),
      (tx = "La Couronne de Noël rejoint ton aquarium (boutique, onglet décors)."));
  } else if ("fish" === dt) {
    const e = aqRead();
    (e.f.boule ||
      ((e.f.boule = { t: Date.now() - HR, on: aqOn(e).length < aqMaxF() ? 1 : 0, n: aqRnd(e) }), aqSave(e)),
      (ti = "Poisson boule de Noël"),
      (tx = "Un poisson spécial rejoint ton aquarium !"));
  } else if ("tuque" === dt) {
    ZJ.donner("tuque");
    ((ti = "Une tuque pour ton Zeni !"),
      (tx = "Elle t’attend Chez Zeni, avec ses chapeaux."),
      (go = '<button class="btn alt" data-a="advZeni">Habiller mon Zeni</button>'));
  } else if ("fw" === dt) {
    const e = aqRead();
    (void 0 === e.d.xfeu && ((e.d.xfeu = 1), aqSave(e)),
      (ti = "Feux d’artifice !"),
      (tx =
        "Le ciel s’illumine pour la nouvelle année. Une lumière d’artifice rejoint ton aquarium (boutique, décors)."));
  }
  (n && ((fl += n), st.set("fl", fl)),
    (A.d[d] = 1),
    st.set("adv:" + advY(), A),
    advGift(d, () => {
      (advModal(
        `<small>Jour ${d}</small><div class="advi">${ic}</div><h2>${ti}</h2>${tx ? "<p>" + tx + "</p>" : ""}${go}`,
      ),
        "fw" === dt && setTimeout(advFw, 900));
    }));
}
/* Petite animation d’ouverture du cadeau (secousses, couvercle qui saute, étincelles), puis la récompense */
function advGift(d, cb) {
  if (!document.getElementById("advgcss")) {
    const s = document.createElement("style");
    s.id = "advgcss";
    s.textContent = `#advg{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(6,10,30,.55);backdrop-filter:blur(3px);animation:advgIn .25s ease-out}
#advg.out{animation:advgOut .35s ease-in forwards}
#advg .gb{position:relative;width:132px;height:120px;animation:advgShk .6s ease-in-out 2}
#advg .bx{position:absolute;left:8px;right:8px;bottom:0;height:84px;border-radius:10px;background:linear-gradient(160deg,#e8414c,#a81e2a);box-shadow:0 14px 30px rgba(0,0,0,.4)}
#advg .bx::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:20px;margin-left:-10px;background:#ffd24a}
#advg .ld{position:absolute;left:0;right:0;top:12px;height:30px;border-radius:9px;background:linear-gradient(160deg,#f2545e,#b8202c);box-shadow:0 6px 12px rgba(0,0,0,.3);animation:advgLid .5s cubic-bezier(.3,1.6,.5,1) 1.2s forwards}
#advg .ld::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:20px;margin-left:-10px;background:#ffd24a}
#advg .ld::after{content:"";position:absolute;left:50%;top:-24px;width:52px;height:28px;margin-left:-26px;background:radial-gradient(ellipse at 25% 70%,#ffd24a 0 34%,transparent 36%),radial-gradient(ellipse at 75% 70%,#ffd24a 0 34%,transparent 36%)}
#advg .d{position:absolute;left:0;right:0;bottom:24px;text-align:center;font:800 26px/1 Fraunces,Georgia,serif;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.4);z-index:1}
#advg .lt{position:absolute;left:50%;top:40%;width:10px;height:10px;margin:-5px;border-radius:50%;opacity:0;animation:advgSp .9s ease-out 1.3s forwards}
#advg .gl{position:absolute;left:50%;top:38%;width:220px;height:220px;margin:-110px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,236,160,.9),transparent);opacity:0;transform:scale(.2);animation:advgGl .8s ease-out 1.25s forwards}
@keyframes advgIn{from{opacity:0}}@keyframes advgOut{to{opacity:0}}
@keyframes advgShk{0%,100%{transform:rotate(0)}20%{transform:rotate(-8deg)}40%{transform:rotate(7deg)}60%{transform:rotate(-5deg)}80%{transform:rotate(4deg)}}
@keyframes advgLid{to{transform:translate(18px,-120px) rotate(28deg);opacity:0}}
@keyframes advgSp{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(.4)}}
@keyframes advgGl{60%{opacity:1}100%{opacity:0;transform:scale(1.4)}}
@media (prefers-reduced-motion:reduce){#advg *{animation-duration:.01s!important;animation-delay:0s!important}}`;
    document.head.appendChild(s);
  }
  const o = document.createElement("div"),
    C = ["#ff4d4d", "#ffd24a", "#3ddc84", "#5ab8ff", "#ff8ad8", "#ffffff"];
  o.id = "advg";
  o.setAttribute("aria-hidden", "true");
  o.innerHTML = `<div class="gb"><i class="gl"></i>${Array.from({ length: 18 }, (e, i) => {
    const a = (i / 18) * 6.283;
    return `<i class="lt" style="background:${C[i % 6]};--x:${(Math.cos(a) * (80 + 40 * Math.random())).toFixed(0)}px;--y:${(Math.sin(a) * (80 + 40 * Math.random()) - 30).toFixed(0)}px"></i>`;
  }).join("")}<div class="bx"></div><div class="ld"></div><div class="d">${d}</div></div>`;
  document.body.appendChild(o);
  let fin = !1;
  const end = () => {
    if (fin) return;
    fin = !0;
    o.classList.add("out");
    setTimeout(() => o.remove(), 350);
    cb();
  };
  try {
    [0, 300, 600].forEach((t) => setTimeout(() => sfx(330 + t / 3, 0.12), t));
    setTimeout(() => [784, 988, 1175].forEach((f, i) => setTimeout(() => sfx(f, 0.5), 90 * i)), 1250);
    vib && setTimeout(() => vib([20, 30, 40]), 1250);
  } catch (e) {}
  o.addEventListener("pointerdown", end);
  setTimeout(end, 2100);
}
function advFw() {
  if (document.getElementById("advfw")) return;
  const c = document.createElement("canvas");
  ((c.id = "advfw"), document.body.appendChild(c));
  const r = Math.min(2, devicePixelRatio || 1),
    W = (c.width = innerWidth * r),
    H = (c.height = innerHeight * r),
    x = c.getContext("2d"),
    P = [],
    col = ["255,90,90", "255,214,90", "110,230,150", "110,190,255", "255,130,220", "255,255,255"];
  let t0 = performance.now(),
    nx = 0,
    run = !0;
  const cl = () => {
    ((run = !1), c.remove());
  };
  (c.addEventListener("pointerdown", cl), (x.fillStyle = "#05081c"), x.fillRect(0, 0, W, H));
  const L = (n) => {
    if (!run) return;
    const dt = Math.min(0.05, (n - (L.p || n)) / 1e3);
    L.p = n;
    const e = n - t0;
    if (e < 9e3 && n > nx) {
      nx = n + 350 + 500 * Math.random();
      const cx = W * (0.15 + 0.7 * Math.random()),
        cy = H * (0.12 + 0.4 * Math.random()),
        k = col[(Math.random() * col.length) | 0],
        m = (50 + Math.random() * 40) | 0;
      for (let i = 0; i < m; i++) {
        const a = (6.283 * i) / m,
          s = (60 + 120 * Math.random()) * r;
        P.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, k: k });
      }
      try {
        sfx(180 + 120 * Math.random(), 0.15);
      } catch (e) {}
    }
    ((x.fillStyle = "rgba(5,8,28,.2)"), x.fillRect(0, 0, W, H));
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      ((p.vy += 70 * r * dt),
        (p.vx *= 0.992),
        (p.x += p.vx * dt),
        (p.y += p.vy * dt),
        (p.l -= 0.45 * dt),
        p.l <= 0
          ? P.splice(i, 1)
          : ((x.fillStyle = "rgba(" + p.k + "," + p.l.toFixed(2) + ")"),
            x.beginPath(),
            x.arc(p.x, p.y, 2.2 * r * p.l + 0.4, 0, 6.283),
            x.fill()));
    }
    if (e > 9500 && !P.length) return cl();
    requestAnimationFrame(L);
  };
  requestAnimationFrame(L);
}
setTimeout(
  () =>
    Object.assign(act, {
      adv: () => advScreen(),
      advD: (e) => advDo(+e),
      advX: () => {
        const e = document.getElementById("advm");
        (e && e.remove(), $(".advg") && advScreen());
      },
      advGo: (e) => {
        const t = document.getElementById("advm");
        (t && t.remove(), act.open(e));
      },
      advZeni: () => {
        act.advX();
        ZJE.ouvrir({ on: "a" });
      },
      advFw: () => advFw(),
    }),
  0,
);
setTimeout(() => {
  try {
    const f = (e) =>
      '<defs><radialGradient id="XbLB" cx="0.36" cy="0.3" r="0.85"><stop offset="0" stop-color="#ff9a9a"/><stop offset="0.5" stop-color="#e8434f"/><stop offset="1" stop-color="#7a1424"/></radialGradient><linearGradient id="XbLT" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#e0a030"/></linearGradient><clipPath id="XbLK"><ellipse cx="54" cy="28" rx="25" ry="20"/></clipPath></defs><g class="zvW tDart"><g class="zvTail" style="animation-duration:1s;transform-origin:100% 50%"><path d="M31 25C22 17 13 14 6 11C10 21 10 35 6 45C13 42 22 38 31 31Z" fill="url(#XbLT)" stroke="#b8741a" stroke-width=".8" stroke-linejoin="round"/><path d="M30 28C22 28 14 28 8 28M29 26C22 22 15 18 9 15M29 30C22 34 15 38 9 41" stroke="#fff6d0" stroke-width=".7" opacity=".7" fill="none"/></g><g class="zvRip" style="animation-duration:1.8s;transform-origin:50% 0"><path d="M44 44C48 52 58 53 66 48C60 46 56 44 52 42Z" fill="url(#XbLT)" stroke="#b8741a" stroke-width=".7" stroke-linejoin="round"/></g><ellipse cx="54" cy="28" rx="25" ry="20" fill="url(#XbLB)"/><g clip-path="url(#XbLK)"><path d="M38 6C32 18 32 38 38 50" stroke="url(#XbLT)" stroke-width="3.4" fill="none"/><path d="M70 6C76 18 76 38 70 50" stroke="url(#XbLT)" stroke-width="3.4" fill="none"/><path d="M29 22C45 26 63 26 79 22M29 34C45 38 63 38 79 34" stroke="#ffe9a0" stroke-width="1.2" fill="none" opacity=".8"/><g fill="#fff" opacity=".9"><circle cx="46" cy="30" r="1.3"/><circle cx="56" cy="36" r="1.1"/><circle cx="62" cy="28" r="1.3"/><circle cx="50" cy="40" r="1"/><circle cx="44" cy="22" r="1"/></g><ellipse cx="45" cy="17" rx="8" ry="4" transform="rotate(-24 45 17)" fill="#fff" opacity=".38"/></g><rect x="49.5" y="4.6" width="9" height="5.4" rx="1.3" fill="url(#XbLT)" stroke="#b8741a" stroke-width=".6"/><path d="M52 4.8C52 -.4 56 -.4 56 4.8" stroke="#e0a030" stroke-width="1.5" fill="none" stroke-linecap="round"/><path class="dqTw" style="animation-delay:.5s" d="M66 9l1 2.4 2.5.3-1.9 1.7.5 2.5-2.1-1.3-2.1 1.3.5-2.5-1.9-1.7 2.5-.3z" fill="#fff7c8"/>' +
      eyeS(68, 24, 3.9) +
      '<path d="M76.4 31Q78.6 32.6 80.4 30.6" stroke="#5a0e1c" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>';
    FSH.zv_boule = f;
    FISH.push({
      id: "boule",
      n: "Poisson boule de Noël",
      p: 0,
      sh: "zv_boule",
      b: "#e8434f",
      f: "#ffe9a0",
      sz: 1.15,
      ev: 1,
      ad: 25,
    });
    AQMO.zv_boule = [80, 28];
    setTimeout(
      () =>
        DECO.forEach((d) => {
          d.fix || d.id === "guirlande" || d.__s || ((d.w = +(1.4 * d.w).toFixed(1)), (d.__s = 1));
        }),
      0,
    );
    (DECO.push({
      id: "xfeu",
      g: "xmas",
      k: "float",
      ad: 31,
      n: "Lumière d’artifice",
      p: 0,
      x: 62,
      w: 16,
      b: 62,
      svg: '<defs><radialGradient id="DxfG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6c8" stop-opacity=".9"/><stop offset=".5" stop-color="#ffb84a" stop-opacity=".35"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient></defs><circle class="dqGlow" cx="50" cy="58" r="42" fill="url(#DxfG)"/><path d="M50.0 49.0L50.0 28.0" stroke="#ff5a5a" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:0.00s" cx="50.0" cy="23.0" r="2.3" fill="#ff5a5a"/><path d="M53.4 49.7L58.4 37.7" stroke="#ffd25a" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:0.15s" cx="60.7" cy="32.1" r="2.3" fill="#ffd25a"/><path d="M56.4 51.6L71.2 36.8" stroke="#6ae89a" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:0.30s" cx="74.7" cy="33.3" r="2.3" fill="#6ae89a"/><path d="M58.3 54.6L70.3 49.6" stroke="#6ab8ff" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:0.45s" cx="75.9" cy="47.3" r="2.3" fill="#6ab8ff"/><path d="M59.0 58.0L80.0 58.0" stroke="#ff8ad8" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:0.60s" cx="85.0" cy="58.0" r="2.3" fill="#ff8ad8"/><path d="M58.3 61.4L70.3 66.4" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:0.75s" cx="75.9" cy="68.7" r="2.3" fill="#ffffff"/><path d="M56.4 64.4L71.2 79.2" stroke="#ff5a5a" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:0.90s" cx="74.7" cy="82.7" r="2.3" fill="#ff5a5a"/><path d="M53.4 66.3L58.4 78.3" stroke="#ffd25a" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:1.05s" cx="60.7" cy="83.9" r="2.3" fill="#ffd25a"/><path d="M50.0 67.0L50.0 88.0" stroke="#6ae89a" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:1.20s" cx="50.0" cy="93.0" r="2.3" fill="#6ae89a"/><path d="M46.6 66.3L41.6 78.3" stroke="#6ab8ff" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:1.35s" cx="39.3" cy="83.9" r="2.3" fill="#6ab8ff"/><path d="M43.6 64.4L28.8 79.2" stroke="#ff8ad8" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:1.50s" cx="25.3" cy="82.7" r="2.3" fill="#ff8ad8"/><path d="M41.7 61.4L29.7 66.4" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:1.65s" cx="24.1" cy="68.7" r="2.3" fill="#ffffff"/><path d="M41.0 58.0L20.0 58.0" stroke="#ff5a5a" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:1.80s" cx="15.0" cy="58.0" r="2.3" fill="#ff5a5a"/><path d="M41.7 54.6L29.7 49.6" stroke="#ffd25a" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:1.95s" cx="24.1" cy="47.3" r="2.3" fill="#ffd25a"/><path d="M43.6 51.6L28.8 36.8" stroke="#6ae89a" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:2.10s" cx="25.3" cy="33.3" r="2.3" fill="#6ae89a"/><path d="M46.6 49.7L41.6 37.7" stroke="#6ab8ff" stroke-width="2.4" stroke-linecap="round" opacity=".92"/><circle class="dqTw" style="animation-delay:2.25s" cx="39.3" cy="32.1" r="2.3" fill="#6ab8ff"/><circle cx="50" cy="58" r="6.2" fill="#fffbe0"/>',
    }),
      DECO.push({
        id: "xcouronne",
        g: "xmas",
        ad: 19,
        n: "Couronne de Noël",
        p: 0,
        x: 20,
        w: 14,
        svg: '<path d="M32 100L44 62M68 100L56 62" stroke="#7a5230" stroke-width="3.4" stroke-linecap="round"/><circle cx="50" cy="42" r="26" fill="none" stroke="#17603a" stroke-width="11"/><ellipse cx="76.0" cy="42.0" rx="6.4" ry="2.8" transform="rotate(76 76.0 42.0)" fill="#1f7a46"/><ellipse cx="74.9" cy="49.3" rx="6.4" ry="2.8" transform="rotate(120 74.9 49.3)" fill="#3aa860"/><ellipse cx="71.9" cy="56.1" rx="6.4" ry="2.8" transform="rotate(109 71.9 56.1)" fill="#1f7a46"/><ellipse cx="67.0" cy="61.6" rx="6.4" ry="2.8" transform="rotate(153 67.0 61.6)" fill="#3aa860"/><ellipse cx="60.8" cy="65.7" rx="6.4" ry="2.8" transform="rotate(141 60.8 65.7)" fill="#1f7a46"/><ellipse cx="53.7" cy="67.7" rx="6.4" ry="2.8" transform="rotate(186 53.7 67.7)" fill="#3aa860"/><ellipse cx="46.3" cy="67.7" rx="6.4" ry="2.8" transform="rotate(174 46.3 67.7)" fill="#1f7a46"/><ellipse cx="39.2" cy="65.7" rx="6.4" ry="2.8" transform="rotate(219 39.2 65.7)" fill="#3aa860"/><ellipse cx="33.0" cy="61.6" rx="6.4" ry="2.8" transform="rotate(207 33.0 61.6)" fill="#1f7a46"/><ellipse cx="28.1" cy="56.1" rx="6.4" ry="2.8" transform="rotate(251 28.1 56.1)" fill="#3aa860"/><ellipse cx="25.1" cy="49.3" rx="6.4" ry="2.8" transform="rotate(240 25.1 49.3)" fill="#1f7a46"/><ellipse cx="24.0" cy="42.0" rx="6.4" ry="2.8" transform="rotate(284 24.0 42.0)" fill="#3aa860"/><ellipse cx="25.1" cy="34.7" rx="6.4" ry="2.8" transform="rotate(272 25.1 34.7)" fill="#1f7a46"/><ellipse cx="28.1" cy="27.9" rx="6.4" ry="2.8" transform="rotate(317 28.1 27.9)" fill="#3aa860"/><ellipse cx="33.0" cy="22.4" rx="6.4" ry="2.8" transform="rotate(305 33.0 22.4)" fill="#1f7a46"/><ellipse cx="39.2" cy="18.3" rx="6.4" ry="2.8" transform="rotate(349 39.2 18.3)" fill="#3aa860"/><ellipse cx="46.3" cy="16.3" rx="6.4" ry="2.8" transform="rotate(338 46.3 16.3)" fill="#1f7a46"/><ellipse cx="53.7" cy="16.3" rx="6.4" ry="2.8" transform="rotate(382 53.7 16.3)" fill="#3aa860"/><ellipse cx="60.8" cy="18.3" rx="6.4" ry="2.8" transform="rotate(371 60.8 18.3)" fill="#1f7a46"/><ellipse cx="67.0" cy="22.4" rx="6.4" ry="2.8" transform="rotate(415 67.0 22.4)" fill="#3aa860"/><ellipse cx="71.9" cy="27.9" rx="6.4" ry="2.8" transform="rotate(403 71.9 27.9)" fill="#1f7a46"/><ellipse cx="74.9" cy="34.7" rx="6.4" ry="2.8" transform="rotate(448 74.9 34.7)" fill="#3aa860"/><circle cx="74.8" cy="49.7" r="2.3" fill="#e8283a"/><circle cx="59.5" cy="66.2" r="2.3" fill="#e8283a"/><circle cx="37.0" cy="64.5" r="2.3" fill="#e8283a"/><circle cx="24.3" cy="45.9" r="2.3" fill="#e8283a"/><circle cx="31.0" cy="24.3" r="2.3" fill="#e8283a"/><circle cx="52.0" cy="16.1" r="2.3" fill="#e8283a"/><circle cx="71.5" cy="27.4" r="2.3" fill="#e8283a"/><circle class="dqTw" style="animation-delay:0.00s" cx="75.5" cy="47.2" r="1.7" fill="#fff6a8"/><circle class="dqTw" style="animation-delay:0.25s" cx="64.4" cy="63.7" r="1.7" fill="#ffb0b0"/><circle class="dqTw" style="animation-delay:0.50s" cx="44.8" cy="67.5" r="1.7" fill="#b8f0ff"/><circle class="dqTw" style="animation-delay:0.75s" cx="28.3" cy="56.4" r="1.7" fill="#fff6a8"/><circle class="dqTw" style="animation-delay:1.00s" cx="24.5" cy="36.8" r="1.7" fill="#fff6a8"/><circle class="dqTw" style="animation-delay:1.25s" cx="35.6" cy="20.3" r="1.7" fill="#ffb0b0"/><circle class="dqTw" style="animation-delay:1.50s" cx="55.2" cy="16.5" r="1.7" fill="#b8f0ff"/><circle class="dqTw" style="animation-delay:1.75s" cx="71.7" cy="27.6" r="1.7" fill="#fff6a8"/><path d="M50 68C38 58 33 70 43 75C47 76.4 49.5 73 50 68ZM50 68C62 58 67 70 57 75C53 76.4 50.5 73 50 68Z" fill="#d8283a"/><path d="M48 70L42 84M52 70L58 84" stroke="#b81e2e" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="69" r="3.2" fill="#f04a58"/>',
      }));
  } catch (e) {}
}, 0);
