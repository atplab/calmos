// Les bernard-l'ermite : la boutique de coquilles (aussi l'escale des déménagements), et la file, à l'essai. Jamais d'impasse, jamais de temps compté.
/* le bernard : pinces, pattes et yeux ; (0,0) = le milieu de l'ouverture. mou = le corps tout nu, hors de sa coquille */
const crabeDe = (c, d, k) => { const patte = (x, a) => `<path d="M${x} 6q${a} 5 ${a * 1.300} 14" stroke="${d}" stroke-width="4.600" fill="none" stroke-linecap="round"/>`; return `<g transform="scale(${k})"><g class="mou"><path d="M-4-8C-22-20-40-12-36 2C-33 11-22 8-24 1M-36 2C-36 14-14 16-2 8Z" fill="#f7cdbb"/><path d="M-22-10q-5 8 0 18M-12-12q-4 10 0 21" stroke="#e3a893" stroke-width="2" fill="none"/></g>${patte(-8, -7)}${patte(-2, -3)}${patte(6, 4)}${vol("M-13-4C-13-15 15-15 16-3C17 9-12 11-13-4Z", c, [-13, -14, 30, 24])}<path d="M-3-10L-5-23M7-10L9-24" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="-5" cy="-26" r="6" fill="#fff"/><circle cx="9" cy="-27" r="6" fill="#fff"/><g class="yeux"><circle cx="-4" cy="-25.500" r="3.200" fill="#17324c"/><circle cx="10" cy="-26.500" r="3.200" fill="#17324c"/><circle cx="-5" cy="-27" r="1.100" fill="#fff"/><circle cx="9" cy="-28" r="1.100" fill="#fff"/></g><path class="bouche" d="M0-2q4 4 8 0" stroke="#5c2a24" stroke-width="2" fill="none" stroke-linecap="round"/><g class="pince"><path d="M14 2q8 0 11-5" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>${vol("M20-6C16-18 28-26 35-19C31-18 29-15 30-12C33-15 38-15 40-11C40-2 26 3 20-6Z", c, [16, -26, 24, 28])}</g><path d="M-12 3q-7 1-8 7" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-20" cy="12" rx="6" ry="4.600" fill="${c}"/></g>`; };
/* nos coquilles : une forme, une couleur, un motif. L'ouverture est toujours au même endroit (.74, .73) */
const COUL = { corail: ["#f0988a", "#c4604f"], lagon: ["#7cc3c6", "#3f8794"], miel: ["#f2cb7c", "#b9803a"], lilas: ["#bda6da", "#7d63a5"], brun: ["#b0927a", "#6e5442"] };
const coquille = (forme, coul, motif) => {
  const [c, f] = COUL[coul], id = "q" + ++nid, creme = "#fff3dc", tr = (d, k, w, o = 1) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`, et = (x, y, r) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - 1.57, q = i % 2 ? r * 0.48 : r; return (i ? "L" : "M") + (x + Math.cos(a) * q).toFixed(1) + " " + (y + Math.sin(a) * q).toFixed(1); }).join("")}Z" fill="${creme}" stroke="${creme}" stroke-width="4" stroke-linejoin="round"/>`;
  const ronde = forme === "ronde", corps = ronde ? "M124 8C52 2 4 56 4 126C4 198 56 238 130 238C196 238 240 192 238 124C236 50 188 12 124 8Z" : "M104 4Q118 0 124 14L142 50Q156 50 162 62L180 104Q204 106 212 122Q238 154 236 186Q232 224 200 238H40Q6 224 4 184Q4 150 26 122Q32 106 50 102L66 62Q70 50 84 48L96 14Q98 6 104 4Z";
  const P = ronde ? [[52, 66], [112, 34], [178, 58], [34, 136], [66, 196], [212, 112]] : [[104, 34], [78, 82], [136, 84], [44, 140], [102, 146], [168, 134], [36, 200], [92, 208]];
  const M = { pois: P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${creme}"/>`).join(""), etoiles: P.map(([x, y]) => et(x, y, 21)).join(""), rayures: (ronde ? ["M96 100L60 -10", "M124 96L172 -10", "M136 116L250 60", "M74 106L-10 56", "M68 128L-10 150", "M78 146L30 250", "M106 152L104 250"] : ["M30 250L104 10", "M-20 220L84 20", "M80 250L112 20", "M132 250L122 20", "M190 250L132 20", "M260 210L140 30"]).map((d) => tr(d, f, 15, 0.8)).join(""), uni: "" }[motif];
  const fil = ronde ? tr("M106 126C94 118 80 130 84 144C90 164 122 160 130 134C136 100 104 78 76 88C40 100 32 150 56 184", f, 9, motif === "rayures" ? 1 : 0.75) : tr("M70 58Q104 74 156 58M36 112Q104 136 196 112", f, 8, 0.75) + tr("M12 160Q60 180 116 182", f, 6, 0.35);
  return `<svg viewBox="0 0 240 240"><clipPath id="${id}"><path d="${corps}"/></clipPath><path d="${corps}" fill="${c}"/><g clip-path="url(#${id})">${ronde && motif === "rayures" ? `${M}<circle cx="106" cy="124" r="34" fill="${c}"/>` : M}${fil}<path d="M150 0Q158 120 50 240H240V0Z" fill="#17324c" opacity=".1"/><path d="M212 0Q220 150 120 240H240V0Z" fill="#17324c" opacity=".12"/><path d="M0 108L104 0H138L0 154Z" fill="#fff" opacity=".22"/></g><g transform="translate(178 178) rotate(-12)"><ellipse rx="56" ry="54" fill="#fbeedb"/><ellipse cx="3" cy="2" rx="42" ry="40" fill="#5b4a54"/><ellipse cx="6" cy="4" rx="29" ry="28" fill="#33262e"/></g></svg>`;
};
{
  const OX = 0.74, OY = 0.73, PEAU = { corail: ["#f0805f", "#c85a45"], lagon: ["#4fa6b8", "#357f93"], miel: ["#e0a63f", "#b67f2c"], lilas: ["#a586c4", "#7d5fa0"] }, CO = Object.keys(PEAU), MO = ["pois", "rayures", "etoiles", "uni"], FO = ["ronde", "tour"];
  const BOUCHE = { ravi: "M-2-3q6 8 12 0", triste: "M0 1q4-5 8 0", neutre: "M0-1h8" };
  const crabe = (peau, w) => `<svg style="overflow:visible;position:absolute;left:0;top:0;width:1px;height:1px">${crabeDe(...PEAU[peau], w * 0.0122)}</svg>`, visage = (e, v) => $(".bouche", e).setAttribute("d", BOUCHE[v]);
  const decor = (n) => { const w = Math.max(1152, S.W + 20, (1152 * (S.H + S.T)) / 856); const [u, p] = MUR("fond-" + n); met(`<img alt="" draggable="false" src="${u}" style="position:absolute;top:0;height:100%;${p}">`, "abs rien", `height:${(w * 1892) / 2534}px;width:${w}px;left:${192 - w / 2}px;top:${S.H - (w * 860) / 1152}px`); };
  const coeurs = (x, y, n = 3, g = "coeur") => { if (calme) return; for (let i = 0; i < n; i++) { const e = met(`<svg viewBox="0 0 24 24">${JEUX.signes[g]}</svg>`, "abs rien", `width:28px;height:28px;left:${x - 14 + (i - (n - 1) / 2) * 24}px;top:${y - 14}px;z-index:80;opacity:0`); e.animate([{ opacity: 0, translate: "0 8px" }, { opacity: 1, offset: 0.25 }, { opacity: 0, translate: "0 -64px" }], { duration: 1200, delay: i * 90 }).finished.then(() => e.remove()).catch(() => {}); } };
  const mele = (r, L) => L.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const hop = (e, n = 1) => calme || e.animate([{ translate: "0 0", scale: "1 1" }, { translate: "0 -16px", scale: ".96 1.05" }, { translate: "0 0", scale: "1.06 .92" }, { translate: "0 0", scale: "1 1" }], { duration: 460, iterations: n });
  const oscille = (e) => calme || e.animate([0, -7, 7, -5, 3, 0].map((a) => ({ rotate: a + "deg" })), { duration: 520 });

  /* ---------- 1. la file : la grande coquille est pour le plus gros, et chacun prend celle de celui d'avant ---------- */
  const NIV = [
    { n: 3, nom: "La file", dit: "Mets-les en file, <b>du plus gros au plus petit</b>." },
    { n: 4, nom: "Quatre" },
    { n: 5, nom: "Cinq" },
    { n: 5, nom: "En retard", tard: 1 },
    { n: 5, nom: "Presque pareils", proche: 1, dit: "Certains se ressemblent. Mets-les <b>côte à côte</b> pour comparer." },
    { n: 5, nom: "Le timide", timide: 1, dit: "Il en manque un. <b>Quelqu’un se cache…</b>" },
    { n: 6, nom: "Deux couleurs", deux: 1, dit: "Deux files : chacun va avec <b>sa couleur</b>." },
    { n: 5, nom: "Une de trop", trop: 1, dit: "Une des deux grandes coquilles est <b>trop petite</b>. Choisis la bonne." },
  ];
  const TAILLES = { 3: [102, 76, 54], 4: [104, 84, 66, 48], 5: [106, 88, 72, 57, 44] }, PROCHES = [[106, 95, 76, 67, 46], [102, 86, 77, 60, 52]];
  let nf = 0;
  const niveauF = (n) => { if (n < NIV.length) return NIV[n]; const ef = elan(n + 7); return { ...[{ tard: 1 }, { proche: 1 }, { timide: 1 }, { deux: 1 }, { trop: 1 }][n % 5], n: n % 5 === 3 || (ef > 1.5 && n % 5 < 2) ? 6 : 5, proche: n % 5 === 1 || ef > 1.1 }; };
  JEUX.file = {
    nom: "La file des coquilles", niv: () => "Niveau " + (nf + 1), va: (n) => (nf = n ?? (JEUX.memoire().niv || {}).file ?? 0), fond: () => eau(["#4ea9bb", "#ecd2a0", "#dcb983"], ["#000", "#000"]),
    jouer() {
      const moi = partie, vit = () => partie === moi, Z = niveauF(nf), r = hasard(nf * 733 + 19); decor("plage");
      const bas0 = S.H - 432, YA = Math.max(258, bas0), YB = YA + (Z.deux ? 134 : 118), W1 = YB + Math.min(132, (S.H - YB) * 0.46), W2 = S.H - 26;
      /* les places : un seul chemin qui serpente depuis la grande coquille ; ou deux files droites */
      const rang = Z.deux ? [[[56, YA], [156, YA], [244, YA], [324, YA]], [[56, YB], [156, YB], [244, YB], [324, YB]]] : [[[66, YA], [190, YA], [308, YA], [300, YB], [204, YB], [120, YB]].slice(0, Z.n + 1)];
      const T5 = Z.deux ? [[80, 62, 46], [76, 60, 48]] : [Z.proche ? PROCHES[nf % 2] : TAILLES[Z.n]], motifs = mele(r, [...MO, ...MO]), couls = mele(r, CO), formes = mele(r, FO);
      met(`<svg width="384" height="${S.H}" style="overflow:visible">${rang.map((R) => { let s = ""; for (let i = R.length - 1; i > 0; i--) { const [x, y] = R[i], [X, Y] = R[i - 1], L = Math.hypot(X - x, Y - y), n = Math.floor(L / 13); for (let j = 1; j < n; j++) { const t = j / n, o = j % 2 ? 4 : -4; s += `<ellipse cx="${x + (X - x) * t - ((Y - y) / L) * o}" cy="${y - 8 + (Y - y) * t + ((X - x) / L) * o}" rx="4.200" ry="2.800" fill="#966c3e" opacity=".34"/>`; } } return s + R.map(([x, y], i) => `<ellipse cx="${x}" cy="${y - 5}" rx="${i ? 38 : Z.deux ? 48 : 56}" ry="${i ? 11 : 15}" fill="#9a7040" opacity=".3"/>`).join(""); }).join("")}</svg>`, "abs rien");
      const vise = met('<svg viewBox="0 0 100 40"><ellipse cx="50" cy="20" rx="46" ry="16" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width="4" stroke-dasharray="9 7"/></svg>', "abs rien", "width:96px;height:38px;opacity:0;transition:opacity .2s;z-index:3"), montreVise = (p) => { vise.style.opacity = p ? 1 : 0; if (p) vise.style.transform = `translate(${p[0] - 48}px,${p[1] - 25}px)`; };
      const etre = (w, coul, motif, peau, forme) => { const e = met(`<div class="corps"><div class="abs coq" style="width:${w}px;height:${w}px">${coquille(forme, coul, motif)}</div>${peau ? `<div class="abs cra" style="left:${w * OX}px;top:${w * OY}px;width:0;height:0"><div class="bouge" style="animation-delay:-${(w % 7) * 0.6}s">${crabe(peau, w)}</div></div>` : ""}</div>`, "pose", `width:${w}px;height:${w}px;cursor:grab;touch-action:none;z-index:10`); if (peau) $(".mou", e).style.display = "none"; return { el: e, w, h: w, peau, coul, vide: !peau }; };
      const file = rang.map(() => []), tete = rang.map(() => null), O = [], V = [];
      T5.forEach((L, f) => L.forEach((w, i) => { const c = Z.deux ? ["corail", "lagon"][f] : couls[(i + f) % 4]; O.push(Object.assign(etre(w, c, motifs[i + f], c, formes[Z.deux ? f : 0]), { f, i })); }));
      const C0 = Z.deux ? 96 : 120; rang.forEach((R, f) => { const o = etre(C0, Z.deux ? ["corail", "lagon"][f] : couls[3], motifs[5 + f], null, formes[Z.deux ? f : 0]); V.push(o); if (!Z.trop) tete[f] = o; });
      if (Z.trop) V.push(etre(92, couls[2], motifs[6], null, formes[0]));
      /* où chacun attend, en bas : mêlés, jamais déjà dans l'ordre */
      const melO = (() => { for (let g = 0; ; g++) { const L = mele(r, O); if (L.some((o, i) => o !== O[i]) && (L[0].w < Math.max(...O.map((q) => q.w)) || g > 9)) return L; } })(), LIEUX = Z.trop ? [[64, W1], [192, W1 + 10], [318, W1], [166, W2], [240, W2]] : O.length > 5 ? [[66, W1], [192, W1 + 10], [318, W1], [66, W2], [192, W2 - 6], [318, W2]] : O.length > 3 ? [[66, W1], [192, W1 + 12], [318, W1], [126, W2], [262, W2]] : [[72, W1 + 40], [194, W1 + 70], [314, W1 + 40]];
      if (Z.trop) { const [a, b] = nf % 2 ? [66, 332] : [318, 58]; V[0].qx = a; V[1].qx = b; V[0].qy = V[1].qy = W2; if (nf % 2 === 0) LIEUX[3][0] -= 16; const petits = [...melO].sort((p, q) => p.w - q.w).slice(0, 2); melO.sort((p, q) => petits.includes(p) - petits.includes(q)); }
      melO.forEach((o, i) => ([o.qx, o.qy] = LIEUX[i]));
      const tard = Z.tard ? melO.find((o) => o.i === 2 || o.i === 1) : null, timide = Z.timide ? melO.find((o) => o.i === 3) : null; if (tard) tard.loin = 1;
      let roche = null; if (timide) { timide.cache = 1; [timide.qx, timide.qy] = [286, W2 - 48]; const autre = melO.filter((o) => o !== timide); autre.forEach((o, i) => ([o.qx, o.qy] = [[66, W1], [192, W1 + 12], [318, W1 - 6], [112, W2]][i])); roche = met(img("rocher"), "pose", `width:150px;height:${150 / T.rocher}px;z-index:14;cursor:pointer`); roche.style.transform = `translate(${300 - 82}px,${W2 + 8 - 150 / T.rocher}px)`; $(".corps", timide.el).style.rotate = "0deg"; }
      const ou = (f, i) => rang[f][i], range = (ms = 300, trou = null) => file.forEach((L, f) => L.forEach((o, i) => { const [x, y] = ou(f, i + 1 + (trou && trou[0] === f && i >= trou[1] ? 1 : 0)); if (o.x !== x || o.y !== y || o.k !== 1) glisse(o, x, y, 1, ms); o.el.style.zIndex = 10; }));
      O.forEach((o) => pose(o, o.loin ? 470 : o.qx, o.loin ? YB : o.cache ? o.qy - 16 : o.qy)); V.forEach((o, f) => { if (Z.trop) return pose(o, o.qx, o.qy); pose(o, ...ou(f, 0)); if (!calme) { pose(o, 192 + (f ? 60 : -40), 70, 0.5); setTimeout(() => vit() && glisse(o, ...ou(f, 0), 1, 1500, "cubic-bezier(.3,.6,.3,1)").then(() => vit() && toc(180)), 250 + f * 300); } });
      let P0 = null, fini = false; const placés = () => file.reduce((t, L) => t + L.length, 0), presents = () => O.filter((o) => !o.loin && !o.cache);
      const yz = 64, juste = (f) => { const L = file[f]; if (tete[f] && L[0] && tete[f].w <= L[0].w) return 0; for (let i = 1; i < L.length; i++) if (L[i].w > L[i - 1].w) return i; return -1; };
      /* un bon coup : le premier qui n'est pas à sa place, et le rond où il va */
      const montre = () => {
        if (P0 || fini || !vit()) return false; zeni("");
        if (timide && timide.cache) { calme || roche.animate([0, -4, 4, -3, 0].map((d) => ({ translate: d + "px 0" })), { duration: 500, composite: "add" }); return zeni("Regarde derrière le <b>rocher</b>.", yz, 4500); }
        if (Z.trop && tete[0] !== V[0]) { secoue(V[0]); montreVise(ou(0, 0)); setTimeout(() => P0 || montreVise(null), 4200); return zeni("<b>Celle qui bouge</b> va tout devant.", yz, 4200); }
        for (let f = 0; f < file.length; f++) { const but = presents().filter((o) => o.f === f).sort((a, b) => b.w - a.w), i = but.findIndex((o, k) => file[f][k] !== o); if (i < 0) continue; secoue(but[i]); montreVise(ou(f, i + 1)); setTimeout(() => P0 || montreVise(null), 4200); return zeni("<b>Celui qui bouge</b> va dans le rond blanc.", yz, 4200); }
      };
      const guet = veille(montre, nf > 9 ? 50000 : 24000);
      const verifie = async () => {
        if (placés() < presents().length || !tete.every(Boolean)) return; if (timide && timide.cache) return void zeni("Il en manque un. <b>Quelqu’un se cache…</b>", yz, 4000);
        const m = file.map((_, f) => juste(f)), f = m.findIndex((x) => x >= 0);
        if (f >= 0) { // celui-là essaie celle d'avant : elle est trop petite pour lui
          const i = m[f], o = file[f][i], [x, y] = [o.x, o.y], [X, Y] = i ? [file[f][i - 1].x, file[f][i - 1].y] : [tete[f].x, tete[f].y]; visage(o.el, "triste"); guet.rate(3); fini = true;
          await glisse(o, x + (X - x) * 0.32, y + (Y - y) * 0.32, 1, 260); if (!vit()) return; oscille($(".corps", o.el)); secoue(i ? file[f][i - 1] : tete[f]); toc(60); await attends(420); if (!vit()) return; fini = false; if (!P0) glisse(o, x, y, 1, 260); setTimeout(() => vit() && visage(o.el, "neutre"), 1200); return zeni("Celle de devant est <b>trop petite</b> pour lui.", yz, 3600);
        }
        if (tard && tard.loin) { tard.loin = 0; guet.va(); fini = true; await attends(350); if (!vit()) return; zeni("« Attendez-moi ! » Fais-lui une <b>petite place</b>.", yz, 6000); await glisse(tard, tard.qx = 192, tard.qy = W2 - 30, 1, 1500, "ease-in-out"); if (!vit()) return; fini = false; hop($(".corps", tard.el)); return; }
        cascade();
      };
      const cascade = async () => {
        fini = true; zeni(""); await attends(350); const pas = [];
        file.forEach((L, f) => L.forEach((o, i) => pas.push((async () => {
          await attends(i * 420 + f * 210); if (!vit()) return; const D = i ? L[i - 1] : tete[f], q = $(".cra", o.el), k = Math.min(1.35, D.w / o.w) * 0.94;
          const c = { el: met(crabe(o.peau, o.w), "pose rien", "width:0;height:0;z-index:40"), w: 0, h: 0 }; q.remove(); secoue(o); pose(c, o.x + (OX - 0.5) * o.w, o.y - (1 - OY) * o.w); const x = D.x + (OX - 0.5) * D.w, y = D.y - (1 - OY) * D.w; $("svg", c.el).style.scale = x < c.x ? "-1 1" : "1 1";
          calme || $("svg", c.el).animate([{ translate: "0 0" }, { translate: "0 -6px" }, { translate: "0 0" }], { duration: 170, iterations: 4 });
          await glisse(c, x, y, k, 620, "cubic-bezier(.4,.1,.5,1)"); if (!vit()) return; $("svg", c.el).style.scale = "1 1"; $(".mou", c.el).style.display = "none"; visage(c.el, "ravi"); toc(D.w * 1.6); hop($(".corps", D.el)); hop($("svg", c.el)); coeurs(D.x, D.y - D.w * 0.8, 2); (o.neuf = c);
        })())));
        await Promise.all(pas); if (!vit()) return; await attends(500);
        file.forEach((L) => { const d = L.at(-1); glisse(d, d.x < 192 ? -70 : 454, d.y - 20, 0.9, 1700, "ease-in").then(() => vit() && (d.el.style.opacity = 0)); }); // la plus petite reste libre : la mer la remporte
        O.forEach((o, i) => setTimeout(() => vit() && o.neuf && hop($("svg", o.neuf.el), 2), i * 90)); await attends(1500); if (!vit()) return;
        const N = (JEUX.memoire().niv = JEUX.memoire().niv || {}), neuf = nf >= (N.file || 0); if (neuf) N.file = nf + 1; const b = recolte("file", neuf ? 5 : 1, neuf); CAL.temps("file"); JEUX.garde(); victoire("Bien au chaud !", "Chacun a une coquille plus grande." + b, "Niveau suivant", () => { nf++; ouvre("file"); }, "Un autre jeu", ferme);
      };
      const prends = (x, y) => proche([...presents(), ...(Z.trop ? V : [])], x, y, 26);
      const cible = (o, x, y) => { // la place visée : le rang le plus proche dans la file, ou la tête pour une coquille vide
        if (y > YB + 44) return null; if (o.vide) return [0, -1];
        let bon = null, d0 = 1e9; rang.forEach((R, f) => { for (let i = 1; i <= Math.min(file[f].length + 1, R.length - 1); i++) { const d = Math.hypot(R[i][0] - x, (R[i][1] - 30 - y) * 1.2); if (d < d0) (d0 = d), (bon = [f, i - 1]); } }); return bon;
      };
      scene.onpointerdown = (e) => {
        if (P0 || fini || e.target.closest("button")) return; const [x, y] = pt(e);
        if (timide && timide.cache && Math.abs(x - 300) < 84 && y > W2 - 120) { timide.cache = 0; zeni("« Oh ! Tu m’as trouvé. »", yz, 2200); guet.va(); timide.el.style.zIndex = 16; timide.qx = 216; timide.qy = W2; glisse(timide, 216, W2, 1, 620).then(() => vit() && hop($(".corps", timide.el))); coeurs(290, W2 - 90, 2, "etoile"); return; }
        const o = prends(x, y); if (!o) return; zeni(""); montreVise(null); scene.setPointerCapture(e.pointerId); file.forEach((L) => L.includes(o) && L.splice(L.indexOf(o), 1)); if (o.vide) { const i = tete.indexOf(o); if (i >= 0) tete[i] = null; }
        P0 = { o, id: e.pointerId, dx: (o.x - x) * 0.6, dy: auDessus(e, Math.min(o.h * 0.5, 40)), bal: tangue(o), x, y }; o.el.style.zIndex = 60; if (estSouris(e)) [P0.dx, P0.dy] = prends1(o, x, y, 1.06); else glisse(o, x + P0.dx, y + P0.dy, 1.06, 130);
      };
      scene.onpointermove = (e) => {
        if (!P0 || e.pointerId !== P0.id) return; const { o } = P0, [x, y] = pt(e); o.an && o.an.cancel(); pose(o, x + P0.dx, y + P0.dy, 1.06); P0.bal.suit(x); const c = cible(o, o.x, o.y - o.h * 0.4), cle = c ? c.join() : ""; if (cle === P0.cle) return; P0.cle = cle; P0.c = c;
        if (c && o.f !== undefined && c[0] !== o.f && Z.deux) return montreVise(null), range(240); montreVise(c && ou(c[0], c[1] + 1)); if (!o.vide) range(240, c);
      };
      scene.onpointerup = scene.onpointercancel = (e) => {
        if (!P0 || e.pointerId !== P0.id) return; const { o, bal } = P0; if (e.type === "pointerup") scene.onpointermove(e); const c = e.type === "pointerup" ? P0.c : null; P0 = null; bal.fin(); montreVise(null); o.el.style.zIndex = 10;
        const maison = () => { range(); glisse(o, o.qx, o.qy, 1, 420); };
        if (!c) return maison(); if (Z.deux && c[0] !== o.f) { oscille($(".corps", o.el)); zeni("Chacun va avec <b>sa couleur</b>.", yz, 2600); return maison(); }
        if (o.vide) { const a = tete[0]; if (a && a !== o) glisse(a, a.qx, a.qy, 1, 420); tete[0] = o; glisse(o, ...ou(0, 0), 1, 260).then(() => vit() && toc(160)); } else { file[c[0]].splice(c[1], 0, o); range(260); setTimeout(() => vit() && toc(o.w), 200); }
        guet.va(); setTimeout(() => vit() && !P0 && !fini && verifie(), 480);
      };
      if (Z.dit) setTimeout(() => vit() && zeni(Z.dit, yz, nf ? 7000 : 0), 500); else if (nf >= NIV.length) zeni("");
      /* la fenêtre change de taille (PC) : chacun garde sa place */
      JEUX.file.garde1 = () => ({ n: nf, f: file.map((L) => L.map((o) => O.indexOf(o))), t: tete.map((o) => V.indexOf(o)), c: !!(timide && !timide.cache), l: !!(tard && !tard.loin) });
      JEUX.file.remet1 = (g) => {
        if (g.n !== nf || !vit()) return; if (g.c) (timide.cache = 0), (timide.qx = 216), (timide.qy = W2), (timide.el.style.zIndex = 16), pose(timide, 216, W2); if (g.l) (tard.loin = 0), (tard.qx = 192), (tard.qy = W2 - 30), pose(tard, 192, W2 - 30);
        g.f.forEach((L, f) => file[f].splice(0, 9, ...L.map((i) => O[i]))); if (Z.trop) g.t.forEach((i, f) => { tete[f] = V[i] || null; tete[f] && pose(tete[f], ...ou(f, 0)); }); range(0);
      };
      JEUX.file.essai = { Z, O, V, file, tete, rang, montre, timide, W2, fini: () => fini };
    },
  };

  /* ---------- 2. la boutique : plusieurs clients à la fois, et tous doivent être contents en même temps.
     Une coquille peut plaire à plusieurs ; on échange autant qu'on veut, rien ne se perd ---------- */
  /* k clients, s coquilles, a : ce qu'ils peuvent aimer, rel : les envies entre clients, nr : combien, pot : une coquille à repeindre */
  const NIB = [
    { nom: "Deux clients", k: 2, s: 3, a: ["coul"], pal: 0, sur: 1, dit: "Donne à chacun <b>la coquille qu’il aime</b>." },
    { nom: "Couleur et motif", k: 2, s: 4, a: ["coul", "motif"], pal: 0, sur: 1 },
    { nom: "Trois clients", k: 3, s: 4, a: ["coul", "motif"], pal: 0 },
    { nom: "On échange", k: 3, s: 4, a: ["coul", "motif"], pal: 1, dit: "Une coquille peut plaire à plusieurs. Il faut que <b>tous soient contents</b>." },
    { nom: "La forme", k: 3, s: 5, a: ["coul", "motif", "forme"], pal: 1 },
    { nom: "Même motif", k: 3, s: 4, a: ["coul", "forme"], rel: ["meme"], nr: 1, pal: 0 },
    { nom: "Comme mon ami", k: 3, s: 5, a: ["coul", "forme"], rel: ["meme"], nr: 1, pal: 1 },
    { nom: "Quatre clients", k: 4, s: 5, a: ["coul", "motif"], pal: 0 },
    { nom: "Tout le monde", k: 4, s: 5, a: ["coul", "motif"], pal: 1 },
    { nom: "Autre couleur", k: 3, s: 4, a: ["motif", "coul"], rel: ["autre"], nr: 1, pal: 0 },
    { nom: "Quatre amis", k: 4, s: 5, a: ["coul", "motif"], rel: ["autre"], nr: 1, pal: 1 },
    { nom: "Plus grande", k: 3, s: 4, a: ["coul", "motif"], rel: ["grande"], nr: 1, tailles: 1, pal: 0 },
    { nom: "Question de taille", k: 4, s: 5, a: ["coul", "motif"], rel: ["grande"], nr: 2, tailles: 1, pal: 2 },
    { nom: "Le pot de peinture", k: 3, s: 4, a: ["coul", "motif"], pot: 1, pal: 0 },
    { nom: "Peinture à quatre", k: 4, s: 5, a: ["coul", "motif"], pot: 1, pal: 1 },
  ];
  /* la suite : une seule de ces idées par niveau ; surtout du normal, un niveau un peu plus corsé sur cinq, et le suivant facile */
  const niveauB = (n, ef) => { if (n < NIB.length) return NIB[n]; const q = ["meme", "pot", "autre", ef > 0.8 ? "autre" : "", "grande", "meme", ef > 0.8 ? "pot" : ""][n % 7], dur = ef > 1.5; return { k: ef > 0.55 ? 4 : 3, s: ef > 0.55 ? (dur && q !== "pot" ? 6 : 5) : 4, a: ["coul", "motif", ...(q === "" || dur ? ["forme"] : [])], rel: q && q !== "pot" ? (dur && q !== "grande" ? ["meme", "autre"] : [q]) : null, nr: ef > 0.9 ? 2 : 1, tailles: q === "grande", pot: q === "pot", pal: ef > 0.55 ? 1 : 0 }; };
  /* une envie [quoi, valeur] ou [relation, ami] ; o la coquille du client, m celle de l'ami */
  const plait = ([g, v], o, A) => { if (!o) return false; if (g === "meme" || g === "autre" || g === "grande") { const m = A[v]; return !!m && m !== o && (g === "meme" ? m.motif === o.motif : g === "autre" ? m.coul !== o.coul : o.t > m.t); } return o[g] === v; };
  const REL = ["meme", "autre", "grande"], teint = (S, p, c) => S.map((o, i) => (i === p ? { ...o, coul: c } : o));
  /* tous les arrangements qui contentent tout le monde : [qui a quoi], et la coquille repeinte (-1 : aucune) */
  const arrange = (Z, max = 1e9) => {
    const R = [], k = Z.G.length, un = (S, p) => { const A = [], pris = [], pose = (i) => { if (R.length >= max) return; if (i === k) { if (p >= 0 && !pris[p]) return; const B = A.map((x) => S[x]); if (Z.G.every((g, j) => g.every((e) => plait(e, B[j], B)))) R.push({ A: A.slice(), p }); return; } for (let x = 0; x < S.length; x++) { if (pris[x] || !Z.G[i].every((e) => REL.includes(e[0]) || plait(e, S[x], []))) continue; pris[x] = 1; A[i] = x; pose(i + 1); pris[x] = 0; } }; pose(0); };
    un(Z.S, -1); if (Z.pot) Z.S.forEach((o, p) => o.coul !== Z.pot && un(teint(Z.S, p, Z.pot), p)); return R;
  };
  /* un joueur qui donne à chacun la première coquille qui lui va, sans regarder les autres : combien de fois ça suffit, et combien il en reste à changer */
  const etourdi = (Z, R, r, N = 120) => {
    let ok = 0, reste = 0; for (let e = 0; e < N; e++) {
      const p = Z.pot ? mele(r, [...Z.S.keys()].filter((i) => Z.S[i].coul !== Z.pot))[0] : -1, S = p >= 0 ? teint(Z.S, p, Z.pot) : Z.S, A = Z.G.map(() => null), n = Z.G.map(() => -1), pris = [];
      for (const i of mele(r, [...Z.G.keys()])) { const x = mele(r, [...S.keys()]).find((x) => !pris[x] && Z.G[i].every((q) => (REL.includes(q[0]) && !A[q[1]]) || plait(q, S[x], A))); if (x !== undefined) (pris[x] = 1), (A[i] = S[x]), (n[i] = x); }
      const d = Math.min(...R.map((q) => q.A.filter((x, i) => x !== n[i]).length + (Z.pot && q.p !== p ? 1 : 0))); ok += d === 0; reste += d;
    } return { suffit: ok / N, reste: reste / N };
  };
  /* ef : combien il faut réfléchir (elan, commun.js). but : la part des étourdis qui réussissent ; rmax : combien de coquilles il leur reste à changer, au plus */
  const memoB = {};
  const creeB = (n, ef = elan(n)) => {
    const cle = n + "-" + ef.toFixed(2); if (memoB[cle]) return memoB[cle]; const Q = niveauB(n, ef), but = Q.sur ? 1 : Math.min(0.7, 0.14 / Math.max(0.2, ef) ** 1.3), lo = Q.sur ? 0.5 : but * 0.35, hi = Q.sur ? 1 : but * 1.5 + 0.04, rmax = ef < 0.3 ? 1.1 : 3.4, maxS = 6, N = ef > 0.8 ? 150 : 60; let best = null;
    for (let g = 0; g < 1400; g++) {
      if (g > 500 && best && best.note < 0.4) break;
      const r = hasard(n * 7411 + g * 113 + 29), un = (L) => L[Math.floor(r() * L.length)], S = [], cs = mele(r, CO).slice(0, Q.k > 3 || Q.s > 4 ? 4 : 3), ms = mele(r, MO).slice(0, 3);
      for (let e = 0; e < 60 && S.length < Q.s; e++) { const o = { coul: un(cs), motif: Q.a.includes("motif") || Q.rel ? un(ms) : MO[S.length], forme: un(FO), t: Q.tailles ? Math.floor(r() * 3) : 1 }; if (!S.some((p) => p.coul === o.coul && p.motif === o.motif)) S.push(o); } if (S.length < Q.s) continue;
      const pot = Q.pot ? un(CO) : null, L = mele(r, [...S.keys()]).slice(0, Q.k), p = pot ? L[Math.floor(r() * Q.k)] : -1; if (pot && S[p].coul === pot) continue; const V = pot ? teint(S, p, pot) : S, H = L.map((x) => V[x]), G = H.map(() => []);
      if (Q.rel) { const P = []; H.forEach((o, i) => H.forEach((m, j) => { if (i !== j) for (const t of Q.rel) if (plait([t, j], o, H)) P.push([i, t, j]); })); const vus = new Set(); let c = 0; for (const [i, t, j] of mele(r, P)) { if (c >= Q.nr) break; if (G[i].length || vus.has(t + Math.min(i, j) + Math.max(i, j)) || (c === 1 && Q.rel.length > 1 && vus.has(t))) continue; vus.add(t + Math.min(i, j) + Math.max(i, j)); vus.add(t); G[i].push([t, j]); c++; } if (c < Q.nr || !Q.rel.every((t) => vus.has(t))) continue; }
      H.forEach((o, i) => { const veut = G[i].length ? (r() < 0.45 ? 1 : 0) : r() < (Q.pal ? 0.35 : 0.06) && Q.a.length > 1 ? 2 : 1; for (const a of mele(r, Q.a).slice(0, veut)) G[i].push([a, o[a]]); });
      if (pot && !G.some((q, i) => L[i] === p && q.some((e) => e[0] === "coul"))) continue; if (Q.a.length > 1 && !Q.rel && new Set(G.flat().map((e) => e[0])).size < 2) continue;
      const Z = { ...Q, S, G, pot }, R = arrange(Z, 12); if (!R.length || R.length > maxS || (pot && R.some((q) => q.p < 0))) continue;
      const m = etourdi(Z, R, r, N), note = Math.abs(m.suffit - but) + (m.suffit < lo || m.suffit > hi ? 1 : 0) + (m.reste > rmax ? 1 : 0); if (!best || note < best.note) best = { ...Z, note, sols: R.length, ...m }; if (note < 0.012 + but * 0.15 || (g > 260 && best.note < 0.05 + but * 0.5)) break;
    }
    return (memoB[cle] = best);
  };
  const TB = [56, 68, 82], NOM = { corail: "rouge", lagon: "bleu", miel: "jaune", lilas: "violet" }, NOMF = { corail: "rouge", lagon: "bleue", miel: "jaune", lilas: "violette" }, NOMM = { pois: "à pois", rayures: "rayée", etoiles: "à étoiles", uni: "toute simple" };
  const petite = (f, c, m, s) => `<div style="width:${s}px;height:${s}px">${coquille(f, c, m)}</div>`, tete = (peau, s = 30) => `<svg viewBox="-17 -35 38 40" width="${s}" height="${s * 1.05}">${crabeDe(...PEAU[peau], 1).replace(/<g class="mou">.*?<\/g>/, "").replace(/<g class="pince">.*?<\/g><path/, "<path")}</svg>`;
  const palette = `<svg viewBox="0 0 44 44" width="28" height="28"><path d="M22 3C35 2 43 12 41 23C40 35 30 42 20 40C8 39 2 30 4 19C6 9 13 4 22 3Z" fill="#fff"/>${[["corail", 15, 15], ["lagon", 29, 15], ["miel", 15, 29], ["lilas", 29, 29]].map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="7.500" fill="${COUL[c][0]}"/>`).join("")}</svg>`, motifs3 = `<svg viewBox="0 0 44 44" width="28" height="28"><rect x="2" y="2" width="40" height="40" rx="12" fill="${COUL.brun[0]}"/><circle cx="13" cy="14" r="5" fill="#fff3dc"/><path d="M24 20L36 8M28 24L40 12" stroke="#fff3dc" stroke-width="4" stroke-linecap="round"/><path d="M22 26l2.600 5.300 5.800.8-4.200 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.200-4.100 5.800-.8z" fill="#fff3dc"/></svg>`;
  const signe = (d) => `<svg viewBox="0 0 16 20" width="13" height="18"><path d="${d}" fill="none" stroke="#0b2f4a" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const goutte = (c, s = 32) => `<svg viewBox="0 0 44 44" width="${s}" height="${s}"><path d="M22 4C34 2 43 12 41 23C40 35 30 42 20 40C8 39 2 30 4 19C6 9 13 5 22 4Z" fill="${COUL[c][0]}"/><path d="M12 16Q15 10 22 10" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/></svg>`;
  const potSVG = (c) => `<svg viewBox="0 0 70 78"><path d="M9 26Q35-20 61 26" fill="none" stroke="#8d7a6b" stroke-width="3.500"/>${vol("M8 24H62L58 72Q57 77 52 77H18Q13 77 12 72Z", "#f3ead9", [8, 24, 54, 53], 0.3)}<ellipse cx="35" cy="24" rx="27" ry="8" fill="${COUL[c][1]}"/><ellipse cx="35" cy="23" rx="23" ry="6" fill="${COUL[c][0]}"/><path d="M14 27Q16 50 21 48Q25 46 24 34Q30 36 31 42Q34 46 36 40V32Z" fill="${COUL[c][0]}"/><path d="M58-6L43 23" stroke="#b9804f" stroke-width="6" stroke-linecap="round"/></svg>`;
  let nb = 0;
  /* l'escale d'un déménagement : la première a deux clients, puis chaque escale prend le niveau d'après, dans l'ordre où les idées sont montrées */
  const escale = (v) => { let n = 1; for (let i = 0; i < v; i++) n += JEUX.voyage.etapes(i).includes("boutique"); return n; };
  JEUX.boutique = {
    nom: "La boutique", niv: () => "Niveau " + (nb + 1), va: (n) => (nb = n ?? (JEUX.memoire().niv || {}).boutique ?? 0), fond: () => eau(["#a9cbc4", "#a9cbc4", "#7a4d33"], ["#000", "#000"]), cree: creeB, arrange, escale,
    jouer() {
      const moi = partie, vit = () => partie === moi, nn = FIL ? escale(FIL.v) : nb, Z = FIL ? creeB(nn, Math.min(FIL.elan, 0.35 + elan(nn, 1))) : creeB(nn), k = Z.k, r = hasard(nn * 61 + 5), sceau = Z.S.map((o) => o.coul + o.motif + o.t).join(); decor("boutique"); // sceau : les mêmes coquilles, ou une partie d'avant qui repart de zéro
      const YC = S.H - 331, YE = [S.H - 173, S.H - 48], XE = [72, 192, 312], XC = { 2: [112, 262], 3: [62, 186, 310], 4: [45, 139, 233, 327] }[k], yz = 64, peaux = mele(r, CO);
      /* les coquilles, chacune avec sa place sur l'étagère ; le pot prend la dernière */
      const lieux = Z.pot ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5], P0s = Z.s <= 3 && !Z.pot ? [0, 1, 2] : Z.s === 4 && !Z.pot ? [0, 2, 3, 5] : lieux, O = Z.S.map((q, i) => { const w = TB[q.t], e = met(`<div class="corps">${coquille(q.forme, q.coul, q.motif)}</div>`, "pose", `width:${w}px;height:${w}px;cursor:grab;touch-action:none;z-index:12`), l = P0s[i]; return { ...q, el: e, w, h: w, i, vraie: q.coul, qx: XE[l % 3], qy: YE[Math.floor(l / 3)] }; });
      O.forEach((o) => pose(o, o.qx, o.qy));
      const pot = Z.pot && { el: met(potSVG(Z.pot), "pose", "width:66px;height:74px;cursor:grab;touch-action:none;z-index:12"), w: 66, h: 74, pot: 1, qx: XE[2], qy: YE[1] }; if (pot) pose(pot, pot.qx, pot.qy);
      let peinte = null; const A = Array(k).fill(null);
      /* les clients, et au-dessus de chacun ce qu'il aime */
      const ligne = ([g, v]) => g === "coul" ? goutte(v) : g === "motif" ? petite("ronde", "brun", v, 36) : g === "forme" ? petite(v, "brun", "uni", 36) : (g === "meme" ? motifs3 + signe("M3 7H13M3 14H13") : g === "autre" ? palette + signe("M3 7H13M3 14H13M11 2L5 19") : `<div style="display:flex;align-items:flex-end">${petite("ronde", "miel", "uni", 30)}</div>` + signe("M4 4L12 10L4 16")) + tete(peaux[v], 27);
      const C = XC.map((x, i) => { const w = 68, e = met(`<div class="corps"><div class="cr">${crabe(peaux[i], w)}</div></div>`, "pose rien", "width:0;height:0;z-index:14"), b = met(`<div class="env">${Z.G[i].map((q) => `<div class="ligne">${ligne(q)}<i>${coeur}</i></div>`).join("")}</div>`, "calque", `position:absolute;left:${x - 45}px;top:${YC - 98}px;width:90px;height:0;z-index:20`); return { el: e, w: 0, h: 0, i, cx: x, b, k: w * 0.0122, peau: peaux[i], content: false }; });
      const nu = (c, ms = 200) => { $(".mou", c.el).style.display = ""; return glisse(c, c.cx, YC - 20 * c.k, 1, ms); }, dedans = (c, o, ms = 260) => { $(".mou", c.el).style.display = "none"; return glisse(c, c.cx + (OX - 0.5) * o.w, YC + 2 - (1 - OY) * o.w, 1, ms); };
      const lignes = (i, B, cls) => C[i].b.querySelectorAll(".ligne").forEach((e, j) => e.classList.toggle(cls, plait(Z.G[i][j], B[i], B)));
      /* ce que la coquille tenue donnerait à chacun, échange compris */
      const si = (o, i) => { const B = A.slice(), de = B.indexOf(o), av = B[i]; if (de >= 0) B[de] = av === o ? null : av; B[i] = o; return B; };
      const apercu = (o) => { scene.classList.toggle("tient", !!(o && !o.pot)); C.forEach((c, i) => { if (o && !o.pot) lignes(i, si(o, i), "irait"); }); };
      let P0 = null, fini = false, choisi = null, coups = 0;
      const maj = (muet) => {
        let tous = true; C.forEach((c, i) => {
          lignes(i, A, "oui"); const ok = !!A[i] && Z.G[i].every((q) => plait(q, A[i], A)); tous = tous && ok; visage(c.el, ok ? "ravi" : A[i] ? "triste" : "neutre"); c.b.classList.toggle("ok", ok);
          if (ok && !c.content && !muet) { hop($(".corps", c.el), 2); hop($(".corps", A[i].el), 2); coeurs(c.cx, YC - A[i].w - 4, 2); } else if (!ok && c.content && !muet) oscille($(".corps", c.el)); c.content = ok;
        });
        if (!muet) retiens1({ c: sceau, A: A.map((o) => (o ? o.i : -1)), p: peinte ? peinte.i : -1 });
        if (tous && !fini && !muet) photo();
      };
      const chez = (o, ms = 380) => { o.el.style.zIndex = 12; return glisse(o, o.qx, o.qy, 1, ms); }, sur = (o, i, ms = 260) => { o.el.style.zIndex = 13; return glisse(o, C[i].cx, YC + 2, 1, ms).then(() => vit() && toc(o.w)); };
      const range = (ms) => { O.forEach((o) => { const i = A.indexOf(o); i >= 0 ? sur(o, i, ms) : (o.x !== o.qx || o.y !== o.qy || o.k !== 1) && chez(o); }); C.forEach((c, i) => (A[i] ? dedans(c, A[i]) : nu(c))); };
      const donne = (o, i) => { const B = si(o, i), avant = A.slice(); B.forEach((x, j) => (A[j] = x)); coups++; if (avant.some((x, j) => x !== A[j])) guet.rate(Z.k + 5); range(); setTimeout(() => vit() && maj(), 260); };
      const peins = (o) => { const de = (q, c) => { q.coul = c; $(".corps", q.el).innerHTML = neuf(coquille(q.forme, c, q.motif) + (q === peinte ? `<svg class="abs" style="left:4%;top:-12%;width:34%" viewBox="0 0 30 34"><path d="M15 2Q27 18 25 25A10 10 0 0 1 5 25Q3 18 15 2Z" fill="${COUL[c][0]}" stroke="#fff" stroke-width="3"/></svg>` : "")); }; const v = peinte; peinte = null; if (v) de(v, v.vraie); if (v !== o && o.vraie !== Z.pot) { peinte = o; de(o, Z.pot); coeurs(o.x, o.y - o.h, 3, "bulle"); toc(90); } else if (o.vraie === Z.pot) zeni("Elle est <b>déjà de cette couleur</b>.", yz, 2400); hop($(".corps", o.el)); maj(); };
      const phrase = (i) => { const D = [...Z.G[i]].sort((p, q) => REL.includes(p[0]) - REL.includes(q[0])).map(([g, v]) => { const a = REL.includes(g) && TR(NOM[peaux[v]]); return g === "coul" ? `<b>${TR(NOMF[v])}</b>` : g === "motif" ? `<b>${TR(NOMM[v])}</b>` : g === "forme" ? `<b>${TR(v === "ronde" ? "ronde" : "pointue")}</b>` : g === "meme" ? TR("du <b>même motif</b> que celle du {a}", { a }) : g === "autre" ? TR("d’une <b>autre couleur</b> que celle du {a}", { a }) : TR("<b>plus grande</b> que celle du {a}", { a }); }); return TR("Le {x} la veut {d}.", { x: TR(NOM[peaux[i]]), d: liste(D) }); };
      const explique = (i, ms = 5000) => { zeni(phrase(i), yz, ms); hop($(".corps", C[i].el)); Z.G[i].forEach(([g, v]) => REL.includes(g) && hop($(".corps", C[v].el))); };
      /* un bon coup : l'arrangement le plus proche de ce qui est déjà fait */
      const montre = () => {
        if (P0 || fini || !vit()) return false; const ici = peinte ? peinte.i : -1, R = arrange(Z).map((q) => [q, q.A.filter((x, i) => !A[i] || A[i].i !== x).length + (q.p !== ici ? 1.5 : 0)]).sort((a, b) => a[1] - b[1])[0][0];
        if (Z.pot && R.p !== ici) { secoue(pot); secoue(O[R.p]); return zeni("La peinture irait bien sur <b>celle qui bouge</b>.", yz, 4600); }
        const i = R.A.findIndex((x, j) => !A[j] || A[j].i !== x); if (i < 0) return; const o = O[R.A[i]]; secoue(o); hop($(".corps", o.el)); hop($(".corps", C[i].el)); C[i].b.classList.add("la"); setTimeout(() => C[i].b.classList.remove("la"), 3600); zeni(TR("Essaie <b>celle qui bouge</b> chez le {x}.", { x: TR(NOM[peaux[i]]) }), yz, 4200);
      };
      const guet = veille(montre, nn > 4 ? 60000 : nn ? 25000 : 9000);
      const photo = async () => {
        fini = true; JEUX.zeni.compte("clients", C.length); choisit(null); zeni(""); await attends(900); if (!vit()) return; C.forEach((c) => c.b.classList.remove("vu")); await attends(400); if (!vit()) return;
        const eclair = met("", "abs rien", `${PLEIN()}background:#fff;opacity:0;z-index:90`); calme || eclair.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { opacity: 0 }], { duration: 650 }); toc(40);
        const w0 = C.at(-1).cx - C[0].cx + 120, kk = Math.min(1.15, 286 / w0), mil = (C[0].cx + C.at(-1).cx) / 2 + 6, ph = met(`<div class="cliche"><div class="vueph">${C.map((c, i) => `<div class="abs" style="left:${143 + (c.cx - mil) * kk}px;top:${150 - (i % 2) * 5}px;width:0;height:0;transform:scale(${kk})"><div class="abs" style="left:${-A[i].w / 2}px;top:${-A[i].w}px;width:${A[i].w}px;height:${A[i].w}px">${$(".corps", A[i].el).innerHTML}</div><div class="abs" style="left:${(OX - 0.5) * A[i].w}px;top:${-(1 - OY) * A[i].w}px;width:0;height:0">${$(".cr", C[i].el).innerHTML}</div></div>`).join("")}</div></div>`, "pose rien", "width:310px;height:216px;z-index:85"), F = { el: ph, w: 310, h: 216 }; pose(F, 192, S.H * 0.6, 0.3, -9); glisse(F, 192, S.H * 0.6, 1, 700, "cubic-bezier(.3,1.3,.5,1)", -3);
        await attends(2300); if (!vit()) return; const N = (JEUX.memoire().niv = JEUX.memoire().niv || {}), neuf = nb >= (N.boutique || 0); if (neuf) N.boutique = nb + 1; const b = recolte("boutique", neuf ? 5 : 1, neuf); CAL.temps("boutique"); JEUX.garde(); victoire("Tous ravis !", "La photo de groupe est réussie." + b, "Niveau suivant", () => { nb++; ouvre("boutique"); }, "Un autre jeu", ferme);
      };
      /* glisser, ou toucher une coquille puis un client */
      const choisit = (o) => { if (choisi) choisi.el.classList.remove("choisie"); choisi = o; if (o) o.el.classList.add("choisie"); apercu(o); }, client = (x, y, d = 70) => { let b = -1, p = d; C.forEach((c, i) => { const q = Math.abs(c.cx + 4 - x); if (q < p && y < YC + 44) (p = q), (b = i); }); return b; }, vise = (i) => C.forEach((c, j) => c.b.classList.toggle("la", j === i));
      scene.onpointerdown = (e) => {
        if (P0 || fini || e.target.closest("button")) return; const [x, y] = pt(e); scene.setPointerCapture(e.pointerId);
        const o = proche([...O, ...(pot ? [pot] : [])], x, y, 18), i = client(x, y, 48), bul = i >= 0 && y < YC - 90 && y > YC - 190; P0 = { id: e.pointerId, x, y, o: bul ? null : o || (i >= 0 && y > YC - 90 ? A[i] : null), i: i >= 0 && y > YC - 190 ? i : -1, bul };
      };
      scene.onpointermove = (e) => {
        if (!P0 || e.pointerId !== P0.id || !P0.o) return; const { o } = P0, [x, y] = pt(e); if (!P0.va) { if (Math.hypot(x - P0.x, y - P0.y) < 9) return; choisit(null); zeni(""); P0.va = 1; P0.bal = tangue(o); P0.dx = (o.x - P0.x) * 0.6; P0.dy = auDessus(e); if (estSouris(e)) [P0.dx, P0.dy] = prends1(o, P0.x, P0.y, 1.06); o.el.style.zIndex = 60; const d = A.indexOf(o); if (d >= 0) nu(C[d]); apercu(o); }
        o.an && o.an.cancel(); pose(o, x + P0.dx, y + P0.dy, 1.06); P0.bal.suit(x); if (!o.pot) { const c = client(x + P0.dx, y); if (c !== P0.c) (P0.c = c), vise(c); } else { const c = proche(O, x, y + 10, 34); if (c !== P0.c) { P0.c && P0.c.el.classList.remove("choisie"); P0.c = c; c && c.el.classList.add("choisie"); } }
      };
      scene.onpointerup = scene.onpointercancel = (e) => {
        if (!P0 || e.pointerId !== P0.id) return; const P = P0, { o } = P; P0 = null;
        if (P.va) { P.bal.fin(); apercu(null); vise(-1); if (o.pot) { P.c && P.c.el.classList.remove("choisie"); chez(o); return P.c && e.type === "pointerup" ? peins(P.c) : 0; } if (P.c >= 0 && P.c !== undefined && e.type === "pointerup") return donne(o, P.c); const d = A.indexOf(o); if (d >= 0) A[d] = null; range(); return maj(); }
        if (e.type !== "pointerup") return; zeni("");
        if (choisi && choisi.pot && o && !o.pot) { choisit(null); return peins(o); }
        if (choisi && !choisi.pot && P.i >= 0) { const q = choisi; choisit(null); return q === A[P.i] ? 0 : donne(q, P.i); }
        if (P.bul) return explique(P.i); if (o) return choisit(choisi === o ? null : o); if (P.i >= 0) return explique(P.i); choisit(null);
      };
      /* pendant un déménagement : l'habitant attend au comptoir, et ce qui était déjà donné l'est encore */
      if (FIL) { const h = FIL.D.h.i, l = h === "hippo" ? 27 : 50, q = { el: met(`<div class="flot">${img(h)}</div>`, "pose rien", `width:${l}px;height:${l / T[h]}px;z-index:11`), w: l, h: l / T[h] }; q.el.dataset.hote = 1; pose(q, k > 3 ? 352 : 344, YC - 214); }
      const g1 = reprise(), g0 = g1 && g1.A && g1.c === sceau ? g1 : null; if (g0) { if (g0.p >= 0) (peinte = O[g0.p]), (peinte.coul = Z.pot), ($(".corps", peinte.el).innerHTML = neuf(coquille(peinte.forme, peinte.coul, peinte.motif))); g0.A.forEach((x, i) => (A[i] = x < 0 ? null : O[x])); }
      C.forEach((c, i) => { pose(c, -60 - i * 60, YC - 20 * c.k); calme || $(".cr", c.el).animate([{ translate: "0 0" }, { translate: "0 -6px" }, { translate: "0 0" }], { duration: 200, iterations: 6 }); if (A[i]) pose(A[i], c.cx, YC + 2); (A[i] ? dedans(c, A[i], 900 + i * 160) : nu(c, 900 + i * 160)).then(() => vit() && c.b.classList.add("vu")); }); maj(true); if (g0) setTimeout(() => vit() && maj(), 1500);
      const neufs = ["pot", "grande", "autre", "meme"].filter((q) => (q === "pot" ? Z.pot : Z.G.some((g) => g.some((e2) => e2[0] === q)))).find((q) => !connait("bout-" + q));
      setTimeout(() => { if (!vit() || P0 || fini) return; if (neufs) { apprend("bout-" + neufs); if (neufs === "pot") return hop(pot.el), zeni("Nouveau : ce pot repeint <b>une seule coquille</b>. Tu peux changer d’avis.", yz, 8000); return explique(Z.G.findIndex((g) => g.some((e2) => e2[0] === neufs)), 8000); } const mot = FIL && nn === 1 ? "Une escale ! Donne à chacun <b>la coquille qu’il aime</b>." : Z.dit; if (mot) zeni(mot, yz, nb || FIL ? 7000 : 0); else if (!connait("bout-bulle")) apprend("bout-bulle"), zeni("Touche une <b>bulle</b> si un dessin n’est pas clair.", yz, 6000); }, 1300);
      JEUX.boutique.essai = { Z, O, A, C, pot, YC, montre, peinte: () => peinte, fini: () => fini, phrase };
    },
  };
}
