// Idée 1. Les maisons du récif. On joue une pièce à la fois, en plein écran. Un glissement parti d'un endroit vide, ou une flèche, change de pièce ; parti d'un objet, il ne bouge que l'objet.
{
  const BANDE = 106; // la bande des cartons, en bas
  /* la sauvegarde du jeu (dg:s) : v, le déménagement en cours ; ville, les maisons du Lagon ; voy, où on en est ; zeni, sa maison ; amis, ma façade */
  const VIDE = () => ({ n: 0, o: null, faites: [], ville: {}, plan: 2 });
  const mem = Object.assign(VIDE(), CAL.lis()), garde = () => CAL.garde(mem);
  JEUX.recharge = () => { const o = CAL.lis(); if (o === mem) return; for (const k of Object.keys(mem)) delete mem[k]; Object.assign(mem, VIDE(), o); garde(); };
  const carton = (nom, ouvert) => `<svg viewBox="0 0 92 70">${ouvert ? `<path d="M8 18L0 4 40 8 46 18Z" fill="#a07a56"/><path d="M84 18L92 4 52 8 46 18Z" fill="#8f6b4b"/><path d="M8 18H84V30H8Z" fill="#5b4334"/>` : ""}${vol("M8 18H84L82 68Q82 70 80 70H12Q10 70 10 68Z", "#bd9268", [8, 18, 76, 52], 0.14, 0.1)}${ouvert ? "" : `<path d="M40 18H52V31l-3-2-3 2-3-2-3 2Z" fill="#e6cfa3"/><path d="M8 18H84V21H8Z" fill="#d9b48a"/>`}<rect x="19" y="35" width="54" height="24" rx="4" fill="#f6ecd9"/><text x="46" y="52" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="14" fill="#5b4334">${nom}</text></svg>`;
  const chevron = (r) => `<svg viewBox="0 0 24 24" width="22" height="22" style="rotate:${r}deg"><path d="M9 5l7 7-7 7" fill="none" stroke="#0b2f4a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const SIG = { // petits signes que lâchent les objets
    note: '<path d="M9 19V5l10-2v13" fill="none" stroke="#fff" stroke-width="2.600" stroke-linejoin="round"/><ellipse cx="6.500" cy="19" rx="3.400" ry="2.600" fill="#fff"/><ellipse cx="16.500" cy="16.500" rx="3.400" ry="2.600" fill="#fff"/>',
    coeur: '<path d="M12 21C-2 12 3 3 8 3.400c2.600.2 4 2.600 4 2.600s1.400-2.400 4-2.600C21 3 26 12 12 21z" fill="#ff7d95" stroke="#fff" stroke-width="1.400"/>',
    etoile: '<path d="M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#ffe38f"/>',
    bulle: '<circle cx="12" cy="12" r="9" fill="#e2f7fa" fill-opacity=".5" stroke="#fff" stroke-width="2.200"/>',
    zzz: '<path d="M5 6h13L6 19h13" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>',
    livre: '<path d="M2 5q6-3 10 1 4-4 10-1v14q-6-3-10 1-4-4-10-1z" fill="#fff"/><path d="M12 6v14" stroke="#9fb7cd" stroke-width="1.600"/>' };

  /* sons : seulement quand on touche un instrument */
  let disque = null;
  /* objet : c'est un objet de la maison qui joue (orgue, carillon, xylophone, gramophone) ; la musique du jeu s'efface le temps qu'il finisse */
  let finObjet = 0, tourne = false;
  const notes = (L, objet) => { const A = CAL.sons(); if (!A) return; if (objet) { MUS.objet(true); clearTimeout(finObjet); finObjet = setTimeout(() => MUS.objet(tourne), 2500); } const [c, sortie] = A; L.forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + 0.05 + i * 0.24; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.13, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0008, t + 1.3); o.connect(g).connect(sortie); o.start(t); o.stop(t + 1.4); }); };
  const musique = (oui) => { const v = CAL.volume(); if (!disque) { if (!oui || !v) return; disque = new Audio(); disque.loop = true; const d = disque; CAL.avoir("gramophone.mp3").then((u) => { d.src = u; tourne && d.play().catch(() => {}); }, () => (disque = null)); } disque.volume = 0.6 * v; tourne = oui && !!v; CAL.pause(tourne); MUS.objet(tourne); oui && v ? disque.src && disque.play().catch(() => {}) : disque.pause(); };
  JEUX.silence = () => musique(false);
  const ici = () => (FIL ? (mem[FIL.cle || "v"] = mem[FIL.cle || "v"] || { n: VOYAGE, o: null }) : mem); // v : le déménagement en cours ; vis : une maison revisitée ; pl : la grande place
  JEUX.notes = notes; JEUX.musique = musique; JEUX.memoire = () => mem; JEUX.garde = garde; JEUX.signes = SIG; JEUX.carton = carton;

  /* une maison meublée avant un changement de liste garde ses meubles d'alors quand on y retourne */
  const commeHier = (D) => { const o = FIL && FIL.visite && ici().o; if (!o) return D; const L = Object.keys(o).filter((id) => MEUBLES[id]); if (L.length === D.L.length && D.L.every((id) => o[id])) return D; return { ...D, L, L0: L, E: D.E.filter(([k]) => k !== "avant" && ENVIES[k].v.every((t) => L.some((id) => MEUBLES[id].t.includes(t)))).slice(0, 1), memoire: null, deja: L, naissance: null, reno: D.reno && !o.$ ? { sales: [], objets: [] } : D.reno }; };
  JEUX.maison = {
    nom: "Les maisons du récif", niv: () => { const D = demenagement(ici().n); return !FIL && mem.village ? "Le village" : D.place ? VILLES[D.n - PLACE].nom : D.M.nom; },
    fond: () => eau(FIL ? SOIR : ["#c9edf0", "#7ccad8", "#3a97b4"], ["#000", "#000"]),
    efface: () => { ici().o = null; mem.village = 0; garde(); },
    recul: (M) => { if (M.id === "place") return [192 - 576 * 0.32, (S.H - 170) / 2, 0.32]; const k = Math.min(372 / (M.W + M.marge * 2), (S.H - 176 - 96) / (M.H + M.haut + 70)); return [192 - (M.W / 2 + (M.id === "theiere" ? 40 : M.dx || 0)) * k, 134 + M.haut * k, k]; },
    jouer() {
      musique(false);
      if (!FIL && mem.village && mem.faites.length) return village(mem.village === 2 ? ((mem.village = 1), garde(), mem.faites.at(-1).n) : null);
      const moi = partie, vit = () => partie === moi, D = commeHier(demenagement(ici().n)), M = D.M, deja = D.deja || [], neufs = D.L.filter((id) => !deja.includes(id) && !MEUBLES[id].fouille), /* fouille : ce qu'on trouve en rénovant (renove.js) */ NC = Math.ceil(neufs.length / 3), RANGS = D.place ? [SOL - 60, SOL + 6] : [SOL + 6]; // sur la place, deux rangées : au fond et devant
      JEUX.cadre = D.cadre;
      const HT = Math.max(36, S.H - BANDE - CH - Math.max(0, S.H - 724) * 0.5);

      let bri = null, clos = false; // l'atelier des murs (au Récif) ou la rénovation (à Val-Atlante) ; la fin a commencé
      /* la maison, à sa vraie taille ; la caméra la déplace */
      const vue = met("", "abs", `width:${M.W}px;height:${M.H}px;transform-origin:0 0`);
      const dans = (h, c, st) => vue.appendChild(el(h, c, st));
      dans(M.ouverte(), "abs rien");
      const cam = { x: 0, y: 0, k: 1, p: M.P[0], loin: false };
      const cadre = (x, y, k, ms = 520) => { cam.x = x; cam.y = y; cam.k = k; vue.style.transition = ms && !calme ? `transform ${ms}ms cubic-bezier(.35,.1,.2,1)` : "none"; vue.style.transform = `translate(${x}px,${y}px) scale(${k})`; };
      const monde = ([x, y]) => [(x - cam.x) / cam.k, (y - cam.y) / cam.k];

      /* objets */
      const O = {}, ZG = { mur: 10, sol: 20, plafond: 30 };
      const main = met("", "abs", "width:384px;height:0;z-index:50"); // ce qu'on tient, au-dessus de tout
      D.L.forEach((id, i) => {
        const d = MEUBLES[id], e = main.appendChild(el(`<div class="corps">${d.h || img(d.i)}</div>`, "pose", `width:${d.w}px;height:${d.ht}px;opacity:0;pointer-events:none;cursor:grab;transition:opacity .35s`));
        if (d.vie === "lum" || d.vie === "film") { const [fx, fy] = FEU[d.i] || [50, 40]; e.prepend(el("", d.vie === "lum" ? "calque lueur vu" : "calque lueur", `position:absolute;left:${fx}%;top:${fy}%;width:300px;height:300px;margin:-150px;border-radius:50%;background:radial-gradient(circle,rgba(255,226,150,.7),rgba(255,215,130,.25) 42%,transparent 68%)`)); }
        if (d.g === "plafond") { e.classList.add("pend"); if (d.fil) e.lastChild.prepend(el("", "fil")), e.style.setProperty("--fil", d.fil + "px"); }
        e.dataset.o = id;
        if (d.g === "sol") e.prepend(el("", "pied")); const k = neufs.indexOf(id);
        O[id] = { id, d, el: e, w: d.w, h: d.ht, c: k < 0 ? -1 : Math.floor(k / 3), j: k % 3, mis: false, sur: null, p: null };
      });
      const tous = Object.values(O), mis = () => tous.filter((o) => o.mis), pieds = () => tous.forEach((o) => o.el.classList.toggle("pose1", o.mis)), zg = (o, sur = o.sur, y = o.y) => ZG[o.d.g] + (sur ? 5 : 0) + (D.place && y > SOL - 30 ? 6 : 0);
      /* une lampe est toujours allumée, sauf si on la touche pour l'éteindre ; pendue, son fil monte jusqu'au plafond */
      const allume = (o, oui = true) => { if (o.d.vie !== "lum") return; $(".lueur", o.el).classList.toggle("vu", oui); o.el.classList.toggle("eteint", !oui); };
      const pend = (o) => { retourne(o, o.mis && o.sur === "plafond"); bri && bri.pend && bri.pend(o); if (!o.d.fil) return; let f = o.d.fil; if (o.mis && o.p) { const lx = o.x - o.p.c * CW, g = lx < CW / 2, r = o.p.coins[g ? 0 : 1], q = r - (g ? lx : CW - lx); f = Math.max(0, o.y - o.h - o.p.r * CH - (q > 0 ? r - Math.sqrt(Math.max(0, r * r - q * q)) : 0)); } o.el.style.setProperty("--fil", f + "px"); };
      /* au plafond (Belle-Étoile), un meuble tient la tête en bas ; sa lueur et son ombre suivent */
      /* sur quoi un objet est posé, tel qu'on le garde : un meuble, l'étagère, le plafond ou sa corde ; 0 : le plancher */
      const nomSur = (s) => (s ? s.id || s : 0), AIR = (s) => (s === "plafond" || s === "corde" ? s : "etagere");
      const PLAF = M.murs === "e", YP = 23, vole = (o) => !!D.vole && D.vole.includes(o.id), retourne = (o, oui) => { if (!PLAF || !!o.env === !!oui) return; o.env = !!oui; o.el.classList.toggle("envers", o.env); const l = $(".lueur", o.el); if (l) { const [fx, fy] = FEU[o.d.i] || [50, 40]; l.style.left = (oui ? 100 - fx : fx) + "%"; l.style.top = (oui ? 100 - fy : fy) + "%"; } };
      const m = { M, O, memoire: D.memoire, gauche: D.gauche, haut: D.haut, de: (t) => (t === "plante" || t === "souvenir" ? (tous.filter((o) => o.d.t.includes(t)).every((o) => o.mis) ? mis().filter((o) => o.d.t.includes(t)) : []) : mis().filter((o) => o.d.t.includes(t))), dans: (p) => mis().filter((o) => o.p === p) };

      /* l'habitant et ses signes */
      const NL = LARGE[D.h.i] || 96, nageur = dans(`<div class="flot">${img(D.h.i)}</div>`, "pose rien", `width:${NL}px;height:${NL / T[D.h.i]}px;z-index:60`); if (FIL) nageur.dataset.hote = 1;
      const Q = { el: nageur, w: NL, h: NL / T[D.h.i], sens: 1 }, corpsQ = $("img", nageur);
      corpsQ.style.transition = "transform .5s";
      /* il se met la tête en bas pour se servir d'un meuble au plafond ; dans une maison à l'envers, il y reste */
      const penche = (q, oui) => { if (!PLAF) return; oui = !!oui || (!!D.tete && q === Q); if (!!q.bas === oui) return; q.bas = oui; q.el.firstChild.style.rotate = oui ? "180deg" : ""; $("img", q.el).style.transform = `scaleX(${oui ? -q.sens : q.sens})`; };
      const nage = (x, y, ms) => { penche(Q, 0); const s = x < Q.x ? -1 : 1, L = Math.hypot(x - Q.x, y - Q.y); if (Math.abs(x - Q.x) > 12 && s !== Q.sens) { Q.sens = s; corpsQ.style.transform = `scaleX(${Q.bas ? -s : s})`; } ms = ms || Math.min(3200, 700 + L * 5); const g = glisse(Q, x, y, 1, ms, "cubic-bezier(.45,.05,.4,1)"); suitBulle(Q, ms); return g; };
      const signes = Array.from({ length: 10 }, () => dans('<svg viewBox="0 0 24 24"></svg>', "pose rien", "width:30px;height:30px;opacity:0;z-index:70")); let ns = 0;
      const signe = (g, x, y, n = 3) => { for (let i = 0; i < n; i++) { const e = signes[ns++ % 10], dx = (i - (n - 1) / 2) * 30 + Math.random() * 10; e.firstChild.innerHTML = SIG[g]; e.style.transform = `translate(${x - 15 + dx}px,${y - 15}px)`; if (!calme) e.animate([{ opacity: 0, translate: "0 10px", scale: 0.5 }, { opacity: 1, translate: `${dx * 0.2}px -18px`, scale: 1, offset: 0.25 }, { opacity: 0, translate: `${dx * 0.5}px -84px`, scale: 1.1 }], { duration: 1700, delay: i * 170, easing: "ease-out" }); } };
      const bulleQ = met("<span></span>", "parole rien"), ouBulle = (q) => { const [x, y] = [q.x * cam.k + cam.x, (q.y - q.h) * cam.k + cam.y]; bulleQ.style.transform = `translate(${Math.max(96, Math.min(288, x))}px,${Math.max(166, y - 6)}px)`; }, dire = (t, ms = 2000, q = Q) => { bulleQ.firstChild.innerHTML = t; bulleQ.style.transition = ""; ouBulle(q); bulleQ.classList.add("vu"); bulleQ.dit = { t, q, fin: performance.now() + ms }; clearTimeout(bulleQ.t); bulleQ.t = setTimeout(tait, ms); }, tait = () => { bulleQ.classList.remove("vu"); bulleQ.dit = null; clearTimeout(bulleQ.t); };
      /* la phrase reste avec celui qui la dit : elle nage avec lui, et se tait quand on change de pièce, jusqu'à ce qu'il arrive */
      const suitBulle = (q, ms) => { if (bulleQ.dit && bulleQ.dit.q === q) { bulleQ.style.transition = `transform ${ms}ms cubic-bezier(.45,.05,.4,1),opacity .3s`; ouBulle(q); } };
      const redit = (p, ms) => { const d = bulleQ.dit; if (!d) return; tait(); const r = d.fin - performance.now(); setTimeout(() => vit() && cam.p === p && !cam.loin && !bulleQ.dit && dire(d.t, Math.max(1500, r - ms), d.q), ms); };

      /* les autres du foyer : ils nagent dans la même pièce que nous, chacun à son rythme. Sur la place, chacun a son coin */
      const AUTRES = [], ajoute = (g, k) => { const w = (LARGE[g.i] || 96) * (g.petit ? 0.5 : D.place ? 0.62 : 0.9), e = dans(`<div class="flot" style="animation-delay:-${k * 0.7}s">${img(g.i)}</div>`, "pose rien", `width:${w}px;height:${w / T[g.i]}px;z-index:${59 - (k % 8)}`), q = { el: e, w, h: w / T[g.i], sens: 1, chez: D.place ? M.P[k % 3] : null }; $("img", e).style.transition = "transform .5s"; AUTRES.push(q); return q; };
      const nageA = (q, x, y, ms) => { penche(q, 0); const s = x < q.x ? -1 : 1; if (Math.abs(x - q.x) > 12 && s !== q.sens) { q.sens = s; $("img", q.el).style.transform = `scaleX(${s})`; } return glisse(q, x, y, 1, ms || Math.min(3600, 900 + Math.hypot(x - q.x, y - q.y) * 6), "cubic-bezier(.45,.05,.4,1)"); };
      const LUI = (k) => (k ? AUTRES[k - 1] || Q : Q), saute1 = (q) => calme || q.el.firstChild.animate([{ translate: "0 0" }, { translate: "0 -18px" }, { translate: "0 0" }], { duration: 460, iterations: 2, easing: "ease-in-out" });
      const coin = (q) => { const p = q.chez || cam.p; return [p.c * CW + 54 + Math.random() * 276, p.r * CH + (D.place ? 150 : 190) + Math.random() * 150]; };
      (D.gens || []).slice(1).forEach(ajoute);
      let ne = false; const nait = (muet) => { ne = true; const q = ajoute({ i: D.naissance, petit: 1 }, 2), l = m.de("petitlit")[0]; pose(q, l.x, l.y - 40, 1); if (muet) return; calme || q.el.firstChild.animate([{ scale: 0.1, opacity: 0 }, { scale: 1.3, opacity: 1, offset: 0.6 }, { scale: 1, opacity: 1 }], { duration: 1100, easing: "ease-out" }); entre(l.p); signe("coeur", l.x, l.y - 60, 6); setTimeout(() => vit() && (zeni("Un petit vient d’arriver dans la <b>famille</b> !", HT + 120, 5200), AUTRES.forEach(saute1)), 700); };

      /* chaque objet réagit au doigt, et l'habitant vient s'en servir */
      const anim = (o, L, ms, plus) => calme || $(".corps", o.el).animate(L, { duration: ms, easing: "ease-in-out", ...plus });
      let joueDisque = false;
      const danse = (n = 3) => calme || corpsQ.animate([{ rotate: "0deg", translate: "0 0" }, { rotate: "-14deg", translate: "-8px -10px" }, { rotate: "14deg", translate: "8px 0" }, { rotate: "0deg", translate: "0 0" }], { duration: 900, iterations: n, easing: "ease-in-out" });
      const reagit = (o, seul) => {
        const v = o.d.vie, x = o.x, y = o.y - o.h, L = $(".lueur", o.el);
        if (v === "saute") anim(o, [{ translate: "0 0", scale: "1 1" }, { translate: "0 0", scale: "1.1 .86", offset: 0.15 }, { translate: "0 -26px", scale: ".95 1.06", offset: 0.5 }, { translate: "0 0", scale: "1.06 .92", offset: 0.85 }, { translate: "0 0", scale: "1 1" }], 700), signe("coeur", x, y, 1);
        else if (v === "tourne") anim(o, [{ rotate: "0deg" }, { rotate: o.id === "sablier" ? "180deg" : "360deg" }], 1100), signe("bulle", x, y, 2);
        else if (v === "balance") anim(o, [0, -7, 6, -4, 2, 0].map((a) => ({ rotate: a + "deg" })), 1500, {}), signe(o.d.t.includes("plante") ? "coeur" : "bulle", x, y, 2);
        else if (v === "tourne2") anim(o, [{ scale: "1 1" }, { scale: "-1 1" }, { scale: "1 1" }], 1300), signe("etoile", x, y, 4);
        else if (v === "notes2") anim(o, [{ scale: "1 1" }, { scale: "-1 1" }, { scale: "1 1" }], 1500), signe("note", x, y, 4), seul || notes([523.3, 659.3, 784, 659.3, 523.3]);
        else if (v === "notes") anim(o, [0, -2, 2, -2, 0].map((a) => ({ rotate: a + "deg" })), 1100), signe("note", x, y, 4), seul || notes({ orgue: [261.6, 329.6, 392, 523.3], carillon: [523.3, 440, 392, 329.6], xylophone: [392, 440, 523.3, 587.3, 659.3], lyre: [392, 493.9, 587.3, 784] }[o.id], 1);
        else if (v === "disque") { if (!seul) { joueDisque = !joueDisque; musique(joueDisque); } anim(o, [0, -3, 3, -2, 0].map((a) => ({ rotate: a + "deg" })), 1200, {}); signe("note", x, y + 20, 4); }
        else if (v === "lum") { allume(o, seul ? true : !L.classList.contains("vu")); anim(o, [0, -5, 4, -2, 0].map((a) => ({ rotate: a + "deg" })), 1200); }
        else if (v === "film") { L.classList.add("vu"); setTimeout(() => L.classList.remove("vu"), 1800); signe("etoile", x, y, 2); }
        else if (v === "livre") signe("livre", x, y + 30, 3), anim(o, [0, -1.5, 1.5, 0].map((a) => ({ rotate: a + "deg" })), 700);
        else if (v === "dodo") signe("zzz", x, y + 20, 3), anim(o, [{ scale: "1 1" }, { scale: "1.03 .94" }, { scale: "1 1" }], 800);
        else if (v === "brille") signe("etoile", x, y, 4), anim(o, [0, -4, 3, 0].map((a) => ({ rotate: a + "deg" })), 900);
        else signe("bulle", x, y, 4), anim(o, [{ scale: "1 1" }, { scale: "1.05 .95" }, { scale: "1 1" }], 600);
      };
      const pres = (o) => { const v = o.d.vie, bord = o.p.c * CW, la = o.sur === "plafond"; if (v === "dodo") return [o.x + 4, la ? o.y - o.h + 34 + Q.h : o.y - 34]; if (o.d.g === "plafond") return [o.x, o.y + Q.h + 26]; const s = o.x - bord > 192 ? -1 : 1; return [Math.max(bord + 60, Math.min(bord + 324, o.x + s * (o.w / 2 + Q.w * 0.42))), la ? o.y - o.h * 0.6 + Q.h : Math.min(o.p.r * CH + SOL - 24, Math.max(o.p.r * CH + 190, o.y - o.h * 0.4))]; };
      let occupe = 0;
      /* posée, la lampe s'allume : sa lueur grandit d'un coup, puis se pose */
      const eclaire = (o) => { if (o.d.vie !== "lum" || calme) return; $(".lueur", o.el).animate([{ scale: 0.35, opacity: 0 }, { scale: 1.22, opacity: 1, offset: 0.45 }, { scale: 1, opacity: 1 }], { duration: 820, easing: "ease-out" }); };
      const utilise = async (o, seul) => {
        const t = ++occupe; if (seul) await nage(...pres(o)); else { reagit(o); await nage(...pres(o)); }
        if (!vit() || t !== occupe || !o.mis) return; penche(Q, o.sur === "plafond");
        if (seul) reagit(o, 1);
        if (o.d.t.includes("mus") || o.d.t.includes("fete")) danse(4);
        else if (o.d.vie === "dodo") signe("zzz", Q.x + 20, Q.y - Q.h, 3);
      };
      /* il essaie ses meubles : ce qu'on vient de poser, il va s'en servir de lui-même. Son envie est comblée : des cœurs. Pas encore : il rêve
         à ce qui manque, en image. Rien ne presse : on pose vite plusieurs objets, il n'essaie que le dernier ; on reprend l'objet, il s'écarte */
      const bulleR = met("<span></span><i></i><i></i>", "reve rien"); let nEssai = 0, finEssai = 0, reveur = null;
      const ouReve = (q) => { const [x, y] = [q.x * cam.k + cam.x, (q.y - q.h) * cam.k + cam.y]; bulleR.style.transform = `translate(${Math.max(70, Math.min(314, x + 26))}px,${Math.max(196, y - 12)}px)`; };
      const oublie = () => { bulleR.classList.remove("vu"); clearTimeout(bulleR.t); reveur = null; };
      const reve = (q, h) => { bulleR.firstChild.innerHTML = neuf(h); reveur = q; ouReve(q); bulleR.classList.add("vu"); clearTimeout(bulleR.t); bulleR.t = setTimeout(oublie, 3400); };
      const FLE = { haut: 0, droite: 90, bas: 180 }, fl = (d) => `<svg class="fl" viewBox="0 0 24 24" style="rotate:${FLE[d]}deg"><path d="M12 20V5M5.500 11.500 12 5l6.500 6.500" fill="none" stroke="#4f9fac" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg>`, vitre = (clos) => `<svg viewBox="0 0 40 40"><rect x="6" y="5" width="28" height="30" rx="4" fill="${clos ? "#cfd9dd" : "#a9e2ea"}" stroke="#a5784f" stroke-width="3"/>${clos ? '<path d="M8 7h11v26H8zM21 7h11v26H21z" fill="#e58f86"/><path d="M13 8v24M27 8v24" stroke="#c96f69" stroke-width="1.600"/>' : '<path d="M20 6V34M7 20H33" stroke="#a5784f" stroke-width="2.400"/><path d="M11 15l5-6" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>'}</svg>`, larg = '<svg viewBox="0 0 48 24"><path d="M8 12H40M14 5 7 12l7 7M34 5l7 7-7 7" fill="none" stroke="#4f9fac" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg>', cote2 = '<svg viewBox="0 0 48 30"><rect x="2" y="3" width="20" height="24" rx="5" fill="#8fc9d4"/><rect x="26" y="3" width="20" height="24" rx="5" fill="#f58d86"/></svg>';
      const portrait = (o) => { const r = o.w / o.h, w = r > 1 ? 46 : 46 * r; return `<b style="width:${w}px;height:${w / r}px">${(o.d.h || img(o.d.i)).replace("<svg", '<svg width="100%" height="100%"')}</b>`; };
      /* ce qui manque à cette envie, en image ; rien si l'objet n'y peut rien pour l'instant */
      const manque = (k, o) => {
        const b = bri && bri.manque(k); if (b) return b;
        const V = ENVIES[k].v, de = (t) => tous.filter((q) => q !== o && q.d.t.includes(t));
        if (["leger", "heure", "chacun", "dodotot", "chambres"].includes(k)) { const g = m.de(V[1])[0]; return g && m.de(V[0]).length ? portrait(g) + fl("droite") : ""; }
        if (k === "etoiles" || k === "bocal" || k === "couronnehaut" || k === "flhaut" || ENVIES[k].haut) return fl("haut"); if (k === "souslit" || k === "vide") return fl("bas"); if (k === "flvue" || k === "flpetit") return vitre(0); if (k === "vertige" || k === "velo" || k === "stbas") return fl("bas"); if (k === "danse") return larg;
        if (k === "vue" || k === "soleil" || k === "fenetre" || k === "stfen") return vitre(0); if (k === "tresor") return vitre(1); if (k === "avant") return "";
        const t = V.find((t) => !o.d.t.includes(t)) || V[0], g = de(t).find((q) => q.p !== o.p) || de(t)[0]; return g ? portrait(g) + (k === "voisin" ? cote2 : "") : "";
      };
      /* le geste de celui qui essaie : il se couche, il danse, il lève les yeux, il fait un câlin */
      const geste = (q, o) => {
        if (calme || q.bas) return; const v = o.d.vie, s = q.x < o.x ? 1 : -1, K = v === "dodo" ? [["0 0", 0], ["0 9px", 7 * s], ["0 9px", 7 * s], ["0 0", 0]] : v === "lum" ? [["0 0", 0], ["0 -5px", -13 * q.sens], ["0 -5px", -13 * q.sens], ["0 0", 0]] : o.d.t.includes("doudou") ? [["0 0", 0], [`${13 * s}px 4px`, 5 * s], ["0 0", 0], [`${13 * s}px 4px`, 5 * s], ["0 0", 0]] : [["0 0", 0], ["0 5px", 5 * s], ["0 0", 0], ["0 5px", 5 * s], ["0 0", 0]];
        q.el.firstChild.animate(K.map(([translate, a]) => ({ translate, rotate: a + "deg" })), { duration: v === "dodo" || v === "lum" ? 1700 : 1200, easing: "ease-in-out" });
      };
      const essaie = (o, gagne) => {
        const n = ++nEssai, ici = () => vit() && n === nEssai && o.mis && !cam.loin && o.p === cam.p && !(P0 && (P0.o || P0.prise)); finEssai = performance.now() + 5200; occupe++; oublie();
        const k = gagne >= 0 ? gagne : D.E.findIndex(([e], i) => !etaient[i] && ENVIES[e].v.some((t) => o.d.t.includes(t))), q = LUI(k >= 0 ? D.E[k][2] : 0);
        setTimeout(async () => {
          if (!ici()) return; let [x, y] = pres(o); if (q !== Q && o.d.vie !== "dodo") x = o.x + (x < o.x ? -1 : 1) * (o.d.g === "plafond" ? 0 : o.w / 2 + q.w * 0.42), (x = Math.max(o.p.c * CW + 40, Math.min(o.p.c * CW + 344, x)));
          const ms = Math.min(1300, 480 + Math.hypot(x - q.x, y - q.y) * 2.6); await (q === Q ? nage(x, y, ms) : nageA(q, x, y, ms)); if (!ici()) return; penche(q, o.sur === "plafond");
          reagit(o, 1); geste(q, o); if (gagne >= 0) signe("coeur", q.x, q.y - q.h, 4); else { const h = k >= 0 ? manque(D.E[k][0], o) : ""; if (h) reve(q, h); }
          await attends(k >= 0 && gagne < 0 ? 3500 : 2200); if (!ici() || q !== Q) return; const b = o.p.c * CW, cx = o.x - b > 192 ? 90 : 290; nage(b + cx, o.p.r * CH + 250 + Math.random() * 50, 1700);
        }, calme ? 200 : 440);
      };
      /* pendant qu'on tient un objet, personne ne reste sous le doigt */
      const ecarte = (x, y) => { nEssai++; oublie(); const [mx, my] = monde([x, y]); [Q, ...AUTRES].forEach((q, i) => { if (Math.hypot(q.x - mx, q.y - q.h / 2 - my) > 120) return; const X = cam.p.c * CW + (mx - cam.p.c * CW > 192 ? 84 : 300) + (i % 3) * 8, Y = cam.p.r * CH + 215 + i * 34; q === Q ? nage(X, Y, 620) : nageA(q, X, Y, 620); }); };
      const vie2 = setInterval(() => { if (!vit()) return clearInterval(vie2); if (document.hidden || !AUTRES.length || (P0 && !D.place)) return; const q = AUTRES[Math.floor(Math.random() * AUTRES.length)]; if (cam.loin && !D.place) return; nageA(q, ...coin(q)); }, 2100);
      const vie = setInterval(() => { if (!vit()) return clearInterval(vie); if (P0 || cam.loin || document.hidden || performance.now() < finEssai || Math.random() < 0.45) return; const L = m.dans(cam.p); if (L.length) utilise(L[Math.floor(Math.random() * L.length)], 1); }, 4200);
      const vient = () => { AUTRES.forEach((q, i) => { const p = cam.p; if (!q.chez && (Math.floor(q.x / CW) !== p.c || Math.floor((q.y - 20) / CH) !== p.r)) nageA(q, p.c * CW + 70 + ((i * 97) % 240), p.r * CH + 210 + ((i * 61) % 130), 1500 + i * 180); }); if (Q.x === undefined) return; occupe++; const p = cam.p, x = p.c * CW, y = p.r * CH; if (Q.x < x || Q.x > x + CW || Q.y < y || Q.y > y + CH) nage(x + 120 + Math.random() * 140, y + 300, 1500); };

      /* changer de pièce, reculer */
      const voisin = (dx, dy, p = cam.p) => M.P.find((q) => q.c === p.c + dx && q.r === p.r + dy);
      const [LX, LY, HK] = JEUX.maison.recul(M);
      const loin = (ms) => { tait(); oublie(); cam.loin = true; cadre(LX, LY, HK, ms); hud(); };
      const entre = (p, ms) => { if (cam.p !== p) oublie(); if (cam.p !== p || cam.loin) redit(p, 1550); cam.loin = false; cam.p = p; cadre(-p.c * CW, HT - p.r * CH, 1, ms); bri && bri.piece(); hud(); vient(); };
      /* chaque flèche est du côté où elle mène : descendre, c'est en bas à gauche, à la hauteur d'« Annuler » */
      const yBas = Math.min(HT + CH, S.H - BANDE) - 28, yF = (dx, dy) => (dx ? HT + CH * 0.46 + 29 : dy < 0 ? 151 : yBas);
      const FL = [[1, 0, 0], [-1, 0, 180], [0, -1, -90], [0, 1, 90]].map(([dx, dy, r]) => {
        const b = met(chevron(r), "fleche", `top:${yF(dx, dy) - 29}px;${dx > 0 ? "right:6px" : dx ? "left:6px" : "left:10px"}`); b.setAttribute("role", "button"); b.setAttribute("aria-label", "Pièce suivante"); b.dataset.f = 1; b.f = [dx, dy]; [b.cx, b.cy] = [dx > 0 ? 349 : dx ? 35 : 39, yF(dx, dy)]; return b; });
      /* les flèches rapetissent dès qu'on a changé de pièce deux fois en glissant ; la zone à toucher reste la même */
      let glissades = 0; const sait = () => { if (!connait("glisser")) apprend("glisser"); FL.forEach((b) => b.classList.add("petite")); }; if (connait("glisser")) sait();
      const plan = met(`<svg viewBox="-3 -3 ${Math.max(...M.P.map((p) => p.c)) * 14 + 18} ${M.bas * 14 + 18}" width="30" height="34">${M.P.map((p) => `<rect x="${p.c * 14}" y="${p.r * 14}" width="12" height="12" rx="3"/>`).join("")}</svg>`, "plan", `right:14px;top:${122}px`);
      plan.setAttribute("role", "button"); plan.setAttribute("aria-label", "Voir toute la maison"); plan.dataset.plan = 1; const cases = [...plan.querySelectorAll("rect")], monte = plan.appendChild(el("", "monte rien"));
      const hud = () => {
        FL.forEach((b) => { const q = !cam.loin && voisin(...b.f); b.classList.toggle("vu", !!q); }); if (vieille) mini.classList.toggle("vu", !cam.loin); annul.classList.toggle("vu", !cam.loin && !!HI.length); bri && bri.hud();
        cases.forEach((r, i) => { r.classList.toggle("ici", !cam.loin && M.P[i] === cam.p); r.style.fill = !cam.loin && M.P[i] === cam.p ? "#f58d86" : m.dans(M.P[i]).length ? "#8fc9d4" : "#d5e3e8"; });
        main.style.transition = boite.style.transition = "opacity .35s"; main.style.opacity = cam.loin ? 0 : 1; boite.style.visibility = cam.loin || (bri && bri.ouvert()) ? "hidden" : ""; main.style.pointerEvents = cam.loin ? "none" : ""; bande.classList.toggle("bas", cam.loin || (finie() && !(P0 && P0.o) && !(bri && bri.ouvert()))); // la bande se range quand on regarde toute la maison
        if (cam.loin && !finie()) zeni("Touche une <b>pièce</b> pour y entrer.", S.H - 84); else if (dit && /pièce<\/b> pour y entrer/.test(dit.innerHTML)) zeni("");
      };

      /* la bande : le prochain carton, et tout ce qui est sorti mais pas posé. On peut y ranger un objet de la pièce, puis le ressortir */
      const bande = met('<div class="fondb"></div>', "bande", `top:${S.H - BANDE + 6}px;height:${BANDE + 200}px`);
      const ranger = met("<span>Ranger ici</span>", "ranger rien", `top:${S.H - BANDE - 15}px`);
      const yB = S.H - BANDE / 2 + 5;
      const bulles = Array.from({ length: 8 }, () => { const e = main.appendChild(el(`<svg viewBox="0 0 88 88">${bulleSVG(44)}</svg>`, "pose rien", "width:88px;height:88px;opacity:0;transition:opacity .4s")), b = { el: e, w: 88, h: 88 }; pose(b, 192, yB + 44); return b; });
      bulles.forEach((b) => main.prepend(b.el));
      const boite = met(`<div class="abs"></div>`, "pose", "width:122px;height:93px;opacity:0;transition:opacity .4s;cursor:pointer;z-index:52;pointer-events:none"), B = { el: boite, w: 122, h: 93 }; boite.dataset.carton = 1; boite.setAttribute("role", "button");
      let ouverts = 0, tourB = 0, montree = -1; // cartons déjà ouverts ; ordre d'arrivée en bas
      const finie = () => tous.every((o) => o.mis) && !(bri && bri.libres && bri.libres()), tenus = () => (P0 && P0.o ? [P0.o, ...P0.avec.map((a) => a[0])] : []);
      const enBas = () => { const T0 = tenus(); return tous.filter((o) => !o.mis && o.c < ouverts && !(o.d.fouille && !o.trouve) && !T0.includes(o)).sort((a, b) => a.ord - b.ord); };
      // le carton suivant arrive quand chaque objet déjà sorti a été posé au moins une fois : ce qu'on range en bas ne le retient pas
      const caisse = () => ouverts < NC && tous.every((o) => o.c >= ouverts || o.vu);
      const place = () => (ouverts < NC ? 4 : 7); // ce que la bande peut garder, en laissant la place d'un carton
      const bas = (ms = 420) => {
        const L = enBas(), k = caisse() ? 1 : 0, n = L.length + k, w = Math.min(114, 372 / Math.max(1, n)), D0 = Math.min(88, w - 4), cx = (i) => 192 + (i - (n - 1) / 2) * w;
        L.forEach((o, i) => { const f = o.d.fil || 0, q = Math.min(1, (D0 * (f ? 0.8 : 0.7)) / Math.max(o.w, o.h + f)), x = cx(i + k); o.cx = x; if (o.el.parentNode !== main) main.append(o.el); o.el.style.zIndex = 40; o.el.style.opacity = 1; o.el.style.pointerEvents = "auto"; glisse(o, x, yB + ((o.h + f) * q) / 2, q, ms); });
        bulles.forEach((b, i) => { const la = i < L.length; if (la) (b.el.style.opacity === "1" ? glisse(b, cx(i + k), yB + D0 / 2, D0 / 88, ms) : pose(b, cx(i + k), yB + D0 / 2, D0 / 88)); b.el.style.opacity = la ? 1 : 0; });
        boite.style.opacity = k; boite.style.pointerEvents = k ? "auto" : "none";
        if (k) { const f = Math.min(1, (w - 6) / 122); if (montree !== ouverts) { montree = ouverts; boite.firstChild.innerHTML = carton(`${ouverts + 1} sur ${NC}`, 0); boite.setAttribute("aria-label", "Ouvrir le carton " + (ouverts + 1)); pose(B, cx(0), yB + 46 * f, f); if (ms && !calme) boite.animate([{ translate: "0 90px" }, { translate: "0 0" }], { duration: 600, easing: "cubic-bezier(.3,1.2,.5,1)" }); } else glisse(B, cx(0), yB + 46 * f, f, ms); }
      };
      const ouvre1 = () => {
        if (!caisse()) return; const x = B.x; ouverts++;
        tous.filter((o) => o.c === ouverts - 1 && !o.mis).forEach((o) => { o.ord = ++tourB; pose(o, x, yB + 30, 0.2); }); bas(620); garde2();
        zeni((bri && bri.conseil && bri.conseil()) || (mis().length || connait("maison") ? "" : "Glisse chaque objet <b>où tu veux</b>."), HT + 300, bri && bri.conseil ? 5600 : undefined);
      };
      const pret = met(`<button class="corail" style="width:100%">${D.place ? "Ouvrir la place" : FIL && FIL.visite ? "Retour en ville" : D.gens && D.gens.length > 1 ? "Bienvenue chez vous !" : "Bienvenue chez toi !"}</button>`, "calque", `left:52px;width:280px;position:absolute;top:${S.H - 78}px;z-index:75`);

      /* les envies : l'habitant dit une phrase, à toi de deviner */
      const pil = met(`<img class="av" alt="" src="${IU(`${D.h.i}`)}"><span class="mot"></span><span class="coeurs">${D.E.map((_, i) => `<i data-e="${i}">${coeur}</i>`).join("")}</span>`, "pilule envie", `left:14px;right:14px;top:${Math.max(62, 62 / S.s)}px;z-index:74`); pil.dataset.pil = 1;
      let vu = 0, etaient = D.E.map(() => false);
      const affiche = () => { const tout = etaient.every(Boolean), g = !tout && D.gens && D.gens[D.E[vu][2] || 0], av = $(".av", pil); $(".mot", pil).textContent = tout ? D.place ? D.mot : D.gens && D.gens.length > 1 ? "On se sent chez nous !" : "Je me sens chez moi !" : entre2(D.E[vu][1]); const im = IU(g ? g.i : D.h.i); if (av.getAttribute("src") !== im) av.src = im; av.style.scale = g && g.petit ? 0.66 : 1; [...pil.querySelectorAll("i")].forEach((e, i) => { e.className = (etaient[i] ? "ok" : "") + (i === vu && !etaient.every(Boolean) ? " ici" : ""); }); };
      const compte = (muet) => {
        const ok = D.E.map(([k]) => !!ENVIES[k].ok(m)), neuf = ok.findIndex((x, i) => x && !etaient[i]);
        etaient = ok; if (ok[vu] && !ok.every(Boolean)) vu = ok.indexOf(false); affiche();
        if (neuf >= 0) guet.va();
        if (neuf >= 0 && !muet) { const q = LUI(D.E[neuf][2]); dire(ENVIES[D.E[neuf][0]].o, 2600, q); signe("coeur", q.x, q.y - q.h, 3); q === Q ? danse(1) : saute1(q); }
        compare(muet); const f = finie(), tout = f && ok.every(Boolean); if (tout && D.naissance && !ne) nait(muet); pieds();
        { const v = tout && !(bri && bri.ouvert()); pret.classList.toggle("vu", v); pret.style.pointerEvents = v ? "auto" : "none"; }
        bande.classList.toggle("bas", f && !(bri && bri.ouvert())); bri && bri.jour();
        if (f && !tout && !muet) zeni("Tout est sorti ! Relis sa <b>phrase</b> en haut et change ce qu’il faut.", S.H - 96, 7000);
        hud(); return tout;
      };

      /* une envie qui traîne alors que ses objets sont sortis : Zeni donne l'indice */
      const guet = veille(() => { if (P0 || cam.loin || D.place || (FIL && FIL.visite) || etaient.every(Boolean) || !ouverts) return false; const k = D.E[vu][0]; if (k !== "avant" && tous.some((o) => o.c >= ouverts && o.d.t.some((t) => ENVIES[k].v.includes(t)))) return false; k === "avant" ? photo(true) : zeni(ENVIES[k].a, HT + 210, 6000); }, 40000);

      /* où l'objet se pose si on le lâche ici (coordonnées de la maison) */
      const aire = (o, x, y) => [x - o.w * 0.46, x + o.w * 0.46, y - o.h * 0.96, y];
      const croise = (a, b) => Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[2], b[2]));
      const surf = (a) => (a[1] - a[0]) * (a[3] - a[2]);
      const dessus = (o) => mis().filter((p) => p.sur === o);
      // ce que l'objet couvrirait : 0 = rien. L'étagère et le hublot restent libres eux aussi
      const gene = (o, p, x, y, sauf, sur) => { const a = aire(o, x, y), X = p.c * CW, Y = p.r * CH; let t = 0; for (const q of m.dans(p)) if (q !== o && !sauf.includes(q) && q !== sur && !(D.place && Math.abs(q.y - y) > 30)) t += croise(a, aire(q, q.x, q.y)) / Math.min(surf(a), surf(aire(q, q.x, q.y))); if (p.etagere && sur !== "etagere") { const b = [X + p.etagere[0], X + p.etagere[1], Y + 236, Y + 270]; t += (croise(a, b) / surf(b)) * 0.8; } if (p.hublot) { const l = p.hl || 66, [h0, h1] = p.hy || [44, 204], b = o.d.g === "mur" ? [X + p.hublot - l, X + p.hublot + l, Y + h0, Y + h1] : [X + p.hublot - 46, X + p.hublot + 46, Y + 80, Y + 190]; t += Math.max(0, croise(a, b) / surf(b) - (o.d.g === "mur" ? 0.04 : 0.16)) * 0.5; } return t; };
      const bords = (p, y0, y1) => { let a = 20, b = CW - 20; const [tl, tr] = p.coins, br = p.coins[2], bl = p.coins[3], f = (r, d) => (d >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - d) * (r - d)))); a = Math.max(a, f(tl, y0) + 10, f(bl, CH - y1) + 10); b = Math.min(b, CW - f(tr, y0) - 10, CW - f(br, CH - y1) - 10); return [a, b]; };
      const lieu = (o, x, y, la, hors = []) => { // la : la pièce à l'écran, la seule où l'on pose quand on tient l'objet
        if (la) { x = Math.max(la.c * CW + 4, Math.min((la.c + 1) * CW - 4, x)); y = Math.max(la.r * CH + o.h * 0.4 + 2, Math.min((la.r + 1) * CH + o.h * 0.4 - 2, y)); }
        const p = la || M.P.find((q) => x >= q.c * CW && x < (q.c + 1) * CW && y - o.h * 0.4 >= q.r * CH && y - o.h * 0.4 < (q.r + 1) * CH); if (!p) return null;
        const X = p.c * CW, Y = p.r * CH, sauf = [...dessus(o), ...hors], lx = x - X, ly = y - Y;
        const cherche = (yy, x0, x1, sur, max = 0.05) => {
          const [a, b] = bords(p, yy - o.h, yy - 2), lo = Math.max(a + o.w * 0.48, x0), hi = Math.min(b - o.w * 0.48, x1); if (lo > hi) return null;
          let bon = null, prix = 1e9; for (let q = lo; ; q = Math.min(hi, q + 4)) { const g = gene(o, p, q + X, yy + Y, sauf, sur), c = (g > 0.02 ? g * 900 : 0) + Math.abs(q - lx); if (c < prix) (prix = c), (bon = q); if (q >= hi) break; }
          return gene(o, p, bon + X, yy + Y, sauf, sur) > max ? null : { p, x: bon + X, y: yy + Y, sur };
        };
        if (vole(o)) { // il flotte : à la hauteur où on le lâche, ni au plancher ni au plafond
          const h0 = o.h + 34, h1 = SOL - 58, y1 = Math.max(h0, Math.min(h1, ly)); for (const d of [0, -30, 30, -60, 60, -100, 100, 150, -150]) { const yy = y1 + d; if (yy < h0 || yy > h1) continue; const r = cherche(yy, 0, CW, "corde", 0.1); if (r) return r; } return null;
        }
        if (PLAF && o.d.g === "sol" && !dessus(o).length && !(P0 && P0.o === o && P0.avec.length) && ly - o.h / 2 < (o.d.petit && p.etagere && lx > p.etagere[0] - 22 && lx < p.etagere[1] + 22 ? 130 : 190)) return cherche(YP + o.h, 0, CW, "plafond", o.d.petit ? 0.12 : 0.06);
        if (o.d.g === "sol") {
          if (o.d.petit) {
            for (const q of m.dans(p)) if (q.d.plat && !q.sur && q !== o && Math.abs(x - q.x) < q.w / 2 + 16 && ly < SOL - q.h + 34 && ly > SOL - q.h - 130) { const r = cherche(SOL - q.h + 2, q.x - X - q.w / 2 + o.w * 0.4, q.x - X + q.w / 2 - o.w * 0.4, q, 0.12); if (r) return r; }
            if (p.etagere && lx > p.etagere[0] - 22 && lx < p.etagere[1] + 22 && ly < 300) { const r = cherche(249, p.etagere[0] + o.w * 0.36, p.etagere[1] - o.w * 0.36, "etagere", 0.12); if (r) return r; }
          }
          return cherche(RANGS.reduce((a, b) => (Math.abs(b - ly) < Math.abs(a - ly) ? b : a)), 0, CW, null, o.d.petit ? 0.12 : 0.06);
        }
        if (o.d.g === "plafond") { const F = o.d.fil || -3; for (let k = 0; k < (o.d.fil ? 10 : 7); k++) { const yy = o.h + (k < 7 ? F + k * 6 : Math.max(0, F - (k - 6) * 9)), [a, b] = bords(p, Math.max(0, yy - o.h + 8), yy); if (lx > a + o.w * 0.3 && lx < b - o.w * 0.3) { const r = cherche(yy, 0, CW, null, 0.14); if (r) return r; } } return cherche(o.h + 34, 0, CW, null, 0.14); }
        const yy = Math.max(o.h + 40, Math.min(332, ly)); // le mur s'arrête à la plinthe
         return cherche(yy, 0, CW, null, 0.14) || cherche(o.h + 90, 0, CW, null, 0.14) || cherche(332, 0, CW, null, 0.14);
      };
      /* pièce pleine : les voisins se poussent pour laisser la place ; sinon l'objet gêné prend celle qu'on vient de quitter.
         Rend l'endroit où l'objet se pose, et M : les voisins à déplacer. Rien n'est changé ici, on essaie puis on remet tout */
      const pousse = (o, x, y, la, etait) => {
        const autres = m.dans(la), l0 = lieu(o, x, y, la), l = lieu(o, x, y, la, autres), libre = l0 && { ...l0, M: [] };
        // la place libre la plus proche peut être loin du doigt, souvent celle d'où l'objet vient : on ne s'en contente que tout près
        if (!l || (l0 && Math.hypot(l0.x - l.x, l0.y - l.y) < 26)) return libre;
        return serre(o, x, y, la, etait, autres, l) || libre;
      };
      const serre = (o, x, y, la, etait, autres, l) => {
        const avant = new Map(tous.map((q) => [q, [q.x, q.y, q.p, q.sur, q.mis]])), bouges = new Set();
        const va = (q, n) => { const dx = n.x - q.x, dy = n.y - q.y; for (const p of dessus(q)) { p.x += dx; p.y += dy; p.p = n.p; bouges.add(p); } q.x = n.x; q.y = n.y; q.p = n.p; q.sur = n.sur; bouges.add(q); };
        const touche = (q) => { const a = aire(o, o.x, o.y), b = aire(q, q.x, q.y); return croise(a, b) / Math.min(surf(a), surf(b)); };
        const remet = () => avant.forEach(([a, b, c, d, e], q) => { q.x = a; q.y = b; q.p = c; q.sur = d; q.mis = e; });
        const pris = () => { const M = [...bouges].map((q) => [q, { x: q.x, y: q.y, p: q.p, sur: q.sur }]); remet(); return { ...l, M }; };
        const depart = () => { remet(); bouges.clear(); o.mis = true; o.x = l.x; o.y = l.y; o.p = la; o.sur = l.sur; };
        const net = (q) => gene(q, q.p, q.x, q.y, dessus(q), q.sur) < 0.16, pasPire = (q) => gene(q, q.p, q.x, q.y, dessus(q), q.sur) < 0.25;
        // 1. au sol, toute la rangée se serre ; on essaie chaque rang possible, le plus près du doigt d'abord
        if (o.d.g === "sol" && (!l.sur || l.sur === "plafond")) {
          const X = la.c * CW, rang = l.sur || null, F = autres.filter((q) => q.d.g === "sol" && (rang ? q.sur === rang : !q.sur && Math.abs(q.y - l.y) < 30)).sort((a, b) => a.x - b.x), E = [];
          for (const f of [0.92, 0.84]) for (let r = 0; r <= F.length; r++) {
            const R = [...F.slice(0, r), o, ...F.slice(r)], B0 = R.map((q) => { const [a, b] = rang ? bords(la, YP, YP + q.h) : bords(la, l.y - q.h, l.y - 2); return [a + q.w * 0.48, b - q.w * 0.48]; }), P = R.map((q) => (q === o ? l.x : q.x) - X), ec = (i) => ((R[i].w + R[i - 1].w) / 2) * f;
            for (let i = 0; i < R.length; i++) P[i] = Math.max(P[i], B0[i][0], i ? P[i - 1] + ec(i) : 0);
            for (let i = R.length - 1; i >= 0; i--) P[i] = Math.min(P[i], B0[i][1], i < R.length - 1 ? P[i + 1] - ec(i + 1) : 1e9);
            if (R.every((q, i) => P[i] >= B0[i][0] - 1 && (!i || P[i] - P[i - 1] >= ec(i) - 1))) E.push([Math.abs(P[r] - l.x + X) + (f < 0.9 ? 60 : 0), R, P, r]);
          }
          for (const [, R, P, r] of E.sort((a, b) => a[0] - b[0])) {
            depart(); R.forEach((q, i) => { if (q !== o && Math.abs(q.x - X - P[i]) > 0.5) va(q, { x: X + P[i], y: q.y, p: la, sur: rang }); }); o.x = X + P[r]; let ok = true;
            for (const q of autres.filter((q) => q.d.g !== "sol" && !D.place)) if (!net(q)) { q.mis = false; let n = null; for (const d of [0, 50, -50, 110, -110]) if ((n = lieu(q, q.x + d, q.y, la))) break; q.mis = true; if (n) va(q, n); else ok = false; } // un cadre gêné se décale
            if (ok && R.every(net) && [...bouges].every(net) && autres.every(pasPire)) { l.x = o.x; return pris(); }
          }
        }
        // 2. les voisins gênés se décalent un à un, ou l'un d'eux prend la place quittée
        depart(); let echange = false;
        const G = autres.filter((q) => q !== l.sur && touche(q) > 0.02).sort((a, b) => touche(b) - touche(a)); if (G.length > 3) return remet(), null;
        for (const q of G) {
          q.mis = false; let n = null; for (const d of [0, 60, -60, 130, -130, 210, -210]) if ((n = lieu(q, q.x + d, q.y, la))) break;
          if (!n && etait && !echange && (n = lieu(q, etait.x, etait.sur ? etait.y : q.y - (la.r - etait.p.r) * CH, etait.p))) echange = true;
          q.mis = true; if (!n) return remet(), null; va(q, n);
        }
        return [o, ...bouges].every(net) && autres.every(pasPire) ? pris() : (remet(), null);
      };
      const ombre = dans("", "pose rien", "width:100px;height:14px;border-radius:50%;background:#17324c;opacity:0;transition:opacity .2s;z-index:9");
      const plein = () => zeni((D.place ? "Ce coin est plein." : "Cette pièce est pleine.") + " <b>Range un objet en bas</b> pour faire de la place.", HT + CH - 130, 2400);

      /* la vieille chambre, en photo : toujours là en petit, à toucher autant qu'on veut. Un cœur marque ce qui est déjà comme avant */
      const vieille = D.memoire && JEUX.voyage.vieille(D).replace(/ data-obj="[^"]*"/g, "");
      const souvenir = vieille && met(`<div class="photo">${vieille}<b>Ma vieille chambre</b><small>Les trois ensemble, placés pareil</small></div>`, "calque", `position:absolute;left:62px;top:${HT + 50}px;z-index:78`);
      const mini = vieille && met(`<div>${vieille}</div>`, "mini", "right:12px;top:180px"); if (mini) { mini.dataset.photo = 1; mini.setAttribute("role", "button"); mini.setAttribute("aria-label", "Voir la photo de la vieille chambre"); }
      const photo = (oui) => souvenir && souvenir.classList.toggle("vu", oui);
      /* on ne marque que ce qui est sûr : le lit et le meuble se jugent l'un par rapport à l'autre, et ce qui est accroché seulement quand ces deux-là sont bien */
      let commeAvant = [0, 0, 0];
      const compare = (muet) => {
        if (!vieille) return; const [a, b, c] = D.memoire.map((id) => O[id]), ab = a.mis && b.mis && a.p === b.p && a.x < b.x === D.gauche, ok = [ab, ab, ab && c.mis && c.p === a.p && Math.abs(c.x - a.x) < Math.abs(c.x - b.x) === D.haut];
        ok.forEach((x, k) => { for (const e of [souvenir, mini]) e.querySelectorAll(".bon")[k].classList.toggle("vu", !!x); const o = [a, b, c][k]; if (x && !commeAvant[k] && !muet) signe("coeur", o.x, o.y - o.h, 1); }); commeAvant = ok;
      };

      /* le doigt : sur un objet on le déplace, sur le fond on change de pièce */
      let P0 = null, replaces = 0; const doigts = new Map();
      /* les voisins se poussent pendant qu'on approche l'objet, et reviennent si on s'éloigne ; rien n'est décidé avant de lâcher */
      const montre = (q, x, y) => { const X = q.x, Y = q.y; glisse(q, x, y, 1, 280); pend(q); q.x = X; q.y = Y; };
      const apercu = (N) => { const cle = N.map(([q, n]) => q.id + Math.round(n.x) + "," + Math.round(n.y)).join(); if (cle === (P0.cle || "")) return; P0.cle = cle; clearTimeout(P0.ta); const P = P0; P0.ta = setTimeout(() => { if (P0 !== P) return; const la = N.map((a) => a[0]); (P.ap || []).forEach(([q]) => la.includes(q) || montre(q, q.x, q.y)); N.forEach(([q, n]) => n.p === q.p && montre(q, n.x, n.y)); P.ap = N; }, 110); };
      /* il suit le doigt ; quand il change de taille (vers le plan, ou en entrant dans une pièce), il y va en douceur */
      const porte = (X, Y, k, ms) => { const T = performance.now(), { o } = P0; if (ms) P0.tg = T + ms; const d = (P0.tg || 0) - T; [[o, 0, 0], ...P0.avec].forEach(([q, a, b]) => { if (d > 16) glisse(q, X + a * k, Y + b * k, k, d); else q.an && q.an.cancel(), pose(q, X + a * k, Y + b * k, k); }); };
      /* sur un écran large (PC), les pièces d'à côté se voient : à la souris, on y pose et on y prend directement. La pièce sous la flèche, au même étage */
      const large = PC && S.W > 620, ouF = (x, y) => { if (!large || x > 0 && x < CW) return cam.p; const c = Math.floor(monde([x, y])[0] / CW); return M.P.find((q) => q.r === cam.p.r && q.c === c) || cam.p; };
      const tient = (x, y) => { const o = P0.o; if (surPlan(x, y)) return; let Y = y + P0.dy; if (P0.bute) { const h = 124 + o.h; if (Y < h) Y = h; else P0.bute = 0; } porte(x + P0.dx, Y, 1); const [mx, my] = monde([o.x, o.y]), la = y > S.H - BANDE + 10, l = la ? null : pousse(o, mx, my, P0.souris ? ouF(x, y) : cam.p, P0.etait); P0.la = la; ranger.classList.toggle("vise", la); retourne(o, l && l.sur === "plafond"); apercu(l ? l.M : []); P0.l = l; ombre.style.opacity = l ? 0.3 : 0; if (l) ombre.style.transform = `translate(${l.x - 50}px,${(o.d.g === "plafond" || l.sur === "plafond" ? l.y - o.h : l.y) - 9}px) scaleX(${o.w / 100})`; };
      /* ou l'amener sur le petit plan, qui grandit tant qu'on tient un objet. Lâcher sur une case l'y dépose ; y rester un instant ouvre la
         pièce, l'objet toujours en main : la case se remplit pendant ce temps. Dedans, le plan reste petit pour laisser poser partout ; le
         doigt doit en sortir avant de pouvoir y revenir */
      const PAS1 = 48, PW = Math.max(...M.P.map((p) => p.c)) * PAS1 + 66, PH = M.bas * PAS1 + 66, PX = 384 - 14 - PW, PY = 122;
      const vide = () => { clearTimeout(P0 && P0.tp); P0 && (P0.caseP = P0.lp = null); main.style.zIndex = 50; cases.forEach((e) => e.classList.remove("la", "pleine")); monte.getAnimations().forEach((a) => a.cancel()); monte.classList.remove("vu"); };
      const grandit = (oui, tenu = oui) => { oui = oui && M.P.length > 1; plan.classList.toggle("grand", oui); plan.style.width = oui ? PW + "px" : ""; plan.style.height = oui ? PH + "px" : ""; mini && mini.classList.toggle("range", tenu); if (!oui) vide(), hud(); };
      const attend = (p) => {
        monte.style.left = p.c * PAS1 + 7 + "px"; monte.style.top = p.r * PAS1 + 7 + "px"; monte.classList.add("vu"); monte.getAnimations().forEach((a) => a.cancel()); monte.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 560, easing: "linear" });
        const P = P0; P0.tp = setTimeout(() => { if (P0 !== P || P.caseP !== p) return; P.replie = P.sortie = P.passe = P.bute = 1; P.tg = performance.now() + 260; apprend("plan"); toc(60); grandit(false, true); entre(p); tient(P.px, P.py); setTimeout(() => P0 === P && tient(P.px, P.py), 540); }, 560);
      };
      const surPlan = (x, y) => {
        if (P0.replie) { // plan petit : y rester un court moment le rouvre
          const sur = x > 312 && y > 112 && y < 180, gros = plan.classList.contains("grand");
          if (!gros) { P0.surP = sur; if (!sur) P0.sortie = 0; if (!sur || P0.sortie) return clearTimeout(P0.tr), (P0.tr = 0), false; if (!P0.tr) { const P = P0; P0.tr = setTimeout(() => { if (P0 !== P) return; P.tr = 0; grandit(true); tient(P.px, P.py); }, 200); } return false; }
          if (x < PX - 18 || y > PY + PH + 18) return grandit(false, true), (P0.surP = false);
        }
        const c = Math.round((x - PX - 33) / PAS1), r = Math.round((y - PY - 33) / PAS1), dans1 = plan.classList.contains("grand") && x > PX && y > PY - 4 && y < PY + PH, p = (dans1 && M.P.find((q) => q.c === c && q.r === r && q !== cam.p)) || null, { o } = P0;
        P0.surP = dans1; const neuve = p !== (P0.caseP || null), avant = P0.caseP; if (neuve) { vide(); P0.caseP = p; if (p) { main.style.zIndex = 74; P0.lp = loge(o, p); cases.forEach((e, i) => { e.classList.toggle("la", M.P[i] === p && !!P0.lp); e.classList.toggle("pleine", M.P[i] === p && !P0.lp); }); attend(p); } }
        if (!p) { if (neuve) P0.tg = performance.now() + 140; return false; }
        /* l'objet attend à côté du plan, à la hauteur du doigt : il ne cache aucune case */
        const k = Math.min(0.5, 84 / o.w, 84 / o.h), X = PX - 10 - (o.w * k) / 2, Y = Math.max(PY + o.h * k, y + (o.h * k) / 2); porte(X, Y, k, neuve && !avant ? 170 : 0); P0.la = false; ranger.classList.remove("vise"); apercu([]); P0.l = P0.lp; ombre.style.opacity = 0; return true;
      };
      const loge = (o, p) => { const X = p.c * CW, y = p.r * CH + (vole(o) ? 330 : P0.etait && P0.etait.sur === "plafond" ? YP + o.h : o.d.g === "sol" ? SOL + 6 : o.d.g === "plafond" ? o.h : o.h + 90), x0 = P0.etait ? P0.etait.x - P0.etait.p.c * CW : 192; for (const lx of [x0, 192, 110, 275, 60, 325, 150, 235]) { const l = lieu(o, X + lx, y, p); if (l) return { ...l, M: [] }; } return pousse(o, X + 192, y, p, P0.etait); };
      /* porter l'objet dans une autre pièce : le tenir un instant contre le bord gauche ou droit, sur toute sa hauteur, ou sur une flèche.
         Une seule pièce à la fois : il faut quitter le bord avant de pouvoir le reprendre. Lâcher tout de suite laisse l'objet dans sa pièce */
      const lisere = [-1, 1].map((d) => met("", "lisere rien", `${d < 0 ? "left" : "right"}:${-S.W / 2 + 192}px;top:112px;width:${S.W / 2 - 192 + 34}px;height:${S.H - BANDE - 112}px;background:linear-gradient(to ${d < 0 ? "right" : "left"},#f58d86,rgba(245,141,134,0))`));
      const auBord = (x, y) => {
        const cote = !(large && P0.souris) && !P0.surP && y > 112 && y < S.H - BANDE ? (x < 28 ? -1 : x > 356 ? 1 : 0) : 0; if (!cote && x > 46 && x < 338) P0.passe = 0;
        const f = !P0.surP && FL.find((b) => b.classList.contains("vu") && (cote && voisin(cote, 0) ? b.f[0] === cote && !P0.passe : Math.hypot(x - b.cx, y - b.cy) < (b.f[1] > 0 ? 28 : 34) && !(P0.passe && b.f[0]))); if (P0.f === f) return;
        P0.f && P0.f.classList.remove("vise"); lisere.forEach((l) => (l.style.opacity = 0)); clearTimeout(P0.t); P0.f = f; if (!f) return; f.classList.add("vise"); if (f.f[0]) lisere[f.f[0] < 0 ? 0 : 1].style.opacity = 1;
        const P = P0; P0.t = setTimeout(() => { if (P0 !== P) return; f.classList.remove("vise"); lisere.forEach((l) => (l.style.opacity = 0)); P.passe = 1; P.f = undefined; entre(voisin(...f.f)); setTimeout(() => { if (P0 === P) tient(P.px, P.py); }, 540); }, f.f[1] > 0 ? 900 : 480); // en bas, on pose aussi des meubles : la flèche attend plus longtemps
      };
      const portes = (oui) => { FL.forEach((b) => { b.classList.toggle("porte", oui); oui || b.classList.remove("vise"); }); oui || lisere.forEach((l) => (l.style.opacity = 0)); };
      /* ce que le doigt voulait prendre : dans la bande, la bulle entière ; dans la pièce, l'objet le plus proche */
      const vise = (x, y) => {
        if (cam.loin || (bri && bri.seul && bri.ouvert())) return null;
        if (y > S.H - BANDE) { const L = enBas().sort((a, b) => Math.abs(a.cx - x) - Math.abs(b.cx - x)); return L[0] && Math.abs(L[0].cx - x) < 60 ? L[0] : null; }
        const [mx, my] = monde([x, y]); return proche(m.dans(ouF(x, y)), mx, my, 26);
      };
      /* annuler : chaque geste garde l'état d'avant ; on y revient en glissant, objet par objet */
      const HI = [], annul = met("Annuler", "annule", `right:12px;top:${S.H - BANDE - 46}px`); annul.dataset.annule = 1; annul.setAttribute("role", "button");
      const retiens = (a) => { HI.push(a); HI.length > 30 && HI.shift(); annul.classList.add("vu"); };
      const annule = () => {
        const a = HI.pop(); if (!a) return; nEssai++; oublie(); if (!HI.length) annul.classList.remove("vu"); let ou = null; zeni(""); occupe++;
        for (const o of tous) {
          const c = a[o.id]; if (o.c >= ouverts) continue;
          if (c) { const [x, y, p, s] = c; if (o.mis && o.x === x && o.y === y && o.p.i === p) continue; if (!o.mis) { const [mx, my] = monde([o.x, o.y]), k = o.k; o.an && o.an.cancel(); vue.append(o.el); pose(o, mx, my, k); } o.mis = true; o.p = M.P[p]; o.sur = s ? O[s] || AIR(s) : null; o.el.style.zIndex = zg(o, o.sur, y); glisse(o, x, y, 1, 520); pend(o); ou = o.p; }
          else if (o.mis) { o.an && o.an.cancel(); main.append(o.el); pose(o, o.x + cam.x, o.y + cam.y); o.mis = false; o.sur = o.p = null; pend(o); o.ord = ++tourB; }
        }
        bri && bri.remet(a.$); bas(); if (ou && ou !== cam.p) entre(ou); compte(true); garde2();
      };
      scene.onpointerdown = (e) => {
        const [x, y] = pt(e), t = e.target; doigts.set(e.pointerId, [x, y]);
        if (t.closest("button")) return; const vue1 = souvenir && souvenir.classList.contains("vu"); photo(false);
        if (P0 || (bri && bri.bas(e, x, y, t))) return;
        // un bouton posé par-dessus un objet : le toucher suit la flèche, le glisser prend l'objet dessous
        const f = t.closest("[data-f]"), pl = t.closest("[data-plan]"), touche = f ? () => entre(voisin(...f.f)) : pl ? () => (cam.loin ? entre(cam.p) : loin()) : t.closest("[data-photo]") ? () => photo(!vue1) : t.closest("[data-annule]") ? annule : null;
        if (t.closest("[data-carton]")) return ouvre1();
        const eI = t.closest("[data-e]"); if (eI) { vu = +eI.dataset.e; affiche(); return; }
        if (t.closest("[data-pil]")) { if (etaient.every(Boolean)) return; if (D.E[vu][0] === "avant") return photo(true); zeni(ENVIES[D.E[vu][0]].a, HT + 210, 4500); return; }
        scene.setPointerCapture(e.pointerId);
        const o = vise(x, y); P0 = o ? { prise: o, id: e.pointerId, x, y, px: x, py: y, souris: e.pointerType === "mouse" } : { fond: 1, id: e.pointerId, x, y, cx: cam.x, cy: cam.y, t0: performance.now() }; P0.touche = touche;
      };
      const saisit = (x, y) => {
        const o = P0.prise, avec = dessus(o); bri && bri.ferme(); P0.avant = plie(); P0.o = o; P0.bal = avec.length ? null : tangue(o); P0.etait = o.mis ? { p: o.p, x: o.x, y: o.y, sur: o.sur } : null; zeni(""); occupe++;
        P0.avec = avec.map((p) => [p, p.x - o.x, p.y - o.y]);
        if (o.mis) { for (const q of [o, ...avec]) { main.append(q.el); pose(q, q.x + cam.x, q.y + cam.y); } P0.dx = o.x - P0.x; P0.dy = o.y - P0.y; } else P0.dx = 0;
        P0.dy = P0.souris ? (o.mis ? P0.dy : Math.min(o.h * 0.5, 60)) : auDessus({}); annul.classList.add("range"); ecarte(x, y);
        o.mis = false; pend(o); allume(o); o.el.style.zIndex = 55; P0.avec.forEach(([p]) => { p.mis = false; p.el.style.zIndex = 56; }); pieds(); if (P0.etait) { bande.classList.remove("bas"); pret.classList.remove("vu"); ranger.classList.add("vu"); }
        glisse(o, x + P0.dx, y + P0.dy, 1, 140); if (P0.souris && !P0.etait) P0.tg = performance.now() + 140; portes(true); grandit(true);
      };
      scene.onpointermove = (e) => {
        const [x, y] = pt(e); if (doigts.has(e.pointerId)) doigts.set(e.pointerId, [x, y]); if (bri && bri.bouge(e, x, y)) return;
        if (!P0 || e.pointerId !== P0.id) return;
        if (P0.fond) { // parti d'un endroit vide : la maison suit le doigt, d'une pièce à la fois
          if (cam.loin || P0.y > S.H - BANDE) return; const dx = x - P0.x, dy = y - P0.y; if (!P0.sens) { if (Math.hypot(dx, dy) < 14) return; P0.sens = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; }
          /* de côté, la maison suit le doigt ; de haut en bas, le doigt montre où aller : vers le bas, la pièce du bas. S'il n'y en a pas de ce côté, l'autre */
          const h = P0.sens === "x", d = h ? dx : dy, n = Math.sign(d); let q = h ? voisin(-n, 0) : voisin(0, n), s = h ? 1 : -1; if (!h && !q) (q = voisin(0, -n)), (s = 1); const v = s * (q ? Math.max(-CH, Math.min(CH, d)) : d * 0.16); P0.d = d; P0.q = q; cadre(P0.cx + (h ? v : 0), P0.cy + (h ? 0 : v), 1, 0); return;
        }
        if (!P0.o) { if (Math.hypot(x - P0.x, y - P0.y) < 9) return; saisit(x, y); }
        P0.px = x; P0.py = y; tient(x, y); auBord(x, y); P0.bal && P0.bal.suit(x);
      };
      const lache = (e) => {
        doigts.delete(e.pointerId); if (bri && bri.leve(e, ...pt(e))) return; if (!P0 || e.pointerId !== P0.id) return; const P = P0, [x, y] = pt(e);
        if (P.o && e.type === "pointerup") tient(P.px, P.py);
        P0 = null; clearTimeout(P.t); clearTimeout(P.ta); clearTimeout(P.tp); clearTimeout(P.tr); P.bal && P.bal.fin(); portes(false); annul.classList.remove("range"); if (P.o) grandit(false); ranger.classList.remove("vu", "vise");
        if (P.touche && !P.o && !P.sens) return e.type === "pointerup" && P.touche();
        if (P.fond) {
          if (cam.loin) { const [mx, my] = monde([x, y]), p = M.P.find((q) => mx >= q.c * CW && mx < (q.c + 1) * CW && my >= q.r * CH && my < (q.r + 1) * CH); return p && entre(p); }
          if (P.sens) { const a = Math.abs(P.d), v = a / (performance.now() - P.t0); const va = P.q && e.type === "pointerup" && (a > 64 || (v > 0.35 && a > 22)); if (va && ++glissades > 1) sait(); return entre(va ? P.q : cam.p, 380); }
          if (Math.hypot(x - P.x, y - P.y) < 14 && y < S.H - BANDE) { const v = ouF(x, y); if (v !== cam.p) return entre(v); const [mx, my] = monde([x, y]); signe("bulle", mx, my, 2); nage(Math.max(cam.p.c * CW + 60, Math.min(cam.p.c * CW + 324, mx)), Math.max(cam.p.r * CH + 170, Math.min(cam.p.r * CH + SOL - 10, my + Q.h / 2))); occupe++; }
          return;
        }
        if (!P.o) { if (P.prise.mis) (bri && bri.touche(P.prise)) || utilise(P.prise); else secoue(P.prise); return; } // un simple toucher : il réagit
        const { o, avec, etait } = P, l = e.type === "pointercancel" ? null : P.l; ombre.style.opacity = 0;
        const rentre = (q) => { for (const p of [o, ...avec.map((a) => a[0])]) { vue.append(p.el); const [a, b] = monde([p.x, p.y]); p.an && p.an.cancel(); pose(p, a, b, p.k || 1); p.mis = true; p.p = q.p; p.el.style.zIndex = zg(p, p.sur || (p === o && q.sur), q.y); } o.sur = q.sur; const ms = 240 + Math.abs(q.y - o.y) * 2.4; avec.forEach(([p, a, b]) => glisse(p, q.x + a, q.y + b, 1, ms)); const va = glisse(o, q.x, q.y, 1, ms, "cubic-bezier(.4,.1,.5,1)"); pend(o); if (q.sur === "plafond") apprend("plafond"); return va.then(() => { if (vit() && o.mis) { toc(o.w); eclaire(o); } if (vit() && o.mis && o.d.g === "plafond" && !P0) anim(o, [0, -4, 3, -1.5, 0].map((a) => ({ rotate: a + "deg" })), 1100); else if (vit() && o.mis && o.d.g !== "mur" && !P0) anim(o, [{ scale: "1 1" }, { scale: "1.06 .92" }, { scale: ".98 1.03" }, { scale: "1 1" }], 380); }); };
        const garde1 = l ? l.M.map((a) => a[0]) : []; (P.ap || []).forEach(([q]) => garde1.includes(q) || montre(q, q.x, q.y));
        if (l) {
          retiens(P.avant); for (const [q, n] of l.M) { const ici2 = n.p === q.p; q.p = n.p; q.sur = n.sur; glisse(q, n.x, n.y, 1, 420); pend(q); if (!ici2 && !q.sur) zeni("Ils ont <b>échangé</b> leurs places.", HT + 210, 2600); }
          rentre(l); [o, ...avec.map((a) => a[0])].forEach((p) => (p.vu = true));
          if (!etait) { bas(); if (mis().length >= 3 && !D.place && !connait("maison")) apprend("maison"), zeni("Glisse un <b>endroit vide</b>, ou touche une flèche, pour changer de pièce.", HT + 210, 6000); }
          if (l.p !== cam.p) entre(l.p, 620);
          const av = [...etaient]; compte(); garde2(); essaie(o, etaient.findIndex((x, i) => x && !av[i])); bri && bri.pose1 && bri.pose1(o);
          if (etait && l.p === etait.p && ++replaces === 2 && M.P.length > 1 && !connait("plan")) apprend("plan"), zeni("Pour changer un objet de pièce, amène-le sur le <b>petit plan</b>.", HT + 210, 5000); if (P.caseP && !connait("plan")) apprend("plan");
        } else if (etait && P.la && e.type === "pointerup" && enBas().length + 1 + avec.length <= place()) { // rangé en bas
          retiens(P.avant);
          for (const p of [o, ...avec.map((a) => a[0])]) { p.mis = false; p.sur = null; p.p = null; pend(p); p.vu = true; p.ord = ++tourB; }
          bas(); compte(true); garde2();
        } else if (etait) { rentre(etait); if (etait.p !== cam.p) entre(etait.p); P.la ? zeni("C’est plein en bas aussi : <b>ressors</b> d’abord un objet.", HT + 210, 2800) : e.type === "pointerup" && plein(); compte(true); }
        else { pend(o); bas(); if (!P.la && e.type === "pointerup") plein(); }
      };
      scene.onpointerup = scene.onpointercancel = lache;
      // « _ » : combien de cartons sont ouverts, ce qui attend en bas dans l'ordre, et ce qui a déjà été posé une fois
      const plie = () => ({ ...Object.fromEntries(mis().map((o) => [o.id, [o.x, o.y, o.p.i, nomSur(o.sur)]])), _: [ouverts, enBas().map((o) => o.id), tous.filter((o) => o.vu).map((o) => o.id)], ...(bri ? { $: bri.plie() } : {}) });
      const garde2 = () => { ici().o = plie(); garde(); };

      /* la fin : on recule, la nuit tombe, les lumières s'allument, la maison se ferme et rejoint le village */
      JEUX.maison.crans = 1; JEUX.maison.molette = (h, v) => { if (!vit() || P0 || cam.loin || clos || scene.classList.contains("dehors") || (bri && bri.tient())) return; const q = voisin(h, v) || (v && voisin(v, 0)); q && entre(q); };
      JEUX.maison.garde1 = () => (cam.loin ? -1 : cam.p.i); JEUX.maison.remet1 = (i) => { vit() && i >= 0 && !scene.classList.contains("dehors") && !cam.loin && entre(M.P[i], 0); };
      const finir = async () => {
        couche.fixe = 1;
        if (FIL && FIL.visite) { garde2(); return FIL.fini(plie()); } if (D.place) return ouvrePlace();
        pret.classList.remove("vu"); pret.style.pointerEvents = "none"; zeni(""); scene.onpointerdown = scene.onpointermove = scene.onpointerup = null; clearInterval(vie); musique(false);
        clos = true; bri && bri.hud(); annul.classList.remove("vu"); photo(false); mini && mini.classList.remove("vu"); pil.style.opacity = plan.style.opacity = 0; FL.forEach((b) => b.classList.remove("vu"));
        const nuit = el("", "calque", `position:absolute;${PLEIN()}background:rgba(13,42,88,.72)`), voile = dans(M.nuit(0.34), "calque abs", "z-index:15"), porte = dans(M.fermee() + `<div class="abs" style="width:0;height:0">${M.nuit(0.28)}</div>`, "calque abs", "z-index:90");
        scene.insertBefore(nuit, vue); vue.style.zIndex = 3; cam.loin = true; cadre(LX, LY, HK, 1500);
        occupe++; const l = m.de("lit")[0], auLit = (q, o, dx, y0) => { const la = o.sur === "plafond"; (q === Q ? nage : (...a) => nageA(q, ...a))(o.x + dx, la ? o.y - o.h - y0 + q.h : o.y + y0, 1850).then(() => vit() && penche(q, la)); }; auLit(Q, l, 4, -34); { const PL = m.de("petitlit"), L2 = m.de("lit"); AUTRES.forEach((q, i) => { const petit = q.w < 60 && PL.length, b = petit ? PL[i % PL.length] : L2[1] || l; auLit(q, b, petit ? 0 : L2[1] ? 0 : 40, -30); }); }
        await attends(1550); if (!vit()) return; nuit.classList.add("vu"); voile.classList.add("vu"); tous.forEach((o) => allume(o));
        await attends(1500); if (!vit()) return; porte.classList.add("vu"); if (/[te]/.test(M.murs)) [...vue.children].forEach((e) => e !== porte && e.animate([{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], { duration: calme ? 1 : 700, fill: "forwards" })); await attends(1500); if (!vit()) return;
        const nn = ici().n; if (FIL && FIL.v < NV) { mem.ville[FIL.v] = plie(); garde(); return FIL.fini(); } mem.faites = mem.faites.filter((f) => f.n !== nn).concat({ n: nn, o: plie() }).slice(-3); ici().o = null; garde(); if (FIL) return FIL.fini(); mem.village = 1; garde(); village(nn);
        await attends(1200); if (!vit()) return; 
      };
      /* la grande place s'ouvre : la nuit tombe, les lumières s'allument, et toute la ville danse */
      const ouvrePlace = async () => {
        couche.fixe = 1;
        const VI = VILLES[D.n - PLACE];
        pret.classList.remove("vu"); pret.style.pointerEvents = "none"; zeni(""); scene.onpointerdown = scene.onpointermove = scene.onpointerup = null; clearInterval(vie); clearInterval(vie2); HI.length = 0; annul.classList.remove("vu"); pil.style.opacity = plan.style.opacity = 0; garde();
        const nuit = el("", "calque", `position:absolute;${PLEIN()}background:rgba(13,42,88,.66)`), voile = dans(M.nuit(0.42), "calque abs", "z-index:15"); scene.insertBefore(nuit, vue); vue.style.zIndex = 3; entre(M.P[0], 900); await attends(900); if (!vit()) return;
        nuit.classList.add("vu"); voile.classList.add("vu"); tous.forEach((o) => allume(o)); const G = [Q, ...AUTRES]; G.forEach((q, i) => nageA(q, 90 + ((i * 71) % 980), 250 + ((i * 47) % 130), 2200)); notes([392, 523.3, 659.3, 784, 659.3, 784]);
        const saute = () => G.forEach((q, i) => calme || q.el.firstChild.animate([{ translate: "0 0", rotate: "0deg" }, { translate: "0 -20px", rotate: i % 2 ? "9deg" : "-9deg" }, { translate: "0 0", rotate: "0deg" }], { duration: 520, delay: (i % 5) * 110, iterations: 3, easing: "ease-in-out" }));
        for (const p of M.P) { cam.p = p; cadre(-p.c * CW, HT, 1, 1500); hud(); FL.forEach((b) => b.classList.remove("vu")); await attends(1100); if (!vit()) return; saute(); signe("coeur", p.c * CW + 192, 300, 6); signe("etoile", p.c * CW + 120, 220, 5); await attends(1700); if (!vit()) return; }
        cam.loin = true; cadre(LX, LY, HK, 1500); await attends(1700); if (!vit()) return; saute(); const pl = mem[VI.cle], neuf = !pl.fait; pl.fait = 1; const b = recolte("place", neuf ? 10 : 1, neuf); garde(); FIL = null; CAL.temps("place");
        victoire(`${VI.nom} est au complet !`, "Ses habitants dansent sur la grande place." + b, "Voir la ville", () => enchaine("cite", "fondu"), "Continuer plus tard", () => CAL.sort());
      };
      $("button", pret).onclick = finir;

      /* au Récif, les murs aussi se bricolent (bricole.js) ; à Val-Atlante, on rénove d'abord (renove.js) ; à Belle-Étoile, ça flotte (flotte.js) */
      if (D.pap || D.reno || D.vole) {
        bri = (D.vole ? flotte : D.reno ? renove : bricole)({ D, M, vue, main, dans, HT, BANDE, cam, signe, vit, tous, m: () => m, entre, lieu, ecarte, garde: garde2, installe(o, l) { o.mis = true; o.p = l.p; o.sur = l.sur; vue.append(o.el); pose(o, l.x, l.y); o.el.style.opacity = 1; o.el.style.pointerEvents = "auto"; o.el.style.zIndex = zg(o); pieds(); }, avant: () => (HI.push(plie()), HI.length > 30 && HI.shift(), hud()), change() { zeni(""); const av = [...etaient], q = compte(); garde2(); const i = etaient.findIndex((x, j) => x && !av[j]); if (i >= 0) { const [t] = ENVIES[D.E[i][0]].v, o = (t && m.de(t)[0]) || m.dans(cam.p)[0]; o && essaie(o, i); } return q; },
          fini: () => clos, occupe: () => !!P0 || cam.loin, cartons(oui) { boite.style.visibility = cam.loin || !oui ? "hidden" : ""; bande.classList.toggle("bas", cam.loin || (finie() && oui)); const v = oui && !clos && finie() && etaient.every(Boolean); pret.classList.toggle("vu", v); pret.style.pointerEvents = v ? "auto" : "none"; }, suite: () => { bas(); compte(true); if (!ouverts && vit()) zeni((D.panne ? "Et voilà la lumière !" : D.reno ? "Tout est propre !" : "Les murs sont prêts !") + (caisse() ? " Touche le <b>carton</b>." : ""), HT + (D.reno && D.reno.statue ? 170 : 300), 4200); } });
        Object.assign(m, bri.m); if (ici().o && ici().o.$) bri.remet(ici().o.$); else bri.tout();
      }

      /* départ, ou reprise là où on était */
      if (!ici().o && deja.length) { // la maison était déjà meublée : comme on l'avait laissée, sinon rangée d'office
        const avant = mem.ville[FOYERS[ici().n - VOYAGE].chez], bonne = D.refait ? () => D.E.every(([k]) => !ENVIES[k].ok(m)) : () => ENVIES.noir.ok(m) && ENVIES.doudou.ok(m); let P = avant && deja.every((id) => avant[id]) ? Object.fromEntries(deja.map((id) => [id, avant[id]])) : null;
        for (let g = 0; g < 400 && !P; g++) { tous.forEach((o) => { o.mis = false; o.p = o.sur = null; }); const ok = deja.map((id) => O[id]).sort((a, b) => b.w - a.w).every((o) => { for (let k = 0; k < 14; k++) { const q = M.P[Math.floor(Math.random() * M.P.length)], l = lieu(o, q.c * CW + 20 + Math.random() * 344, q.r * CH + (PLAF && o.d.g === "sol" && !vole(o) ? SOL : o.h * 0.5 + 60 + Math.random() * (440 - o.h * 0.5))); if (l) { Object.assign(o, { mis: true, p: l.p, x: l.x, y: l.y, sur: l.sur }); return true; } } return false; }); if (ok && bonne()) P = Object.fromEntries(deja.map((id) => [id, [O[id].x, O[id].y, O[id].p.i, nomSur(O[id].sur)]])); }
        tous.forEach((o) => { o.mis = false; o.p = o.sur = null; }); ici().o = { ...P, _: [0, [], deja] };
      }
      if (ici().o) { for (const [id, [x, y0, p, s]] of Object.entries(ici().o)) { const o = O[id]; let y = y0; if (!o || !M.P[p]) continue; o.mis = true; o.p = M.P[p]; o.sur = s ? O[s] || AIR(s) : null; if (o.d.fil && y - o.p.r * CH - o.h < 0) y = o.p.r * CH + o.h + o.d.fil; vue.append(o.el); pose(o, x, y); pend(o); o.el.style.opacity = 1; o.el.style.pointerEvents = "auto"; o.el.style.zIndex = zg(o); } }
      const p0 = (bri && bri.depart && !(ici().o && ici().o._ && ici().o._[0]) && bri.depart()) || (bri && !bri.depart && !(ici().o && ici().o._ && ici().o._[0]) && bri.nus().length && M.P[D.nus.find((i) => bri.nus().includes(M.P[i]))]) || M.P.reduce((a, b) => (b.r > a.r ? b : a));
      pose(Q, p0.c * CW + 230, p0.r * CH + 300); penche(Q, 0); AUTRES.forEach((q, i) => { const p = q.chez || p0; pose(q, p.c * CW + 90 + ((i * 113) % 230), p.r * CH + 240 + ((i * 53) % 110)); });
      { const g = ici().o && ici().o._, pose1 = mis(); pose1.forEach((o) => (o.vu = true)); ouverts = g ? g[0] : pose1.length ? Math.max(...pose1.map((o) => o.c)) + 1 : 0; if (g) g[2].forEach((id) => O[id] && (O[id].vu = true)); else tous.forEach((o) => (o.vu = o.vu || o.c < ouverts - 1)); (g ? g[1] : []).forEach((id) => O[id] && (O[id].ord = ++tourB)); tous.forEach((o) => (o.ord = o.ord || ++tourB)); bas(0); }
      etaient = D.E.map(([k]) => !!ENVIES[k].ok(m)); vu = Math.max(0, etaient.indexOf(false));
      const invite = () => { const mur = bri && bri.debut(), q = D.E[Math.max(0, etaient.indexOf(false))]; q && dire(q[1], 2800, LUI(q[2])); mur || zeni(connait("maison") ? "" : "Touche le <b>carton</b> pour l’ouvrir.", HT + 300); };
      if (ouverts) { entre(p0, 0); compte(true); } else if (FIL && !D.place && ici().porte) { entre(p0, 0); compte(true); zeni(""); setTimeout(() => vit() && invite(), 500); /* la porte est déjà ouverte : on reprend dedans */ } else if (FIL && !D.place) { // on arrive le soir devant la maison éclairée : c'est toi qui ouvres la porte
        loin(0); compte(true); zeni(""); const [dx, dy, dk, dh = dk] = M.seuil, z = "z-index:92";
        const face = dans(M.fermee() + `<div class="abs" style="width:0;height:0">${M.nuit(0.16)}</div>`, "abs rien", "z-index:90"), jour = dans(`<svg width="160" height="250" viewBox="-80 -250 160 250"><path d="M-64 0V-178A64 64 0 0 1 64-178V0Z" fill="#ffe9b4"/></svg>`, "abs rien", `left:${dx - 80 * dk}px;top:${dy - 250 * dh}px;transform-origin:0 0;transform:scale(${dk},${dh});opacity:0;${z}`);
        const halo = dans("", "abs rien porteh", `left:${dx - 420}px;top:${dy - 540}px;width:840px;height:840px;border-radius:50%;background:radial-gradient(circle,rgba(255,226,150,.75),rgba(255,214,130,.24) 42%,transparent 66%);z-index:91`), but = dans("", "abs rien", `left:${dx - 60}px;top:${dy - 200}px;width:120px;height:180px;${z}`); but.dataset.porte = 1; for (const e of [face, jour, halo, but, nageur, ...AUTRES.map((q) => q.el)]) e.classList.add("devant"); vue.classList.toggle("clos", /[te]/.test(M.murs)); // une amphore est plus étroite que ses pièces : rien ne dépasse tant que la porte est fermée
        scene.classList.add("dehors"); nageur.style.zIndex = 95; pose(Q, dx - 210, dy - 60, 1.9); AUTRES.forEach((q, i) => { q.el.style.zIndex = 94; pose(q, dx - 330 - i * 90, dy - 20 - (i % 2) * 70, 1.9); }); const suite = { d: scene.onpointerdown, m: scene.onpointermove, u: scene.onpointerup }; let ok = false;
        setTimeout(() => vit() && !ok && zeni("Te voilà arrivé ! Ouvre la <b>porte</b>.", S.H - 92), passage);
        /* la lumière, la façade qui s'efface, et on avance : une seconde en tout ; un appui pendant ce temps mène tout de suite dedans */
        let dedans = false; const FILMS = [];
        const arrive = (ms) => { if (dedans) return; dedans = true; FILMS.forEach((a) => a.cancel()); vue.classList.remove("clos"); for (const e of [face, jour, halo, but]) e.remove(); nageur.style.zIndex = 60; AUTRES.forEach((q, i) => (q.el.style.zIndex = 59 - i)); { const x = p0.c * CW + 192, y = p0.r * CH + 300; ms ? glisse(Q, x, y, 1, ms + 300, "ease-out") : (Q.an && Q.an.cancel(), pose(Q, x, y)); } scene.classList.remove("dehors"); scene.onpointerdown = suite.d; scene.onpointermove = suite.m; scene.onpointerup = scene.onpointercancel = suite.u; entre(p0, ms); setTimeout(() => vit() && invite(), ms + 150); };
        const ouvrir = async () => {
          if (ok) return arrive(0); ok = true; ici().porte = 1; garde(); zeni(""); toc(170); if (calme) return arrive(0); const f = (e, K, ms) => { e.style.opacity = K.at(-1).opacity; const a = e.animate(K, { duration: ms, easing: "ease-in-out", fill: "both" }); FILMS.push(a); return a.finished.catch(() => {}); };
          halo.style.animation = "none"; f(jour, [{ opacity: 0 }, { opacity: 1 }], 200); f(halo, [{ opacity: 0.8 }, { opacity: 1 }], 200); glisse(Q, dx, dy - 20, 1.2, 380, "ease-in-out"); AUTRES.forEach((q, i) => glisse(q, dx - 30 - i * 24, dy - 20, 1.2, 400 + i * 40, "ease-in-out"));
          await attends(300); if (!vit() || dedans) return; vue.classList.remove("clos"); f(jour, [{ opacity: 1 }, { opacity: 0 }], 240); f(halo, [{ opacity: 1 }, { opacity: 0 }], 240); await f(face, [{ opacity: 1 }, { opacity: 0 }], 240); if (vit()) arrive(480);
        };
        let q = null; scene.onpointerdown = (e) => { q = pt(e); }; scene.onpointermove = (e) => { if (q) { const [x, y] = pt(e); if (Math.hypot(x - q[0], y - q[1]) > 40) ouvrir(); } }; scene.onpointerup = scene.onpointercancel = (e) => { if (q && e.type === "pointerup") ouvrir(); q = null; };
        JEUX.maison.ouvrir = ouvrir;
      } else { loin(0); zeni(""); compte(true); zeni(""); setTimeout(() => { if (!vit()) return; entre(p0, 1100); setTimeout(() => { if (!vit()) return; if (D.place) return zeni("Pose les décors <b>où tu veux</b>, devant ou au fond.", HT + 90, 6000); invite(); }, calme ? 100 : 1200); }, (calme ? 50 : 1100) + passage * 0.8); }
      JEUX.maison.essai = { enBas, pousse, dessus, bas, ouverts: () => ouverts, plie, O, lieu, M, D, m, S, cam, entre, loin, HT, tous, compte, gene, pret, monde, P: () => P0, bri };
    },
  };

  /* le village : les trois dernières maisons, de nuit ; toucher une maison la rouvre */
  function village(neuve) {
    const yv = S.H * 0.52, V = met("", "abs", `width:384px;height:${S.H}px;z-index:80`);
    if (neuve !== null && !passage) V.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900 });
    $("#refaire").style.visibility = "hidden"; $("#nom").textContent = "Le village"; $("#niv").textContent = `${mem.faites.length} maison${mem.faites.length > 1 ? "s" : ""}`;
    V.innerHTML = `<svg class="abs" width="2400" height="${S.H}" style="left:-1000px;overflow:visible"><defs><linearGradient id="vn" x2="0" y2="1"><stop stop-color="#1b4a7c"/><stop offset=".6" stop-color="#2d7298"/><stop offset="1" stop-color="#2a6486"/></linearGradient></defs><rect y="${-S.T}" width="2400" height="${S.H + S.T + S.B}" fill="url(#vn)"/><path d="M0 ${yv - 130}Q500 ${yv - 230} 1050 ${yv - 140}T1500 ${yv - 170}T2400 ${yv - 120}V${S.H + S.B}H0Z" fill="#23597e"/><path d="M0 ${yv - 20}Q700 ${yv - 90} 1120 ${yv - 30}T2400 ${yv - 40}V${S.H + S.B}H0Z" fill="#8d8a86"/><path d="M0 ${yv + 110}Q900 ${yv + 60} 1260 ${yv + 100}T2400 ${yv + 90}V${S.H + S.B}H0Z" fill="#a39a88"/><path d="M0 ${yv + 220}Q900 ${yv + 180} 1300 ${yv + 220}T2400 ${yv + 200}V${S.H + S.B}H0Z" fill="#b3a78f"/></svg>`;
    for (const [n, x, y, w] of [["algues", 26, yv + 30, 58], ["corail", 356, yv + 40, 54], ["immeuble", 480, yv + 20, 150], ["epave", -150, yv + 60, 220]]) V.append(el(img(n), "abs", `width:${w}px;left:${x - w / 2}px;top:${y - w / T[n]}px;filter:brightness(.8) saturate(.9)`));
    const PL = [[108, yv + 70, 0.92], [286, yv + 100, 0.96], [182, Math.min(yv + 250, S.H - 96), 1.05]];
    const GENS = [];
    mem.faites.forEach((f, i) => {
      const D = demenagement(f.n), M = D.M, [x, y, z] = PL[i], k = Math.min(172 / (M.W + M.marge * 1.6), 200 / (M.H + M.haut)) * z;
      const b = el(`<div class="abs" style="transform-origin:0 0;transform:scale(${k})">${M.fermee()}<div class="abs" style="width:0;height:0">${M.nuit(0.22)}</div></div>`, "abs", `left:${x - (M.W * k) / 2}px;top:${y - (M.H + 40) * k}px;width:${M.W * k}px;height:${(M.H + 40) * k}px;cursor:pointer`); b.dataset.maison = i; b.setAttribute("role", "button"); b.setAttribute("aria-label", TR("Rouvrir {m} {x}", { m: TR(M.nom), x: TR(D.h.n) })); V.append(b);
      const w = D.h.i === "hippo" ? 26 : (46 * (LARGE[D.h.i] || 96)) / 96, g = { el: V.appendChild(el(`<div class="flot" style="animation-delay:-${i}s">${img(D.h.i)}</div>`, "pose rien", `width:${w}px;height:${w / T[D.h.i]}px;z-index:5`)), w, h: w / T[D.h.i] };
      $("img", g.el).style.transition = "transform .4s"; pose(g, Math.min(350, x + (M.W * k) / 2 + 14), y - 30); g.x0 = g.x; g.y0 = g.y; GENS.push(g); if (neuve !== null && i === mem.faites.length - 1) { b.dataset.obj = "maison"; g.el.dataset.hote = 1; }
    });
    const s = V.appendChild(el(`<button class="corail">Nouveau déménagement</button>`, "abs", `left:0;top:${S.H - 76}px;width:384px;text-align:center`));
    $("button", s).onclick = () => { if (mem.faites.at(-1).n >= VOYAGE) return JEUX.voyage.reprend("droite"); mem.n = Math.max(mem.n, ...mem.faites.map((f) => f.n).filter((n) => n < VOYAGE)) + 1; mem.o = null; mem.village = 0; garde(); ouvre("maison"); };
    // les habitants se rendent visite, et laissent parfois un cadeau devant la porte
    const moi = partie, vit = () => partie === moi && V.isConnected;
    const cad = V.appendChild(el(`<svg viewBox="0 0 76 76">${bulleSVG(38)}<image href="${IU("coquillage")}" x="17" y="26" width="42" height="26"/></svg>`, "pose", "width:62px;height:62px;opacity:0;pointer-events:none;transition:opacity .5s;cursor:pointer;z-index:6")); cad.dataset.cadeau = 1;
    const C = { el: cad, w: 62, h: 62 }, coeurs = [0, 1, 2].map(() => V.appendChild(el(`<svg viewBox="0 0 24 24">${SIG.coeur}</svg>`, "pose rien", "width:26px;height:26px;opacity:0;z-index:7")));
    const pil = V.appendChild(el(`<svg viewBox="0 0 76 76" width="34" height="34">${bulleSVG(38)}</svg><span>${CAL.bulles()}</span>`, "pilule", "right:14px;top:66px;min-height:40px"));
    // une seule fête, à la toute fin : des bulles montent de la nouvelle maison et tout le monde saute de joie
    const BF = neuve !== null && passage ? Array.from({ length: 16 }, (_, i) => { const w = 18 + (i * 7) % 26; return V.appendChild(el(`<svg viewBox="0 0 76 76">${bulleSVG(38)}</svg>`, "abs rien", `width:${w}px;height:${w}px;opacity:0;z-index:8`)); }) : [];
    const fete = () => {
      const [x, y] = PL[mem.faites.length - 1], b = recolte("maison", 5, 1); $("span", pil).textContent = CAL.bulles();
      BF.forEach((b, i) => { const dx = ((i * 53) % 190) - 95; calme || b.animate([{ transform: `translate(${x + dx * 0.4}px,${y - 30}px)`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${x + dx}px,${y - 260 - (i * 37) % 120}px)`, opacity: 0 }], { duration: 2600 + (i * 131) % 900, delay: i * 90, easing: "ease-out" }); });
      GENS.forEach((g, i) => calme || g.el.firstChild.animate([{ translate: "0 0" }, { translate: "0 -20px" }, { translate: "0 0" }], { duration: 460, delay: 200 + i * 130, iterations: 4, easing: "ease-in-out" }));
      zeni("Bienvenue au <b>village</b> !" + b, S.H - 146, 4200); dit.style.zIndex = 85;
    };
    let P = null, tour = 0;
    const visite = async () => {
      if (!vit()) return; if (GENS.length < 2) return; const i = tour++ % GENS.length, j = (i + 1 + (tour % (GENS.length - 1))) % GENS.length, a = GENS[i], b = GENS[j], cote = b.x > a.x ? -46 : 46;
      $("img", a.el).style.transform = `scaleX(${b.x + cote > a.x ? 1 : -1})`; await glisse(a, b.x + cote, b.y - 6, 1, 3200, "ease-in-out"); if (!vit()) return;
      $("img", a.el).style.transform = `scaleX(${cote < 0 ? 1 : -1})`; coeurs.forEach((c, k) => { c.style.transform = `translate(${(a.x + b.x) / 2 - 13 + (k - 1) * 18}px,${b.y - 60}px)`; calme || c.animate([{ opacity: 0, translate: "0 12px" }, { opacity: 1, offset: 0.3 }, { opacity: 0, translate: "0 -40px" }], { duration: 1600, delay: k * 220 }); });
      await attends(1900); if (!vit()) return;
      if (!P && tour % 2 && CAL.cadeau()) { P = b; pose(C, b.x + 34, b.y + 58); cad.style.opacity = 1; cad.style.pointerEvents = "auto"; }
      $("img", a.el).style.transform = `scaleX(${a.x0 > a.x ? 1 : -1})`; await glisse(a, a.x0, a.y0, 1, 3000, "ease-in-out"); await attends(1800); visite();
    };
    setTimeout(visite, 1600 + (neuve !== null ? 3600 : 0));
    scene.onpointermove = null; scene.onpointerup = null; scene.onpointerdown = (e) => {
      if (e.target.closest("button")) return;
      if (e.target.closest("[data-cadeau]") && P) { P = null; cad.style.opacity = 0; cad.style.pointerEvents = "none"; CAL.cadeau(1); $("span", pil).textContent = CAL.bulles(); zeni("Un cadeau de voisin : <b>+1 bulle</b>.", S.H - 150, 2200); dit.style.zIndex = 85; return; }
      const b = e.target.closest("[data-maison]"); if (!b) return; const f = mem.faites[+b.dataset.maison]; mem.n = f.n; mem.o = f.o; mem.village = 0; garde(); FIL = null; ouvre("maison"); };
    if (neuve === null) zeni("Touche une <b>maison</b> pour y retourner.", S.H - 150, 4000), dit.style.zIndex = 85;
    else if (passage) setTimeout(() => { if (vit()) fete(); }, passage + 400);
  }
}
