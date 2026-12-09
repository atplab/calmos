/* Taille des décors en mode placement : toucher un décor le sélectionne, boutons − / + (ou molette, touches + / -) ;
   la taille est e.p[id].z (1 = normale), propre à chaque aquarium. */
(() => {
  const ZMIN = 0.4,
    ZMAX = 3;
  let sel = null;
  const bar = () => {
    let b = $("#aqzm");
    if (!b) {
      b = document.createElement("div");
      b.id = "aqzm";
      b.innerHTML =
        '<button class="btn" data-a="aqzm" data-v="-1" aria-label="Rétrécir">−</button><button class="btn" data-a="aqzm" data-v="1" aria-label="Agrandir">+</button><button class="btn" data-a="aqrt" data-v="-1" aria-label="Tourner à gauche de 15°">↺</button><button class="btn" data-a="aqrt" data-v="1" aria-label="Tourner à droite de 15°">↻</button>';
      document.body.appendChild(b);
    }
    return b;
  };
  const zoom = (dir, id) => {
    id = id || sel;
    const n = dget(id);
    if (!n || n.fix) return;
    const s = aqRead(),
      o = dpos(n, s),
      z = Math.min(ZMAX, Math.max(ZMIN, +(o.z * (dir > 0 ? 1.15 : 1 / 1.15)).toFixed(3))),
      i = dcl(n, o.x, o.b, z);
    s.p[id] = { x: +i.x.toFixed(2), b: +i.b.toFixed(2), t: Date.now(), z: z, r: o.r };
    aqSave(s);
    document.querySelectorAll('#tank .dc[data-id="' + id + '"]').forEach((el) => {
      el.style.width = dW(n, z) + "%";
      el.style.left = i.x + "%";
      "ceil" !== n.k && (el.style.bottom = i.b + "%");
    });
    aqPanel();
  };
  const rot = (dir) => {
    const n = dget(sel);
    if (!n || n.fix) return;
    const s = aqRead(),
      o = dpos(n, s),
      r = (((o.r + 15 * dir) % 360) + 360) % 360;
    s.p[sel] = { x: +o.x.toFixed(2), b: +o.b.toFixed(2), t: Date.now(), z: o.z, r: r };
    aqSave(s);
    document.querySelectorAll('#tank .dc[data-id="' + sel + '"]').forEach((el) => (el.style.rotate = r + "deg"));
    aqPanel();
  };
  Object.assign(act, { aqzm: (v) => (zoom(+v), window.AQDD && AQDD.caler()), aqrt: (v) => (rot(+v), window.AQDD && AQDD.caler()) });
  /* déplacement direct (deplacer-direct.js) : choisit le décor que visent − / + / ↺ / ↻ */
  window.AQTD = { choisir: (id) => (sel = id) };
  /* pincer à deux doigts pendant un déplacement : agrandit / rétrécit (centre conservé) */
  const pts = new Map();
  let pin = null;
  const dist = () => {
    const [a, b] = [...pts.values()];
    return Math.hypot(a.x - b.x, a.y - b.y) || 1;
  };
  document.addEventListener("pointerdown", (e) => {
    if (!$(".tank.ed")) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && DR && DR.id) {
      const n = dget(DR.id);
      if (!n) return;
      const z = DR.z || 1,
        x = DR.x === undefined ? dpos(n, aqRead()).x : DR.x,
        b = DR.b === undefined ? dpos(n, aqRead()).b : DR.b;
      pin = { n, d0: dist(), z0: z, cx: x + dW(n, z) / 2, cb: b + dH(n, z) / 2 };
      window.__aqPinch = 1;
    }
  });
  document.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!pin || pts.size < 2 || !DR) return;
    const z = Math.min(ZMAX, Math.max(ZMIN, +(pin.z0 * (dist() / pin.d0)).toFixed(3))),
      n = pin.n,
      i = dcl(n, pin.cx - dW(n, z) / 2, pin.cb - dH(n, z) / 2, z);
    DR.z = z;
    DR.x = i.x;
    DR.b = i.b;
    DR.d.style.width = dW(n, z) + "%";
    DR.d.style.left = i.x + "%";
    "ceil" !== n.k && (DR.d.style.bottom = i.b + "%");
  });
  const up = (e) => {
    pts.delete(e.pointerId);
    if (pts.size < 2) {
      pin = null;
      setTimeout(() => {
        window.__aqPinch = 0;
      }, 0);
    }
  };
  document.addEventListener("pointerup", up);
  document.addEventListener("pointercancel", up);
  document.addEventListener("pointerdown", (e) => {
    const t = e.target.closest && e.target.closest(".tank.ed .dc.mv");
    if (!t) return;
    sel = t.dataset.id;
    document.querySelectorAll(".tank.ed .dc.sel").forEach((x) => x.classList.remove("sel"));
    t.classList.add("sel");
    bar();
  });
  document.addEventListener(
    "wheel",
    (e) => {
      const t = e.target.closest && e.target.closest(".tank.ed .dc.mv");
      if (!t) return;
      e.preventDefault();
      zoom(e.deltaY < 0 ? 1 : -1, t.dataset.id);
    },
    { passive: false },
  );
  document.addEventListener("keydown", (e) => {
    const t = e.target.closest && e.target.closest(".tank.ed .dc.mv"),
      d = { "+": 1, "=": 1, "-": -1, _: -1 }[e.key];
    t && d && (e.preventDefault(), zoom(d, t.dataset.id));
  });
})();
