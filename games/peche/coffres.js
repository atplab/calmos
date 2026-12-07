const PECT = [
    ["raieaur", "Raie aurore", 2],
    ["koiciel", "Koï céleste", 2],
    ["plant", "Plante spéciale : roseaux lumineux", 2],
    ["deco", "Décoration spéciale : ponton de pêche", 4],
    ["b20", "20 🫧", 30],
    ["b35", "35 🫧", 20],
    ["b50", "50 🫧", 15],
    ["perle", "Une perle", 24.9],
    ["cristalf", "Poisson cristal", 0.05],
    ["marais", "Coffre des marais (décoration)", 0.05],
  ],
  PEMT = [
    ["b5", "5 🫧", 15],
    ["b10", "10 🫧", 15],
    ["b15", "15 🫧", 10],
    ["b20", "20 🫧", 15],
    ["b25", "25 🫧", 15],
    ["b30", "30 🫧", 10],
    ["perle", "Une perle", 15],
    ["mdeco", "Décoration aléatoire", 3],
    ["fish", "Poisson aléatoire", 1],
    ["mplant", "Plante aléatoire", 1],
  ],
  peP = (x) => (+x.toFixed(3)).toString().replace(".", ",") + " %",
  peOwn = (k) => {
    const a = aqRead();
    return (
      {
        raieaur: a.f.raieaur,
        koiciel: a.f.koiciel,
        cristalf: a.f.cristalf,
        plant: a.d.roseaulum,
        deco: a.d.pontonpeche,
        marais: a.d.coffremarais,
      }[k] !== void 0 &&
      !!{
        raieaur: a.f.raieaur,
        koiciel: a.f.koiciel,
        cristalf: a.f.cristalf,
        plant: a.d.roseaulum,
        deco: a.d.pontonpeche,
        marais: a.d.coffremarais,
      }[k]
    );
  },
  peChestT = () => {
    let add = 0;
    const T = PECT.map((x) => {
      const o = "perle" !== x[0] && "raieaur" !== x[0] && "koiciel" !== x[0] && peOwn(x[0]);
      o && (add += x[2]);
      return [x[0], x[1], o ? 0 : x[2], o];
    });
    T.forEach((x) => {
      "perle" === x[0] && (x[2] += add);
    });
    return T;
  },
  peRl = (T) => {
    let r = 100 * Math.random();
    for (const x of T) {
      if ((r -= x[2]) < 0) return x[0];
    }
    return T[T.length - 1][0];
  };
