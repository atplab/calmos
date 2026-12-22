function prPages() {
  const R = (x, k) => x.replace(/id="(\w+)"/g, `id="p$1${k}"`).replace(/url\(#(\w+)\)/g, `url(#p$1${k})`),
    Z = (k, x, y, c, body) => `<g transform="translate(${x} ${y}) scale(${c})">${R(body, k)}</g>`,
    r = rng(808),
    stars = (n, y1) =>
      Array.from(
        { length: n },
        (_, i) =>
          `<circle cx="${(300 * r()).toFixed(0)}" cy="${(y1 * r()).toFixed(0)}" r="${(0.6 + 1.1 * r()).toFixed(1)}" fill="#fff" class="prtw" style="animation-delay:-${(4 * r()).toFixed(1)}s"/>`,
      ).join(""),
    sky = (k, a, b, c) =>
      `<defs><linearGradient id="ps${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".62" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><radialGradient id="pm${k}"><stop offset="0" stop-color="#fff7dc" stop-opacity=".55"/><stop offset="1" stop-color="#fff7dc" stop-opacity="0"/></radialGradient><radialGradient id="pp${k}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d8b4cf"/></radialGradient></defs><rect width="300" height="210" fill="url(#ps${k})"/>`,
    moon = (k, x, y, q) =>
      `<circle cx="${x}" cy="${y}" r="${2.6 * q}" fill="url(#pm${k})"/><circle cx="${x}" cy="${y}" r="${q}" fill="#fff7dc"/><circle cx="${x - q * 0.3}" cy="${y - q * 0.2}" r="${q * 0.2}" fill="#eadfb8" opacity=".6"/><circle cx="${x + q * 0.35}" cy="${y + q * 0.3}" r="${q * 0.15}" fill="#eadfb8" opacity=".6"/>`,
    wave = (y, c, op, d) =>
      `<path class="prw" style="animation-duration:${d}s" d="M-40 ${y}Q-10 ${y - 5} 20 ${y}T80 ${y}T140 ${y}T200 ${y}T260 ${y}T320 ${y}V215H-40Z" fill="${c}" opacity="${op}"/>`,
    rocks = `<ellipse cx="30" cy="190" rx="52" ry="26" fill="#1a3350"/><ellipse cx="270" cy="188" rx="56" ry="28" fill="#1a3350"/><ellipse cx="28" cy="180" rx="38" ry="16" fill="#27496a"/><ellipse cx="274" cy="178" rx="40" ry="17" fill="#27496a"/>`,
    pool = (k) =>
      `<defs><linearGradient id="pw${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb0cc"/><stop offset="1" stop-color="#1d5f8c"/></linearGradient></defs>${rocks}<ellipse cx="150" cy="168" rx="130" ry="40" fill="url(#pw${k})"/><ellipse cx="150" cy="160" rx="104" ry="26" fill="#fff" opacity=".07"/>`,
    bub = (x, k) =>
      `<g class="qrise" style="animation-duration:${6 + k}s;animation-delay:-${2 * k}s"><circle cx="${x}" cy="196" r="${2 + (k % 3)}" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".4"/></g>`,
    zd = GUYSVG.slice(0, GUYSVG.indexOf("</defs>") + 7),
    zy = GUYSVG.slice(GUYSVG.indexOf('<g class="gy">')),
    EY =
      '<path d="M-9.2 -23q3.4 3.2 6.8 0M2.4 -23q3.4 3.2 6.8 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-2.8 -16.4q2.8 2.6 5.6 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
    E1 =
      '<ellipse cx="-9.2" cy="-22.4" rx="3.8" ry="4.6" fill="#fff" stroke="#8a7fd0" stroke-width=".9"/><ellipse cx="-2.4" cy="-22.6" rx="3.1" ry="4.4" fill="#fff" stroke="#8a7fd0" stroke-width=".9"/><g class="prlk"><circle cx="-10.2" cy="-22.4" r="2.5" fill="#6a5fc8"/><circle cx="-3.4" cy="-22.6" r="2.3" fill="#6a5fc8"/><circle cx="-10.2" cy="-22.4" r="1.2" fill="#2a2460"/><circle cx="-3.4" cy="-22.6" r="1.1" fill="#2a2460"/><circle cx="-10.9" cy="-23.2" r=".7" fill="#fff"/><circle cx="-4" cy="-23.4" r=".6" fill="#fff"/></g><ellipse cx="-7.4" cy="-14.6" rx="1.8" ry="2.4" fill="#7a6cc0"/>',
    E2 =
      '<ellipse cx="-5.6" cy="-22.6" rx="3.6" ry="4.2" fill="#4a4290"/><ellipse cx="5.6" cy="-22.6" rx="3.6" ry="4.2" fill="#4a4290"/><circle cx="-4.6" cy="-24" r="1.5" fill="#fff"/><circle cx="6.6" cy="-24" r="1.5" fill="#fff"/><circle cx="-6.8" cy="-21.4" r=".8" fill="#fff"/><circle cx="4.4" cy="-21.4" r=".8" fill="#fff"/><path d="M-3.2 -16q3.2 3.8 6.4 0" stroke="#7a6cc0" stroke-width="1.5" fill="#7a6cc0" fill-opacity=".35" stroke-linecap="round"/>',
    FR =
      '<circle cx="11.8" cy="-18.4" r="1.1"/><circle cx="9.6" cy="-16" r="1.1"/><circle cx="12.6" cy="-15.2" r=".9"/>',
    zn = (k, m) =>
      ZJ.h(R(
        zd +
          (m
            ? zy.replace(EY, E2)
            : `<g transform="translate(-1 0) scale(.88 1)">${zy.replace(EY, E1).replace(FR, "")}</g>`),
        k,
      )),
    P = [
      {
        a:
          sky(1, "#08183c", "#173f78", "#2c7ea4") +
          stars(26, 110) +
          moon(1, 236, 46, 17) +
          `<path d="M0 160Q40 154 90 160T200 160T300 158V210H0Z" fill="#0f3764"/><ellipse cx="236" cy="172" rx="22" ry="3" fill="#fff7dc" opacity=".35"/><ellipse cx="236" cy="182" rx="12" ry="2.4" fill="#fff7dc" opacity=".25"/>` +
          wave(172, "#16508a", 0.7, 9) +
          `<g class="prsh" style="transform-origin:0 0"><g transform="translate(40 14)"><path d="M0 0L-74 -50" stroke="#fff6c2" stroke-opacity=".7" stroke-width="3.4" stroke-linecap="round"/><circle r="12" fill="#fff6c2" opacity=".28"/><polygon points="${sStar(0, 0, 8, 3.6)}" fill="#fff6c2" stroke="#ffe27a" stroke-width="1.4" stroke-linejoin="round"/></g></g>`,
        t: "Une nuit, une étoile filante a traversé le ciel…",
      },
      {
        a:
          sky(2, "#0a1d44", "#1a4a80", "#2e82a6") +
          stars(14, 90) +
          moon(2, 70, 44, 20) +
          pool(2) +
          `<ellipse cx="150" cy="166" rx="10" ry="3" fill="#fff6c2" class="prgl"/>` +
          [0, 1, 2]
            .map(
              (i) =>
                `<ellipse class="prrip" style="animation-delay:${4.1 + 0.7 * i}s" cx="150" cy="166" rx="40" ry="11" fill="none" stroke="#fff" stroke-width="1.6"/>`,
            )
            .join("") +
          `<g class="prfall"><g transform="translate(150 6)"><path d="M0 0L0 -52" stroke="#fff6c2" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/><circle r="12" fill="#fff6c2" opacity=".3"/><polygon points="${sStar(0, 0, 9, 4)}" fill="#fff6c2" stroke="#ffe27a" stroke-width="1.4" stroke-linejoin="round"/></g></g>` +
          [
            [132, 160],
            [168, 163],
            [120, 167],
            [182, 168],
            [150, 172],
          ]
            .map(
              ([x, y], i) =>
                `<circle class="prfoam" style="animation-delay:${4.1 + 0.15 * i}s" cx="${x}" cy="${y}" r="${1.2 + (i % 2)}" fill="#e8f4ff"/>`,
            )
            .join("") +
          `<g transform="translate(262 163) scale(.8)"><g class="prhop">${zn(2, 0)}</g></g>`,
        t: "…et a plongé dans un bassin de marée éclairé par la lune, laissant derrière elle une traînée d’écume argentée.",
      },
      {
        a:
          sky(3, "#3aa7c4", "#1f6fa0", "#0e3a6e") +
          [40, 120, 200, 260]
            .map(
              (x, i) =>
                `<path class="qray" style="animation-delay:-${2 * i}s" d="M${x} 0L${x + 34} 0L${x + 8} 210L${x - 40} 210Z" fill="#fff" opacity=".07"/>`,
            )
            .join("") +
          `<ellipse cx="150" cy="212" rx="200" ry="34" fill="#d9c294"/><ellipse cx="150" cy="208" rx="176" ry="24" fill="#ead6ac"/><defs><radialGradient id="pst3" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff6c2"/><stop offset="1" stop-color="#ffc83d"/></radialGradient></defs><circle class="qglow" cx="150" cy="140" r="86" fill="url(#pm3)"/><ellipse cx="150" cy="184" rx="52" ry="7" fill="#b89d6c" opacity=".5"/><polygon points="${sStar(150, 142, 46, 21)}" fill="url(#pst3)" stroke="#ffc83d" stroke-width="6" stroke-linejoin="round"/><ellipse cx="136" cy="126" rx="10" ry="4.6" fill="#fff" opacity=".5" transform="rotate(-30 136 126)"/>` +
          [
            [34, 198],
            [58, 204],
            [246, 202],
            [272, 198],
          ]
            .map(
              ([x, y], i) =>
                `<g transform="translate(${x} ${y})"><g class="qsw" style="--a:6deg;animation-duration:${4 + i}s"><path d="M0 0Q-4 -16 2 -30M6 0Q9 -14 4 -24" stroke="#3aa86a" stroke-width="3" stroke-linecap="round" fill="none"/></g></g>`,
            )
            .join("") +
          `<g transform="translate(122 128) rotate(-10) scale(.8)"><g class="prtl">${zn(3, 1)}</g></g>` +
          [
            [190, 78],
            [222, 120],
            [84, 92],
            [246, 64],
          ]
            .map(
              ([x, y], i) =>
                `<path class="prtw" style="animation-delay:-${i}s" d="M${x} ${y - 5}L${x + 1.4} ${y - 1.4}L${x + 5} ${y}L${x + 1.4} ${y + 1.4}L${x} ${y + 5}L${x - 1.4} ${y + 1.4}L${x - 5} ${y}L${x - 1.4} ${y - 1.4}Z" fill="#fff6c2"/>`,
            )
            .join("") +
          bub(70, 0) +
          bub(215, 1) +
          bub(170, 2),
        t: "Un petit bonhomme nommé Zeni monte sur sa pointe lumineuse, le cœur un peu lourd : il cherche la paix intérieure.",
      },
      {
        a:
          sky(4, "#3aa7c4", "#1f6fa0", "#0e3a6e") +
          [40, 110, 190, 250]
            .map(
              (x, i) =>
                `<path class="qray" style="animation-delay:-${2 * i}s" d="M${x} 0L${x + 36} 0L${x + 10} 210L${x - 40} 210Z" fill="#fff" opacity=".07"/>`,
            )
            .join("") +
          `<ellipse cx="150" cy="212" rx="190" ry="32" fill="#e8d2a8"/><ellipse cx="150" cy="208" rx="170" ry="24" fill="#f4e4c2"/>` +
          [
            [30, 200],
            [56, 204],
            [246, 202],
            [272, 198],
          ]
            .map(
              ([x, y], i) =>
                `<g transform="translate(${x} ${y})"><g class="qsw" style="--a:6deg;animation-duration:${4 + i}s"><path d="M0 0Q-4 -16 2 -30M6 0Q9 -14 4 -24" stroke="#3aa86a" stroke-width="3" stroke-linecap="round" fill="none"/></g></g>`,
            )
            .join("") +
          `<g class="prbob">${ZJ.h(Z(4, 92, 138, 2, GUYSVG))}</g><g class="prbob2"><circle cx="216" cy="98" r="40" fill="url(#pm4)" class="qglow"/><circle cx="216" cy="98" r="21" fill="url(#pp4)" stroke="#e8b8d0" stroke-width="1.4"/><ellipse cx="209" cy="90" rx="7" ry="4" fill="#fff" opacity=".85"/></g>` +
          [
            [186, 62],
            [250, 70],
            [238, 132],
            [180, 120],
          ]
            .map(
              ([x, y], i) =>
                `<path class="prtw" style="animation-delay:-${i}s" d="M${x} ${y - 5}L${x + 1.4} ${y - 1.4}L${x + 5} ${y}L${x + 1.4} ${y + 1.4}L${x} ${y + 5}L${x - 1.4} ${y + 1.4}L${x - 5} ${y}L${x - 1.4} ${y - 1.4}Z" fill="#fff"/>`,
            )
            .join("") +
          bub(120, 2) +
          bub(280, 0),
        t: "L’étoile ne se laisse porter par le courant que si on lui offre une perle.",
      },
      {
        a:
          sky(5, "#0b2a58", "#145a8a", "#2a9db0") +
          `<circle cx="150" cy="100" r="54" fill="url(#pm5)" class="qglow"/>` +
          Array.from(
            { length: 10 },
            (_, i) =>
              `<path class="prcv" style="--a:${36 * i}deg;animation-delay:${(0.12 * i).toFixed(2)}s;transform-origin:150px 100px" d="M147 97L154 94L157 101L150 105Z" fill="${["#f6d6ec", "#cdeefa", "#ffe9c8"][i % 3]}" stroke="#fff" stroke-opacity=".7" stroke-width=".8"/>`,
          ).join("") +
          `<g class="prpop" style="transform-origin:150px 100px"><circle cx="150" cy="100" r="22" fill="url(#pp5)" stroke="#e8b8d0" stroke-width="1.4"/><ellipse cx="143" cy="92" rx="7" ry="4" fill="#fff" opacity=".85"/></g>` +
          bub(40, 1) +
          bub(110, 2) +
          bub(210, 0) +
          bub(262, 3),
        t: "Dix fragments de nacre en font une, et chaque niveau terminé dans un jeu en fait tomber autant que de bulles gagnées.",
      },
    ];
  return P;
}
function sPro() {
  return sBk(prPages(), { k: 0, end: "Commencer le voyage", lb: "Prologue : Le voyage de Zeni" });
}
function sBk(P, o) {
  const n = P.length;
  let i = 0;
  const nv_ = $("#nav");
  nv_ && (nv_.style.visibility = "hidden");
  const oo = $("#sfr");
  oo && oo.remove();
  const el = document.createElement("div");
  ((el.className = "sfr pro"),
    (el.id = "sfr"),
    el.setAttribute("role", "dialog"),
    el.setAttribute("aria-modal", "true"),
    el.setAttribute("aria-label", o.lb || "Livre"),
    (el.innerHTML = `${o.x ? '<button class="prcl2" data-a="sfx" aria-label="Fermer">✕</button>' : ""}<div class="prb" id="prb"><section class="prp" aria-hidden="true"><div class="pri"><svg viewBox="0 0 300 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg></div><p class="prx"></p><small class="prn"></small></section><section class="prp" aria-hidden="true"><div class="pri"><svg viewBox="0 0 300 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg></div><p class="prx"></p><small class="prn"></small></section><section class="prp" aria-hidden="true"><div class="pri"><svg viewBox="0 0 300 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg></div><p class="prx"></p><small class="prn"></small></section></div>${
      o.x
        ? (() => {
            const f = [];
            P.forEach((p, k) => {
              const l = p.l || "";
              (f.length && f[f.length - 1][1] === l) || f.push([k, l]);
            });
            return f.length > 1
              ? `<div class="prch" id="prch" role="group" aria-label="Aller à un chapitre">${f.map(([k, l]) => `<button type="button" data-i="${k}" aria-label="${l}">${l.replace(/^(Chapitre |ch\.)/, "")}</button>`).join("")}</div>`
              : "";
          })()
        : ""
    }<div class="prc"><button class="prv" id="prbk" aria-label="Page précédente" disabled>‹</button><span class="prd">${P.map((e, k) => `<i${k ? "" : ' class="on"'}></i>`).join("")}</span><button class="btn prnx" id="prnx">Suivant</button></div>`),
    app.appendChild(el),
    prMus(!0, o.k));
  try {
    const B = el.querySelector("#prb"),
      S = $("[data-a=sbook]"),
      C = el.querySelector(".prc");
    if (B && B.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const r = B.getBoundingClientRect(),
        q = S && S.offsetParent ? S.getBoundingClientRect() : null,
        f = {
          dx: q ? q.left + q.width / 2 - (r.left + r.width / 2) : 0,
          dy: q ? q.top + q.height / 2 - (r.top + r.height / 2) : 70,
          sc: q ? Math.max(0.08, q.width / r.width) : 0.55,
        };
      el.__fly = f;
      (B.animate(
        [
          { transform: `translate(${f.dx}px,${f.dy}px) scale(${f.sc}) rotate(-4deg)`, opacity: 0 },
          { opacity: 1, offset: 0.3 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 900, easing: "cubic-bezier(.2,.75,.25,1)" },
      ),
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" }),
        [C, el.querySelector(".prch")].forEach(
          (C) =>
            C &&
            ((C.style.opacity = "0"),
            (C.animate(
              [
                { opacity: 0, transform: "translateY(10px)" },
                { opacity: 1, transform: "none" },
              ],
              { duration: 420, delay: 620, easing: "ease-out", fill: "forwards" },
            ).onfinish = function () {
              ((C.style.opacity = ""), this.cancel());
            })),
        ));
    }
  } catch (e) {}
  const SL = [...el.querySelectorAll(".prp")],
    dt = [...el.querySelectorAll(".prd i")],
    bk = $("#prbk"),
    nx = $("#prnx"),
    rm = matchMedia("(prefers-reduced-motion: reduce)").matches,
    TR = (e) => "perspective(2200px) rotateY(" + e + "deg)",
    hid = (e, h) => {
      rm
        ? ((e.style.transform = ""), (e.style.opacity = h ? "0" : ""))
        : ((e.style.transform = h ? TR(-100) : ""), (e.style.opacity = ""));
    },
    fill = (e, k) => {
      if (e.__k === k) return;
      e.__k = k;
      const v = e.querySelector("svg"),
        x = e.querySelector(".prx"),
        c = e.querySelector(".prn");
      if (k < 0 || k >= n) return ((v.innerHTML = ""), (x.textContent = ""), void (c.textContent = ""));
      const p = P[k];
      ((v.innerHTML = p.a),
        (x.innerHTML = p.t),
        (c.textContent = (p.l ? p.l + " · " : "") + (k + 1) + " / " + n));
    };
  let L = SL[0],
    C = SL[1],
    R = SL[2],
    busy = 0;
  const lay = () => {
    ((L.style.zIndex = 3),
      (C.style.zIndex = 2),
      (R.style.zIndex = 1),
      C.classList.add("on"),
      L.classList.remove("on"),
      R.classList.remove("on"),
      C.setAttribute("aria-hidden", "false"),
      L.setAttribute("aria-hidden", "true"),
      R.setAttribute("aria-hidden", "true"));
  };
  (SL.forEach((e) => {
    ((e.style.willChange = "transform"),
      (e.style.backfaceVisibility = e.style.webkitBackfaceVisibility = "hidden"));
  }),
    fill(C, 0),
    fill(R, 1),
    fill(L, -1),
    hid(L, !0),
    (R.style.visibility = "hidden"),
    lay());
  const up = () => {
      const q = document.getElementById("prch");
      if (!q) return;
      let a = null;
      (q.querySelectorAll("button").forEach((e) => {
        +e.dataset.i <= i && (a = e);
      }),
        q.querySelectorAll("button").forEach((e) => e.classList.toggle("on", e === a)),
        a &&
          q.scrollTo &&
          q.scrollTo({ left: a.offsetLeft - q.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" }));
    },
    ui = () => {
      (up(),
        dt.forEach((e, k) => e.classList.toggle("on", k === i)),
        (bk.disabled = 0 === i),
        i === n - 1
          ? ((nx.textContent = o.end || "Continuer"), nx.setAttribute("data-a", "sfx"))
          : ((nx.textContent = "Suivant"), nx.removeAttribute("data-a")),
        void 0 !== P[i].k && prMu.sw(P[i].k),
        sfx(440 + 30 * i, 0.12));
    },
    go = (d, J) => {
      const j = void 0 !== J ? J : i + d;
      if (busy || j === i || j < 0 || j >= n || !el.isConnected) return;
      busy = 1;
      const fw = j > i,
        T = fw ? R : L,
        rd = T.__k === j && "hidden" !== T.style.visibility;
      (fill(T, j), (T.style.visibility = ""), (i = j), ui());
      const run = () => {
        if (!el.isConnected) return;
        const F = fw ? C : L,
          K = rm
            ? [{ opacity: 1 }, { opacity: 0 }]
            : [
                { transform: TR(0), opacity: 1 },
                { transform: TR(-80), opacity: 1, offset: 0.8 },
                { transform: TR(-100), opacity: 0 },
              ],
          fin = () => {
            if (fw) {
              hid(C, !0);
              const q = L;
              ((L = C), (C = R), (R = q));
            } else {
              hid(L, !1);
              const q = R;
              ((R = C), (C = L), (L = q), hid(L, !0));
            }
            (lay(), hid(R, !1), (R.style.visibility = ""), fill(L, j - 1), fill(R, j + 1), (busy = 0));
          };
        if (!F.animate) return fin();
        const an = F.animate(K, {
          duration: rm ? 350 : 820,
          easing: "cubic-bezier(.45,.05,.3,1)",
          fill: "forwards",
          direction: fw ? "normal" : "reverse",
        });
        an.onfinish = () => {
          (fin(), an.cancel());
        };
      };
      requestAnimationFrame(() => requestAnimationFrame(() => (rd ? run() : setTimeout(run, 180))));
    },
    jp = (j) => go(0, j);
  (setTimeout(() => {
    el.isConnected && (R.style.visibility = "");
  }, 1000),
    setTimeout(() => {
      el.isConnected && "sfr" === el.id && document.body.classList.add("bkon");
    }, 950),
    window.__bkObs ||
      ((window.__bkObs = new MutationObserver(() => {
        document.body.classList.contains("bkon") &&
          !document.querySelector("#sfr.pro") &&
          document.body.classList.remove("bkon");
      })),
      window.__bkObs.observe(app, { childList: !0 })));
  {
    const q = document.getElementById("prch");
    q &&
      (q.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        b && (e.stopPropagation(), jp(+b.dataset.i));
      }),
      up());
  }
  (nx.addEventListener("click", (e) => {
    busy ? e.stopPropagation() : i < n - 1 && (e.stopPropagation(), go(1));
  }),
    bk.addEventListener("click", () => go(-1)));
  let tx = 0;
  const bb = $("#prb");
  (bb.addEventListener(
    "touchstart",
    (e) => {
      tx = e.touches[0].clientX;
    },
    { passive: !0 },
  ),
    bb.addEventListener(
      "touchend",
      (e) => {
        const d = e.changedTouches[0].clientX - tx;
        d < -40 ? go(1) : d > 40 && go(-1);
      },
      { passive: !0 },
    ),
    bb.addEventListener("click", (e) => {
      const r = bb.getBoundingClientRect();
      e.clientX > r.left + 0.6 * r.width ? i < n - 1 && go(1) : e.clientX < r.left + 0.25 * r.width && go(-1);
    }));
}
