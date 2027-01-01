(matchMedia("(prefers-reduced-motion: reduce)").matches || snow(),
  (() => {
    const e = (e) => document.querySelector(e),
      t = () => {
        try {
          history.pushState({ nb: 1 }, "");
        } catch (e) {}
      };
    try {
      (history.replaceState({ nb: 0 }, ""), t());
    } catch (e) {}
    addEventListener(
      "pointerdown",
      () => {
        try {
          (history.state && 1 === history.state.nb) || t();
        } catch (e) {}
      },
      !0,
    );
    const bkH = () => {
      const f = bkFen(); // la fenêtre du dessus d'abord (touche-retour.js)
      if (f) return f > 0;
      if (e("#zjo")) return (ZJE.retour(), !0);
      if (e("#aqsh.open")) return (aqShut(), !0);
      if (e("#plo:not(.out)")) return (act.plx(), !0);
      {
        const q = e("#sfr .prcl2,#sfr [data-a=sfx]");
        if (q && e("#sfr")) return (q.click(), !0);
      }
      if (e("#app .aqfs") && void 0 !== aqEd && aqEd) return (act.aqed(), !0);
      const t = e(
        "#app [data-a=back],#app [data-a=chBk],#app [data-a=scrBk],#app [data-a=unBk],#app [data-a=soBk],#app [data-a=avbQuit],#app [data-a=sgHm],#app .vw [data-a=pick],#app .vw [data-a=tab]", // sgHm : ludothèque ; .vw : fenêtre de victoire
      );
      if (t) return (t.click(), !0);
      const a = e("#nav>button.on");
      return !(!a || "games" === a.dataset.v || e("#nav[hidden]") || (e("#nav [data-v=games]").click(), 0));
    };
    const bkTo = () => {
      let t = e("#bkt");
      (t ||
        ((t = document.createElement("div")),
        (t.id = "bkt"),
        (t.style.cssText =
          "position:fixed;left:50%;bottom:calc(96px + max(env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)));translate:-50% 0;z-index:99999;padding:10px 16px;border-radius:99px;background:rgba(30,34,60,.9);color:#fff;font:600 13px system-ui,sans-serif;pointer-events:none;transition:opacity .3s;max-width:calc(86vw / var(--zp, 1));text-align:center"),
        document.body.appendChild(t)),
        (t.textContent = "Appuie encore sur retour pour quitter"),
        (t.style.opacity = "1"),
        clearTimeout(t._t),
        (t._t = setTimeout(() => (t.style.opacity = "0"), 2200)));
    };
    window.__calmosBack = () => {
      if (window.__echap) return !!bkH(); // touche Échap sur ordinateur (shared/input/ordinateur.js)
      if (bkH()) return (t(), !0);
      if (Date.now() - (window.__bkT || 0) < 2300) return !1;
      window.__bkT = Date.now();
      bkTo();
      return !0;
    };
    addEventListener("popstate", () => {
      // même chemin que la touche d'Android, avec les fenêtres qui ont leur propre retour ; __bkT = « Appuie encore… » vient de s'afficher
      const T0 = Date.now();
      window.__bkT = 0;
      window.__calmosBack();
      (window.__bkT || 0) >= T0 ? setTimeout(t, 2400) : t();
    });
  })(),
  (() => {
    try {
      if (st.get("mig:cach40", 0)) return;
      const e = [ckey("caches") + ":", "p:caches:", "k:caches:"];
      for (let t = 9; t >= 0; t--)
        e.forEach((e) => {
          const a = st.get(e + (20 + t), null);
          a && (st.set(e + (40 + t), a), st.set(e + (20 + t), null));
        });
      st.set("mig:cach40", 1);
    } catch (e) {}
  })(),
  (() => {
    try {
      if (st.get("mig:cach60", 0)) return;
      const e = [ckey("caches") + ":", "p:caches:", "k:caches:"];
      for (let t = 9; t >= 0; t--)
        e.forEach((e) => {
          const a = st.get(e + (40 + t), null);
          a && (st.set(e + (60 + t), a), st.set(e + (40 + t), null));
        });
      st.set("mig:cach60", 1);
    } catch (e) {}
  })(),
  (() => {
    try {
      if (st.get("mig:tn24", 0)) return;
      const e = [ckey("tournade") + ":", "p:tournade:", "k:tournade:"];
      for (let t = 9; t >= 0; t--)
        e.forEach((e) => {
          const a = st.get(e + (8 + t), null);
          a && (st.set(e + (24 + t), a), st.set(e + (8 + t), null));
        });
      st.set("mig:tn24", 1);
    } catch (e) {}
  })(),
  (() => {
    const e = () =>
        !(("slow" !== Sy.state && "err" !== Sy.state) || !st.get("sync:acc", !1) || (accOff(), accInit(), 0)),
      t = () => {
        try {
          (() => {
            if (("slow" !== SO.st && "err" !== SO.st) || SO.got) return !1;
            clearTimeout(SO.t10);
            try {
              SO.unsub && SO.unsub();
            } catch (e) {}
            ((SO.unsub = null), (SO.col = null), (SO.st = ""), socInit());
          })();
        } catch (e) {}
        try {
          e();
        } catch (e) {}
      };
    ((act.socRetry = () => {
      try {
        if (!SO.got) {
          clearTimeout(SO.t10);
          try {
            SO.unsub && SO.unsub();
          } catch (e) {}
          ((SO.unsub = null), (SO.col = null), (SO.st = ""), socInit());
        }
      } catch (e) {}
      try {
        e();
      } catch (e) {}
    }),
      setInterval(() => {
        document.hidden || t();
      }, 2e4),
      addEventListener("online", t),
      document.addEventListener("visibilitychange", () => {
        document.hidden || setTimeout(t, 800);
      }));
  })(),
  (() => {
    try {
      if (st.get("mig:sd28", 0)) return;
      const e = [ckey("sudoku") + ":", "p:sudoku:", "k:sudoku:"];
      for (let t = 9; t >= 0; t--)
        e.forEach((e) => {
          const a = st.get(e + (8 + t), null);
          a && (st.set(e + (28 + t), a), st.set(e + (8 + t), null));
        });
      st.set("mig:sd28", 1);
    } catch (e) {}
  })(),
  (() => {
    try {
      const e = (e, t, a, s) => {
        if (st.get(s, 0)) return;
        const n = [ckey(e) + ":", "p:" + e + ":", "k:" + e + ":"];
        for (let e = 9; e >= 0; e--)
          n.forEach((s) => {
            const n = st.get(s + (t + e), null);
            n && (st.set(s + (a + e), n), st.set(s + (t + e), null));
          });
        st.set(s, 1);
      };
      (e("tournade", 24, 38, "mig:tn38"),
        e("sudoku", 28, 40, "mig:sd40"),
        e("sudoku", 40, 70, "mig:sd70"),
        e("sudoku", 70, 80, "mig:sd80"),
        e("mots", 60, 99, "mig:mo99"),
        e("croises", 8, 49, "mig:cw49"),
        e("maze", 30, 50, "mig:mz50"));
    } catch (e) {}
  })(),
  (() => {
    try {
      if (st.get("mig:tn40", 0)) return;
      const e = [ckey("tournade") + ":", "p:tournade:", "k:tournade:"];
      for (let t = 9; t >= 0; t--)
        e.forEach((e) => {
          const a = st.get(e + (38 + t), null);
          a && (st.set(e + (40 + t), a), st.set(e + (38 + t), null));
        });
      st.set("mig:tn40", 1);
    } catch (e) {}
  })(),
  (() => {
    try {
      if (st.get("mig:ph40", 0)) return;
      const e = [ckey("phrase") + ":", "p:phrase:", "k:phrase:"];
      for (let t = 9; t >= 0; t--)
        e.forEach((e) => {
          const a = st.get(e + (20 + t), null);
          a && (st.set(e + (40 + t), a), st.set(e + (20 + t), null));
        });
      st.set("mig:ph40", 1);
    } catch (e) {}
  })(),
  (() => {
    try {
      if (st.get("mig:memo30", 0)) return;
      const e = [ckey("memo") + ":", "p:memo:", "k:memo:"];
      for (let t = 9; t >= 0; t--)
        e.forEach((e) => {
          const a = st.get(e + (20 + t), null);
          a && (st.set(e + (30 + t), a), st.set(e + (20 + t), null));
        });
      st.set("mig:memo30", 1);
    } catch (e) {}
  })(),
  (() => {
    try {
      if (st.get("mig:mz30", 0)) return;
      const e = [ckey("maze") + ":", "p:maze:", "k:maze:"];
      for (let t = 9; t >= 0; t--)
        e.forEach((e) => {
          const a = st.get(e + (20 + t), null);
          a && (st.set(e + (30 + t), a), st.set(e + (20 + t), null));
        });
      st.set("mig:mz30", 1);
    } catch (e) {}
  })(),
  (() => {
    try {
      if (st.get("mig:m340", 0)) return;
      const e = [ckey("match3") + ":", "p:match3:", "k:match3:"];
      for (let t = 9; t >= 0; t--)
        e.forEach((e) => {
          const a = st.get(e + (20 + t), null);
          a && (st.set(e + (40 + t), a), st.set(e + (20 + t), null));
        });
      st.set("mig:m340", 1);
    } catch (e) {}
  })(),
  (() => {
    try {
      if (st.get("mig:m360", 0)) return;
      const e = [ckey("match3") + ":", "p:match3:", "k:match3:"],
        t = (t, a) =>
          e.forEach((e) => {
            const s = st.get(e + t, null);
            (st.set(e + a, s), st.set(e + t, null));
          });
      for (let e = 9; e >= 0; e--) t(40 + e, 60 + e);
      const a = {
        24: 25,
        25: 26,
        26: 28,
        27: 29,
        28: 31,
        29: 32,
        30: 34,
        31: 35,
        32: 37,
        33: 40,
        34: 43,
        35: 46,
        36: 48,
        37: 51,
        38: 54,
        39: 57,
      };
      for (let e = 39; e >= 24; e--) t(e, a[e]);
      const s = st.get("last", null);
      (s &&
        "match3" === s.g &&
        !s.daily &&
        (s.lv >= 40 ? (s.lv += 20) : a[s.lv] && (s.lv = a[s.lv]), st.set("last", s)),
        st.set("mig:m360", 1));
    } catch (e) {}
  })(),
  (() => {
    try {
      if (st.get("mig:m365", 0)) return;
      const e = [ckey("match3") + ":", "p:match3:", "k:match3:"],
        t = (t, a) =>
          e.forEach((e) => {
            const s = st.get(e + t, null);
            (st.set(e + a, s), st.set(e + t, null));
          });
      for (let e = 9; e >= 0; e--) t(60 + e, 65 + e);
      for (let e = 59; e >= 54; e--) t(e, e + 5);
      const a = st.get("last", null);
      (a && "match3" === a.g && !a.daily && a.lv >= 54 && ((a.lv += 5), st.set("last", a)),
        st.set("mig:m365", 1));
    } catch (e) {}
  })(),
  (() => {
    try {
      if (st.get("mig:m370", 0)) return;
      const e = [ckey("match3") + ":", "p:match3:", "k:match3:"],
        t = (t, a) =>
          e.forEach((e) => {
            const s = st.get(e + t, null);
            (st.set(e + a, s), st.set(e + t, null));
          });
      for (let e = 9; e >= 0; e--) t(65 + e, 70 + e);
      const a = { 59: 55, 55: 56, 60: 57, 61: 58, 56: 59, 62: 60, 57: 61, 63: 62, 64: 63, 58: 64 },
        s = {};
      (e.forEach((e) =>
        Object.keys(a).forEach((t) => {
          s[e + t] = st.get(e + t, null);
        }),
      ),
        e.forEach((e) => Object.keys(a).forEach((t) => st.set(e + a[t], s[e + t]))));
      const n = st.get("last", null);
      (n &&
        "match3" === n.g &&
        !n.daily &&
        (n.lv >= 65 ? (n.lv += 5) : void 0 !== a[n.lv] && (n.lv = a[n.lv]), st.set("last", n)),
        st.set("mig:m370", 1));
    } catch (e) {}
  })(),
  (() => {
    try {
      if (st.get("mig:dm11", 0)) return;
      const e = [ckey("demenage") + ":", "p:demenage:", "k:demenage:"];
      for (let t = 9; t >= 0; t--)
        e.forEach((e) => {
          const a = st.get(e + (10 + t), null);
          (st.set(e + (11 + t), a), st.set(e + (10 + t), null));
        });
      for (let e = 0; e < 10; e++) st.set("p:demenage:" + e, null);
      st.set("mig:dm11", 1);
    } catch (e) {}
  })(),
  (() => {
    const e = (e) => document.querySelector(e),
      t = "nt:log",
      a = () => {
        const e = st.get(t, []);
        return Array.isArray(e) ? e : [];
      };
    try {
      const e = a(),
        s = e.filter((e) => !String(e.id || "").startsWith("aqf"));
      s.length !== e.length && st.set(t, s);
    } catch (e) {}
    const s = () => {
      const t = (() => {
          const e = new Set();
          try {
            Object.values(SC.G || {}).some((e) => e && !e.e && e.t === e.p.indexOf(SO.uid)) &&
              e.add("scrabble");
          } catch (e) {}
          try {
            Object.keys(CH.G || {}).some((e) => CH.G[e] && "me" === chStat(e).k) && e.add("chess");
          } catch (e) {}
          try {
            unMine().some(([e, t]) => "play" === t.st && t.S && t.S[t.t] && t.S[t.t].u === SO.uid && !t.S[t.t].b) &&
              e.add("hoho");
          } catch (e) {}
          return e;
        })(),
        a = e("#nav [data-v=games]");
      if (a) {
        let e = a.querySelector(".tdot");
        (e ||
          (a.insertAdjacentHTML("beforeend", '<i class="ndot tdot" hidden></i>'),
          (e = a.querySelector(".tdot"))),
          e.hidden !== !t.size && (e.hidden = !t.size));
      }
      ["scrabble", "chess", "hoho"].forEach((e) =>
        document.querySelectorAll(".tile.pt-" + e).forEach((a) => {
          let s = a.querySelector(".tdot");
          t.has(e) && !s
            ? a.insertAdjacentHTML("beforeend", '<i class="ndot tdot" aria-label="À toi de jouer"></i>')
            : !t.has(e) && s && s.remove();
        }),
      );
      rjMaj();
    };
    (setInterval(s, 1500), setTimeout(s, 300));
    const n = () => {
      const e = [];
      try {
        Object.entries(SC.G || {}).forEach(([t, a]) => {
          a &&
            !a.e &&
            e.push({
              g: "scrabble",
              ic: "Ⓛ",
              n: "Motuiles",
              w: "contre " + scrNm(t),
              me: a.t === a.p.indexOf(SO.uid),
            });
        });
      } catch (e) {}
      try {
        Object.keys(CH.G || {}).forEach((t) => {
          const a = CH.G[t],
            s = a && chStat(t).k;
          !a ||
            ("me" !== s && "them" !== s) ||
            e.push({ g: "chess", ic: "♞", n: "Échecs", w: "contre " + chNm(t), me: "me" === s });
        });
      } catch (e) {}
      try {
        unMine().forEach(([t, a]) => {
          ("play" !== a.st && "lobby" !== a.st) ||
            e.push({
              g: "hoho",
              ic: "🃏",
              n: "HoHo",
              w: "lobby" === a.st ? "salon en attente" : (a.S || []).length + " joueurs",
              me: "play" === a.st && a.S && a.S[a.t] && a.S[a.t].u === SO.uid && !a.S[a.t].b,
            });
        });
      } catch (e) {}
      try {
        (window.ahInv ? ahInv() : []).forEach((t) =>
          e.push({ g: "airhockey", ic: "🏒", n: "Air hockey", w: "invitation de " + t.nm, me: !0 }),
        );
      } catch (e) {}
      return e;
    };
    window.mpList = n;
    ((window.mpLink = () => {
      const e = n().filter((e) => e.me).length;
      return `<button class="mplk" data-a="mpOpen">Parties en cours${e ? ` <b>${e}</b>` : ""}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>`;
    }),
      Object.assign(act, {
        mpOpen: () => {
          const t = n(),
            a = e("#mpo");
          a && a.remove();
          const s = document.createElement("div");
          ((s.className = "sfr"),
            (s.id = "mpo"),
            s.setAttribute("role", "dialog"),
            s.setAttribute("aria-modal", "true"),
            (s.innerHTML = `<div class="glass sfc"><h2 style="margin:0">Parties en cours</h2>${t.length ? `<div class="mpl">${t.map((e) => `<button data-a="mpGo" data-v="${e.g}"><i>${e.ic}</i><span><b>${esc(e.n)}</b><small>${esc(e.w)}</small></span><em class="${e.me ? "" : "w"}">${e.me ? "À toi" : "En attente"}</em></button>`).join("")}</div>` : '<p class="note" style="margin:14px 0">Aucune partie multijoueur en cours. Lance une partie de Motuiles, d’Échecs ou de HoHo avec tes amis.</p>'}<button class="btn alt" data-a="mpx">Fermer</button></div>`),
            document.body.appendChild(s));
        },
        mpx: () => {
          const t = e("#mpo");
          t && t.remove();
        },
        mpGo: (t) => {
          const a = e("#mpo");
          (a && a.remove(), act.open(t));
        },
      }));
    /* notifications vues, partagées entre les appareils (nt:vu, deja-vu.js) : 1 = annoncée, 2 = lue, 3 = retirée */
    const vus = () => st.get("nt:vu", {}) || {},
      etat = (e) => (+vus()[e] || 0) & 3,
      min = () => Math.floor(Date.now() / 6e4),
      marque = (L, e) => {
        const v = Object.assign({}, vus());
        let n = 0;
        L.forEach((k) => {
          const x = +v[k] || 0;
          k && (x & 3) < e && ((v[k] = (x >> 2 || min()) * 4 + e), (n = 1));
        });
        n && st.set("nt:vu", KX.vus(v));
      };
    /* reprise des anciennes listes, une fois : nt:dis (retirées) et l'état de nt:log ; « Nouveautés » avait un nom différent sur
       chaque appareil (chg1205:<heure>), il n'en a plus qu'un */
    if (!st.get("nt:vu", null))
      try {
        const fin = (e) => String(e).replace(/^(chg\d+):\d+$/, "$1"),
          L = a().map((e) => Object.assign(e, { id: fin(e.id || "") })),
          ici = L.map((e) => e.id),
          D = st.get("nt:dis", []).map(fin).slice(-60);
        (st.get("nt:e", {}) || {}).chg1205 && !ici.includes("chg1205") && D.push("chg1205");
        L.length && st.set(t, L);
        st.set("nt:vu", {});
        marque(D.filter((e) => /^(chg|sem|scr|ch|hoho)/.test(e)), 3);
        marque(L.filter((e) => e.r).map((e) => e.id), 2);
        marque(ici, 1);
      } catch (e) {}
    const i = () => a().filter((e) => !e.r).length;
    function r() {
      const t = i(),
        a = e("#nav [data-v=games]");
      if (a) {
        let e = a.querySelector(".ntdot");
        (e ||
          (a.insertAdjacentHTML("beforeend", '<i class="ndot ntdot" hidden></i>'),
          (e = a.querySelector(".ntdot"))),
          (e.hidden = !t));
      }
      const s = e(".ntb");
      s && (s.outerHTML = ntBell());
    }
    /* touché avant que la page soit toute arrivée (réseau lent) : ça s'ouvre dès que c'est prêt */
    function pret(ok, f, n = 120) {
      if (ok()) return f();
      120 === n && "function" == typeof gToast && gToast(T("Ça arrive…"));
      n && setTimeout(() => pret(ok, f, n - 1), 250);
    }
    function l(t, a) {
      if ((f(), "aqua" === t)) {
        const t = e("#nav [data-v=aqua]");
        t && t.click();
      } else
        "day" === t
          ? dayScreen()
          : "soc" === t
            ? socScreen()
            : "scr" === t
              ? a
                ? scrOpen(a)
                : scrHub()
              : "chess" === t
                ? a
                  ? ((st.set("sg:sel", "chess"), act.open("jeuxsociete")), setTimeout(() => act.chOpen(a), 150))
                  : chHub()
                : "hoho" === t
                  ? a
                    ? unRoom(a)
                    : unHub()
                  : "chg" === t
                    ? window.chgOpen && chgOpen()
                    : "sem" === t
                      ? pret(() => window.semOpen, () => semOpen(a))
                      : "br" === t && window.brOpen && brOpen();
    }
    function nx(e) {
      if (!e) return;
      marque([e], 3);
      st.set(
        t,
        a().filter((t) => t.id !== e),
      );
      try {
        r();
      } catch (e) {}
    }
    function c() {
      if (!DVU.pret()) return r(); // déjà vue sur un autre appareil ? (deja-vu.js)
      let s = a();
      const n = (function () {
          const e = [],
            t = (t, a, s, n, o, i) => {
              t && e.push({ id: t, ic: a, t: s, x: n, a: o, v: i || "" });
            };
          /* pas chez un nouveau joueur : pour lui, tout est nouveau */
          st.get("app:wel2", 0) && !st.get("tu:debut", 0) && t(
            "chg1205",
            "✨",
            "Nouveautés",
            "Deux nouveaux jeux : Ricochets et Bouchons au ponton",
            "chg",
          );
          try {
            const w = window.semNotif && semNotif();
            w && t(w.id, "🗓️", "Ta semaine", w.x, "sem", w.v);
          } catch (e) {}
          try {
            const b = window.brNotif && brNotif();
            b && t(b.id, "👍", "Bravos reçus", b.x, "br", b.v);
          } catch (e) {}
          try {
            Object.entries(SC.G || {}).forEach(([e, a]) => {
              a &&
                !a.e &&
                a.t === a.p.indexOf(SO.uid) &&
                t("scr:" + a.id + ":" + a.n, "Ⓛ", "Motuiles", "À toi de jouer contre " + scrNm(e), "scr", e);
            });
          } catch (e) {}
          try {
            Object.keys(CH.G || {}).forEach((e) => {
              const a = CH.G[e];
              a &&
                "me" === chStat(e).k &&
                t(
                  "ch:" + a.id + ":" + a.mv.length,
                  "♞",
                  "Échecs",
                  "À toi de jouer contre " + chNm(e),
                  "chess",
                  e,
                );
            });
          } catch (e) {}
          try {
            unMine().forEach(([e, a]) => {
              const s = (a.nms && a.nms[a.h]) || scrNm(a.h);
              "lobby" !== a.st || a.h === SO.uid || unJoined(a, e, SO.uid)
                ? "play" !== a.st ||
                  !a.S.some((e) => e.u === SO.uid) ||
                  ("room" === UN.scr && UN.room === e) ||
                  (window.__rmDeja && __rmDeja(a.h, "hoho")) || // départ depuis un salon : il y entre déjà
                  t("hoho:go:" + a.id, "🃏", "HoHo", "La partie de HoHo a commencé", "hoho", e)
                : t("hoho:inv:" + a.id, "🃏", "HoHo", s + " t’invite à une partie", "hoho", e);
            });
          } catch (e) {}
          return e;
        })(),
        i = new Set(n.map((e) => e.id)),
        c = SO && "ok" === SO.st,
        f = s.filter((e) => {
          const t = String(e.id || "");
          return 3 !== etat(t) && (i.has(t) || !(/^(aqc|aqh|br):/.test(t) || (c && /^(gift|scr|ch|hoho):/.test(t))));
        });
      let lu = 0;
      f.forEach((e) => !e.r && etat(e.id) > 1 && ((e.r = 1), (lu = 1)));
      lu && st.set(t, f);
      /* « Bravos reçus » avait un autre nom avant la v2224 (br:<nombre>:<heure>) : le même message n'est pas annoncé deux fois */
      n.forEach((e) => {
        const o = /^br:/.test(e.id) && !etat(e.id) && s.find((x) => /^br:\d+:\d{13}$/.test(x.id) && x.id.split(":")[1] === e.id.split(":")[1]);
        o && marque([e.id], o.r ? 2 : 1);
      });
      /* encore d'actualité après 20 jours : gardée parmi les récentes */
      const vieux = n.filter((e) => 3 === etat(e.id) && min() - (vus()[e.id] >> 2) > 28800);
      vieux.length && st.set("nt:vu", Object.assign({}, vus(), Object.fromEntries(vieux.map((e) => [e.id, min() * 4 + 3]))));
      f.length !== s.length && (st.set(t, f), (s = f), e("#ntp") && d());
      const u = new Set(s.map((e) => e.id)),
        h = n.filter((e) => !u.has(e.id) && 3 !== etat(e.id)),
        q = h.filter((e) => !etat(e.id)); // jamais annoncées, ici ou ailleurs
      if (h.length) {
        const a = Date.now();
        (h.forEach((e) => {
          ((e.at = etat(e.id) ? Math.min(a, (vus()[e.id] >> 2) * 6e4) : a), (e.r = etat(e.id) > 1 ? 1 : 0));
        }),
          st.set(t, [...h.slice().reverse(), ...s].slice(0, 50)),
          marque(q.map((e) => e.id), 1),
          q.length && (function (t) {
            let a = e("#ntt");
            (a ||
              ((a = document.createElement("button")),
              (a.id = "ntt"),
              (a.className = "ntt"),
              (a.type = "button"),
              document.body.appendChild(a),
              a.addEventListener("click", () => {
                (a.classList.remove("on"), nx(a.dataset.id), l(a.dataset.a, a.dataset.v));
              })),
              (a.dataset.id = t.id),
              (a.dataset.a = t.a),
              (a.dataset.v = t.v || ""),
              (a._im = "sem" === t.a && window.semVignette ? semVignette(t.v) : ""),
              (a.innerHTML = `${a._im ? `<i class="sv-vi">${a._im}</i>` : `<i>${t.ic}</i>`}<span><b>${esc(t.t)}</b><small>${esc(t.x)}</small></span>`),
              a.classList.remove("on"),
              a.offsetWidth,
              a.classList.add("on"),
              clearTimeout(a._t),
              (a._t = setTimeout(() => a.classList.remove("on"), 4800)));
            try {
              sfx(880, 0.12);
            } catch (e) {}
          })(q[q.length - 1]),
          e("#ntp") && d());
      }
      r();
    }
    function d() {
      const t = e("#ntp");
      if (!t) return;
      const s = a();
      t.innerHTML = `<section class="glass ntps" role="dialog" aria-label="Notifications"><div class="ntph"><h2>Notifications</h2><button class="lnk" data-a="ntClr"${s.length ? "" : " hidden"}>Tout effacer</button><button class="shb" data-a="ntClose" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>\n  <div class="ntl">${
        s.length
          ? s
              .map(
                (e, t, k) =>
                  (k = "sem" === e.a && window.semCarte && semCarte(e.v, e.x))
                    ? `<button class="nti sv-nt${e.r ? "" : " nw"}" data-a="ntGo" data-v="${t}">${k}</button>`
                    : `<button class="nti${e.r ? "" : " nw"}" data-a="ntGo" data-v="${t}"><i>${e.ic}</i><span><b>${esc(e.t)}</b><small>${esc(e.x)}</small><em>${((
                    e,
                  ) => {
                    const t = Math.round((Date.now() - e) / 6e4);
                    return t < 1
                      ? "à l’instant"
                      : t < 60
                        ? "il y a " + t + " min"
                        : t < 1440
                          ? "il y a " + Math.round(t / 60) + " h"
                          : "il y a " + Math.round(t / 1440) + " j";
                  })(e.at)}</em></span></button>`,
              )
              .join("")
          : '<p class="note" style="text-align:center;margin:24px 0">Aucune notification pour l’instant.<br>Les invitations, les poissons qui ont faim et les cadeaux arriveront ici.</p>'
      }</div></section>`;
    }
    function f() {
      const t = e("#ntp");
      t && t.remove();
    }
    /* vu sur un autre appareil : le petit message affiché s'en va, la liste et la pastille suivent */
    window.ntVu = () => {
      const t = e("#ntt.on");
      t && etat(t.dataset.id) > 1 && t.classList.remove("on");
      c();
      e("#ntp") && d();
    };
    ((window.ntBell = () => {
      const e = i();
      return `<button class="shb ntb" data-a="ntOpen" aria-label="Notifications${e ? " : " + e + " nouvelle" + (e > 1 ? "s" : "") : ""}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>${e ? `<b class="ntc">${e > 9 ? "9+" : e}</b>` : ""}</button>`;
    }),
      Object.assign(act, {
        ntOpen: () => {
          f();
          const e = document.createElement("div");
          ((e.id = "ntp"),
            (e.className = "ntp"),
            e.addEventListener("click", (t) => {
              t.target === e && f();
            }),
            document.body.appendChild(e),
            d(),
            a().some((e) => !e.r) &&
              setTimeout(() => {
                (st.set(
                  t,
                  a().map((e) => Object.assign(e, { r: 1 })),
                ),
                  marque(a().map((e) => e.id), 2),
                  r());
              }, 1200));
        },
        ntClose: f,
        ntClr: () => {
          (marque(a().map((e) => e.id), 3),
            a().some((e) => /^br:/.test(e.id)) && window.brVu && brVu(),
            st.set(t, []),
            d(),
            r());
        },
        ntGo: (e) => {
          const t = a()[+e];
          t && (nx(t.id), l(t.a, t.v));
        },
      }),
      setTimeout(c, 2500),
      setInterval(c, 4e3));
  })(),
  document.addEventListener(
    "toggle",
    (e) => {
      e.target.classList && e.target.classList.contains("gdet") && (window.GDO = e.target.open);
    },
    !0,
  ));