function peGive(k, mar) {
  const bl = (n) => {
      fl += n;
      st.set("fl", fl);
      return { v: '<span class="peem">🫧</span>', t: "+" + n + " 🫧", d: "Ajoutées à ton compte" };
    },
    fb = (m) => {
      const r = bl(50);
      r.d = m + " : 50 🫧 à la place";
      return r;
    };
  if (/^b\d+$/.test(k)) return bl(+k.slice(1));
  if ("perle" === k) {
    styGain(10);
    return {
      v: '<span class="peem">🦪</span>',
      t: "Une perle !",
      d: "10 fragments de nacre pour l’histoire",
    };
  }
  const a = aqRead();
  const fish = (id) => {
    const f = FISH.find((x) => x.id === id);
    if (!f) return bl(50);
    if (a.f[id]) {
      if ("raieaur" === id || "koiciel" === id) {
        const b = peBag();
        b[id] = (0 | b[id]) + 1;
        st.set("pe:bag", b);
        return {
          v: fishSVG(f),
          t: f.n,
          d: "Déjà dans ton aquarium : ajouté à ton panier, tu peux le vendre.",
        };
      }
      return fb(f.n + " nage déjà chez toi");
    }
    a.f[id] = { t: Date.now(), on: aqOn(a).length < aqMaxF() ? 1 : 0, n: f.n };
    aqSave(a);
    try {
      aquaRefresh();
    } catch (e) {}
    return { v: fishSVG(f), t: f.n, d: "Un nouveau poisson nage dans ton aquarium !" };
  };
  if ("raieaur" === k || "koiciel" === k || "cristalf" === k) return fish(k);
  if ("fish" === k) {
    const L = FISH.filter((f) => !f.pe && !f.lk && !f.gl && !f.xx && !f.ad && !f.sa && !a.f[f.id]);
    return L.length ? fish(L[Math.floor(Math.random() * L.length)].id) : bl(15);
  }
  if ("mplant" === k) {
    const o = aqpO(a),
      sp = ["sargasse", "posidonie", "laminaire"],
      L = AQPT.filter((p) => !o[p.id] && sp.includes(p.id)),
      L2 = L.length ? L : AQPT.filter((p) => !o[p.id]);
    if (!L2.length) return fb("Tu as toutes les plantes");
    const p = L2[Math.floor(Math.random() * L2.length)],
      n = Date.now();
    o[p.id] = { g: 0.03, t: n, f: n };
    aqSave(a);
    try {
      aquaRefresh();
    } catch (e) {}
    let v = '<span class="peem">🌿</span>';
    try {
      v = `<svg viewBox="0 0 100 ${p.h}" style="height:120px">${aqpSVG(p, 1)}</svg>`;
    } catch (e) {}
    return { v, t: p.n, d: "Une plante pour ton aquarium !" };
  }
  if ("marais" === k || "deco" === k || "plant" === k || "mdeco" === k) {
    const sid = { marais: "coffremarais", deco: "pontonpeche", plant: "roseaulum" }[k],
      L = DECO.filter((d) =>
        sid ? d.id === sid : !d.ch && !d.lk && !d.gl && !d.xx && "winter" !== d.g && void 0 === a.d[d.id],
      );
    if (!L.length || (sid && void 0 !== a.d[sid])) return fb("Tu as déjà cette décoration");
    const d = L[Math.floor(Math.random() * L.length)];
    a.d[d.id] = 1;
    aqSave(a);
    try {
      aquaRefresh();
    } catch (e) {}
    return {
      v: `<svg viewBox="0 0 100 100" style="height:120px">${d.svg}</svg>`,
      t: d.n,
      d: "plant" === k ? "Une plante pour ton aquarium !" : "Une décoration pour ton aquarium !",
    };
  }
  return bl(10);
}
const peChip = () => {
  const e = document.getElementById("pefl");
  e && (e.textContent = "🫧 " + FLX());
  try {
    chip();
  } catch (e) {}
};
const PECSVG =
  '<svg viewBox="0 0 120 100" class="pecs"><defs><linearGradient id="pcA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8783a"/><stop offset="1" stop-color="#6a3a14"/></linearGradient><linearGradient id="pcB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#c8902a"/></linearGradient><radialGradient id="pcG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4b0"/><stop offset="1" stop-color="#ffd23a" stop-opacity="0"/></radialGradient></defs><g class="perays"><path d="M60 52L10 -10L34 -14ZM60 52L86 -14L110 -10ZM60 52L-10 30L-8 8ZM60 52L130 8L128 30Z" fill="#fff3b0" opacity=".55"/></g><ellipse class="peglow" cx="60" cy="52" rx="52" ry="34" fill="url(#pcG)"/><ellipse cx="60" cy="92" rx="44" ry="6" fill="#000" opacity=".25"/><path d="M16 52h88v36a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5z" fill="url(#pcA)" stroke="#4a2a0e" stroke-width="1.6"/><path d="M16 66h88" stroke="#4a2a0e" stroke-width="1" opacity=".5"/><g class="pelid"><path d="M16 52Q16 22 60 22Q104 22 104 52Z" fill="url(#pcA)" stroke="#4a2a0e" stroke-width="1.6"/><path d="M38 24v28M82 24v28" stroke="url(#pcB)" stroke-width="5"/></g><rect x="14" y="50" width="92" height="6" fill="url(#pcB)" stroke="#a8781a" stroke-width=".8"/><rect x="52" y="46" width="16" height="18" rx="3" fill="url(#pcB)" stroke="#a8781a" stroke-width="1"/><circle cx="60" cy="54" r="2.6" fill="#4a2a0e"/></svg>';
function PEC() {
  const o = document.getElementById("peov");
  if (!o) return;
  o.hidden = !1;
  o.innerHTML = `<div class="pecard prl pech"><small style="color:#ffd36b">Trouvaille !</small><div class="pecx" id="pecx">${PECSVG}</div><h2>Un coffre !</h2><p>Quelque chose brille à l’intérieur…</p><button class="btn" data-a="peChO">Ouvrir le coffre</button></div>`;
  try {
    sfx(660, 0.3);
    vib([30, 40, 30]);
  } catch (e) {}
}
const peCard = (r, btn, ttl) =>
  `<div class="pecard prl pech rv"><small style="color:#ffd36b">${ttl}</small><div class="pefi perw">${r.v}</div><h2>${r.t}</h2><p>${r.d}</p><button class="btn" data-a="${btn}">Super !</button></div>`;
