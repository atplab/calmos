// Sudoku (id « sudoku ») : grilles SDK, résolution sdkSolve, génération sdkPuzzle, écran pSudoku.
const SDK = {};
function sdkSolve(e, t) {
  const a = new Int16Array(9),
    s = new Int16Array(9),
    n = new Int16Array(9),
    o = e.slice(),
    i = (e) => 3 * ((e / 27) | 0) + (((e % 9) / 3) | 0);
  let r = 0,
    l = null;
  for (let e = 0; e < 81; e++) {
    const t = o[e];
    if (t) {
      const o = 1 << t;
      if (a[(e / 9) | 0] & o || s[e % 9] & o || n[i(e)] & o) return { n: 0 };
      ((a[(e / 9) | 0] |= o), (s[e % 9] |= o), (n[i(e)] |= o));
    }
  }
  const c = (e) => {
      let t = 0;
      for (; e;) ((e &= e - 1), t++);
      return t;
    },
    d = () => {
      let e = -1,
        f = 0,
        u = 10;
      for (let t = 0; t < 81; t++)
        if (!o[t]) {
          const o = 1022 & ~(a[(t / 9) | 0] | s[t % 9] | n[i(t)]),
            r = c(o);
          if (r < u && ((u = r), (e = t), (f = o), r < 2)) break;
        }
      if (e < 0) return (r++, l || (l = o.slice()), r >= t);
      if (!u) return !1;
      const h = (e / 9) | 0,
        p = e % 9,
        m = i(e);
      for (let t = 1; t <= 9; t++) {
        const i = 1 << t;
        if (f & i) {
          if (((o[e] = t), (a[h] |= i), (s[p] |= i), (n[m] |= i), d())) return !0;
          ((o[e] = 0), (a[h] &= ~i), (s[p] &= ~i), (n[m] &= ~i));
        }
      }
      return !1;
    };
  return (d(), { n: r, sol: l });
}
function sdkPuzzle(e) {
  const DF = sdDif(),
    K = "a" === DF ? e : e + ":" + DF;
  if (SDK[K]) return SDK[K];
  const t = nl("sudoku"),
    a = e >= t,
    s = rng(e >= 1e5 ? 7919 * e + 31 : 7919 * (a ? e - t + 8 : e < 8 ? e : 1e3 + e) + 101),
    n = (e) => {
      for (let t = e.length - 1; t > 0; t--) {
        const a = Math.floor(s() * (t + 1));
        [e[t], e[a]] = [e[a], e[t]];
      }
      return e;
    },
    o = n([1, 2, 3, 4, 5, 6, 7, 8, 9]),
    i = n([0, 1, 2]).flatMap((e) => n([0, 1, 2]).map((t) => 3 * e + t)),
    r = n([0, 1, 2]).flatMap((e) => n([0, 1, 2]).map((t) => 3 * e + t)),
    l = [];
  for (const e of i) for (const t of r) l.push(o[((e % 3) * 3 + ((e / 3) | 0) + t) % 9]);
  const c = SDDF[DF]
      ? SDDF[DF]
      : e >= 3e5
        ? e - 3e5 < 48
          ? 46 - (((e - 3e5) / 2) | 0)
          : [28, 27, 26, 25, 24, 23, 22][(e - 3e5) % 7]
        : e >= 1e5
        ? [30, 28, 26, 24, 23, 22][e % 6]
        : a
          ? [44, 41, 38, 36, 34, 32, 31, 30, 29, 28][Math.min(9, e - t)]
          : [
              52, 50, 48, 47, 46, 45, 44, 43, 42, 41, 40, 39, 38, 37, 36, 35, 34, 33, 32, 31, 30, 29, 28, 27,
              26, 25, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22,
              22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22,
              22, 22, 22, 22, 22, 22, 22, 22,
            ][Math.min(79, Math.max(0, e))],
    d = l.slice();
  let f = 81;
  for (const e of n([...Array(81).keys()])) {
    if (f <= c) break;
    const t = d[e];
    ((d[e] = 0), 1 !== sdkSolve(d, 2).n ? (d[e] = t) : f--);
  }
  return (SDK[K] = { g: d, sol: l });
}
const sdPxC = (e, t) => {
  const a = sdPx(e, t),
    s = parseInt(a.slice(1), 16);
  return (0.299 * (s >> 16) + 0.587 * ((s >> 8) & 255) + 0.114 * (255 & s)) / 255 > 0.62 ? "pk" : "pl";
};
let SDRE = !1,
  SDTI = 0,
  SDNT = !1;
