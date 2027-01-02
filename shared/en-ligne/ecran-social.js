setTimeout(
  () =>
    Object.assign(act, {
      cvFav: (f) => {
        const on = !cvFv(f),
          b = Object.assign({}, st.get("cv:fav", {}) || {});
        (on ? (b[f] = 1) : delete b[f], st.set("cv:fav", b));
        const m = st.get("soc:me", null);
        if (m) {
          ((m.cf = Object.assign({}, m.cf)),
            (m.cf[f] = on ? Date.now() : -Date.now()),
            st.set("soc:me", m),
            socLater());
        }
        (shToast(on ? "Ami mis en favori ⭐" : "Favori retiré."), (SO.h = ""), socRefresh());
      },
      cvRep: (f) => {
        const n = cvNm(f);
        /* v2083 : dans l'app, avec un compte, le signalement s'écrit et part sans en sortir (messagerie des avis) */
        if (window.__fb && __fb.avPut && SO.uid) {
          (act.cvOpen("zeni"), (SO.sgn = { f, n }), (SO.cvPn = "msg"), (SO.h = ""), socRefresh(), cvBot());
          return void setTimeout(() => {
            const i = document.getElementById("soc-cvin");
            i && i.focus();
          }, 80);
        }
        location.href =
          "mailto:nextonset@pm.me?subject=" +
          encodeURIComponent("Signalement Calmos") +
          "&body=" +
          encodeURIComponent(
            "Signalement d’un joueur sur Calmos\nPseudo : " +
              n +
              "\nIdentifiant : " +
              f +
              "\n\nDécris ce qui s’est passé :\n",
          );
      },
      cvBlk: (f) => {
        const b = Object.assign({}, st.get("blk", {}) || {});
        (b[f] ? delete b[f] : (b[f] = 1),
          st.set("blk", b),
          shToast(b[f] ? "Joueur bloqué : tu ne vois plus ses messages." : "Joueur débloqué."),
          (SO.h = ""),
          socRefresh());
      },
      cvOpen: (f) => {
        ((CV.seen[f] = new Map()),
          (SO.cvOt = performance.now()),
          (SO.cvPn = ""),
          (SO.cv = f),
          (SO.cvErr = ""),
          (SO.cvIn = ""),
          (SO.sgn = null),
          (SO.pf = ""),
          cvWatch(f),
          "zeni" === f && znAvLoad(),
          cvRead(f),
          (SO.h = ""),
          socRefresh(),
          cvScroll(),
          socDot(),
          window.scrollTo(0, 0));
      },
      cvBack: () => {
        ((SO.cv = ""), (SO.h = ""), socRefresh());
      },
      cvProf: (e) => {
        ((SO.cv = ""),
          (SO.pf = e),
          (SO.pt = ""),
          (SO.rm = ""),
          (SO.ms = ""),
          (SO.h = ""),
          socRefresh(),
          window.scrollTo(0, 0));
      },
      cvPn: (k) => {
        ((SO.cvPn = SO.cvPn === k ? "" : k),
          (SO.cvPt = performance.now()),
          cvBot() || ((SO.h = ""), socRefresh()),
          "msg" === SO.cvPn &&
            setTimeout(() => {
              const i = document.getElementById("soc-cvin");
              i && i.focus();
            }, 60),
          cvScroll());
      },
      cvPg: (v) => {
        ((SO.cv = ""), (SO.cvPn = ""), act.socPlay(v));
      },
      avOpen: () => {
        ((SO.cv = "__av"),
          (ZEN.ld = 1),
          (SO.h = ""),
          socRefresh(),
          window.scrollTo(0, 0),
          __fb
            .avList()
            .then((L) => {
              ZEN.L = L;
            })
            .catch((e) => {
              ((ZEN.L = []), (SO.ms = "Avis indisponibles. " + scrWhy(e)));
            })
            .finally(() => {
              ((ZEN.ld = 0), (SO.h = ""), socRefresh());
            }));
      },
      znAsk: (v) => {
        const [a, b] = String(v).split(":").map(Number);
        znAsk(a, b);
      },
      stkSend: (k) => {
        STK[k] &&
          SO.cv &&
          "zeni" !== SO.cv &&
          ((SO.cvPn = ""), cvBot(), cvSend(SO.cv, { t: Date.now(), k: "stk", s: k }));
      },
      znR: (v) => {
        ZNR[v] &&
          ((SO.znR = v),
          document.querySelectorAll(".cvrc").forEach((b) => b.classList.toggle("on", b.dataset.v === v)),
          (() => {
            const i = document.getElementById("soc-cvin");
            i && ((i.placeholder = ZNR[znRt()].p), i.focus());
          })());
      },
      cvSendB: () => {
        const i = document.getElementById("soc-cvin"),
          v = ((i && i.value) || "").trim().slice(0, "zeni" === SO.cv ? 600 : 300);
        if (!v || !SO.cv) return;
        if (SO.sgn && "zeni" === SO.cv) {
          const s = SO.sgn;
          return (
            (SO.sgn = null),
            (SO.cvIn = ""),
            void cvSend("zeni", { t: Date.now(), x: ("Signalement · " + s.n + " (" + s.f + ")\n" + v).slice(0, 700) }).then((ok) => {
              (ok ? shToast("Signalement envoyé. Merci.") : ((SO.sgn = s), (SO.cvIn = v)), cvBot());
            })
          );
        }
        ((SO.cvIn = ""),
          (SO.cvErr = ""),
          i && (i.value = ""),
          cvSend(SO.cv, { t: Date.now(), x: v }).then(() => {
            const i = document.getElementById("soc-cvin");
            i && i.focus();
          }));
      },
      cvRes: (g) => {
        const f = SO.cv;
        SO.cv = "";
        if (g === "scrabble") {
          st.set("scr:mode", "s");
          scrOpen(f);
        } else if (g === "chess") {
          (st.set("sg:sel", "chess"), act.open("jeuxsociete"));
          setTimeout(() => act.chOpen(f), 150);
        } else if (g === "draughts") {
          (st.set("sg:sel", "draughts"), act.open("jeuxsociete"));
          setTimeout(() => act.dmOpen(f), 300);
        }
      },
      cvGo: (v) => {
        const f = SO.cv,
          [g, c] = String(v || "").split(":");
        /* air hockey (v1986) : la partie se rejoint tout de suite avec le code de l'invitation (avant : menu seulement) */
        if ("airhockey" === g) {
          const k = /^[a-z0-9]{4,24}$/.test(c || "") ? c : ((window.ahInv ? ahInv() : []).find((x) => x.id === f) || {}).g;
          return ((SO.cv = ""), act.open(g), void (k && act.ahJoin && act.ahJoin(k, f)));
        }
        if (CVX[g]) return cvPlus(g);
        ((SO.cv = ""),
          "scrabble" === g
            ? (st.set("scr:mode", "s"), scrOpen(f))
            : "draughts" === g
              ? ((st.set("sg:sel", "draughts"), act.open("jeuxsociete")), setTimeout(() => act.dmOpen(f), 300))
              : "billard" === g
                ? (act.open(g), setTimeout(() => act.biOn && act.biOn(f, 1), 500))
              : "chess" === g
                ? ((st.set("sg:sel", "chess"), act.open("jeuxsociete")), setTimeout(() => act.chOpen(f), 300))
              : "hoho" === g
                ? (act.open(g), hohoRejoint(f))
                : act.open(g));
      },
    }),
  0,
);
document.addEventListener("input", (e) => {
  "soc-cvin" === e.target.id && (SO.cvIn = e.target.value);
});
document.addEventListener("mousedown", (e) => {
  e.target.closest && e.target.closest(".cvsend, .pt-cvsend") && e.preventDefault(); // le champ garde le focus : le clavier reste ouvert
});
document.addEventListener("keydown", (e) => {
  "soc-cvin" === e.target.id && "Enter" === e.key && (e.preventDefault(), act.cvSendB && act.cvSendB());
});
(() => {
  const V = window.visualViewport;
  let y = 0,
    on = 0,
    raf = 0;
  const R = () => document.querySelector(".cvf.cvfx"),
    pos = () => {
      if (!on) return;
      const r = R();
      if (!r) return;
      Math.abs(scrollY - y) > 1 && window.scrollTo(0, y);
      /* place naturelle du champ, relue à chaque fois : si la page a déjà été raccourcie, il n'y a rien à remonter */
      const n = r.getBoundingClientRect().top - (r._d || 0),
        d = Math.min(0, Math.round(CLAV.bas() - r.offsetHeight - 8 - n));
      r._d = d;
      r.style.transform = d ? `translateY(${d}px)` : "";
    },
    loop = (t) => {
      (pos(), performance.now() < t && (raf = requestAnimationFrame(() => loop(t))));
    };
  (V && (V.addEventListener("resize", pos), V.addEventListener("scroll", pos)),
    window.addEventListener("scroll", pos, { passive: !0 }),
    document.addEventListener("focusin", (e) => {
      if ("soc-cvin" !== e.target.id) return;
      const r = e.target.closest(".cvf"),
        b = document.getElementById("cvbt");
      if (!r) return;
      ((y = scrollY),
        (on = 1),
        b && (b.style.minHeight = b.offsetHeight + "px"),
        (r.style.transform = ""),
        (r._d = 0),
        r.classList.add("cvfx"),
        pos(),
        cancelAnimationFrame(raf),
        loop(performance.now() + 900),
        setTimeout(() => {
          const l = document.getElementById("cvl");
          l && (l.scrollTop = l.scrollHeight);
        }, 350));
    }),
    document.addEventListener("focusout", (e) => {
      "soc-cvin" === e.target.id &&
        setTimeout(() => {
          const a = document.activeElement;
          if (a && "soc-cvin" === a.id) return;
          on = 0;
          const r = R(),
            b = document.getElementById("cvbt");
          (r && (r.classList.remove("cvfx"), (r.style.transform = "")), b && (b.style.minHeight = ""));
        }, 120);
    }));
})();
function socRefresh() {
  if (!socOn()) return;
  const e = $("#soc");
  if (!e) return;
  if (SO.cv && "__av" !== SO.cv && "" !== SO.h) {
    const w = e.querySelector(".cvw[data-f]");
    if (w && w.dataset.f === SO.cv) {
      const l = w.querySelector("#cvl"),
        x = cvList(SO.cv);
      if (l && l.dataset.k !== x.k) {
        const nb = l.scrollHeight - l.scrollTop - l.clientHeight < 80;
        ((l.innerHTML = x.h), (l.dataset.k = x.k), nb && (l.scrollTop = l.scrollHeight));
      }
      return;
    }
  }
  const t = socBody();
  if (t === SO.h) return;
  /* les dessins de poissons reçoivent des identifiants neufs à chaque rendu (_1, _2…) :
     on les ignore pour comparer, sinon tout l'écran était réécrit à chaque appel et les fonds clignotaient */
  const sansIds = (h) => h.replace(/(\bid="[^"]*|url\(#[^)]*|href="#[^"]*)_[0-9a-z]+(?=[")])/g, "$1");
  if (SO.h && sansIds(t) === sansIds(SO.h)) return;
  SO.h = t;
  const a = document.activeElement,
    s = a && e.contains(a) ? a.id : "",
    n = s ? a.selectionStart : 0,
    o = s ? a.selectionEnd : 0;
  if (((e.innerHTML = t), s)) {
    const e = document.getElementById(s);
    if (e) {
      e.focus();
      try {
        e.setSelectionRange(n, o);
      } catch (e) {}
    }
  }
}
function socScreen() {
  ((cur = null),
    (origin = "home"),
    nv("soc"),
    (mt = "m"),
    (SO.want = !0),
    (SO.cf = ""),
    (SO.rm = ""),
    (SO.pf = ""),
    (SO.h = ""),
    (app.innerHTML = `<header class="top"><h1>Social</h1><div class="tr"><button class="hb pt-aide" data-a="ptAide" aria-label="Lire un bateau">?</button><div class="chip">🫧 ${FLX()}</div></div></header><div id="soc" class="soc"></div>`),
    (SO.ms = ""),
    (SO.cv = ""),
    (SO.cvPn = ""),
    (SO.mse = !1),
    SO.col || "conn" === SO.st ? socMine() : socInit(),
    socSeen(),
    socDot(),
    socRefresh(),
    window.scrollTo(0, 0));
}
const socFail = (e) => {
  ((SO.ms = e), (SO.mse = !0), (SO.cf = ""), socRefresh());
};
function socAddId(e) {
  const t = st.get("soc:me", null);
  return t.fr[e] > 0
    ? "dup"
    : Object.values(t.fr).filter((e) => e > 0).length >= 30
      ? "max"
      : ((t.fr[e] = Math.max(Date.now(), Math.abs(t.fr[e] || 0) + 1)), st.set("soc:me", t), socLater(), "ok");
}
