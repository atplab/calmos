/* Inventaire commun à tous les aquariums : poissons, décors et fonds appartiennent au joueur, pas à un bassin.
   Chaque bassin garde son propre état (e.f / e.d / e.ws) ; les objets des autres bassins y sont recopiés
   en « réserve » (drapeaux e.vf / e.vd = copie, non comptée dans la progression) et un objet n'est actif
   que dans un seul bassin à la fois. Interface en cartes : onglets, filtres, grille. */
(() => {
  if (typeof aqRead !== "function" || typeof aqInv !== "function") return;
  const KS = ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aq7", "aqpo"],
    NM = { aq: "Lagon", aq2: "Atlantide", aq3: "Sakura", aq4: "Grotte abyssale", aq5: "Grand récif", aq6: "Aquarium des étoiles", aq7: "Mangrove", aqpo: "Aquarium polaire" },
    cur = () => ($(".aqfs") || window.__aqin ? { b: "aq2", c: "aq3", d: "aq4", e: "aq5", f: "aq6", h: "aq7", po: "aqpo" }[window.AQMD && AQMD()] || "aq" : "aq");

  /* ---------- Synchronisation des copies entre bassins ---------- */
  /* une seule fois : un même objet actif dans plusieurs bassins reste actif dans le premier seulement */
  const unify = () => {
    if (st.get("aq:iv1", 0)) return;
    const seen = { f: {}, d: {} };
    KS.forEach((o) => {
      const x = st.get(o, null);
      if (!x || !x.f || !x.d) return;
      let ch = 0;
      Object.keys(x.f).forEach((id) => {
        if (!x.f[id] || !x.f[id].on) return;
        seen.f[id] ? ((x.f[id].on = 0), (ch = 1)) : (seen.f[id] = 1);
      });
      Object.keys(x.d).forEach((id) => {
        if (!x.d[id]) return;
        seen.d[id] ? ((x.d[id] = 0), (ch = 1)) : (seen.d[id] = 1);
      });
      ch && st.set(o, x);
    });
    st.set("aq:iv1", 1);
  };
  const sync = (e) => {
    if (!e || !e.f) return e;
    unify();
    const k = cur();
    e.vf = e.vf || {};
    e.vd = e.vd || {};
    KS.forEach((o) => {
      if (o === k) return;
      const x = st.get(o, null);
      if (!x || !x.f || !x.d) return;
      Object.keys(x.f).forEach((id) => {
        const s = x.f[id];
        if (!s) return;
        const m = e.f[id];
        if (!m) {
          e.f[id] = { t: s.t, on: 0 };
          s.n && (e.f[id].n = s.n);
          e.vf[id] = 1;
        } else if (e.vf[id]) {
          if (m.on) delete e.vf[id];
          else if (!(x.vf && x.vf[id])) {
            m.t = s.t;
            s.n && (m.n = s.n);
          }
        }
      });
      Object.keys(x.d).forEach((id) => {
        if (void 0 === e.d[id]) {
          e.d[id] = 0;
          e.vd[id] = 1;
        } else if (e.vd[id]) e.d[id] ? delete e.vd[id] : 0;
      });
      (x.ws || []).forEach((w) => e.ws.includes(w) || e.ws.push(w));
    });
    return e;
  };
  {
    const _rd = aqRead;
    aqRead = function () {
      const e = _rd.apply(this, arguments);
      try {
        sync(e);
      } catch (x) {}
      return e;
    };
  }

  /* ---------- Déplacement : l'objet quitte son ancien bassin ---------- */
  const takeOver = (kind, id, b) => {
    const k = cur();
    KS.forEach((o) => {
      if (o === k) return;
      const x = st.get(o, null);
      if (!x || !x[kind] || !x[kind][id] && !(kind === "d" && void 0 !== x.d[id])) return;
      if ("f" === kind) {
        const s = x.f[id];
        if (!(x.vf && x.vf[id])) {
          b.f[id].t = s.t;
          s.n && (b.f[id].n = s.n);
        }
        s.on = 0;
        (x.vf = x.vf || {})[id] = 1;
      } else {
        x.d[id] = 0;
        x.p && delete x.p[id];
        (x.vd = x.vd || {})[id] = 1;
      }
      x.at = Date.now();
      st.set(o, x);
    });
    const v = "f" === kind ? b.vf : b.vd;
    v && delete v[id];
    aqSave(b);
    aquaRefresh();
  };
  setTimeout(() => {
    const _tg = act.aqtg,
      _dt = act.aqdt;
    act.aqtg = function (id) {
      const was = (aqRead().f[id] || {}).on,
        r = _tg.apply(this, arguments),
        b = aqRead();
      try {
        !was && b.f[id] && b.f[id].on && takeOver("f", id, b);
      } catch (x) {}
      return r;
    };
    act.aqdt = function (id) {
      const was = aqRead().d[id];
      if (!was && aqDecN(aqRead()) >= aqMaxD())
        return msg("L’aquarium est plein (30 / 30 décors) : range d’abord un décor.");
      const r = _dt.apply(this, arguments),
        b = aqRead();
      try {
        !was && b.d[id] && takeOver("d", id, b);
      } catch (x) {}
      return r;
    };
  }, 80);

  /* ---------- Interface ---------- */
  let tab = "fish",
    flt = "all",
    arm = null;
  const where = (kind, id) => {
    const k = cur();
    for (const o of KS) {
      if (o === k) continue;
      const x = st.get(o, null);
      if (!x || !x[kind]) continue;
      if ("f" === kind ? x.f[id] && x.f[id].on : x.d[id] === 1) return o;
    }
    return null;
  };
  const card = (cls, badge, pic, name, sub, btn) =>
    `<div class="ivc ${cls}"><span class="ivb">${badge}</span>${pic}<b>${name}</b><small>${sub}</small>${btn}</div>`;
  const st3 = (here, away) => (here ? "here" : away ? "away" : "stored");
  const BADGE = { here: "✓ Ici", stored: "Rangé" };
  const btnTxt = { here: "Ranger", stored: "Mettre ici", away: "Déplacer ici" };

  aqInv = function () {
    const e = aqRead(),
      t = $("#aql");
    if (!t) return;
    const nm = aqNames(e),
      pl = typeof aqpO === "function" ? aqpO(e) : {},
      hasPl = typeof AQPT !== "undefined" && AQPT.some((p) => pl[p.id]),
      nowhere = (kind, id) => where(kind, id),
      items = {
        fish: FISH.filter((x) => e.f[x.id]).map((x) => {
          const aw = e.f[x.id].on ? null : nowhere("f", x.id),
            s = st3(e.f[x.id].on, aw);
          return {
            s,
            h: card(
              s + (x.pk ? " pk" : ""),
              x.pk && "here" !== s ? "❄ " + (aw ? NM[aw] : "Rangé") : "away" === s ? NM[aw] : BADGE[s],
              `<div class="ivp">${fishSVG(x)}</div>`,
              esc(nm[x.id]),
              esc(x.n),
              `<button class="sb" data-a="aqtg" data-v="${x.id}">${btnTxt[s]}</button>`,
            ),
          };
        }),
        deco: DECO.filter((x) => void 0 !== e.d[x.id]).map((x) => {
          const aw = e.d[x.id] ? null : nowhere("d", x.id),
            s = st3(e.d[x.id], aw),
            c = (e.dc && e.dc[x.id]) || 0;
          return {
            s,
            h: card(
              s + (x.pk ? " pk" : ""),
              x.pk && "here" !== s ? "❄ " + (aw ? NM[aw] : "Rangé") : "away" === s ? NM[aw] : BADGE[s],
              `<div class="ivp"><svg viewBox="${x.vb || "0 0 100 100"}" aria-hidden="true">${window.AQACCORD ? AQACCORD.vue(x) : x.svg}</svg></div>`,
              x.n,
              (x.pk ? "Pack Polaire" : "Décor") + (c ? " · ×" + (c + 1) : "") + (window.aqDecoIci && aqDecoIci(x.id) ? ' · <span class="aqth">✦ thème</span>' : ""),
              `<button class="sb" data-a="aqdt" data-v="${x.id}">${btnTxt[s]}</button>` +
                (c
                  ? `<button class="sb ivrm" data-a="aqdrm" data-v="${x.id}">${arm === x.id ? "Confirmer ?" : "Retirer 1 copie"}</button>`
                  : ""),
            ),
          };
        }),
        bg: [].map((w) => {
          const on = e.w === w.id;
          return {
            s: on ? "here" : "stored",
            h: card(
              (on ? "here" : "stored") + (w.pk ? " pk" : ""),
              on ? "✓ Actuel" : "Débloqué",
              `<div class="ivp ivw${w.sd ? " sdw" : ""}" data-w="${w.id}" style="--w1:${w.c1};--w2:${w.c2}"></div>`,
              w.n,
              w.id === "polaire" ? "Sable en neige" : w.sd ? "Sable : " + w.sd.toLowerCase() : "Fond",
              `<button class="sb" data-a="aqws" data-v="${w.id}"${on ? " disabled" : ""}>${on ? "Choisi" : "Choisir"}</button>`,
            ),
          };
        }),
      },
      nd = items.deco.length,
      TABS = [
        ["fish", "🐟", "Poissons", items.fish.length],
        ["deco", "🌿", "Décors", nd],
      ];
    hasPl && TABS.push(["pl", "🌱", "Plantes", AQPT.filter((p) => pl[p.id]).length]);
    TABS.some((x) => x[0] === tab) || (tab = "fish");
    const sum = `<div class="ivs"><div><b>${aqOn(e).length} / ${aqMaxF()}</b><small>poissons ici</small></div><div><b>${aqDecN(e)} / ${aqMaxD()}</b><small>décors ici</small></div><div><b>×${frN(aqM(e) / 1e3)}</b><small>bonus de bulles</small></div>${window.aqHarm ? `<div class="ivh"><b>+${aqHarm(e)} %</b><small>harmonie</small></div>` : ""}</div>`,
      tabs = `<div class="ivt" role="tablist">${TABS.map(([k, ic, n, c]) => `<button role="tab" aria-selected="${k === tab}" data-a="ivt" data-v="${k}"><span>${ic}</span>${n}<em>${c}</em></button>`).join("")}</div>`;
    let body = "";
    if ("pl" === tab) body = aqPlInv(e);
    else {
      const list = items[tab],
        cnt = (s) => list.filter((x) => x.s === s).length;
      "bg" === tab || list.some((x) => x.s === flt) || "all" === flt || (flt = "all");
      const F = [
          ["all", "Tout", list.length],
          ["here", "Ici", cnt("here")],
          ["stored", "Rangés", cnt("stored")],
          ["away", "Ailleurs", cnt("away")],
        ].filter((f) => "bg" !== tab && (f[0] === "all" || f[2] > 0 || f[0] === flt)),
        shown = list.filter((x) => "all" === flt || x.s === flt),
        order = { here: 0, stored: 1, away: 2 };
      shown.sort((a, b) => order[a.s] - order[b.s]);
      body =
        ("deco" === tab
          ? `<div class="aqf aqed"><div><b>Placer les décors</b><small>Déplace tes décors où tu veux dans l’aquarium.</small></div><button class="btn" data-a="aqed">Déplacer</button></div>` +
            (Object.keys(e.p).length ? '<button class="lnk" data-a="aqpr">Remettre les décors à leur place</button>' : "")
          : "") +
        (F.length > 1
          ? `<div class="ivf">${F.map(([k, n, c]) => `<button aria-pressed="${k === flt}" data-a="ivf" data-v="${k}">${n} <em>${c}</em></button>`).join("")}</div>`
          : "") +
        (shown.length
          ? `<div class="ivg">${shown.map((x) => x.h).join("")}</div>`
          : `<p class="aqc">${list.length ? "Rien dans cette catégorie." : "Rien pour l’instant : va faire un tour à la boutique."}</p>`);
    }
    ((t.innerHTML = sum + tabs + body),
      aqpO(e) && Object.keys(aqpO(e)).length ? (t.dataset.ps = aqpSig(e)) : delete t.dataset.ps);
  };
  Object.assign(act, {
    aqdrm: (v) => {
      if (arm !== v) return ((arm = v), aqInv());
      arm = null;
      const s = aqRead(),
        n = (s.dc && s.dc[v]) || 0;
      if (!n) return aqInv();
      delete s.p[v + "#" + n];
      n > 1 ? (s.dc[v] = n - 1) : delete s.dc[v];
      (s.dct = s.dct || {})[v] = Date.now();
      aqSave(s);
      aquaRefresh();
      aqInv();
    },
    ivt: (v) => {
      ((tab = v), (flt = "all"), aqInv());
    },
    ivf: (v) => {
      ((flt = v), aqInv());
    },
  });
})();