const sdT = (e) => "⏱ " + String((e / 60) | 0).padStart(2, "0") + ":" + String(e % 60).padStart(2, "0");
function pSudoku(e) {
  clearInterval(SDTI);
  const B = sdBW();
  const SL = B ? 3e5 + lv : sdMo() ? (lv >= nl("sudoku") ? 2e5 + lv - nl("sudoku") : 1e5 + lv) : lv;
  if (!e && !daily && !SDRE && st.get(ckey("sudoku") + ":" + lv, !1)) {
    const { sol: e } = sdkPuzzle(SL);
    return (
      (snap = null),
      frame(
        B
          ? `<p class="lit">Niveau terminé : bravo, la grille est complète.</p><div class="sd sdnb sdview" aria-label="Grille terminée">${e.map((e, t) => `<span class="sd-c gv ${t % 9 == 2 || t % 9 == 5 ? "rb" : ""} ${((t / 9) | 0) % 3 == 2 && t < 72 ? "bb" : ""}">${e}</span>`).join("")}</div><button class="btn" data-a="sdre">Recommencer le niveau</button>`
          : `<p class="lit">Niveau terminé : tu avais fait apparaître ${sdPxN(SL)}.</p><div class="sd sdpxr sdview" aria-label="Image de ${sdPxN(SL)}">${e.map((e, t) => `<span class="sd-c pc ${sdPxC(SL, t)}" style="--pc:${sdPx(SL, t)}">${e}</span>`).join("")}</div><button class="btn" data-a="sdre">Recommencer le niveau</button>`,
      ),
      void (act.sdre = () => {
        ((SDRE = !0), pSudoku(null));
      })
    );
  }
  SDRE = !1;
  const DF = sdDif();
  e && (e.d || "a") !== DF && (e = null);
  const { g: t, sol: a } = sdkPuzzle(SL),
    s = e && Array.isArray(e.v) && 81 === e.v.length && (e.m || lv) === SL ? e.v.slice() : t.slice();
  let n = -1,
    C = e && Array.isArray(e.v) && 81 === e.v.length && (e.m || lv) === SL && e.c > 0 ? e.c : 0; // coups : chiffres posés ou effacés
  const H = [];
  t.forEach((v, i) => v && !s[i] && (s[i] = v));
  const N = e && e.m === SL && Array.isArray(e.n) && 81 === e.n.length ? e.n.slice() : Array(81).fill(0);
  let T = B && sdChr() ? (e && e.m === SL && e.t > 0 ? e.t : 60 * sdChr()) : 0;
  snap = () => ({ v: s, m: SL, t: T, n: N, d: DF, c: C });
  const o = (e) => 3 * ((e / 27) | 0) + (((e % 9) / 3) | 0),
    i = () => {
      const e = new Set(),
        t = [];
      for (let e = 0; e < 9; e++)
        t.push(
          [...Array(9)].map((t, a) => 9 * e + a),
          [...Array(9)].map((t, a) => 9 * a + e),
          [...Array(9)].map((t, a) => 27 * ((e / 3) | 0) + (e % 3) * 3 + 9 * ((a / 3) | 0) + (a % 3)),
        );
      for (const a of t) {
        const t = {};
        (a.forEach((e) => {
          const a = s[e];
          a && (t[a] = t[a] || []).push(e);
        }),
          Object.values(t).forEach((t) => {
            t.length > 1 && t.forEach((t) => e.add(t));
          }));
      }
      return e;
    },
    r = () => {
      const e = i(),
        a = Array(10).fill(0),
        r = n >= 0 ? s[n] : 0;
      (s.forEach((e) => a[e]++),
        frame(
          `${coupsH(C)}${T ? `<div class="sdch${T <= 30 ? " lo" : ""}" id="sdch" role="timer" aria-label="Temps restant">${sdT(T)}</div>` : ""}<div class="sd${B ? " sdnb" : ""}" role="grid" aria-label="Grille de sudoku">${s
            .map((a, s) => {
              const i = (s / 9) | 0,
                l = s % 9,
                c = n >= 0 && s !== n && (i === ((n / 9) | 0) || l === n % 9 || o(s) === o(n));
              return `<button${a && !B ? ` style="--pc:${sdPx(SL, s)}"` : ""} class="sd-c ${t[s] ? "gv" : ""} ${s === n ? "sel" : ""} ${c ? "rel" : ""} ${r && a === r && s !== n ? "same" : ""} ${e.has(s) ? "bad" : ""} ${l % 3 == 2 && l < 8 ? "rb" : ""} ${i % 3 == 2 && i < 8 ? "bb" : ""}" data-a="sdc" data-v="${s}" aria-label="Ligne ${i + 1}, colonne ${l + 1}${a ? ", " + a : N[s] ? ", notes " + [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => N[s] & (1 << d)).join(" ") : ", vide"}">${a || (N[s] ? `<span class="sdno">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<i>${N[s] & (1 << d) ? d : ""}</i>`).join("")}</span>` : "")}</button>`;
            })
            .join(
              "",
            )}</div><div class="np sdnp">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((e) => `<button class="sdd" data-a="sdn" data-v="${e}" ${a[e] >= 9 ? "disabled" : ""}>${e}</button>`).join("")}<button class="sdte" data-a="sde" aria-label="Effacer la case">⌫</button><button class="npw" data-a="sdu" ${H.length ? "" : "disabled"}>↶ Annuler</button><button class="sdnt${SDNT ? " on" : ""}" data-a="sdnt" aria-pressed="${SDNT}" aria-label="Notes ${SDNT ? "activées" : "désactivées"}">✎ Notes<b aria-hidden="true"></b></button><button class="npw npx" data-a="sdx">Tout effacer</button></div>`,
          1,
        ));
    },
    l = () => {
      if (s.every((e, t) => e === a[t])) {
        if (B) {
          (clearInterval(SDTI), (snap = null), st.set(pkey(), null), msg("Grille terminée, bravo !"));
          return void setTimeout(win, 1200);
        }
        msg("Tu as fait apparaître " + sdPxN(SL) + " !");
        const e = document.querySelector(".sd");
        (e &&
          (e.querySelectorAll(".sd-c").forEach((c, i) => {
            (c.style.setProperty("--pc", sdPx(SL, i)), c.classList.add("pc", sdPxC(SL, i)));
          }),
          requestAnimationFrame(() => requestAnimationFrame(() => e.classList.add("sdpxr")))),
          setTimeout(win, 2600));
      } else s.every((e) => e) && !i().size && msg("Presque… une case est à revoir.");
    };
  ((act.sdc = (e) => {
    ((n = +e), r());
  }),
    (act.sdn = (e) => {
      if (n < 0 || t[n]) return msg(n < 0 ? "Touche d’abord une case." : "Cette case est déjà donnée.");
      if (SDNT && !s[n]) {
        H.push([n, 0, N.slice()]);
        N[n] ^= 1 << +e;
        return r();
      }
      H.push([n, s[n], N.slice()]);
      s[n] = s[n] === +e ? 0 : +e;
      C++;
      if (s[n]) {
        const b = 1 << s[n];
        for (let k = 0; k < 81; k++)
          ((k / 9) | 0) !== ((n / 9) | 0) && k % 9 !== n % 9 && o(k) !== o(n) || (N[k] &= ~b);
      }
      (r(), l());
    }),
    (act.sdnt = () => {
      ((SDNT = !SDNT), r(), msg(SDNT ? "Notes activées : les chiffres s’écrivent en petit." : "Notes désactivées."));
    }),
    (act.sde = () => {
      if (n < 0) return msg("Touche d’abord une case.");
      if (t[n]) return msg("Cette case est donnée.");
      s[n] ? (H.push([n, s[n], N.slice()]), (s[n] = 0), C++) : N[n] && (H.push([n, 0, N.slice()]), (N[n] = 0));
      r();
    }),
    (act.sdu = () => {
      const m = H.pop();
      if (!m) return msg("Rien à annuler.");
      m[2] && m[2].forEach((v, i) => (N[i] = v));
      if (m[0] === "all") m[1].forEach((v, i) => (s[i] = v));
      else {
        s[m[0]] = m[1];
        n = m[0];
      }
      r();
    }),
    (act.sdx = () => {
      if (!s.some((v, i) => v !== t[i]) && !N.some((v) => v)) return msg("Rien à effacer.");
      H.push(["all", s.slice(), N.slice()]);
      t.forEach((v, i) => (s[i] = v));
      N.fill(0);
      r();
      msg("Tout effacé · « Annuler » pour revenir.");
    }),
    (act.hint = () => {
      let e = n >= 0 && !t[n] && s[n] !== a[n] ? n : s.findIndex((e, t) => e !== a[t]);
      e < 0 || !spend(PXI) || (H.push([e, s[e], N.slice()]), (s[e] = a[e]), (n = e), r(), l());
    }),
    r(),
    T &&
      (SDTI = setInterval(() => {
        const g = document.querySelector(".sd.sdnb[role=grid]");
        if (!g) return clearInterval(SDTI);
        if (document.hidden) return;
        T--;
        const c = $("#sdch");
        if ((c && ((c.textContent = sdT(Math.max(0, T))), c.classList.toggle("lo", T <= 30)), T > 0)) return;
        (clearInterval(SDTI), (snap = null), st.set(pkey(), null), vib([60, 40, 60]));
        frame(
          `<div class="sdout"><b>⏱ Temps écoulé !</b><p>Les ${sdChr()} minutes sont passées. Tu peux recommencer cette grille.</p><button class="btn" data-a="sdre">Recommencer</button></div>`,
        );
        act.sdre = () => pSudoku(null);
      }, 1e3)));
}
