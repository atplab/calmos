// Bricoler : la nouveauté du Récif. Un papier peint se choisit dans la bande et se déroule au doigt sur le mur ; une guirlande se tend d'un crochet à l'autre ;
// un cadre change d'image et une plante se fait arroser, d'un toucher. Tout sert les envies de l'habitant (recif.js), et tout se change autant qu'on veut.
// x : ce que la maison lui prête (maison.js). L'état se garde avec la maison, dans « $ » : [papiers, guirlandes, plantes arrosées, image du cadre].
const ROULEAU = (c, w = 104) => `<svg viewBox="0 0 104 30" width="${w}" height="${(w * 30) / 104}"><rect x="1" y="3" width="102" height="24" rx="12" fill="${c}"/><path d="M12 3H92Q103 5 103 14H1Q2 5 12 3Z" fill="#fff" opacity=".4"/><path d="M1 17H103Q101 27 91 27H13Q3 27 1 17Z" fill="#5a2c2c" opacity=".2"/>${[9, 95].map((x) => `<ellipse cx="${x}" cy="15" rx="7" ry="12" fill="#fffaf0"/><ellipse cx="${x}" cy="15" rx="4.500" ry="8" fill="none" stroke="${c}" stroke-width="2"/><ellipse cx="${x}" cy="15" rx="1.600" ry="3" fill="#a5784f"/>`).join("")}</svg>`;
const LAMPIONS = ["#ffb27a", "#f79a93", "#9ed8c2", "#ffd98a"];
const lampion = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-3" y="-3" width="6" height="4" rx="1.500" fill="#7a4a4f"/><ellipse cx="0" cy="9" rx="8" ry="9.500" fill="${c}"/><ellipse cx="-2.500" cy="6" rx="2.400" ry="4" fill="#fff" opacity=".65"/></g>`;
const ICGUIR = `<svg viewBox="0 0 64 44" width="64" height="44"><path d="M3 6Q32 38 61 6" fill="none" stroke="#7a4a4f" stroke-width="2.400"/>${[[12, 15], [25, 21], [39, 21], [52, 15]].map(([x, y], i) => lampion(x, y, LAMPIONS[i], 0.82)).join("")}</svg>`;
const ICMURS = `<svg viewBox="0 0 26 22" width="26" height="22"><rect x="2" y="2" width="18" height="8" rx="4" fill="#f58d86"/><rect x="2" y="2" width="18" height="3.500" rx="1.700" fill="#fff" opacity=".45"/><path d="M20 6h4v6H12v3" fill="none" stroke="#0b2f4a" stroke-width="2.200" stroke-linejoin="round"/><rect x="9.500" y="15" width="5" height="6" rx="1.500" fill="#0b2f4a"/></svg>`;
const ICMEUB = `<svg viewBox="0 0 26 22" width="26" height="22"><path d="M5 11V6q0-4 4-4h8q4 0 4 4v5" fill="#f58d86"/><path d="M2 11q0-3 2.500-3T7 11v2h12v-2q0-3 2.500-3T24 11v6q0 2-2 2H4q-2 0-2-2Z" fill="#e0776f"/><path d="M7 13h12v3H7z" fill="#ffb4ad"/><path d="M5 19v2M21 19v2" stroke="#0b2f4a" stroke-width="2.200" stroke-linecap="round"/></svg>`;
const bricole = (x) => {
  const attends0 = (ms) => new Promise((r) => setTimeout(r, ms));
  const { D, M, vue, main, HT, BANDE, cam, signe, vit, tous } = x, HM = 274, LE = CW / 4, H0 = Math.max(26, 126 - HT), /* le rouleau pend sous la phrase, même sur un petit écran */ base = PAPIER0[M.id], C = "cubic-bezier(.3,.7,.3,1)";
  const E = { mur: M.P.map((p) => (D.nus.includes(p.i) ? "nu" : base[p.i])), guir: M.P.map(() => 0), eau: [], im: 0 };
  const murs = M.P.map((p) => $(`[data-mur="${p.i}"] .pap`, vue)), papier = (id) => (id === "nu" ? "" : `<img alt="" src="${IU("r-mur-" + id)}">`);
  const peint = (i) => { murs[i].innerHTML = papier(E.mur[i]); };
  /* les guirlandes : un fil souple entre deux crochets, au plafond ; tendre = de 0 à 1 */
  const X0 = 26, X1 = CW - 26, YG = 40, fil = (t) => { const x1 = X0 + (X1 - X0) * t, cr = 34 * t + 10; return [(q) => X0 + (x1 - X0) * q, (q) => YG + 4 * cr * q * (1 - q) * 0.9]; };
  const guirl = (t) => { const [X, Y] = fil(t), n = 9, p = Array.from({ length: 25 }, (_, i) => `${i ? "L" : "M"}${X(i / 24).toFixed(1)} ${Y(i / 24).toFixed(1)}`).join(""); return `<svg width="${CW}" height="140" style="overflow:visible"><circle cx="${X0}" cy="${YG}" r="5" fill="#c79445"/><circle cx="${X1}" cy="${YG}" r="5" fill="#c79445"/><path d="${p}" fill="none" stroke="#7a4a4f" stroke-width="2.200"/>${Array.from({ length: n }, (_, i) => (i + 0.5) / n).map((q, i) => lampion(X(q), Y(q) + 2, LAMPIONS[i % 4], Math.min(1, 0.45 + t * 0.55))).join("")}</svg>`; };
  const gui = M.P.map((p) => x.dans(`<div class="abs halog"></div><div class="abs"></div>`, "abs rien guir", `left:${p.c * CW}px;top:${p.r * CH}px;width:${CW}px;height:150px;z-index:12`)), tend = (i, t) => { gui[i].lastChild.innerHTML = t ? guirl(t) : ""; gui[i].firstChild.style.opacity = t; };
  /* la panne de courant : un voile de nuit dans chaque pièce sans lumière */
  const noirs = D.panne ? M.P.map((p) => x.dans("", "abs rien noir", `left:${p.c * CW}px;top:${p.r * CH}px;width:${CW + 0.6}px;height:${CH}px;z-index:9;border-radius:${p.coins.map((c) => c + "px").join(" ")}`)) : [];
  const eclairee = (p) => E.guir[p.i] || tous.some((o) => o.mis && o.p === p && o.d.vie === "lum"), jour = () => noirs.forEach((n, i) => (n.style.opacity = eclairee(M.P[i]) ? 0 : 0.62));
  /* cadre et plantes */
  const cadres = D.images ? [...D.images.map((i) => `cadre-${i}`), nomCadre(D.cadre)] : null, tab = tous.find((o) => o.id === "tableau"), montreIm = () => { if (!cadres || !tab) return; $(".corps img", tab.el).src = IU(cadres[E.im]); };
  const plantes = tous.filter((o) => o.d.t.includes("plante")), soif = () => D.soif && plantes.forEach((o) => o.el.classList.toggle("soif", !E.eau.includes(o.id)));
  const tout = () => { M.P.forEach((p) => (peint(p.i), tend(p.i, E.guir[p.i]))); montreIm(); soif(); jour(); };

  /* ---------- la boîte à outils : elle prend la place des cartons dans la bande ---------- */
  let fait = 0, ouvert = false, R = null, G = null, P0 = null, moi = 0; // R : le rouleau accroché ; G : la guirlande qu'on tend
  const nus = () => M.P.filter((p) => E.mur[p.i] === "nu"), LISTE = [...D.pap, ...(D.guir ? ["guirlande"] : [])], w = Math.min(114, 372 / LISTE.length), d0 = Math.min(88, w - 5), yB = S.H - BANDE / 2 + 5;
  const boites = LISTE.map((id, i) => { const cx = 192 + (i - (LISTE.length - 1) / 2) * w, e = met(id === "guirlande" ? `<i class="ot">${ICGUIR}</i>` : `<i class="ot"><img alt="" src="${IU("r-mur-" + id)}"></i>`, "outilp", `left:${cx - d0 / 2}px;top:${yB - d0 / 2}px;width:${d0}px;height:${d0}px`); e.dataset.outil = id; e.setAttribute("role", "button"); e.setAttribute("aria-label", id === "guirlande" ? "Guirlande" : TR("Papier peint {x}", { x: TR(PAPIERS[id][1]) })); return e; });
  /* à droite de la flèche pour descendre, quand la maison a un étage */
  const bouton = met(`${ICMURS}<b></b>`, "annule outils", `left:${D.M.P.some((p) => p.r) ? 78 : 12}px;top:${S.H - BANDE - 46}px`); bouton.dataset.outils = 1; bouton.setAttribute("role", "button");
  const roul = x.dans("", "abs rien roul", "z-index:45;opacity:0"), fleche = met('<svg viewBox="0 0 44 60" width="44" height="60"><path d="M22 6V46M8 34l14 16 14-16" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 6V46M8 34l14 16 14-16" fill="none" stroke="#f0746c" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>', "abs rien tire", "z-index:58");
  const hud = () => {
    const vu = !cam.loin && !x.fini(); bouton.classList.toggle("vu", vu); if (bouton.o !== ouvert) (bouton.o = ouvert), (bouton.innerHTML = ouvert ? `${ICMEUB}<b>Meubles</b>` : `${ICMURS}<b>Murs</b>`); bouton.setAttribute("aria-label", ouvert ? "Revenir aux meubles" : "Papier peint et guirlandes");
    boites.forEach((e) => { e.classList.toggle("vu", ouvert && vu); const id = e.dataset.outil; e.classList.toggle("ici", id === "guirlande" ? !!G || !!E.guir[cam.p.i] : R ? R.id === id : E.mur[cam.p.i] === id); }); main.classList.toggle("range2", ouvert); x.cartons(!ouvert);
    const f = !cam.loin && (R && !R.fini ? [cam.x + cam.p.c * CW + (R.k + 0.5) * LE, HT + R.h[R.k] + 26, 0] : G && !G.t && !G.fini ? [70, HT + YG + 34, -90] : null); fleche.classList.toggle("vu", !!f && !P0); if (f) fleche.style.transform = `translate(${(R && !R.fini ? (R.k + 0.5) * LE : f[0]) - 22}px,${f[1]}px) rotate(${f[2]}deg)`;
  };
  const ouvre2 = (oui) => { ouvert = oui; if (!oui) range(), rangeG(); hud(); };
  /* ---- dérouler : le rouleau pend au milieu, loin des flèches et du petit plan ---- */
  const lePres = (x) => (x < 192 ? 1 : 2);
  const poseR = () => { if (!R) return (roul.style.opacity = 0); const p = M.P[R.i]; roul.style.opacity = 1; roul.style.transform = `translate(${p.c * CW + R.k * LE - 4}px,${p.r * CH + R.h[R.k] - 8}px)`; };
  const haut = (k, h) => { R.h[k] = h; R.les[k].style.height = h + "px"; };
  const range = () => { if (!R) return; R.box.remove(); R = null; poseR(); };
  const accroche = (id, k = 1) => {
    if (E.mur[cam.p.i] === id) { zeniR("Ce papier est <b>déjà</b> sur ce mur."); return false; } if (!R || R.i !== cam.p.i || R.id !== id) toc(60); range(); rangeG(); const i = cam.p.i, box = el([0, 1, 2, 3].map((j) => `<div class="le" style="left:${j * LE}px"><img alt="" src="${IU("r-mur-" + id)}" style="left:${-j * LE}px"></div>`).join(""), "les"); murs[i].append(box);
    R = { i, id, k, box, les: [...box.children], h: [0, 0, 0, 0] }; haut(k, H0); roul.innerHTML = ROULEAU(PAPIERS[id][0], 104); poseR(); calme || roul.animate([{ translate: "0 -40px", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 260, easing: C }); hud(); return true;
  };
  const roule = (k, vers, ms) => new Promise((ok) => { // un lé descend tout seul, son rouleau au bout
    const de = R.h[k], r = R, t0 = performance.now(), e2 = k === R.k ? null : x.dans(ROULEAU(PAPIERS[R.id][0], 104), "abs rien roul", "z-index:44"), p = M.P[R.i]; if (calme) ms = 1;
    const pas = (t) => { if (R !== r) return e2 && e2.remove(), ok(); const q = Math.min(1, (t - t0) / ms), h = de + (vers - de) * (1 - (1 - q) ** 2); haut(k, h); if (e2) e2.style.transform = `translate(${p.c * CW + k * LE - 4}px,${p.r * CH + h - 8}px)`; else poseR(); if (q < 1) return requestAnimationFrame(pas); e2 && e2.remove(); ok(); };
    requestAnimationFrame(pas);
  });
  const deroule = async () => {
    const r = R, n = ++moi; r.fini = 1; zeni(""); fleche.classList.remove("vu"); x.avant(); await roule(r.k, HM, 60 + (HM - r.h[r.k]) * 1.1); if (R !== r || !vit()) return; toc(120); roul.style.opacity = 0;
    const suite = [0, 1, 2, 3].filter((k) => k !== r.k).sort((a, b) => Math.abs(a - r.k) - Math.abs(b - r.k)); await Promise.all(suite.map((k, j) => attends0(calme ? 0 : j * 130).then(() => R === r && roule(k, HM, 420)))); if (!vit() || R !== r) return;
    E.mur[r.i] = r.id; peint(r.i); r.box.remove(); R = null; toc(150); const p = M.P[r.i]; signe("etoile", p.c * CW + 192, p.r * CH + 150, 5); x.change(); hud(); apprend("papier");
    /* le mur suivant attend : on y va ; plus rien à tapisser : aux cartons */
    const reste = nus(); await attends(1100); if (!vit() || n !== moi || R || G || P0 || !ouvert || x.occupe()) return;
    if (reste.length) { const q = reste.reduce((a, b) => (Math.abs(b.c - p.c) + Math.abs(b.r - p.r) < Math.abs(a.c - p.c) + Math.abs(a.r - p.r) ? b : a)); x.entre(q); setTimeout(() => vit() && ouvert && !R && zeniR(reste.length > 1 ? `Encore <b>${reste.length} murs</b>.` : "Et le <b>dernier mur</b> !", 2600), 700); }
    else if (D.nus.includes(r.i) && !fait) { if (veut("guirlande") && !E.guir.some(Boolean)) return zeniR("Il reste la <b>guirlande</b> à tendre.", 3600); fait = 1; ouvre2(false); x.suite(); }
  };
  /* ---- tendre une guirlande ---- */
  const rangeG = () => { if (!G) return; const g = G; G = null; tend(g.i, E.guir[g.i]); };
  const prendG = () => { const i = cam.p.i; range(); if (E.guir[i]) { x.avant(); E.guir[i] = 0; tend(i, 0); toc(60); jour(); x.change(); return hud(); } if (G) return; G = { i, t: 0 }; toc(60); gui[i].lastChild.innerHTML = guirl(0.06); hud(); zeniR(connait("guirlande") ? "" : "Tends-la vers la <b>droite</b>, d’un crochet à l’autre."); };
  const vaG = (vers, ms) => new Promise((ok) => { const g = G, de = g.t, t0 = performance.now(); if (calme) ms = 1; const pas = (t) => { if (G !== g) return ok(); const q = Math.min(1, (t - t0) / ms); g.t = de + (vers - de) * (1 - (1 - q) ** 3); tend(g.i, Math.max(0.06, g.t)); q < 1 ? requestAnimationFrame(pas) : ok(); }; requestAnimationFrame(pas); });
  const tendue = async () => { const g = G; g.fini = 1; zeni(""); x.avant(); await vaG(1, 220 + (1 - g.t) * 420); if (G !== g || !vit()) return; E.guir[g.i] = 1; G = null; tend(g.i, 1); toc(110); apprend("guirlande"); calme || gui[g.i].lastChild.animate([{ rotate: "0deg" }, { rotate: "1.4deg" }, { rotate: "-1deg" }, { rotate: "0deg" }], { duration: 900, easing: "ease-in-out" }); const p = M.P[g.i]; signe("etoile", p.c * CW + 192, p.r * CH + 120, 5); jour(); x.change(); hud(); if (!nus().length && D.nus.length + (D.panne ? 1 : 0) && !fait) { await attends(1200); if (vit() && ouvert && !G && !R && !P0) (fait = 1), ouvre2(false), x.suite(); } };

  const veut = (t) => D.E.some(([k]) => (t === "guirlande" ? ENVIES[k].guir && !ENVIES[k].ok(x.m()) : ENVIES[k].mur)), zeniR = (t, ms = 4200) => zeni(t, HT + 300, ms);
  /* le doigt, avant la maison : rend vrai quand le geste est pour nous */
  const bas = (e, x0, y0, t) => {
    if (cam.loin) return false; if (t.closest("[data-outils]")) { ouvre2(!ouvert); toc(60); return true; }
    if (!ouvert) return false; const b = t.closest("[data-outil]"); if (P0) return true;
    if (b) { P0 = { b: b.dataset.outil, id: e.pointerId, x: x0, y: y0 }; scene.setPointerCapture(e.pointerId); return true; }
    if (y0 > S.H - BANDE) return true; if (t.closest("[data-f],[data-plan],[data-annule],[data-photo],[data-e],[data-pil]")) return false;
    if (R && !R.fini) { P0 = { r: 1, id: e.pointerId, x: x0, y: y0, h: R.h[R.k] }; scene.setPointerCapture(e.pointerId); fleche.classList.remove("vu"); return true; }
    if (G && !G.fini) { P0 = { g: 1, id: e.pointerId, x: x0, y: y0, t: G.t }; scene.setPointerCapture(e.pointerId); fleche.classList.remove("vu"); return true; }
    return !!(R || G);
  };
  const bouge = (e, x1, y1) => {
    if (!P0) return false; if (e.pointerId !== P0.id) return true; const dx = x1 - P0.x, dy = y1 - P0.y;
    if (P0.b) { if (!P0.va && Math.hypot(dx, dy) < 10) return true; P0.va = 1; if (P0.b !== "guirlande" && y1 < S.H - BANDE - 8 && !(R && R.fini)) { const k = lePres(x1); if (!R || R.id !== P0.b || R.k !== k) { if (!accroche(P0.b, k)) P0.b = "rien"; } } return true; }
    if (P0.r && R) { /* le papier suit le doigt ; de côté, le rouleau change de place tant qu'il est en haut */ P0.va = P0.va || Math.hypot(dx, dy) > 8; const h = Math.max(H0, Math.min(HM, P0.h + dy)); if (P0.h < H0 + 14 && Math.abs(dx) > 40 && Math.abs(dx) > dy * 1.5) { const k = lePres(x1); if (k !== R.k) { const id = R.id; accroche(id, k); P0.x = x1; P0.y = y1; } return true; } haut(R.k, h); poseR(); if (h >= HM - 4) { P0 = null; deroule(); } return true; }
    if (P0.g && G) { P0.va = P0.va || Math.hypot(dx, dy) > 8; G.t = Math.max(0, Math.min(1, P0.t + dx / (X1 - X0 - 30))); tend(G.i, Math.max(0.06, G.t)); if (G.t >= 0.98) { P0 = null; tendue(); } return true; }
    return true;
  };
  const leve = (e, x1, y1) => {
    if (!P0) return false; if (e.pointerId !== P0.id) return true; const p = P0; P0 = null; if (e.type !== "pointerup") { R && !R.fini && roule(R.k, H0, 200).then(hud); G && !G.fini && vaG(0, 200).then(hud); return true; }
    if (p.b) { if (p.b === "guirlande") prendG(); else if (p.b !== "rien" && !p.va && !(R && R.fini)) accroche(p.b, R ? R.k : M.P[cam.p.i].hublot > 192 ? 1 : 2); if (R && !R.fini && !connait("papier")) zeniR("<b>Déroule-le</b> vers le bas."); hud(); return true; }
    if (p.r && R) { if (!p.va || R.h[R.k] > H0 + 56) deroule(); else roule(R.k, H0, 220).then(hud); return true; }
    if (p.g && G) { if (!p.va || G.t > 0.34) tendue(); else vaG(0, 220).then(hud); return true; }
    return true;
  };
  /* un simple toucher sur un cadre ou une plante */
  const touche = (o) => {
    if (o.id === "tableau" && cadres) { x.avant(); E.im = (E.im + 1) % cadres.length; toc(60); const c = $(".corps", o.el); if (calme) montreIm(); else c.animate([{ scale: "1 1" }, { scale: "0 1", offset: 0.5 }, { scale: "1 1" }], { duration: 360, easing: "ease-in-out" }), setTimeout(montreIm, 180); apprend("cadre"); x.change(); return true; }
    if (D.soif && plantes.includes(o) && !E.eau.includes(o.id)) {
      x.avant(); E.eau.push(o.id); const a = x.dans(`<svg viewBox="0 0 60 48" width="60" height="48"><path d="M8 18C2 18 2 36 12 36" fill="none" stroke="#4f9f9a" stroke-width="4"/><path d="M12 14H38L41 42H9Z" fill="#6fb9b4"/><path d="M39 34L54 14" stroke="#6fb9b4" stroke-width="6" stroke-linecap="round"/><path d="M48 9l10 8" stroke="#e2a06c" stroke-width="6" stroke-linecap="round"/><rect x="9" y="10" width="32" height="6" rx="3" fill="#e2a06c"/></svg>${[0, 1, 2, 3].map((i) => `<i class="goutte" style="left:${50 + (i % 2) * 8}px;animation-delay:${380 + i * 130}ms"></i>`).join("")}`, "abs rien", `z-index:66;left:${o.x - 62}px;top:${o.y - o.h - 52}px`);
      calme || a.animate([{ opacity: 0, rotate: "0deg" }, { opacity: 1, rotate: "0deg", offset: 0.15 }, { opacity: 1, rotate: "24deg", offset: 0.35 }, { opacity: 1, rotate: "24deg", offset: 0.8 }, { opacity: 0, rotate: "0deg" }], { duration: 1500, fill: "both" }); apprend("arrose");
      setTimeout(() => { a.remove(); if (!vit()) return; soif(); calme || $(".corps", o.el).animate([{ scale: ".94 .9" }, { scale: "1.05 1.1" }, { scale: "1 1" }], { duration: 620, easing: "ease-out" }); signe("coeur", o.x, o.y - o.h, 3); x.change(); }, calme ? 10 : 1050); return true;
    }
    return false;
  };
  return {
    bas, bouge, leve, touche, hud, tout, jour, nus, ferme: () => ouvre2(false), ouvre: () => ouvre2(true), ouvert: () => ouvert, tient: () => !!P0,
    /* on entre dans une autre pièce : le rouleau pas encore déroulé revient dans la bande */
    piece() { if (R && !R.fini && R.i !== cam.p.i) range(); if (G && !G.fini && G.i !== cam.p.i) rangeG(); hud(); },
    m: { mur: (p) => E.mur[p.i], guir: (p) => !!E.guir[p.i], image: () => (cadres && E.im === cadres.length - 1 ? "photo" : ""), bu: () => plantes.every((o) => E.eau.includes(o.id)) },
    plie: () => [[...E.mur], [...E.guir], [...E.eau], E.im], remet(a) { if (!a) return; range(); rangeG(); moi++; E.mur = M.P.map((p) => (a[0][p.i] === "nu" || PAPIERS[a[0][p.i]] ? a[0][p.i] : base[p.i])); E.guir = M.P.map((p) => a[1][p.i] | 0); E.eau = [...(a[2] || [])]; E.im = cadres ? Math.min(cadres.length - 1, a[3] | 0) : 0; tout(); hud(); },
    /* on arrive : s'il y a des murs à tapisser, ou une panne, la boîte à outils est déjà ouverte */
    debut() { if (!nus().length && !(D.panne && !E.guir.some(Boolean))) return false; if (nus().length && E.mur[cam.p.i] !== "nu") x.entre(M.P[D.nus.find((i) => E.mur[i] === "nu")]); ouvre2(true); const t = D.refait ? D.dit : D.panne ? "Plus de lumière ! Touche la <b>guirlande</b>." : connait("papier") ? "" : "Choisis un <b>papier peint</b>."; setTimeout(() => vit() && ouvert && !R && !G && t && zeniR(t, 7000), 2900); return true; },
    /* ce qu'il manque à une envie des murs, en image */
    manque(k) { const v = ENVIES[k]; if (v.mur && !v.ok(x.m())) return `<i class="ech"><img alt="" src="${IU("r-mur-" + v.mur)}"></i>`; if (v.guir) return ICGUIR.replace("<svg ", '<svg class="ig" '); if (k === "photo" || k === "photobanc") return cadres && E.im !== cadres.length - 1 ? `<b style="width:56px;height:43px"><img alt="" src="${IU(cadres[cadres.length - 1])}"></b>` : null; if (k === "pareil" || k === "varie") return (k === "varie" ? D.pap.slice(0, 3) : [D.pap[0], D.pap[0]]).map((p) => `<i class="ech"><img alt="" src="${IU("r-mur-" + p)}"></i>`).join(""); return k === "soif" ? '<svg viewBox="0 0 24 24"><path d="M12 2C7 10 5 13 5 16a7 7 0 0 0 14 0c0-3-2-6-7-14z" fill="#6cc3dd"/><path d="M8.500 15.500q0 4 4 4.500" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' : null; },
    essai: { E, get R() { return R; }, get G() { return G; }, boites, LE, HM },
  };
};
