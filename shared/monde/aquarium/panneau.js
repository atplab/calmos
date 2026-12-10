const GLW = {
  guirlande: () => {
    const e = ["#ff6b6b", "#ffd66b", "#6bd4ff", "#8dff9c", "#d08bff"],
      t = [];
    let a = 0;
    for (let s = 0; s < 4; s++)
      [0.25, 0.5, 0.75].forEach((n) => {
        (t.push([
          25 * s + 2 * (1 - n) * n * 12.5 + n * n * 25,
          (1 - n) * (1 - n) + 2 * (1 - n) * n * 15 + n * n * 2,
          26,
          e[a % 5],
        ]),
          a++);
      });
    return t;
  },
  lampions: () => [
    [20, 33, 110, "#ffb86b"],
    [50, 49, 110, "#ff8aa8"],
    [80, 29, 110, "#ffe08a"],
  ],
  lanterne: () => [[50, 52, 330, "#ffcf7a"]],
  xfeu: () => [
    [50, 58, 300, "#ffd27a"],
    [50, 58, 200, "#ff8ad8"],
  ],
  meduse: () => [[50, 42, 260, "#c9a8ff"]],
  cristal: () => [[50, 50, 300, "#bfe8ff"]],
};
function aqGlowEl(e, t) {
  const a = GLW[e.base || e.id];
  if (!a) return "";
  const s = a(),
    n = [...new Set(s.map((e) => e[3]))];
  return `<svg class="dc lgo ${e.k || ""}" viewBox="${e.vb || "0 0 100 100"}" style="left:${t.x}%;width:${dW(e, t.z)}%;bottom:${t.b}%;aspect-ratio:${e.ar || 1};${t.r ? "rotate:" + t.r + "deg;" : ""}${"float" === e.k ? "animation-delay:" + (-hs(e.id) % 7) + "s" : ""}" aria-hidden="true"><defs>${n.map((e) => `<radialGradient id="lg${e.slice(1)}"><stop offset="0" stop-color="${e}" stop-opacity=".62"/><stop offset=".4" stop-color="${e}" stop-opacity=".22"/><stop offset="1" stop-color="${e}" stop-opacity="0"/></radialGradient>`).join("")}</defs>${s.map(([e, t, a, s]) => `<circle cx="${e.toFixed(1)}" cy="${t.toFixed(1)}" r="${a}" fill="url(#lg${s.slice(1)})"/>`).join("")}</svg>`;
}
function aqLit() {
  if (document.hidden || document.querySelector("#aqsh.open")) return;
  const e = document.querySelector("#tank");
  if (!e) return;
  /* v1792 : --sun est posée sur #tank par aqVars : la lire dans le style du bassin ne force aucun recalcul
     (getComputedStyle, 3 fois par seconde, recalculait toute la page) */
  const t = parseFloat(e.style.getPropertyValue("--sun") || getComputedStyle(e).getPropertyValue("--sun")),
    a = [...e.querySelectorAll(".fx")],
    s =
      isNaN(t) || t > 0.97
        ? []
        : [...e.querySelectorAll(".lgo circle")].map((e) => {
            const t = e.getBoundingClientRect(),
              a = /lg([0-9a-f]{6})/i.exec(e.getAttribute("fill") || "");
            return {
              x: t.left + t.width / 2,
              y: t.top + t.height / 2,
              r: 0.34 * t.width,
              c: a ? "#" + a[1] : "#ffd98a",
            };
          });
  a.forEach((e) => {
    let a = 0,
      n = "";
    if (s.length && !e._qt) {
      const t = e.getBoundingClientRect(),
        o = t.left + t.width / 2,
        i = t.top + t.height / 2;
      s.forEach((e) => {
        const t = Math.max(0, 1 - Math.hypot(o - e.x, i - e.y) / e.r);
        t > a && ((a = t), (n = e.c));
      });
    }
    const o = a ? (Math.min(1, 1.25 * a) * (1 - t)).toFixed(2) : "0";
    e._lit !== o && ((e._lit = o), e.style.setProperty("--lit", o), n && e.style.setProperty("--litc", n));
  });
}
function aqOpenSh(e) {
  const t = $("#aqsh"),
    a = $("#aqbd");
  (t && ((t.dataset.tab = e), t.classList.add("open"), (t.scrollTop = 0)), a && a.classList.add("open"));
}
function aqShut() {
  const e = $("#aqsh"),
    t = $("#aqbd");
  (e && e.classList.remove("open"), t && t.classList.remove("open"));
}
function aqInv() {
  const e = aqRead(),
    t = $("#aql");
  if (!t) return;
  const a = aqNames(e),
    s = FISH.filter((t) => e.f[t.id]),
    n = DECO.filter((t) => void 0 !== e.d[t.id]),
    o = s
      .map((t) => {
        const s = e.f[t.id].on;
        return `<div class="ai"><div class="ap">${fishSVG(t)}</div><div class="atx"><b>${esc(a[t.id])}</b><small>${esc(t.n)} · ${s ? "Dans l’aquarium" : "Rangé"}</small></div><button class="sb" data-a="aqtg" data-v="${t.id}">${s ? "Ranger" : "Sortir"}</button></div>`;
      })
      .join(""),
    i = n
      .map((t) => {
        const a = e.d[t.id];
        return `<div class="ai"><div class="ap sq"><svg viewBox="${t.vb || "0 0 100 100"}" aria-hidden="true">${t.svg}</svg></div><div class="atx"><b>${t.n}</b><small>${a ? "Dans l’aquarium" : "Rangé"}</small></div><button class="sb" data-a="aqdt" data-v="${t.id}">${a ? "Ranger" : "Sortir"}</button></div>`;
      })
      .join("");
  ((t.innerHTML =
    `<p class="aqc">Poissons dans l’aquarium : <b>${aqOn(e).length} / ${aqMaxF()}</b> · décors : <b>${n.filter((t) => e.d[t.id]).length} / ${n.length}</b><br>Bonus de bulles des décors : <b>×${frN(aqM(e) / 1e3)}</b></p><div class="aqf aqed"><div><b>Placer les décors</b><small>Déplace tes décors où tu veux dans l’aquarium.</small></div><button class="btn" data-a="aqed">Déplacer</button></div>` +
    (Object.keys(e.p).length
      ? '<button class="lnk" data-a="aqpr">Remettre les décors à leur place</button>'
      : "") +
    '<h3 class="aqh">Poissons</h3>' +
    (o || '<p class="aqc">Aucun poisson pour l’instant : va faire un tour à la boutique.</p>') +
    '<h3 class="aqh">Décors</h3>' +
    (i || '<p class="aqc">Aucun décor pour l’instant : va faire un tour à la boutique.</p>') +
    aqPlInv(e)),
    aqpO(e) && Object.keys(aqpO(e)).length ? (t.dataset.ps = aqpSig(e)) : delete t.dataset.ps);
}
function aqPanel() {
  const e = $(".aqtc");
  if ((e && (e.textContent = "inv" === aqTab ? "Inventaire" : "Entretien"), "inv" === aqTab)) return aqInv();
  if ("plant" === aqTab) return aqPl();
  aqPanel0();
  const t = $("#aql");
  if (!t) return;
  (t.querySelectorAll("[data-a=aqtg],[data-a=aqdt]").forEach((e) => {
    const t = document.createElement("span");
    ((t.className = "aqown"), (t.textContent = "Possédé ✓"), e.replaceWith(t));
  }),
    t.querySelectorAll(".aqed,[data-a=aqpr]").forEach((e) => e.remove()));
  const a = aqRead();
  if ("fish" === aqTab) {
    const e = [...t.querySelectorAll(":scope > .ai")];
    e.length === FISH.length &&
      AQFG.forEach(([a, s]) => {
        const n = e.filter((e, t) => aqFC(FISH[t]) === a);
        if (!n.length) return;
        const o = document.createElement("h3");
        ((o.className = "aqh"), (o.textContent = s), t.appendChild(o), n.forEach((e) => t.appendChild(e)));
      });
  }
  if (
    (t.querySelectorAll("[data-a=aqbuy]").forEach((e) => {
      const [t, s] = e.dataset.v.split(":"),
        n = ("f" === t ? FISH : "d" === t ? DECO : WATER).find((e) => e.id === s);
      if (!n) return;
      const o = e.closest(".ai"),
        i = () => {
          if (!o) return;
          o.classList.add("xlk", "sil");
          const e = o.querySelector(".atx b");
          e && (e.textContent = "???");
        };
      if ("d" === t && aqHid(n, t, a)) return void (o && o.remove());
      const r = aqTL(n, t, a);
      if ("f" !== t || "gardien" !== s || a.f.hockey)
        if (r) {
          /* niveaux d'aquarium (niveaux-xp.js) : seuls les 2 prochains niveaux sont montrés, en silhouette */
          if (window.AQXP && AQXP.loin(r)) return void (o && o.remove());
          i();
          const t = o && o.querySelector("small");
          (t && (t.textContent = window.AQXP ? AQXP.txt(n, r) : "Se débloque avec l’aquarium " + r),
            (e.outerHTML =
              '<button class="sb lkb" disabled>' + (window.AQXP ? AQXP.btn(n, r) : "🔒 Aquarium " + r) + "</button>"));
        } else if (aqXL(n)) {
          i();
          const t = o && o.querySelector("small");
          (t && (t.textContent = "Un noël pour Zeni : étape " + XM(n.lk)),
            (e.outerHTML = '<button class="sb lkb" disabled>🔒 Étape ' + XM(n.lk) + "</button>"));
        } else if (n.pe && "f" === t && !a.f[n.id] && !UNL()) {
          i();
          const t = o && o.querySelector("small");
          (t && (t.textContent = "Se pêche dans le jeu Pêche"),
            (e.outerHTML = '<button class="sb lkb" disabled>🔒 Pêche</button>'));
        } else if (aqGLk(n)) {
          i();
          const t = o && o.querySelector("small");
          (t &&
            (t.textContent = n.ad
              ? "Calendrier de l’avent : " + n.ad + " décembre"
              : n.xx
                ? "Se débloque après ???"
                : n.sl
                  ? "Se débloque à l’étape " + n.sl + " de l’histoire"
                  : "Se débloque avec Galacfish, niveau " + n.gl),
            (e.outerHTML =
              '<button class="sb lkb" disabled>🔒 ' +
              (n.ad ? "🎁 " + n.ad + " déc." : n.xx ? "???" : n.sl ? "Étape " + n.sl : "Galacfish " + n.gl) +
              "</button>"));
        } else if (window.AQXP && AQXP.spe(n)) e.outerHTML = '<button class="sb lkb" disabled>🎁 Offert</button>';
        else n.p || (e.textContent = "Obtenir");
      else {
        i();
        const t = o && o.querySelector("small");
        (t && (t.textContent = "Se débloque après ???"),
          (e.outerHTML = '<button class="sb lkb" disabled>🔒 ???</button>'));
      }
    }),
    "fish" === aqTab || "deco" === aqTab)
  ) {
    let e = [];
    const a = () => {
      if (!e.length) return;
      const t = document.createElement("div");
      ((t.className = "aqcar"),
        e[0].before(t),
        [
          ...e.filter((e) => e.querySelector(".buy")),
          ...e.filter((e) => e.classList.contains("xlk")),
          ...e.filter((e) => !e.querySelector(".buy") && !e.classList.contains("xlk")),
        ].forEach((e) => t.appendChild(e)),
        (e = []));
    };
    ([...t.children].forEach((t) => {
      t.classList.contains("ai") ? e.push(t) : a();
    }),
      a(),
      t.querySelectorAll("h3.aqh").forEach((e) => {
        const t = e.nextElementSibling;
        (t && t.classList.contains("aqcar")) || e.remove();
      }));
  }
}
/* économie de batterie : les lueurs animées par `filter` (drop-shadow, hue-rotate, blur…) forcent un repeint à chaque image ; on les fige dans le bassin.
   v1792 (vidéo : micro-gels chaque seconde) : avant, chaque changement de la page (même un texte de l'en-tête réécrit
   chaque seconde) relançait, 0,8 s plus tard, l'examen de TOUTES les animations du bassin (getAnimations + getKeyframes).
   Maintenant seuls les éléments ajoutés DANS le bassin (ou un nouveau bassin) sont examinés. */
{
  let q = 0;
  const N = new Set(),
    frz = () => {
      q = 0;
      const t = document.querySelector("#tank"),
        L = [...N];
      N.clear();
      if (!t || document.hidden) return;
      try {
        L.forEach((el) => {
          if (!el.isConnected || !t.contains(el)) return;
          el.getAnimations({ subtree: !0 }).forEach((a) => {
            if (a.__fz || a.playState !== "running" || !a.effect) return;
            const c = a.effect.getComputedTiming && a.effect.getComputedTiming();
            if (!c || c.iterations !== Infinity) return;
            if (a.effect.getKeyframes().some((k) => k.filter && "none" !== k.filter)) {
              a.__fz = 1;
              a.pause();
            }
          });
        });
      } catch (e) {}
    };
  new MutationObserver((R) => {
    const t = document.querySelector("#tank");
    if (!t) return;
    for (const r of R)
      for (const n of r.addedNodes) {
        if (1 !== n.nodeType) continue;
        if (n === t || n.contains(t)) N.add(t);
        else if (t.contains(n)) N.add(n);
      }
    N.size && !q && (q = setTimeout(frz, 800));
  }).observe(document.body, { childList: !0, subtree: !0 });
}
