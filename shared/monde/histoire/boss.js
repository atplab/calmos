const BT = [];
const BF = [392, 440, 523, 587, 659, 784];
function bossScreen() {
  const e = styRead(),
    t = sCh(e.p),
    a = BOSS[t],
    s = a.n.replace(/^le/, "Le"),
    n = [3, 4, 5].map((e) => e + Math.floor(t / 3));
  (BT.splice(0).forEach(clearTimeout), (cur = "boss"), nv("daily"), ($("#nav").hidden = !0), (mt = "m"));
  let o = 0,
    i = [],
    r = 0,
    l = "idle";
  const c = (e, t) =>
      BT.push(
        setTimeout(() => {
          $("#cst") && e();
        }, t),
      ),
    d = (e) => {
      const t = $("#m");
      t && (t.textContent = e);
    };
  app.innerHTML = `<div class="top stk">${bk("day")}<span class="tl">Le gardien</span><div class="tr"><div class="chip">🫧 ${FLX()}</div></div></div><section class="glass play pg-boss" id="bsec"><h2>${s}</h2><p class="bi">${a.i}</p><div class="bdots" id="bdots">${n.map(() => "<i></i>").join("")}</div><div class="cst" id="cst">${BF.map(
    (e, t) => {
      const a = ((60 * t - 90) * Math.PI) / 180;
      return `<button class="cs" data-a="bst" data-v="${t}" aria-label="Perle ${t + 1}" style="left:${(50 + 37 * Math.cos(a)).toFixed(1)}%;top:${(50 + 37 * Math.sin(a)).toFixed(1)}%;--h:${52 * t + 30}"><svg viewBox="-24 -24 48 48" aria-hidden="true"><polygon points="${Array.from({ length: 20 }, (_, i) => (21 * Math.cos((i * Math.PI) / 10)).toFixed(1) + "," + (21 * Math.sin((i * Math.PI) / 10)).toFixed(1)).join(" ")}" /></svg></button>`;
    },
  ).join(
    "",
  )}</div><p class="m" id="m" role="status" aria-live="polite">Prêt ? Regarde bien les perles.</p><button class="btn" id="bgo" data-a="bgo">Commencer</button></section>`;
  const f = (e, t) => {
      const a = document.querySelector('.cs[data-v="' + e + '"]');
      a && (a.classList.add("on"), sfx(BF[e], 0.35), c(() => a.classList.remove("on"), t || 420));
    },
    u = () => {
      const e = [];
      for (let t = 0; t < n[o]; t++) {
        let a;
        do {
          a = (6 * Math.random()) | 0;
        } while (t && a === e[t - 1]);
        e.push(a);
      }
      return e;
    },
    h = () => {
      ((l = "show"),
        d("Regarde bien…"),
        i.forEach((e, t) => c(() => f(e), 500 + 800 * t)),
        c(
          () => {
            ((l = "in"), (r = 0), d("À toi : refais la suite."));
          },
          500 + 800 * i.length,
        ));
    };
  ((act.bgo = () => {
    if ("idle" !== l) return;
    const e = $("#bgo");
    (e && (e.hidden = !0), (i = u()), h());
  }),
    (act.bst = (e) => {
      if ("in" === l) {
        if ((f((e = +e), 260), e !== i[r]))
          return ((l = "show"), d("Pas tout à fait… regarde encore, sans te presser."), void c(h, 1100));
        if (!(++r < i.length)) {
          if (
            ((l = "wait"),
            o++,
            document.querySelectorAll("#bdots i").forEach((e, t) => e.classList.toggle("on", t < o)),
            o < n.length)
          )
            return (
              d("Bien vu ✦ Une autre suite…"),
              void c(() => {
                ((i = u()), h());
              }, 1300)
            );
          c(() => {
            const e = styRead();
            (styGate(e) && ((e.bw = e.p), styWrite(e), (fl += 20), st.set("fl", fl)),
              sfx(784, 0.7),
              vib([30, 60, 30]),
              chip(),
              ($("#bsec").innerHTML =
                `<h2>${s} s’apaise</h2><p class="bi">Le chemin s’ouvre devant le petit bonhomme.</p><p class="big">+20 bulles</p><button class="btn" data-a="bend">Continuer le voyage</button>`));
          }, 700);
        }
      }
    }));
}