const peIco = (k) => {
  try {
    const f = FISH.find((x) => x.id === k);
    if (f) return fishSVG(f);
    const d = DECO.find(
      (x) => x.id === { plant: "roseaulum", deco: "pontonpeche", marais: "coffremarais" }[k],
    );
    if (d) return `<svg viewBox="0 0 100 100">${d.svg}</svg>`;
  } catch (e) {}
  return /^b\d/.test(k) ? "🫧" : "perle" === k ? "🦪" : { mdeco: "🪸", fish: "🐟", mplant: "🌿" }[k] || "?";
};
function peOddsH() {
  const row = (i, n, p) =>
      `<div class="peor"><span class="peoi sil">${i}</span><b>${n}</b><em>${p}</em></div>`,
    ch = (T) => T.map((x) => row(peIco(x[0]), x[1], peP(x[2]))).join("");
  let f = "";
  const XM = peXf(),
    W2 = peWd() > 1;
  PER.forEach((r) => {
    const L = PEF.filter(
        (x) => !x.nw && x.r === r.k && (XM ? x.x : W2 ? peWd() === x.wd : !x.wd && (!x.x || peXr())),
      ),
      tot =
        (XM ? { l: 0, e: 5.02, r: 15, u: 30, c: 49.98 } : { l: 0.02, e: 5, r: 15, u: 30, c: 49.98 })[r.k] ||
        0;
    if (!L.length) return;
    f +=
      `<h3 class="pebkh" style="color:${r.c}">${r.n} · ${peP(0.98 * tot)}</h3>` +
      L.map((x) => row(fishSVG(x), x.n, peP((0.98 * tot) / L.length))).join("");
  });
  return `<div class="pebag peodd"><div class="pebh"><h2>Probabilités</h2><button class="pealb pealx" data-a="peBagX" aria-label="Fermer">✕</button></div><p class="kzsm">Chaque pourcentage est la chance d’obtenir l’objet à chaque prise.</p><h3 class="pebkh">À chaque prise</h3>${row("", "Un coffre", peP(2))}${row("", "Un poisson", peP(98))}<h3 class="pebkh">Poissons (quand ce n’est pas un coffre)${peXf() ? " · Noël 🎄" : W2 ? (2 === peWd() ? " · Monde 2 🌸" : " · Fêtes 🎉") : ""}</h3>${f}<h3 class="pebkh">Dans un coffre</h3><p class="kzsm">Ce que tu as déjà est remplacé par une perle (sauf les poissons légendaires, qui reviennent dans ton panier).</p>${peChestT()
    .map((x) => row(peIco(x[0]), x[1] + (x[3] ? " · déjà obtenu" : ""), peP(x[2])))
    .join(
      "",
    )}<h3 class="pebkh">Coffre des marais · 1 fois par jour</h3><p class="kzsm">Une décoration de l’aquarium, qu’on ne trouve que dans un coffre.</p>${ch(PEMT)}</div>`;
}
function peMarais() {
  const d = new Date(),
    k = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  if (st.get("aq:mar", "") === k) return msg("Le coffre des marais dort jusqu’à demain.");
  st.set("aq:mar", k);
  const r = peGive(peRl(PEMT));
  peChip();
  const m = document.getElementById("pemo");
  m && m.remove();
  const e = document.createElement("div");
  e.id = "pemo";
  e.className = "sfr";
  e.setAttribute("role", "dialog");
  e.setAttribute("aria-modal", "true");
  e.innerHTML = '<div class="glass sfc">' + peCard(r, "peMoX", "Coffre des marais") + "</div>";
  document.body.appendChild(e);
  try {
    sfx(880, 0.3);
    vib([20, 40, 20]);
  } catch (e) {}
}
setTimeout(() => {
  Object.assign(act, {
    peChO: () => {
      const c = document.getElementById("pecx");
      if (!c || c.dataset.o) return;
      c.dataset.o = 1;
      c.classList.add("shk");
      try {
        sfx(300, 0.12);
      } catch (e) {}
      setTimeout(() => {
        c.classList.remove("shk");
        c.classList.add("op");
        try {
          sfx(990, 0.4);
          vib([40, 60, 40, 60, 80]);
        } catch (e) {}
        const r = peGive(peRl(peChestT()));
        peChip();
        setTimeout(() => {
          const o = document.getElementById("peov");
          o && (o.innerHTML = peCard(r, "peOk", "Dans le coffre"));
        }, 1300);
      }, 900);
    },
    peOdds: () => {
      const e = document.getElementById("peov");
      e && ((e.hidden = !1), (e.innerHTML = peOddsH()));
    },
    peMoX: () => {
      const m = document.getElementById("pemo");
      m && m.remove();
    },
  });
}, 0);
document.addEventListener("click", (e) => {
  const t = e.target.closest && e.target.closest("[data-a=aqdc][data-v=coffremarais]");
  t && peMarais();
});
