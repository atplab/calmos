/* Les visiteurs du jardin (v2140, ses réglages du 25 déc. 2026) : une visite par jour, toute seule, quand le jardin est ouvert.
   « Majoritairement le crabe, rarement l'hippocampe et très rarement la tortue » : 85, 12 et 3 fois sur 100.
   - crabe : il arrive de côté, creuse, et 8 à 15 bulles sortent du sable ;
   - hippocampe : une perle nacrée, dorée ou lumineuse, gardée avec le compost (jd.pe) ; elle choisit la couleur rare d'une plante (gestes.js) ;
   - tortue : une graine surprise de n'importe quelle plante, même d'un palier à venir, qui pousse déjà dans une couleur rare. Les plantes de la
     clé de Zeni n'y sont que pour ceux qui ont la clé.
   État (clé jd) : vs = { j: jour, t: "crabe" | "hippo" | "tortue", g: cadeau, vu: 1 = posé sur le sable, ok: 1 = pris }. Le cadeau oublié reste là ;
   le visiteur suivant vient le jour d'après, une fois le cadeau pris. Hippocampe et tortue : les dessins de l'aquarium. */
window.CJV = (() => {
  let nb = 0;
  /* ---------- le crabe : pieds posés à y = 0 ---------- */
  const crabe = () => {
    const u = "cjcr" + ++nb;
    let pat = "", s;
    /* huit pattes, de l'arrière vers l'avant ; chacune tourne autour de sa hanche */
    for (let i = 3; i >= 0; i--)
      for (s of [-1, 1]) {
        const hx = s * (15 + i * 1.6), hy = -17 - i * 1.7, gx = s * (30 + i * 3.4), gy = -22 - i * 3.4, px = s * (35 + i * 5.2), py = 0.5 - i * 1.9, S = i > 1;
        pat += `<g class="pt" style="--i:${(i * 2 + (s > 0 ? 1 : 0)) % 4};transform-origin:${hx}px ${hy}px"><path d="M${hx} ${hy}L${gx} ${gy}" stroke="${S ? "#b83a1c" : "#d44a22"}" stroke-width="5.2" stroke-linecap="round"/><path d="M${gx - s * 2.6} ${gy + 0.6}Q${gx + s * 2.6} ${gy - 3.4} ${gx + s * 2.9} ${gy + 2}Q${gx + s * 4.2} ${(gy + py) / 2} ${px} ${py}Q${gx - s * 0.4} ${(gy + py) / 2 + 2} ${gx - s * 2.6} ${gy + 0.6}Z" fill="${S ? "#c4431f" : "#e25a2a"}"/><path d="M${hx + s * 2} ${hy - 2.6}L${gx - s * 1.5} ${gy - 1.4}" stroke="#ff9d68" stroke-width="1.5" stroke-linecap="round" opacity="${S ? 0.5 : 0.85}"/><path d="M${gx + s * 2.2} ${gy + 4}Q${gx + s * 3} ${(gy + py) / 2} ${px - s * 0.9} ${py - 4}" stroke="#ffb487" stroke-width="1" stroke-linecap="round" fill="none" opacity="${S ? 0.45 : 0.8}"/></g>`;
      }
    const pince = `<path d="M-13.500 -.5Q-6 3.500 0 -1.500" stroke="#c4431f" stroke-width="6.600" stroke-linecap="round" fill="none"/><path d="M-12 -2.200Q-6 1 -1 -3" stroke="#ff9d68" stroke-width="1.500" stroke-linecap="round" fill="none" opacity=".7"/><g class="pc"><path class="pm" d="M-6.500 -14C-11.500 -20 -10.500 -29 -3 -34 -4 -28 -3.500 -22 1 -16.500 0 -12.500 -4 -11.500 -6.500 -14Z" fill="url(#${u}p)"/><path d="M-4 1.500C-10 -2.500 -11.500 -10 -7.500 -15.500 -4 -17.500 0 -17 2.500 -14 7.500 -17.500 9.800 -25 6.500 -32.500 14.500 -28 17.500 -17 13 -8 10 -1.500 3 4 -4 1.500Z" fill="url(#${u}p)"/><path d="M12.500 -20C13.800 -14 11.500 -6.500 5 -2.500" stroke="#a8341a" stroke-width="2" fill="none" stroke-linecap="round" opacity=".45"/><path d="M-6.800 -11C-7 -7 -5 -3.500 -2.500 -1.500" stroke="#ffc49c" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/><path d="M-8 -20.500C-8.200 -25 -7 -28 -5 -30.500" stroke="#ffc49c" stroke-width="1.500" fill="none" stroke-linecap="round" opacity=".85"/><g fill="#ffd9b8" opacity=".85"><circle cx="1.500" cy="-8.500" r="1"/><circle cx="5.500" cy="-10.500" r=".8"/><circle cx="3.800" cy="-5.500" r=".7"/></g></g>`;
    const oeil = (x) => `<path d="M${x * 0.78} -36.500Q${x * 0.7} -41 ${x} -45" stroke="#c4431f" stroke-width="3.400" stroke-linecap="round" fill="none"/><circle cx="${x}" cy="-47.500" r="5.200" fill="#fff4ea"/><circle cx="${x * 0.94}" cy="-47.300" r="4.100" fill="#17121c"/><circle cx="${x * 0.94 + 1.4}" cy="-49" r="1.500" fill="#fff"/><circle cx="${x * 0.94 - 1.5}" cy="-45.600" r=".75" fill="#fff" opacity=".8"/>`;
    return `<defs><radialGradient id="${u}c" cx=".36" cy=".2" r=".95"><stop offset="0" stop-color="#ffb07c"/><stop offset=".42" stop-color="#f4703a"/><stop offset="1" stop-color="#c03c1c"/></radialGradient><linearGradient id="${u}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a62"/><stop offset=".55" stop-color="#ee6430"/><stop offset="1" stop-color="#bd3b1c"/></linearGradient></defs><ellipse cy="1.500" rx="44" ry="4.500" fill="#142a3a" opacity=".2"/><g class="cr"><g fill="none">${pat}</g><path d="M-21 -17C-17 -8.500 -9 -5.500 0 -5.500S17 -8.500 21 -17Z" fill="#ffdcbc"/><path d="M-21 -17C-17 -8.500 -9 -5.500 0 -5.500 -4 -9 -8 -13 -9 -17Z" fill="#fff1df" opacity=".7"/><path d="M-5.500 -13.500Q0 -9.500 5.500 -13.500" stroke="#9a3214" stroke-width="1.600" fill="none" stroke-linecap="round"/>
<path d="M-27.500 -27.500L-24.800 -30.200 -25.200 -33 -21.800 -34.200 -21.200 -37 -17.500 -37.300C-12.500 -40 -6.500 -41 0 -41S12.500 -40 17.500 -37.300L21.200 -37 21.800 -34.200 25.200 -33 24.800 -30.200 27.500 -27.500C27 -19.500 14.500 -14.500 0 -14.500S-27 -19.500 -27.500 -27.500Z" fill="url(#${u}c)" stroke="#a8341a" stroke-width=".6" stroke-linejoin="round"/><path d="M-27 -25.500C-24 -19 -13 -16.500 0 -16.500S24 -19 27 -25.500C25 -18.500 14 -14.500 0 -14.500S-25 -18.500 -27 -25.500Z" fill="#8f2b14" opacity=".35"/><path d="M-9 -24.500C-6 -27 -5.500 -30 -7.500 -33.500M9 -24.500C6 -27 5.500 -30 7.500 -33.500M-4 -23.500Q0 -21.500 4 -23.500" stroke="#a8341a" stroke-width="1.400" fill="none" stroke-linecap="round" opacity=".55"/><path d="M-20 -32.500C-16 -36.500 -9.500 -38.500 -2 -38.700" stroke="#fff" stroke-width="2.200" fill="none" stroke-linecap="round" opacity=".6"/><g fill="#ffdcbc" opacity=".85"><circle cx="-16" cy="-28.500" r="1.300"/><circle cx="-19.500" cy="-25.500" r=".9"/><circle cx="-12.800" cy="-24.800" r=".9"/><circle cx="16" cy="-29" r="1.300"/><circle cx="19.500" cy="-26" r=".9"/><circle cx="13" cy="-25" r=".9"/><circle cx="0" cy="-34.500" r="1.100"/><circle cx="3.500" cy="-32" r=".8"/></g><g fill="#ff8f7a" opacity=".55"><ellipse cx="-13" cy="-19.500" rx="3.200" ry="1.700"/><ellipse cx="13" cy="-19.500" rx="3.200" ry="1.700"/></g>
<g class="yx">${oeil(-8)}${oeil(8)}</g><g transform="translate(-28 -15) scale(-.84 .84)"><g class="pi pg">${pince}</g></g><g transform="translate(28 -15) scale(.84)"><g class="pi pd">${pince}</g></g></g>`;
  };
  /* graine surprise : une amande striée aux reflets de nacre, un germe qui pointe ; vb : cadre de la vignette */
  const graine = (vb) => {
    const u = "cjgr" + ++nb, d = `<defs><linearGradient id="${u}a" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#f7dfae"/><stop offset=".5" stop-color="#c98f4e"/><stop offset="1" stop-color="#7a4a22"/></linearGradient><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c0"/><stop offset=".35" stop-color="#ffc8e4"/><stop offset=".7" stop-color="#b8a8ff"/><stop offset="1" stop-color="#8ff0e4"/></linearGradient><radialGradient id="${u}h"><stop offset=".3" stop-color="#fff3c0" stop-opacity=".8"/><stop offset="1" stop-color="#fff3c0" stop-opacity="0"/></radialGradient></defs><circle class="cjhl" cx="24" cy="26" r="22" fill="url(#${u}h)"/><path d="M24 12C23 8.500 25 6 28.500 4.500 29.500 8 28 11 24.500 12.500Z" fill="#7fc65c"/><path d="M24.300 11.800Q25.500 8 27.800 5.600" stroke="#3f8a3a" stroke-width=".8" fill="none"/><path d="M24 11C33 14 38 21.500 37 30 36 37 31 41.500 24 41.500S12 37 11 30C10 21.500 15 14 24 11Z" fill="url(#${u}a)"/><path d="M24 11C28 17 29.500 23 29 30 28.600 35.500 27 39.500 24 41.500 21 39.500 19.400 35.500 19 30 18.500 23 20 17 24 11Z" fill="url(#${u}b)"/><path d="M24 11C20 17 18.500 23 19 30 19.400 35.500 21 39.500 24 41.500M24 11C28 17 29.500 23 29 30 28.600 35.500 27 39.500 24 41.500" stroke="#7a4a22" stroke-width="1" fill="none" opacity=".6"/><path d="M15 24C15.500 20.500 17 18 19 16" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/><path d="M33.500 24C34.800 28 34 33 31 36.500" stroke="#4e2c12" stroke-width="1.200" fill="none" stroke-linecap="round" opacity=".45"/>`;
    return vb ? `<svg viewBox="${vb}" aria-hidden="true"><g transform="translate(-36 -76) scale(1.6)">${d}</g></svg>` : `<svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;
  };
  return { crabe: () => `<svg viewBox="-56 -56 112 62" aria-hidden="true" class="vcr">${crabe()}</svg>`, graine };
})();
(() => {
  if (!window.CJC || !window.COINJ || typeof fishSVG !== "function") return;
  const J = JD, F = JDD.F, G = COINJ.GESTE, { son, pulse, pop, attends, PERLE, CARTE } = CJC;
  const $1 = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], calme = () => COINJ.calme();
  const jour = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), cj = () => $1("#tank > .cj");
  const poisson = (id, vb, cls) => fishSVG(FISH.find((x) => x.id === id)).replace(/viewBox="[^"]*"/, `viewBox="${vb}" class="${cls}"`);
  const TAILLE = { crabe: [78, 43], hippo: [50, 75], tortue: [118, 84] };
  const corpsDe = { crabe: () => CJV.crabe(), hippo: () => poisson("hippo", "22 -10 44 66", "vhi"), tortue: () => poisson("tortue", "0 -4 84 60", "vto") };

  /* ---------- qui vient, avec quoi ---------- */
  const hasard = (L) => L[Math.floor(Math.random() * L.length)];
  function tirer() {
    const r = Math.random() * 100, t = r < 85 ? "crabe" : r < 97 ? "hippo" : "tortue", v = { j: jour(), t, g: 0 };
    if (t === "crabe") v.g = 8 + Math.floor(Math.random() * 8);
    if (t === "hippo") v.g = hasard(CJC.RARES);
    if (t === "tortue") {
      const e = hasard(J.ESP.filter((sp) => !sp.cle || J.aCle())).e;
      v.g = { e, c: hasard(CJC.RARES.filter((c) => e !== "kelp" || c !== "dore")) };
    }
    return v;
  }

  /* ---------- où : sur le rang de devant, à une place libre, sinon entre deux plantes, loin des bords et de l'algue ---------- */
  function lieu() {
    const { P, W, k } = COINJ.plan(), pris = new Set(J.G(J.lire()).p.map((x) => x.k)), i = Math.max(...P.map((p) => p.i)), R = P.map((p, q) => ({ ...p, q })).filter((p) => p.i === i).sort((a, b) => a.x - b.x);
    const al = $1(".cjm", cj()), ax = al ? al.offsetLeft + al.offsetWidth / 2 : -999, L = R.filter((p) => !pris.has(p.q)).map((p) => ({ x: p.x, y: p.y, n: 0 }));
    R.forEach((p, q) => R[q + 1] && L.push({ x: (p.x + R[q + 1].x) / 2, y: p.y + 3 * k, n: 1.5 + pris.has(p.q) + pris.has(R[q + 1].q) }));
    const note = (p) => p.n + Math.abs(p.x / W.w - 0.58) * 2 + (p.x < W.w * 0.2 || p.x > W.w * 0.76 ? 6 : 0) + (Math.abs(p.x - ax) < 52 * k ? 8 : 0);
    const p = L.sort((a, b) => note(a) - note(b))[0];
    return { x: p.x, y: p.y + 2 * k, u: k, z: i * 100 + 90, w: W.w, W: W.w + "," + W.h };
  }

  /* ---------- mouvements ---------- */
  let V = null, tour = 0; /* visiteur à l'écran : { id, t, g, E: éléments, e: l'animal, c: le cadeau, L: lieu, pret } */
  const vif = (id) => !!V && V.id === id && V.e.isConnected;
  const corps = (cls, html, w, h) => {
    const e = document.createElement("div"), u = V.L.u;
    e.className = "cjvi " + cls;
    e.style.cssText = `width:${F(w * u)}px;height:${F(h * u)}px;z-index:${V.L.z}`;
    e.innerHTML = html;
    cj().appendChild(e);
    V.E.push(e);
    return e;
  };
  /* tout est compté depuis le lieu du cadeau, à l'échelle du jardin */
  const T3 = (x, y, r = 0, s = 1) => `translate(${F(V.L.x + x * V.L.u)}px,${F(V.L.y + y * V.L.u)}px) rotate(${r}deg) scale(${s})`;
  /* l'ouverture de la coquille, vue du cadeau : c'est par là qu'on vient de l'aquarium et qu'on y repart */
  const trouee = (t) => {
    const O = COQ.ouverture(COINJ.plan()), u = V.L.u;
    return [(O.x - V.L.x) / u - TAILLE[t][0] / 2, (O.y - V.L.y) / u - TAILLE[t][1] / 2];
  };
  const va = (e, K, ms, easing = "ease-in-out") => {
    const f = K[K.length - 1], a = e.animate(K, { duration: calme() ? 1 : ms, easing, fill: "both" });
    return a.finished.then(() => ((e.style.transform = f.transform), a.cancel())).catch(() => {});
  };
  const flotte = (e, a, b, ms) => {
    e.style.transform = a;
    calme() || e.animate([{ transform: a }, { transform: b }], { duration: ms, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
  };
  function vide() {
    V && V.E.forEach((e) => e.remove());
    V = null;
  }
  const etiq = { crabe: "Prendre les bulles", hippo: "Prendre la perle", tortue: "Prendre la graine" };
  /* le cadeau est posé : on le touche, lui ou l'animal */
  function pret() {
    V.c.classList.add("cad");
    [V.c, V.e].forEach((e, i) => e.insertAdjacentHTML("beforeend", i ? `<i class="cjvt" data-a="cjcd"></i>` : `<i class="cjvt" data-a="cjcd" role="button" tabindex="0" aria-label="${T(etiq[V.t])}"></i>`));
    V.pret = 1;
    COINJ.barre();
  }
  function pose() {
    pret();
    const s = J.lire();
    if (!s.vs || s.vs.ok || s.vs.vu) return;
    s.vs.vu = 1;
    s.xp++;
    J.ecrire(s);
  }
  const nuit = () => COINJ.nuit();
  function sable(n) {
    if (calme()) return;
    const { x, y, u, z } = V.L;
    for (let i = 0; i < n; i++) {
      const a = (Math.random() - 0.5) * 2;
      pop("cjmi", `z-index:${z + 4};left:${F(x - 3 + a * 8)}px;top:${F(y - 2)}px;--c:${nuit() ? "#7478ac" : i % 2 ? "#d8b894" : "#8a644a"}`, [{ transform: "scale(.5)", opacity: 1 }, { transform: `translate(${F(a * 22 * u)}px,${F((-12 - Math.random() * 16) * u)}px) scale(1.1)`, opacity: 0.95, offset: 0.45 }, { transform: `translate(${F(a * 34 * u)}px,3px) scale(.7)`, opacity: 0 }], { duration: 560 + Math.random() * 240, delay: i * 30, fill: "backwards" });
    }
  }
  const BUL = [[27, 44, 17], [10, 34, 13], [40, 29, 14], [22, 20, 15], [36, 8, 11]];
  function trou(ms) {
    const t = corps("cjtr", "", 44, 12);
    t.style.zIndex = V.L.z - 1;
    t.style.transform = T3(-22, -5);
    ms && !calme() && t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms });
  }
  function bulles(ms) {
    const g = corps("", "", 60, 62), u = V.L.u, id = V.id;
    g.style.transform = T3(-34, -62);
    V.c = g;
    BUL.forEach(([x, y, d], i) => {
      const b = document.createElement("i");
      b.className = "cjvb";
      b.style.cssText = `left:${F((x - d / 2 + 3) * u)}px;top:${F((y - d / 2 + 3) * u)}px;width:${F(d * u)}px;height:${F(d * u)}px`;
      g.appendChild(b);
      if (calme()) return;
      const flot = () => b.animate([{ transform: "none" }, { transform: `translateY(${-2 - (i % 3)}px)` }], { duration: 1300 + i * 170, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
      if (!ms) return flot();
      b.animate([{ transform: `translate(${F((27 - x) * u)}px,${F((56 - y) * u)}px) scale(.1)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1 }], { duration: 800, delay: i * 190, easing: "ease-out", fill: "backwards" }).finished.then(flot, () => {});
      setTimeout(() => vif(id) && son(520 + i * 90, 0.1), i * 190 + 80);
    });
  }
  const animal = (t) => (V.e = corps(t, corpsDe[t](), ...TAILLE[t]));
  /* place de l'animal quand le cadeau est posé */
  const REPOS = {
    crabe: () => (V.e.style.transform = T3(22, -38)),
    hippo: () => flotte(V.e, T3(16, -98, 6), T3(16, -105, 2), 1700),
    tortue: () => flotte(V.e, T3(-86, -210, -5), T3(-80, -220, -2), 2400),
  };
  const salut = { crabe: "Le crabe a déterré des bulles pour toi.", hippo: "L’hippocampe t’a apporté une perle.", tortue: "La tortue t’a rapporté une graine surprise." };

  /* ---------- arrivées ---------- */
  const ARR = {
    /* crabe : il arrive de côté, creuse, et des bulles sortent du sable */
    async crabe(id) {
      const e = animal("crabe"), s = $1("svg", e), fin = (V.L.w - V.L.x) / V.L.u + 16, d = fin + 14, ms = Math.max(1900, Math.min(4600, d * 16));
      s.classList.add("marche");
      const pas = setInterval(() => vif(id) && s.classList.contains("marche") && son(180 + Math.random() * 50, 0.04), 190);
      await va(e, [{ transform: T3(fin, -38) }, { transform: T3(fin - d * 0.5, -39), offset: 0.45 }, { transform: T3(fin - d * 0.53, -39), offset: 0.55 }, { transform: T3(-14, -38) }], ms, "linear");
      clearInterval(pas);
      if (!vif(id)) return;
      s.classList.remove("marche");
      await attends(260);
      if (!vif(id)) return;
      trou(1200);
      s.classList.add("creuse");
      for (let i = 0; i < 4; i++) {
        sable(6);
        son(140, 0.08);
        await attends(330);
        if (!vif(id)) return;
      }
      s.classList.remove("creuse");
      s.classList.add("marche");
      va(e, [{ transform: T3(-14, -38) }, { transform: T3(22, -38) }], 620, "linear").then(() => s.classList.remove("marche"));
      bulles(1);
      await attends(1500);
      vif(id) && s.classList.add("salue");
    },
    /* hippocampe : il vient de l'aquarium par l'ouverture de la coquille (v2166), la perle dans la boucle de sa queue, et la pose sur le sable */
    async hippo(id) {
      const e = animal("hippo"), u = V.L.u, [x0, y0] = trouee("hippo");
      const p = corps("", PERLE(V.g), 34, 34);
      p.style.transform = `translate(${F(15 * u)}px,${F(49 * u)}px)`;
      p.style.zIndex = 0;
      e.insertBefore(p, e.firstChild);
      son(659, 0.2);
      setTimeout(() => vif(id) && son(880, 0.25), 200);
      const X = (q) => x0 + (-32 - x0) * q, Y = (q) => y0 + (-92 - y0) * q;
      await va(e, [{ transform: T3(X(0), Y(0), 4, 0.24), opacity: 0 }, { transform: T3(X(0.04), Y(-0.03), -3, 0.34), opacity: 1, offset: 0.14 }, { transform: T3(X(0.2), Y(0.08), 5, 0.52), offset: 0.36 }, { transform: T3(X(0.5), Y(0.34), -4, 0.76), offset: 0.6 }, { transform: T3(X(0.84), Y(0.74), 4, 0.95), offset: 0.84 }, { transform: T3(-32, -92), opacity: 1 }], 4800, "linear");
      if (!vif(id)) return;
      await attends(300);
      if (!vif(id)) return;
      cj().appendChild(p);
      p.style.zIndex = V.L.z + 1;
      V.c = p;
      son(784, 0.2);
      setTimeout(() => son(1175, 0.25), 120);
      va(e, [{ transform: T3(-32, -92) }, { transform: T3(16, -98, 6) }], 1500).then(() => vif(id) && !V.fini && REPOS.hippo());
      await va(p, [{ transform: T3(-17, -43) }, { transform: T3(-17, -27), offset: 0.5, easing: "ease-out" }, { transform: T3(-17, -35), offset: 0.72, easing: "ease-in" }, { transform: T3(-17, -27) }], 900, "ease-in");
      vif(id) && sable(4);
    },
    /* tortue : elle arrive par l'ouverture, elle aussi, et laisse tomber une graine */
    async tortue(id) {
      const e = animal("tortue"), [x0, y0] = trouee("tortue"), X = (q) => x0 + (-78 - x0) * q, Y = (q) => y0 + (-176 - y0) * q;
      son(196, 0.3);
      setTimeout(() => vif(id) && son(294, 0.3), 300);
      await va(e, [{ transform: T3(X(0) - 26, Y(0) - 20, 6, 0.2), opacity: 0 }, { transform: T3(X(0) - 10, Y(0) - 16, 8, 0.3), opacity: 1, offset: 0.12 }, { transform: T3(X(0.3) - 24, Y(0.1), 13, 0.52), offset: 0.4 }, { transform: T3(X(0.7) - 16, Y(0.55), 12, 0.8), offset: 0.72 }, { transform: T3(-78, -176, 3), opacity: 1 }], 5400, "ease-out");
      if (!vif(id)) return;
      const g = (V.c = corps("", CJV.graine(), 40, 40));
      g.style.zIndex = V.L.z + 1;
      son(523, 0.2);
      va(e, [{ transform: T3(-78, -176, 3) }, { transform: T3(-86, -210, -5) }], 2200).then(() => vif(id) && !V.fini && REPOS.tortue());
      await va(g, [{ transform: T3(-20, -122, -20, 0.5), opacity: 0 }, { transform: T3(-29, -92, 22), opacity: 1, offset: 0.3 }, { transform: T3(-12, -58, -18), offset: 0.62 }, { transform: T3(-20, -37) }], 1900);
      vif(id) && (sable(5), son(330, 0.12));
    },
  };
  /* déjà arrivé une autre fois : l'animal attend à côté de son cadeau */
  const DEJA = {
    crabe: () => (trou(0), bulles(0)),
    hippo: () => ((V.c = corps("", PERLE(V.g), 34, 34)), (V.c.style.transform = T3(-17, -27))),
    tortue: () => ((V.c = corps("", CJV.graine(), 40, 40)), (V.c.style.transform = T3(-20, -37))),
  };
  async function montrer(v) {
    const id = ++tour;
    V = { id, t: v.t, g: v.g, E: [], L: lieu() };
    if (v.vu) {
      animal(v.t);
      DEJA[v.t]();
      V.t === "crabe" || (V.c.style.zIndex = V.L.z + 1);
      REPOS[v.t]();
      calme() || V.E.forEach((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], 350));
      return pret();
    }
    await ARR[v.t](id);
    if (!vif(id)) return;
    pose();
    msg(T(salut[v.t]));
  }

  /* ---------- départ et cadeau ---------- */
  async function partir_(v) {
    const L = v.L, e = v.e, s = $1("svg", e), M = new DOMMatrix(getComputedStyle(e).transform), x = M.e, y = M.f, u = L.u, P = (a, b, r = 0, z = 1) => `translate(${F(x + a * u)}px,${F(y + b * u)}px) rotate(${r}deg) scale(${z})`;
    v.E.forEach((q) => $$(".cjvt", q).forEach((i) => i.remove()));
    e.getAnimations().forEach((a) => a.cancel());
    e.style.transform = P(0, 0);
    await attends(500);
    const loin = (L.w - x) / u + 30, O = COQ.ouverture(COINJ.plan()), ox = (O.x - x) / u - TAILLE[v.t][0] / 2, oy = (O.y - y) / u - TAILLE[v.t][1] / 2;
    if (v.t === "crabe") s.classList.remove("salue"), s.classList.add("marche"), await va(e, [{ transform: P(0, 0) }, { transform: P(loin, 0) }], Math.min(4200, Math.max(1500, loin * 15)), "linear");
    /* les nageurs repartent par l'ouverture, dans l'aquarium */
    if (v.t === "hippo") await va(e, [{ transform: P(0, 0) }, { transform: P(ox * 0.25, oy * 0.4, -4, 0.8), offset: 0.4 }, { transform: P(ox * 0.8, oy * 0.9, 5, 0.42), opacity: 1, offset: 0.8 }, { transform: P(ox, oy, 0, 0.24), opacity: 0 }], 4200);
    if (v.t === "tortue") await va(e, [{ transform: P(0, 0, -4) }, { transform: P(ox * 0.5 + 20, oy * 0.55, -14, 0.62), offset: 0.5 }, { transform: P(ox + 8, oy, -8, 0.3), opacity: 1, offset: 0.86 }, { transform: P(ox + 30, oy - 8, -4, 0.2), opacity: 0 }], 4600);
    v.E.forEach((q) => q.remove());
  }
  function prendre() {
    const v = V, s = J.lire(), R = s.vs;
    if (!v || !v.pret || CJC.occupe() || !R || R.ok || J.mode() !== null) return;
    CJC.mode() && CJC.finMode(1);
    R.ok = 1;
    R.j = jour(); // un cadeau d'hier pris aujourd'hui : le prochain visiteur vient demain
    s.xp += 2;
    let i = -1, x = null;
    if (v.t === "hippo") (s.pe = s.pe || {}), (s.pe[v.g] = (+s.pe[v.g] || 0) + 1);
    if (v.t === "tortue") i = s.r.push((x = { e: v.g.e, a: 0, c: v.g.c, sd: 1000 + Math.floor(Math.random() * 9000), su: 1 })) - 1;
    J.ecrire(s);
    if (v.t === "crabe") (fl += v.g), st.set("fl", fl);
    V = null;
    v.fini = 1;
    v.E = v.E.filter((q) => q !== v.c);
    $$(".cjtr", cj()).forEach((t) => t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: "both" }));
    partir_(v);
    pulse([10, 20, 15]);
    if (v.t === "crabe") {
      /* les bulles montent jusqu'au compteur */
      const h = $1(".aqfs .aqhd .chip"), c = h && h.getBoundingClientRect();
      if (c && !calme())
        $$(".cjvb", v.c).forEach((b, n) => {
          const r = b.getBoundingClientRect(), o = document.createElement("i");
          o.className = "cjv";
          document.body.appendChild(o);
          const X = r.left + r.width / 2, Y = r.top + r.height / 2;
          o.animate([{ transform: `translate(${X}px,${Y}px) scale(.9)` }, { transform: `translate(${X + (n % 2 ? 20 : -20)}px,${Y - 90}px) scale(1.15)`, offset: 0.4 }, { transform: `translate(${c.left + 18}px,${c.top + c.height / 2}px) scale(.7)`, opacity: 0.6 }], { duration: 950 + n * 130, easing: "ease-in-out", fill: "both" }).onfinish = () => o.remove();
          setTimeout(() => son(620 + n * 110, 0.12), n * 70);
        });
      setTimeout(() => typeof chip === "function" && chip(), calme() ? 0 : 1100);
      msg("+" + v.g + " 🫧");
    }
    v.c.remove();
    if (v.t === "hippo") son(988, 0.2), CJC.choisirPerle(v.g, { x: v.L.x, y: v.L.y - 10 });
    if (v.t === "tortue") {
      son(494, 0.12);
      setTimeout(() => son(740, 0.2), 90);
      msg("");
      const o = CARTE(CJV.graine(), T("Graine surprise"), T("Plante-la pour voir ce qu’elle cache."), `<button data-a="cjbo" data-v="${i}">${T("Planter")}</button>`);
      o && o.classList.add("bou");
    }
    COINJ.barre();
  }

  /* ---------- une fois par jour, quand le jardin est tranquille ---------- */
  let entree = 0;
  const libre = () => COINJ.la() && !document.hidden && !!$1(".aqfs.aujardin #tank > .cj") && !!COINJ.plan() && !$1("#jdsh:not([hidden]),.cjl,#aqnm,.gdb") && J.mode() === null;
  function veille() {
    if (COQ.actif()) return; /* on entre ou on sort : il s'efface avec le reste (coin.css, cjpart) */
    if (!COINJ.la() || !$1(".aqfs")) return (entree = 0), void (V && vide());
    if (!entree) entree = performance.now();
    if (V && !V.e.isConnected) vide();
    if (V || !libre()) return;
    const s = J.lire(), v = s.vs, j = jour();
    if (v && !v.ok) return void ((v.vu || performance.now() - entree > 1300) && montrer(v));
    if ((v && v.j === j) || !J.G(s).p.length || CJC.mode() || performance.now() - entree < 1300) return;
    s.vs = tirer();
    s.xp++;
    J.ecrire(s);
    montrer(s.vs);
  }
  setInterval(veille, 600);
  /* le grand bouton propose d'abord le cadeau ; l'écran change de taille : l'animal se replace */
  const p0 = G.propose, s0 = G.scene, DE = { crabe: "du crabe", hippo: "de l’hippocampe", tortue: "de la tortue" };
  G.propose = (s, t) => (V && V.pret ? { e: "pret", q: "" + (V.t === "hippo" ? V.g : V.t), ic: V.t === "crabe" ? COINJ.B1 : V.t === "hippo" ? PERLE(V.g) : CJV.graine(), t1: T("Cadeau"), t2: T(DE[V.t]), a: "cjcd" } : p0(s, t));
  G.scene = (c, PL, s, t) => {
    s0(c, PL, s, t);
    V && V.L.W !== PL.W.w + "," + PL.W.h && vide();
  };
  setTimeout(() => (act.cjcd = prendre), 0);
})();
