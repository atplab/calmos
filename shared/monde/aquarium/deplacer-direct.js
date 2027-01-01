/* Déplacement direct des décors (déc. 2026, demandé) : hors du mode placement, garder le doigt posé sur un décor
   (TENIR) le prend, puis glisser le déplace. Glisser tout de suite promène la vue, même en partant d'un décor (v2279, signalé le
   1er janv. 2027 : « quand on bouge dans l'aquarium […] ça déplace un peu nos décors »). Un décor déjà choisi se reprend sans attendre ; une fois lâché, une barre flottante (− / + / ↺ / ↻ / ✓) apparaît au-dessus de lui.
   Simple toucher sans glisser = animation habituelle (act.aqdc). Toucher ailleurs ou ✓ = fin.
   Taille et rotation = taille-decors.js (AQTD.choisir + act.aqzm / act.aqrt). vue.js lit AQDD.sur/tient
   pour ne pas faire glisser la vue pendant qu'on tient un décor (et défiler près des bords). */
(() => {
  const SEUIL = 8, TENIR = 320;
  let T = null, /* décor touché : {id, el, x0, y0, x, y, pid, pris, go, t} ; pris = tenu assez longtemps, go = il bouge */
    sel = null; /* décor choisi après un déplacement */
  const vue = () => (typeof AQVUE !== "undefined" && AQVUE.etat ? AQVUE.etat() : { z: 0 });
  const cible = (e) => {
    if (typeof aqEd !== "undefined" && aqEd) return null;
    const el = e.target instanceof Element && e.target.closest("#tank .dc[data-id]");
    if (!el || el.closest(".gdn") || !el.closest("#app .aqfs") || el.classList.contains("lgo")) return null;
    const n = dget(el.dataset.id);
    return n && !n.fix ? el : null; /* aussi en vue d'ensemble (v1786) */
  };
  const barre = () => {
    let b = document.getElementById("aqdd");
    if (!b) {
      b = document.createElement("div");
      b.id = "aqdd";
      b.innerHTML =
        '<button data-a="aqzm" data-v="-1" aria-label="Rétrécir"><svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg></button>' +
        '<button data-a="aqzm" data-v="1" aria-label="Agrandir"><svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12"/></svg></button>' +
        '<button data-a="aqrt" data-v="-1" aria-label="Tourner à gauche"><svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M4 4v5h5"/></svg></button>' +
        '<button data-a="aqrt" data-v="1" aria-label="Tourner à droite"><svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M20 4v5h-5"/></svg></button>' +
        '<button class="ok" data-a="aqddok" aria-label="Terminé"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>';
      document.body.appendChild(b);
    }
    return b;
  };
  const elSel = () => sel && document.querySelector('#tank .dc[data-id="' + sel + '"]');
  const caler = () => {
    const b = document.getElementById("aqdd"), el = elSel();
    if (!b || !sel) return;
    if (!el) return fin();
    const r = el.getBoundingClientRect(), W = innerWidth, bw = b.offsetWidth || 260, bh = b.offsetHeight || 54;
    let x = r.left + r.width / 2 - bw / 2, y = r.top - bh - 12;
    if (y < 70) y = r.bottom + 12;
    y = Math.min(y, innerHeight - bh - 150);
    x = Math.max(8, Math.min(W - bw - 8, x));
    b.style.left = x + "px";
    b.style.top = Math.max(70, y) + "px";
  };
  const choisir = (id) => {
    document.querySelectorAll("#tank .dc.ddsel").forEach((x) => x.classList.remove("ddsel"));
    sel = id;
    window.AQTD && AQTD.choisir(id);
    const el = elSel();
    el && el.classList.add("ddsel");
    const b = barre();
    document.body.classList.add("aqdd");
    requestAnimationFrame(caler);
    clearInterval(b._iv);
    b._iv = setInterval(() => {
      if (!document.querySelector("#app .aqfs") || (typeof aqEd !== "undefined" && aqEd) || document.querySelector("#aqsh.open")) return fin();
      const e = elSel();
      if (e && !e.classList.contains("ddsel")) e.classList.add("ddsel"); /* l'aquarium a été redessiné */
      caler();
    }, 400);
  };
  const fin = () => {
    const b = document.getElementById("aqdd");
    b && clearInterval(b._iv);
    document.querySelectorAll("#tank .dc.ddsel").forEach((x) => x.classList.remove("ddsel"));
    document.body.classList.remove("aqdd");
    sel = null;
  };
  /* le doigt est resté posé : le décor est pris (petite vibration, contour), la vue ne bouge plus */
  function prendre() {
    const el = T && (T.el.isConnected ? T.el : document.querySelector('#tank .dc[data-id="' + T.id + '"]'));
    if (!el) return void (T = null);
    const o = dpos(dget(T.id), aqRead()), r = $("#tank").getBoundingClientRect();
    /* décalage du doigt dans le décor, en px « sans zoom » comme le calcul de poser() */
    Object.assign(T, { el, pris: 1, x0: T.cx, y0: T.cy, z: o.z, rt: o.r, gx: T.cx - r.left - (o.x / 100) * r.width, gy: r.bottom - T.cy - (o.b / 100) * r.height });
    if (sel === T.id) return;
    typeof AQ3 !== "undefined" && AQ3.lacher && AQ3.lacher();
    el.classList.add("ddsel");
    typeof vib === "function" && vib(8);
  }
  const oublier = () => {
    if (!T || T.go) return;
    clearTimeout(T.t);
    T.pris && sel !== T.id && T.el.classList.remove("ddsel");
    T = null;
  };
  const avaler = () => {
    const sw = (ev) => (ev.stopPropagation(), ev.preventDefault());
    addEventListener("click", sw, { capture: !0, once: !0 });
    setTimeout(() => removeEventListener("click", sw, !0), 400);
  };
  const poser = (e) => {
    const n = dget(T.id), r = $("#tank").getBoundingClientRect();
    if (!n || !r.width) return;
    r.height && (AQR = r.width / r.height);
    const a = dcl(n, ((e.clientX - T.gx - r.left) / r.width) * 100, ((r.bottom - e.clientY - T.gy) / r.height) * 100, T.z);
    T.x = a.x;
    T.b = a.b;
    T.el.style.left = a.x + "%";
    (T.el.style.bottom = a.b + "%");
    T.el.classList.toggle("d2sol", aqSurSable(a.b, T.rt));
  };
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target.closest && e.target.closest("#aqdd")) return;
      const el = cible(e);
      const choisi = el && el.dataset.id === sel;
      if (sel && !choisi) fin();
      if (T) return void oublier(); /* deuxième doigt : il pince, il ne déplace rien */
      if (!el) return;
      T = { id: el.dataset.id, el, pid: e.pointerId, x0: e.clientX, y0: e.clientY, cx: e.clientX, cy: e.clientY, pris: 0, go: 0 };
      if (choisi) prendre();
      else T.t = setTimeout(prendre, TENIR);
    },
    !0,
  );
  document.addEventListener(
    "pointermove",
    (e) => {
      if (!T || e.pointerId !== T.pid) return;
      T.cx = e.clientX;
      T.cy = e.clientY;
      if (!T.go) {
        if (Math.hypot(e.clientX - T.x0, e.clientY - T.y0) < SEUIL) return;
        if (!T.pris) return void oublier(); /* il se promène */
        T.go = 1;
        typeof AQ3 !== "undefined" && AQ3.lacher && AQ3.lacher();
        T.el.classList.add("drag", "ddsel");
        document.body.classList.remove("aqdd");
        try {
          T.el.setPointerCapture(e.pointerId);
        } catch (x) {}
      }
      e.cancelable && e.preventDefault();
      poser(e);
    },
    { capture: !0, passive: !1 },
  );
  const lacher = (e) => {
    if (!T || (e && e.pointerId !== T.pid)) return;
    const t = T;
    clearTimeout(t.t);
    if (!t.pris || (!t.go && (sel === t.id || e.type === "pointercancel"))) return oublier(); /* simple toucher : son animation */
    T = null;
    t.el.classList.remove("drag");
    avaler();
    if (t.x !== undefined) {
      const s = aqRead();
      s.p[t.id] = { x: +t.x.toFixed(2), b: aqBase(dget(t.id), t.b, t.z), t: Date.now(), z: t.z, r: t.rt };
      aqSave(s);
    }
    typeof vib === "function" && vib(8);
    choisir(t.id);
  };
  document.addEventListener("pointerup", lacher, !0);
  document.addEventListener("pointercancel", lacher, !0);
  /* doigt tenu : pas de menu du navigateur (image, copier) par-dessus */
  document.addEventListener("contextmenu", (e) => T && T.pris && e.preventDefault(), !0);
  addEventListener("resize", () => sel && caler());
  Object.assign(act, { aqddok: () => fin() });
  window.AQDD = { sur: (e) => !!cible(e), tient: () => !!(T && T.pris), glisse: () => !!(T && T.go), caler, fin, choisir };
})();
