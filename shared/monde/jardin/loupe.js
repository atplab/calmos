/* La loupe du jardin (v2092, « Les 5 », ses gestes du 23 déc. 2026) : une grosse bulle s'ouvre au-dessus de la plante et on y
   travaille de près, au doigt ou à la souris. Deux scènes :
   - CJL.planter(x, k, fin) : ratisser, creuser, poser la graine, recouvrir ; fin(2) = bien plantée (2 h d'avance), fin(0) = « Passer » ;
   - CJL.tailler(x, k, fin) : couper les feuilles fanées une à une ; fin(n) = feuilles coupées, fin(0) = plus tard.
   Toujours facultatif : « Passer », la croix, Échap ou un toucher à côté referment la bulle. Repère des dessins : 320 × 320. */
window.CJL = (() => {
  if (!window.JD || !window.JDD || !window.COINJ) return null;
  const J = JD, D = JDD, F = D.F, NS = "http://www.w3.org/2000/svg";
  let L = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mel = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), rgb = (c) => `rgb(${c.map((v) => Math.round(v)).join(" ")})`;
  const son = (f, d = 0.06) => {
    try {
      sfx(f, d);
    } catch (e) {}
  };
  const pulse = (t) => {
    try {
      vib(t);
    } catch (e) {}
  };
  const elt = (h, dans) => {
    const g = document.createElementNS(NS, "g");
    g.innerHTML = h;
    dans.appendChild(g);
    return g;
  };
  const point = (e) => {
    const m = L.svg.getScreenCTM();
    return { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d };
  };
  const anim = (e, k, o) => (COINJ.calme() ? null : e.animate(k, o));

  /* ---------- décor de la bulle : l'eau et le sable de l'aquarium ouvert ---------- */
  function decor(haut) {
    const n = COINJ.nuit(), s = COINJ.sable() || (n ? [46, 79, 115] : [226, 222, 196]), cl = mel(s, [255, 255, 255], n ? 0.12 : 0.3), om = mel(s, [30, 40, 60], n ? 0.35 : 0.22);
    L.s = s;
    L.om = om;
    L.cl = cl;
    const eau = n ? ["#1b4a78", "#0b2446"] : ["#a9ecec", "#4fbcc6"];
    return `<defs><linearGradient id="clo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${eau[0]}"/><stop offset="1" stop-color="${eau[1]}"/></linearGradient><linearGradient id="cls" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rgb(cl)}"/><stop offset="1" stop-color="${rgb(mel(s, [30, 40, 60], 0.08))}"/></linearGradient><radialGradient id="clt" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="${rgb(mel(s, [24, 22, 30], 0.72))}"/><stop offset="1" stop-color="${rgb(mel(s, [40, 40, 56], 0.45))}"/></radialGradient></defs>
<rect width="320" height="320" fill="url(#clo)"/><path d="M90 0 40 ${haut + 20}h60L130 0zM200 0l20 ${haut + 20}h50L236 0z" fill="#fff" opacity="${n ? 0.05 : 0.16}"/>
<path d="M0 ${haut + 6}Q70 ${haut - 10} 150 ${haut}T320 ${haut - 6}V320H0Z" fill="url(#cls)"/>`;
  }
  const TITRES = { planter: "Planter", tailler: "Tailler" };
  /* ouvre la bulle depuis la place k du jardin */
  function ouvrir(genre, k, etapes, fin) {
    fermer(!0);
    const h = document.querySelector(".aqfs"), P = COINJ.plan().P[k], c = document.querySelector("#tank > .cj").getBoundingClientRect(), z = c.width / COINJ.plan().W.w, H = h.getBoundingClientRect();
    const el = document.createElement("div");
    el.className = "cjl";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", T(TITRES[genre]));
    el.innerHTML = `<div class="cjlv"><svg viewBox="0 0 320 320" aria-hidden="true"></svg><i class="cjlr"></i></div><div class="cjlt"><div><b></b><small></small></div><span class="cjln" aria-hidden="true">${"<i></i>".repeat(etapes)}</span><button class="cjlp">${T("Passer")}</button></div>`;
    h.appendChild(el);
    h.classList.add("cjlo");
    L = { el, svg: el.querySelector("svg"), fin, genre, x: c.left + P.x * z - H.left, y: c.top + (P.y - 20) * z - H.top, i: 0 };
    const b = el.querySelector(".cjlv"), r = b.getBoundingClientRect();
    L.d = `translate(${F(L.x - (r.left - H.left + r.width / 2))}px,${F(L.y - (r.top - H.top + r.height / 2))}px) scale(.12)`;
    anim(b, [{ transform: L.d, opacity: 0.4 }, { transform: "scale(1.04)", opacity: 1, offset: 0.75 }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.8,.3,1)" });
    anim(el.querySelector(".cjlt"), [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: 160, fill: "backwards" });
    el.querySelector(".cjlp").onclick = () => finir(0);
    el.addEventListener("click", (e) => e.target === el && finir(0));
    ["pointerdown", "pointermove", "pointerup", "pointercancel", "wheel", "touchmove"].forEach((t) => el.addEventListener(t, (e) => e.stopPropagation(), { passive: !0 }));
    el.querySelector(".cjlv").addEventListener("contextmenu", (e) => e.preventDefault());
    son(620, 0.1);
    return L;
  }
  function dire(t, s, i) {
    const b = L.el.querySelector(".cjlt b"), q = L.el.querySelector(".cjlt small");
    b.textContent = t;
    q.textContent = s || "";
    L.el.querySelectorAll(".cjln i").forEach((e, j) => (e.className = j < i ? "ok" : j === i ? "on" : ""));
  }
  function fermer(vite) {
    if (!L) return;
    const l = L, b = l.el.querySelector(".cjlv");
    L = null;
    l.off && l.off();
    const h = document.querySelector(".aqfs");
    h && h.classList.remove("cjlo");
    if (vite || COINJ.calme()) return l.el.remove();
    l.el.classList.add("part");
    const a = b.animate([{ transform: "none", opacity: 1 }, { transform: l.d, opacity: 0.2 }], { duration: 300, easing: "ease-in", fill: "forwards" });
    a.onfinish = () => l.el.remove();
    setTimeout(() => l.el.remove(), 600);
  }
  function finir(n) {
    if (!L) return;
    const f = L.fin;
    fermer();
    f(n);
  }
  /* doigt ou souris dans la bulle ; l'outil suit la souris même sans cliquer */
  function gestes(o) {
    const s = L.svg, l = L;
    let id = null, d = null;
    const dn = (e) => {
      if (id !== null || (e.pointerType === "mouse" && e.button)) return;
      id = e.pointerId;
      try {
        s.setPointerCapture(id);
      } catch (x) {}
      const p = point(e);
      d = { p, d: 0 };
      l.aide && (l.aide.remove(), (l.aide = null));
      o.bas && o.bas(p);
    };
    const mv = (e) => {
      if (L !== l) return;
      const p = point(e);
      if (id === null) return void (e.pointerType === "mouse" && o.survol && o.survol(p));
      if (e.pointerId !== id) return;
      const v = Math.hypot(p.x - d.p.x, p.y - d.p.y);
      if (v < 2.5) return;
      d.d += v;
      o.va && o.va(p, d.p, v, d.d);
      d.p = p;
    };
    const up = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      L === l && o.haut && o.haut(d.p, d.d, e.type === "pointerup");
    };
    s.onpointerdown = dn;
    s.onpointermove = mv;
    s.onpointerup = s.onpointercancel = up;
    s.style.cursor = o.curseur || "none";
  }
  /* aide : un doigt en transparence montre le geste jusqu'au premier toucher */
  function aide(d, ms) {
    L.aide && L.aide.remove();
    const n = COINJ.calme();
    L.aide = elt(`<path d="${d}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="1 9" stroke-linecap="round" opacity=".8"/><g><circle r="15" fill="#fff" fill-opacity=".38" stroke="#fff" stroke-width="2.5"/>${n ? "" : `<animateMotion dur="${ms}ms" repeatCount="indefinite" path="${d}" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .5 1"/>`}</g>`, L.svg);
    L.aide.style.pointerEvents = "none";
    if (n) {
      const m = /M([\d.]+)[ ,]([\d.]+)/.exec(d);
      L.aide.lastChild.setAttribute("transform", `translate(${m[1]} ${m[2]})`);
    }
  }
  const grains = (x, y, n = 6) => {
    if (COINJ.calme()) return;
    for (let i = 0; i < n; i++) {
      const g = elt(`<circle cx="${F(x + (Math.random() - 0.5) * 16)}" cy="${F(y)}" r="${F(1.4 + Math.random() * 2)}" fill="${rgb(i % 2 ? L.cl : L.om)}"/>`, L.svg), dx = (Math.random() - 0.5) * 60;
      const a = g.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${F(dx * 0.6)}px,${F(-14 - Math.random() * 16)}px)`, opacity: 1, offset: 0.4 }, { transform: `translate(${F(dx)}px,${F(10 + Math.random() * 10)}px)`, opacity: 0 }], { duration: 480, easing: "ease-out" });
      a.onfinish = () => g.remove();
    }
  };
  const bulles = (x, y, n = 7, gros = 0) => {
    if (COINJ.calme()) return;
    for (let i = 0; i < n; i++) {
      const r = gros || 3 + Math.random() * 6, g = elt(`<circle cx="${F(gros ? x : x + (Math.random() - 0.5) * 60)}" cy="${F(y)}" r="${F(r)}" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="1.4"/>`, L.svg);
      const a = g.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${F((Math.random() - 0.5) * 30)}px,${F(-90 - Math.random() * 80)}px)`, opacity: 0 }], { duration: 900 + Math.random() * 500, delay: i * 50, easing: "ease-out", fill: "backwards" });
      a.onfinish = () => g.remove();
    }
  };

  /* ---------- outils : bois flotté et coquillages ---------- */
  const RATEAU = `<path d="M3 -10 26 -112" stroke="#7a5630" stroke-width="10" stroke-linecap="round"/><path d="M2 -12 25 -112" stroke="#b98c55" stroke-width="6" stroke-linecap="round"/><path d="M7 -34 22 -100" stroke="#e0bd86" stroke-width="1.8" stroke-linecap="round" opacity=".8"/><path d="M-34 -9H34" stroke="#7a5630" stroke-width="11" stroke-linecap="round"/><path d="M-34 -10.500H34" stroke="#c49a62" stroke-width="7" stroke-linecap="round"/>${[-30, -15, 0, 15, 30].map((x) => `<path d="M${x} -6v13" stroke="#efe6d2" stroke-width="5" stroke-linecap="round"/><path d="M${x + 1.2} -4v10" stroke="#c9bda2" stroke-width="1.6" stroke-linecap="round"/>`).join("")}<path d="M-3 -17l12 3M-3 -13l12 3" stroke="#f1ead8" stroke-width="2.4" stroke-linecap="round"/>`;
  const PELLE = `<path d="M4 -34 20 -96" stroke="#7a5630" stroke-width="9" stroke-linecap="round"/><path d="M3.500 -36 19 -96" stroke="#b98c55" stroke-width="5" stroke-linecap="round"/><path d="M0 8C-24 -2 -27 -24 -14 -36 -6 -43 12 -43 19 -35 30 -22 22 0 0 8Z" fill="#f4b8a4"/><path d="M0 8C-24 -2 -27 -24 -14 -36c-6 14 0 32 14 44Z" fill="#ffd9c8"/>${[-14, -7, 1, 9, 16].map((x) => `<path d="M0 5Q${F(x * 1.05)} -14 ${F(x * 0.92)} -34" stroke="#d98a74" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".8"/>`).join("")}`;
  /* ciseaux : lames de nacre, anneaux de corail ; le point (0, 0) est entre les pointes ; --o = ouverture */
  const CISEAUX = `<g class="cjc1"><path d="M-3 3Q-7 24 3 44l6 -3Q2 22 -3 3Z" fill="#eef4f6" stroke="#8fa8b6" stroke-width="1.2"/><circle cx="15" cy="59" r="11" fill="none" stroke="#e0664e" stroke-width="6.500"/><circle cx="15" cy="59" r="11" fill="none" stroke="#ff9c82" stroke-width="2.400" opacity=".85"/></g><g class="cjc2"><path d="M3 3Q7 24 -3 44l-6 -3Q-2 22 3 3Z" fill="#cfdde4" stroke="#8fa8b6" stroke-width="1.200"/><circle cx="-15" cy="59" r="11" fill="none" stroke="#c9523c" stroke-width="6.500"/><circle cx="-15" cy="59" r="11" fill="none" stroke="#ff9c82" stroke-width="2.200" opacity=".7"/></g><circle cx="0" cy="40" r="3.400" fill="#f2d27a" stroke="#9a7430" stroke-width="1"/>`;
  const outil = (h) => {
    L.outil && L.outil.remove();
    L.outil = elt(`<g>${h}</g>`, L.svg);
    L.outil.style.pointerEvents = "none";
    placeOutil(L.ou || { x: 238, y: 118 });
  };
  const placeOutil = (p, a = 0) => {
    L.ou = p;
    L.outil && L.outil.setAttribute("transform", `translate(${F(p.x)} ${F(p.y)}) rotate(${F(a)})`);
  };

  /* ====================== planter pour vrai ====================== */
  const C = { x: 160, y: 218 };
  function graine(x) {
    const p = J.palette(x);
    return `<ellipse cx="2" cy="16" rx="11" ry="3" fill="#0003"/><path d="M0 -15C13 -7 14 10 0 15 -14 10 -13 -7 0 -15Z" fill="${p[2]}"/><path d="M-1 -13C-11 -6 -12 8 -1 13 -4 4 -4 -5 -1 -13Z" fill="${p[1]}"/><path d="M2 -9q6 7 3 17" stroke="${p[0]}" stroke-width="2.200" fill="none" stroke-linecap="round" opacity=".9"/><ellipse cx="-5" cy="-3" rx="1.900" ry="4" fill="#fff" opacity=".6"/>`;
  }
  function planter(x, k, fin) {
    ouvrir("planter", k, 4, fin);
    const r = D.rng(x.sd || 7), s = L.svg;
    let mes = "";
    for (let i = 0; i < 24; i++) {
      const a = 18 + r() * 284, b = 152 + r() * 150, w = 12 + r() * 20;
      mes += `<path d="M${F(a)} ${F(b)}q${F(w * 0.5)} ${F(-3 - r() * 6)} ${F(w)} ${F((r() - 0.5) * 8)}" stroke="${rgb(i % 2 ? mel(COINJ.sable() || [226, 222, 196], [30, 40, 60], 0.25) : mel(COINJ.sable() || [226, 222, 196], [255, 255, 255], 0.45))}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".75"/>`;
    }
    s.innerHTML = decor(130) + `<g class="mes">${mes}</g><g class="sil"></g><g class="cai"></g><g class="tr"></g><g class="gr"></g>`;
    const sil = s.querySelector(".sil"), cai = s.querySelector(".cai"), tr = s.querySelector(".tr"), me = s.querySelector(".mes"), gr = s.querySelector(".gr");
    /* petits cailloux et coquillages qui s'écartent sous le râteau */
    const CA = [[70, 190, 9, "#9fb0b4"], [226, 178, 8, "#b8a894"], [118, 262, 10, "#8ea2ac"], [250, 250, 9, "#a9b7b2"], [176, 176, 7, "#f0b8a4"], [52, 250, 7, "#c4b49c"], [196, 288, 8, "#f3d9c8"]].map(([a, b, q, c]) => {
      const g = elt(`<ellipse cx="1.500" cy="${F(q * 0.62)}" rx="${q + 1}" ry="${F(q * 0.4)}" fill="#0002"/><ellipse rx="${q}" ry="${F(q * 0.74)}" fill="${c}"/><ellipse cx="${F(-q * 0.28)}" cy="${F(-q * 0.26)}" rx="${F(q * 0.42)}" ry="${F(q * 0.2)}" fill="#fff" opacity=".55"/>`, cai);
      const o = { g, x: a, y: b, q };
      g.setAttribute("transform", `translate(${a} ${b})`);
      return o;
    });
    const fond = (p) => ({ x: clamp(p.x, 20, 300), y: clamp(p.y, 146, 304) });
    /* 1. ratisser */
    const ratisser = () => {
      let fait = 0, tr5 = null, dir = 0;
      dire(T("Ratisse le sable"), T("Passe le râteau de gauche à droite."), 0);
      outil(RATEAU);
      aide("M70 236C130 214 190 214 250 236", 1500);
      const sillon = () => {
        tr5 = [-30, -15, 0, 15, 30].map((o) => ({ o, e: elt(`<path fill="none" stroke="${rgb(L.om)}" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><path fill="none" stroke="${rgb(L.cl)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".9" transform="translate(0 2.600)"/>`, sil), d: "" }));
      };
      gestes({
        survol: (p) => placeOutil(fond(p)),
        bas: (p) => (placeOutil(fond(p)), sillon()),
        va(p, q, v) {
          const a = fond(p), b = fond(q);
          v = Math.hypot(a.x - b.x, a.y - b.y);
          if (v < 0.5) return;
          dir = Math.atan2(a.y - b.y, a.x - b.x);
          placeOutil(a, clamp((a.x - b.x) * 1.6, -14, 14));
          /* les cinq dents : écartées en travers du geste */
          const nx = -Math.sin(dir), ny = Math.cos(dir) * 0.7;
          tr5.forEach((t) => {
            const x1 = a.x + nx * t.o, y1 = Math.max(140, a.y + ny * t.o);
            t.d += (t.d ? "L" : "M") + F(x1) + " " + F(y1);
            t.e.childNodes.forEach((c) => c.setAttribute("d", t.d));
          });
          CA.forEach((c) => {
            const d = Math.hypot(c.x - a.x, (c.y - a.y) * 1.2);
            if (d < 40) {
              c.x += (c.x - a.x > 0 ? 1 : -1) * (42 - d) * 0.5 + Math.cos(dir) * v * 0.5;
              c.y = clamp(c.y + (c.y > 220 ? 1 : -1) * (42 - d) * 0.25, 146, 312);
              c.g.setAttribute("transform", `translate(${F(c.x)} ${F(c.y)})`);
            }
          });
          fait += v;
          me.style.opacity = clamp(1 - fait / 520, 0, 1);
          if (Math.floor(fait / 46) !== Math.floor((fait - v) / 46)) son(190 + Math.random() * 60, 0.03);
          if (fait > 620) {
            fait = -1e9;
            pulse(12);
            setTimeout(creuser, 220);
          }
        },
      });
    };
    /* 2. creuser */
    let tas = 0;
    const trou = (n) => {
      const w = [0, 24, 36, 46][n], h = w * 0.42;
      tr.innerHTML = n ? `<ellipse cx="${C.x}" cy="${C.y + 2}" rx="${w + 9}" ry="${F(h + 6)}" fill="${rgb(L.cl)}"/><ellipse cx="${C.x}" cy="${C.y}" rx="${w}" ry="${F(h)}" fill="url(#clt)"/><path d="M${C.x - w} ${C.y}a${w} ${F(h)} 0 0 1 ${2 * w} 0" fill="none" stroke="${rgb(L.om)}" stroke-width="2.400"/><path d="M${C.x + 52} ${C.y + 26}q${F(8 + 8 * n)} ${F(-13 - 11 * n)} ${F(20 + 18 * n)} 0q${F(-10 - 9 * n)} ${F(6 + n)} ${F(-20 - 18 * n)} 0Z" fill="${rgb(L.cl)}"/><path d="M${C.x + 52} ${C.y + 26}q${F(10 + 9 * n)} ${F(6 + n)} ${F(20 + 18 * n)} 0" fill="none" stroke="${rgb(L.om)}" stroke-width="2" opacity=".6"/>` : "";
    };
    const creuser = () => {
      if (!L) return;
      let n = 0, ici = 0;
      dire(T("Creuse un trou"), T("Trois coups de pelle au milieu."), 1);
      outil(PELLE);
      placeOutil({ x: 196, y: 170 });
      aide(`M${C.x} ${C.y - 40}L${C.x} ${C.y + 6}`, 900);
      const coup = () => {
        if (n >= 3) return;
        n++;
        tas = n;
        trou(n);
        CA.forEach((c) => {
          const d = Math.hypot(c.x - C.x, c.y - C.y);
          if (d < 74) {
            c.x += (c.x > C.x ? 1 : -1) * (80 - d);
            c.g.setAttribute("transform", `translate(${F(c.x)} ${F(c.y)})`);
          }
        });
        grains(C.x + 20, C.y - 8, 9);
        son(150 + n * 30, 0.06);
        pulse(16);
        n === 3 && setTimeout(poser, 320);
      };
      gestes({
        survol: (p) => placeOutil(fond(p)),
        bas(p) {
          placeOutil(fond(p), -8);
          ici = Math.hypot(p.x - C.x, (p.y - C.y) * 1.2) < 84;
        },
        va: (p) => placeOutil(fond(p), 10),
        haut: () => ici && coup(),
      });
    };
    /* 3. poser la graine */
    const poser = () => {
      if (!L) return;
      dire(T("Pose la graine"), T("Glisse-la dans le trou."), 2);
      L.outil.remove();
      L.outil = null;
      const g = elt(`<g class="cjlg"><circle r="27" fill="#fff" fill-opacity=".26" stroke="#fff" stroke-width="2"/><ellipse cx="-10" cy="-13" rx="5.500" ry="3.500" fill="#fff" transform="rotate(-35 -10 -13)"/></g><g>${graine(x)}</g>`, gr), p0 = { x: 82, y: 92 };
      let p1 = p0, tenue = 0, ok = 0;
      const va = (p) => ((p1 = p), g.setAttribute("transform", `translate(${F(p.x)} ${F(p.y)})`));
      va(p0);
      anim(g.firstChild, [{ transform: "scale(.2)" }, { transform: "scale(1)" }], { duration: 300, easing: "ease-out" });
      aide(`M${p0.x} ${p0.y}Q150 90 ${C.x} ${C.y - 6}`, 1400);
      const tombe = () => {
        if (ok) return;
        ok = 1;
        g.firstChild.remove();
        va({ x: C.x, y: C.y - 2 });
        anim(g, [{ transform: `translate(${F(p1.x)}px,${F(C.y - 46)}px)` }, { transform: `translate(${C.x}px,${C.y - 2}px)` }], { duration: 240, easing: "ease-in" });
        son(720, 0.12);
        pulse(10);
        setTimeout(() => recouvrir(g), 380);
      };
      gestes({
        curseur: "grab",
        bas(p) {
          tenue = Math.hypot(p.x - p1.x, p.y - p1.y) < 60;
          if (!tenue && Math.hypot(p.x - C.x, p.y - C.y) < 60) tombe();
        },
        va: (p) => tenue && !ok && va({ x: clamp(p.x, 16, 304), y: clamp(p.y, 20, 290) }),
        haut() {
          if (!tenue || ok) return;
          tenue = 0;
          Math.hypot(p1.x - C.x, p1.y - C.y) < 66 ? tombe() : va(p1);
        },
      });
    };
    /* 4. recouvrir */
    const recouvrir = (g) => {
      if (!L) return;
      let c = 0, pas = 0;
      dire(T("Recouvre-la de sable"), T("Pousse le petit tas vers le trou."), 3);
      aide(`M${C.x + 84} ${C.y + 12}L${C.x - 10} ${C.y}`, 1100);
      const couv = elt("", tr.parentNode);
      gestes({
        curseur: "grab",
        va(p, q, v) {
          if (Math.hypot(p.x - C.x, (p.y - C.y) * 1.1) > 110 || c >= 1) return;
          c = Math.min(1, c + v / 300);
          const w = 50 * c;
          couv.innerHTML = `<path d="M${C.x - w - 14 * c} ${F(C.y + 10 * c)}Q${C.x} ${F(C.y - 46 * c)} ${C.x + w + 14 * c} ${F(C.y + 10 * c)}Q${C.x} ${F(C.y + 34 * c)} ${C.x - w - 14 * c} ${F(C.y + 10 * c)}Z" fill="${rgb(L.cl)}"/><path d="M${C.x - w - 8 * c} ${F(C.y + 13 * c)}Q${C.x} ${F(C.y + 32 * c)} ${C.x + w + 8 * c} ${F(C.y + 13 * c)}" fill="none" stroke="${rgb(L.om)}" stroke-width="2.400" opacity=".6"/>`;
          tr.lastChild && (tr.style.opacity = 1);
          [...tr.children].slice(3).forEach((e) => (e.style.opacity = 1 - c));
          if (Math.floor(c * 6) !== pas) (pas = Math.floor(c * 6)), son(170 + Math.random() * 50, 0.04), grains(p.x, C.y, 3);
          if (c >= 1) {
            g.remove();
            [...tr.children].forEach((e) => (e.style.opacity = 0));
            bien();
          }
        },
      });
    };
    const bien = () => {
      dire(T("Bien plantée !"), T("Elle a 2 h d’avance."), 4);
      const l = L, v = J.palette(x)[1], q = elt(`<path d="M160 ${C.y - 12}q-1 -14 1 -24" stroke="#4f9a5a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M161 ${C.y - 34}q-20 -4 -22 -18q18 -2 22 18ZM161 ${C.y - 34}q20 -4 24 -20q-20 -2 -24 20Z" fill="${v}" stroke="#4f9a5a" stroke-width="1.500"/>`, L.svg);
      q.style.transformOrigin = `160px ${C.y - 10}px`;
      anim(q, [{ transform: "scale(0)" }, { transform: "scale(1.15)", offset: 0.7 }, { transform: "scale(1)" }], { duration: 480, easing: "ease-out" });
      bulles(160, C.y - 30, 9);
      son(784, 0.12);
      setTimeout(() => son(1046, 0.14), 110);
      pulse([10, 30, 16]);
      L.el.querySelector(".cjlp").style.visibility = "hidden";
      gestes({ curseur: "default" });
      setTimeout(() => L === l && finir(2), 1150);
    };
    ratisser();
  }

  /* ====================== tailler ====================== */
  /* feuille fanée : elle part du pied, retombe, et brunit vers la pointe */
  const FEUILLE = `<path d="M0 0C10 -46 46 -70 78 -48 94 -36 100 -14 96 6 82 -10 70 -20 54 -20 32 -20 14 -12 0 0Z" fill="#b8924a"/><path d="M0 0C10 -46 46 -70 78 -48 60 -46 24 -36 0 0Z" fill="#d9bd6e"/><path d="M96 6C100 -14 94 -36 78 -48c6 14 8 28 18 54Z" fill="#8a5f30"/><path d="M2 -3C20 -34 52 -46 76 -34M34 -27l-4 -15M50 -32l0 -16M64 -31l6 -10" stroke="#7a5a2c" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/><path d="M84 -26q7 6 7 17" stroke="#5e3f20" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>`;
  function tailler(x, k, fin) {
    const n = 2 + (Math.floor((x.sd || 0) / 7) % 2);
    ouvrir("tailler", k, n, fin);
    const s = L.svg, sp = J.ES[x.e], z = Math.min(2.1, 196 / JPL.E[x.e].HT), y0 = 262;
    const POS = [[1, 1.02, 10], [-1, 0.92, -8], [1, 0.72, 2]].slice(0, n);
    s.innerHTML = decor(196) + `<g class="der"></g><ellipse cx="160" cy="${y0 + 3}" rx="66" ry="11" fill="#0002"/><g transform="translate(160 ${y0})"><g transform="scale(${z.toFixed(3)})">${JPL.dessin(x.e, 4, { pal: J.palette(x), seed: x.sd })}</g></g><g class="dev"></g>`;
    const FE = POS.map(([c, q, dx], i) => {
      const g = elt(`<g transform="translate(${160 + dx} ${y0 - 2}) scale(${F(c * q * 1.12)} ${F(q * 1.12)}) rotate(${i === 2 ? 34 : 6})"><g>${FEUILLE}<path d="M0 0C20 -40 60 -56 94 -10" stroke="#000" stroke-opacity="0" stroke-width="34" fill="none"/></g></g>`, s.querySelector(i === 1 ? ".der" : ".dev"));
      return { g, c, x: 160 + dx + c * q * 48, y: y0 - q * 36, x0: 160 + dx, ok: 0 };
    });
    let reste = n;
    const quoi = () => dire(T("Coupe les feuilles fanées"), reste > 1 ? T("Encore {n}, touche-les une à une.", { n: reste }) : T("Encore une."), n - reste);
    dire(T("Coupe les feuilles fanées"), T("Touche-les une à une."), 0);
    outil(CISEAUX);
    placeOutil({ x: 236, y: 100 });
    aide(`M236 120Q${FE[0].x + 30} 170 ${FE[0].x} ${FE[0].y}`, 1300);
    const coupe = (f, p) => {
      f.ok = 1;
      reste--;
      placeOutil({ x: f.x - f.c * 26, y: f.y + 8 }, f.c * -38);
      L.outil.classList.remove("clac");
      void L.outil.getBoundingClientRect();
      L.outil.classList.add("clac");
      son(1500, 0.03);
      setTimeout(() => son(1150, 0.03), 60);
      pulse(18);
      const g = f.g;
      if (COINJ.calme()) g.remove();
      else {
        g.style.transformOrigin = `${F(f.x)}px ${F(f.y)}px`;
        g.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${f.c * 18}px,-10px) rotate(${f.c * 14}deg)`, opacity: 1, offset: 0.25 }, { transform: `translate(${f.c * 34}px,46px) rotate(${f.c * 74}deg)`, opacity: 0 }], { duration: 760, delay: 90, easing: "ease-in", fill: "forwards" }).onfinish = () => g.remove();
      }
      /* sa bulle s'envole à la place de la feuille */
      setTimeout(() => L && bulles(f.x, f.y - 6, 1, 11), 160);
      if (reste) quoi();
      else {
        const l = L;
        dire(T("Toute belle !"), T("Une bulle par feuille coupée !"), n);
        L.el.querySelector(".cjlp").style.visibility = "hidden";
        setTimeout(() => (son(784, 0.12), setTimeout(() => son(988, 0.14), 100)), 260);
        gestes({ curseur: "default" });
        setTimeout(() => L === l && finir(n), 1150);
      }
    };
    /* un toucher près d'une feuille, ou un trait qui la traverse, la coupe */
    const vise = (p, m) => {
      let b = null, d = m;
      FE.forEach((f) => {
        if (f.ok) return;
        const q = Math.min(Math.hypot(f.x - p.x, f.y - p.y), Math.hypot((f.x + f.x0) / 2 - p.x, f.y + 14 - p.y));
        q < d && ((d = q), (b = f));
      });
      return b;
    };
    gestes({
      survol: (p) => placeOutil(p),
      bas(p) {
        placeOutil(p);
        const f = vise(p, 46);
        f && coupe(f, p);
      },
      va(p) {
        if (!reste) return;
        placeOutil(p);
        const f = vise(p, 20);
        f && coupe(f, p);
      },
    });
  }
  addEventListener("keydown", (e) => {
    if (L && "Escape" === e.key) e.preventDefault(), e.stopPropagation(), finir(0);
  }, !0);
  return { planter, tailler, FEUILLE, ouverte: () => !!L, fermer: () => finir(0) };
})();
