function aqNameClose() {
  const e = $("#aqnm"),
    t = e && e.dataset.f;
  e && e.remove();
  const a = $("#nav");
  a && (a.hidden = !1);
  const s = t && document.querySelector('[data-a=aqbuy][data-v="f:' + t + '"]');
  s && s.focus();
}
function aqNameOpen(e) {
  const t = aqRead(),
    a = $("#aqnm");
  a && a.remove();
  const s = $("#nav");
  s && (s.hidden = !0);
  const n = aqRnd(t),
    o = document.createElement("div");
  ((o.className = "sfr"),
    (o.id = "aqnm"),
    (o.dataset.f = e.id),
    (o.dataset.s = n),
    o.setAttribute("role", "dialog"),
    o.setAttribute("aria-modal", "true"),
    o.setAttribute("aria-labelledby", "aqnt"),
    (o.innerHTML = `<div class="glass sfc aqnm"><h2 id="aqnt">Comment l’appeler ?</h2><div class="aqnp">${fishSVG(e)}</div><p class="note">${e.n} · ${e.p} 🫧</p><input class="ci nm" id="aqni" type="text" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${esc(n)}" aria-label="Nom du poisson (vide : nom au hasard)"><p class="note aqnh">Laisse vide : on choisit un nom au hasard.</p><button class="lnk" data-a="aqnr">Un autre nom au hasard</button><button class="btn" data-a="aqny">Adopter · ${e.p} 🫧</button><button class="btn alt" data-a="aqnc">Annuler</button></div>`),
    app.appendChild(o),
    o.addEventListener("click", (e) => {
      e.target === o && aqNameClose();
    }),
    o.addEventListener("keydown", (e) => {
      "Escape" === e.key
        ? (e.preventDefault(), aqNameClose())
        : "Enter" === e.key && "aqni" === e.target.id && (e.preventDefault(), act.aqny());
    }));
  const i = o.querySelector("[data-a=aqny]");
  i && i.focus();
}
function aqAdopt(e, t) {
  mt = "m-aq";
  const a = FISH.find((t) => t.id === e),
    s = aqRead();
  if (!a || s.f[e]) return void aqNameClose();
  if (Array.isArray(t)) return aqAdoptGr(aqGrN(e, s), t, s);
  if (!spend(a.p)) return void aqNameClose();
  const n = "gardien" === e && !(s.f.hockey && s.f.hockey.on),
    o = aqOn(s).length < aqMaxF() && !n ? 1 : 0;
  ((s.f[e] = { t: Date.now() - HR, on: o, n: t }), aqSave(s), aqNameClose(), aqShut(), aquaRefresh());
  const i = o
    ? "✦ " + t + " rejoint l’aquarium."
    : n
      ? t + " attend en réserve : il lui faut le poisson hockeyeur dans l’aquarium."
      : "Aquarium complet : " + t + " attend en réserve.";
  (msg(i),
    setTimeout(() => {
      const e = $("#m-aq");
      e && e.textContent === i && (e.textContent = "");
    }, 5e3),
    sfx(740, 0.3));
}
/* adopter tout un groupe d'un coup (AQGRP) : un seul prix, un nom chacun ; ceux qui n'ont pas de place attendent en réserve */
function aqAdoptGr(g, noms, s) {
  if (!g || !spend(g.p)) return void aqNameClose();
  const la = [],
    att = [];
  (g.ids.forEach((id, i) => {
    const on = aqOn(s).length < aqMaxF() ? 1 : 0;
    ((s.f[id] = { t: Date.now() - HR, on, n: noms[i] }), (on ? la : att).push(noms[i]));
  }),
    aqSave(s),
    aqNameClose(),
    aqShut(),
    aquaRefresh());
  const et = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + T(" et ") + l[l.length - 1]),
    m = !att.length
      ? T("✦ {n} rejoignent l’aquarium.", { n: et(la) })
      : la.length
        ? T("✦ {n} rejoint l’aquarium. Plus de place : {a} attend en réserve.", { n: et(la), a: et(att) })
        : T("Aquarium complet : {n} attendent en réserve.", { n: et(att) });
  (msg(m),
    setTimeout(() => {
      const e = $("#m-aq");
      e && e.textContent === m && (e.textContent = "");
    }, 5e3),
    sfx(740, 0.3));
}
((window.aqGainShow = (e) => {
  ((AQGN += e), clearInterval(AQGI), clearTimeout(AQGT));
  const t = Date.now(),
    a = $(".aqgn");
  (a && a.remove(),
    (AQGI = setInterval(() => {
      const e = AQS;
      if (
        e &&
        e.t &&
        e.t.isConnected &&
        (Object.values(e.F).some((e) => "done" !== e.mode && "back" !== e.mode) ||
          e.P.some((e) => 2 !== e.state)) &&
        Date.now() - t < 25e3
      )
        return;
      clearInterval(AQGI);
      const a = AQGN;
      AQGN = 0;
      const s = $(".aqhd .chip");
      if (!s || !a) return;
      const n = document.createElement("span");
      ((n.className = "aqgn"),
        n.setAttribute("role", "status"),
        (n.textContent = "+" + a + " 🫧"),
        s.insertAdjacentElement("beforebegin", n),
        (AQGT = setTimeout(() => {
          (n.classList.add("out"), setTimeout(() => n.remove(), 450));
        }, 5e3)));
    }, 200)));
}),
  setTimeout(() => {
    const e = act.aqtg;
    act.aqtg = (t) => {
      mt = "m-aq";
      const a = aqRead(),
        s = a.f.gardien,
        n = a.f.hockey;
      return "gardien" !== t || !s || s.on || (n && n.on)
        ? "hockey" === t && n && n.on && s && s.on
          ? ((n.on = 0),
            (s.on = 0),
            aqSave(a),
            aquaRefresh(),
            msg("Le gardien suit le hockeyeur en réserve."))
          : e(t)
        : msg("Le gardien a besoin du poisson hockeyeur dans l’aquarium.");
    };
    try {
      const e = aqRead();
      !e.f.gardien || !e.f.gardien.on || (e.f.hockey && e.f.hockey.on) || ((e.f.gardien.on = 0), aqSave(e));
    } catch (e) {}
  }, 0),
  Object.assign(act, {
    aqtab: (e) => aqTabTo(e),
    aqshop: () => aqTabTo("care" === aqTab || "inv" === aqTab ? "fish" : aqTab),
    aqinv: () => aqTabTo("inv"),
    aqclose: () => aqShut(),
    aqed: () => {
      /* fin du placement : on reste dans l’aquarium (plus d’ouverture de l’inventaire) */
      ((aqEd = !aqEd), aqEd && aqShut(), aquaRefresh());
      /* placement terminé : la consigne « Glisse… » s’en va avec lui (v2281) */
      aqEd || ((mt = "m-aq"), msg(""));
    },
    aqpr: () => {
      const e = aqRead();
      (Object.keys(e.p).forEach((t) => {
        const a = dget(t);
        if (a) {
          const s = dpos(a, { p: {} });
          e.p[t] = { x: s.x, b: aqBase(a, s.b), t: Date.now() };
        }
      }),
        aqSave(e),
        aquaRefresh());
    },
    aqfeed: () => {
      const e = aqRead();
      aqMt(e).late && aqOn(e).length
        ? ((mt = "m-aq"), msg(aqLateMsg()))
        : aqFeed(null);
    },
    aqcare: () => aqTabTo("care"),
    aqpb: (e) => aqPlBuy(e),
    aqpf: (e) => aqPlFeed(e),
    aqpa: () => aqPlFeed(),
    aqclean: (e) => {
      if (((mt = "m-aq"), Date.now() < aqBusy)) return;
      const t = aqRead();
      if ("w" !== e) return;
      t.wc = Date.now();
      (aqSave(t), aqPlay(e));
      const a = aqMt(t);
      (msg(
        "✦ Eau changée : elle est toute claire." +
          (a.late
            ? " Il faut encore changer l’eau."
            : aqHg(t).length
              ? " Tes poissons te redonnent des bulles !"
              : ""),
      ),
        vib([15, 30, 15]));
    },
    aqfish: (e) => {
      {
        const t = document.querySelector('.tank .fx[data-id="' + e + '"]');
        t &&
          (t.classList.remove("tap"),
          t.offsetWidth,
          t.classList.add("tap"),
          clearTimeout(t._tp),
          (t._tp = setTimeout(() => t.classList.remove("tap"), 900)));
      }
      if (((mt = "m-aq"), !aqFeed(e))) {
        const t = aqRead(),
          a = t.f[e];
        (!a ||
          !a.on ||
          (AQS && AQS.F[e] && "done" !== AQS.F[e].mode) ||
          aqDash(document.querySelector('.tank .fx[data-id="' + e + '"]')),
          a &&
            a.on &&
            !aqMt(t).late &&
            msg(aqNames(t)[e] + " est rassasié · prochain repas dans " + aqFmt(a.t + HR - Date.now()) + "."));
      }
    },
    aqbuy: (e) => aqBuy(e),
    aqdc: (e) => {
      "xfeu" === e && aqFw();
      const t = document.querySelector('.tank .dc[data-id="' + e + '"]:not(.lgo)');
      if (!t) return;
      t.classList.remove("dtap");
      t.getBoundingClientRect();
      t.classList.add("dtap");
      clearTimeout(t._dt);
      t._dt = setTimeout(() => t.classList.remove("dtap"), 2100);
      (window.AQD2 && AQD2.toucher(e, t)) || sfx(520 + (hs(e) % 7) * 90, 0.25);
      vib(10);
    },
    aqtg: (e) => {
      mt = "m-aq";
      const t = aqRead(),
        a = t.f[e];
      if (a) {
        if (a.on) a.on = 0;
        else {
          if (aqOn(t).length >= aqMaxF())
            return msg(
              "L’aquarium est complet (" + aqMaxF() + " / " + aqMaxF() + ") : mets d’abord un poisson en réserve.",
            );
          a.on = 1;
        }
        (aqSave(t), aquaRefresh());
      }
    },
    aqdt: (e) => {
      const t = aqRead();
      void 0 !== t.d[e] && ((t.d[e] = t.d[e] ? 0 : 1), aqSave(t), aquaRefresh());
    },
    aqws: (e) => {
      const t = aqRead();
      t.ws.includes(e) && ((t.w = e), aqSave(t), aquaRefresh());
    },
  }),
  Object.assign(act, {
    aqnr: (v) => {
      const e = $("#aqnm"),
        T = e ? [...e.querySelectorAll("input.nm")] : [],
        t = T[+v || 0];
      if (!t) return;
      let a;
      for (let i = 0; i < 9; i++) if (((a = aqRnd(aqRead(), t.placeholder)), !T.some((x) => x.placeholder === a))) break;
      (+v || (e.dataset.s = a), (t.placeholder = a));
    },
    aqny: () => {
      const e = $("#aqnm");
      if (!e) return;
      const N = [...e.querySelectorAll("input.nm")].map((t) => aqClN(t.value) || t.placeholder);
      aqAdopt(e.dataset.f, N.length > 1 ? N : N[0] || e.dataset.s);
    },
    aqnc: () => aqNameClose(),
  }));
