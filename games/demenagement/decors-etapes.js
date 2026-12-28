// Les décors peints des étapes du voyage : la vieille chambre, le port, la maison aux trois fenêtres, les cartons, les bulles et la pièce du canapé.
// Les mêmes pinceaux que le bateau (QUAI) : peints une fois dans le téléphone, rien à télécharger ; les murs et les sols sont ceux de Chez Zeni.
const PEINT = (() => {
  const { bombe, flou, dans, rond, rr, deg, trait, mel, contour, coeur, toile } = QUAI, CR = "#fff0d6", fin = (max = 2.5) => Math.min(max, Math.max(1, (window.devicePixelRatio || 1) * S.s));
  /* une toile posée en (x, y) ; f dessine en points */
  const peint = (w, h, x, y, f, k = fin()) => { const g = toile(w, h, k); g.canvas.style.left = x + "px"; g.canvas.style.top = y + "px"; f(g); return g.canvas; };
  const boite = (c, z = "auto", cls = "abs rien") => { const e = met("", cls, `left:0;top:0;width:0;height:0;z-index:${z}`); e.append(c); return e; };
  const ovale = (g, x, y, rx, ry, a) => flou(g, "#5c3248", a, 5, 0, 0, () => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); });

  /* ---------- la vieille chambre : un mur, un sol et un hublot ; en grand (tout l'écran) ou en petit (la photo gardée dans la nouvelle maison) ---------- */
  const MURS = [["coquilles", "miel"], ["algues", "brun"], ["vagues", "miel"], ["etoiles", "brun"]];
  const chambre = (n, W, H, z, hx, bas = H) => { // hx : le milieu du hublot ; bas : le bas du sol
    const [m, s] = MURS[(n ^ (n >> 2)) % 4], x = hx - 536 * z, ys = bas - 176 * z, ym = ys - 524 * z, yh = ym + 314.5 * z, im = (nom, y, h, dx = 0, miroir = 0) => { const [u, place] = MUR(nom); return `<div class="abs" style="left:${x + dx}px;top:${y}px;width:${1152 * z}px;height:${h}px;${miroir ? "transform:scaleX(-1);" : ""}"><img alt="" draggable="false" src="${u}" style="position:absolute;top:0;height:100%;max-width:none;${place}"></div>`; };
    let h = ""; const L = [0]; if (x > 0) L.push(-1); if (x + 1152 * z < W) L.push(1);
    for (const k of L) h += im("z-mur-" + m, ym, 524 * z, k * (1152 * z - 1), k) + im("z-sol-" + s, ys - 1, 177 * z, k * (1152 * z - 1), k);
    return `${h}<div class="abs" style="left:${hx - 63 * z * 0.86}px;top:${yh - 63 * z * 0.86}px;width:${126 * z * 0.86}px;height:${126 * z * 0.86}px;border-radius:50%;overflow:hidden"><img alt="" draggable="false" src="${IU("z-vue-aqa")}" style="width:100%;height:100%;display:block"></div><img alt="" draggable="false" src="${IU("z-hublot")}" style="position:absolute;max-width:none;left:${hx - 88 * z * 0.86}px;top:${yh - 88 * z * 0.86}px;width:${176 * z * 0.86}px">`;
  };

  /* ---------- le port : la ville au loin, posée sur la ligne y, et le quai en dessous ---------- */
  const port = (ville, y, yq = y) => {
    const z = Math.max(1, (S.W + 40) / 1100), zq = Math.max(z, (S.H + 4 - yq) / 400), im = (n, h, z) => `<img alt="" draggable="false" src="${IU(n)}" style="position:absolute;max-width:none;left:0;top:0;width:${1100 * z}px;height:${h}px">`, st = (t, z) => `left:${192 - 550 * z}px;top:${t}px;width:${1100 * z}px;height:0`;
    met(im("port-fond-" + ville, 720 * z, z) + `<div class="abs" style="left:0;top:-400px;width:100%;height:402px;background:${["#cfeee6", "#d2ede5", "#c2eae0", "#b9a6e6"][ville]}"></div>`, "abs rien", st(y - 462 * z, z));
    met(im("port-quai-" + ville, 400 * zq, zq) + `<div class="abs" style="left:0;top:${400 * zq - 2}px;width:100%;height:500px;background:${["#cdb888", "#d9b196", "#dddcca", "#d7ccdd"][ville]}"></div>`, "abs rien", st(yq, zq));
  };

  /* ---------- une bulle : fine, irisée ; peinte une fois, puis la même image partout ---------- */
  const dessineBulle = (g, x, y, r) => {
    const c = rond(x, y, r); flou(g, "#24506a", 0.2, 1.6, 0, 2, () => { g.lineWidth = 2; g.stroke(c); });
    const q = g.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r); for (const [t, k] of [[0, "255,255,255,.12"], [0.62, "214,240,250,.24"], [0.86, "190,214,250,.5"], [0.95, "248,206,232,.7"], [1, "255,255,255,.95"]]) q.addColorStop(t, `rgba(${k})`); g.fillStyle = q; g.fill(c);
    dans(g, c, () => { flou(g, "#ffffff", 0.75, r * 0.07, 0, 0, () => { g.lineWidth = r * 0.13; g.beginPath(); g.arc(x, y, r * 0.8, 3.5, 4.55); g.stroke(); }); flou(g, "#ffd9a8", 0.6, r * 0.08, 0, 0, () => { g.lineWidth = r * 0.1; g.beginPath(); g.arc(x, y, r * 0.84, 0.5, 1.35); g.stroke(); }); });
    g.fillStyle = "rgba(255,255,255,.92)"; g.beginPath(); g.ellipse(x - r * 0.42, y - r * 0.5, r * 0.17, r * 0.1, -0.7, 0, 7); g.fill();
  };
  const memo = {}, image = (nom, w, h, f, k = 3) => (memo[nom] = memo[nom] || (() => { const g = toile(w, h, k); f(g); const u = g.canvas.toDataURL(); g.canvas.width = 0; return u; })());
  const bulle = () => `<img alt="" draggable="false" src="${image("bulle", 80, 80, (g) => dessineBulle(g, 40, 40, 36))}" style="position:absolute;left:-5.5%;top:-5.5%;width:111%;height:111%;max-width:none">`;

  /* ---------- la maison aux fenêtres ouvertes : F = [{ y, h }] ; le mur part de X et va jusqu'au bord de l'écran ---------- */
  const TEINTES = { theiere: "#efe3cd", phare: "#e79a90", botte: "#e9bf62", arrosoir: "#8fc3c6", tasses: "#eab3bb", malle: "#c7a3d2", temple: "#e3cf9a", fontaine: "#a9d0cc", sablier: "#b98a72", amphore: "#dd9a78", fusee: "#e5a7a0", planete: "#c0aee3", lune: "#e6cfa6", etoile: "#f0cd8a", soucoupe: "#a9cfc9" }, PAPIERS = ["#f3b9ae", "#f3dca6", "#a9d3dd"];
  const maison = (M, F, X, sol) => {
    /* sur un écran large, elle a son côté droit elle aussi, au lieu d'un mur coupé net */
    const c = TEINTES[M] || TEINTES.malle, seule = S.W > 620, W = seule ? 206 : Math.min(640, 192 + S.W / 2 - X + 30), B = X + W;
    return peint(W + (seule ? 28 : 14), sol + 40, X - 14, 0, (g) => {
      g.translate(14 - X, 0); bombe(g, `M${X} ${sol + 6}C${X + 10} ${sol * 0.74} ${X + 6} ${sol * 0.46} ${X + 12} ${sol * 0.23}C${X + 14} 64 ${X + 40} 40 ${X + 90} 38${seule ? `H${B - 90}C${B - 40} 40 ${B - 14} 64 ${B - 12} ${sol * 0.23}C${B - 6} ${sol * 0.46} ${B - 10} ${sol * 0.74} ${B} ${sol + 6}` : `H${B + 60}V${sol + 6}`}Z`, [X + W / 2, sol * 0.56, W / 2 + 30, sol * 0.46], c, 0.35);
      flou(g, "#fff2e6", 0.4, 7, 0, 0, () => { g.lineWidth = 11; g.stroke(new Path2D(`M${X + 17} ${sol - 60}C${X + 23} ${sol * 0.7} ${X + 19} ${sol * 0.46} ${X + 25} 150`)); });
      F.forEach(({ y, h }, i) => {
        const x = X + 34, w = 138, t = y - h, q = new Path2D(`M${x} ${y}V${t + 22}Q${x} ${t} ${x + 26} ${t}H${x + w - 26}Q${x + w} ${t} ${x + w} ${t + 22}V${y}Z`), m = PAPIERS[i % 3];
        flou(g, "#5c3248", 0.4, 3, 0, 3, () => { g.lineWidth = 13; g.stroke(q); }); trait(g, q, CR, 11); trait(g, q, mel(CR, "#c98f6c", 0.4), 2.5); g.fillStyle = deg(g, t, y, mel(m, "#ffffff", 0.3), m); g.fill(q);
        dans(g, q, () => { g.fillStyle = deg(g, y - 12, y, "#c98d62", "#a96f4c"); g.fillRect(x, y - 10, w, 12); flou(g, "#4a2430", 0.42, 6, 0, 3, () => { g.lineWidth = 10; g.stroke(q); }); }); bombe(g, rr(x - 14, y, w + 28, 13, 6.5), [x + w / 2, y + 6, w / 2 + 14, 7], "#d9a878", 0.35);
      });
    }, fin(2.2));
  };
  /* le bac où attendent les bulles */
  const bac = (x, y, w, h) => peint(w + 20, h + 20, x - 10, y - 6, (g) => { g.translate(10, 6); bombe(g, rr(0, 0, w, h, 24), [w / 2, h / 2, w / 2, h / 2], "#d9a878", 0.4); const q = rr(9, 9, w - 18, h - 19, 17); g.fillStyle = deg(g, 0, h, "#5f8f9d", "#7fb9bf"); g.fill(q); dans(g, q, () => flou(g, "#20485a", 0.6, 6, 0, 3, () => { g.lineWidth = 10; g.stroke(q); })); });

  /* ---------- un carton ouvert, vu de face, 104 x 92 : le fond et les rabats, puis la face ; le contenu se glisse entre les deux ---------- */
  const CW = 104, CH = 92, CB = 32;
  const carton = () => {
    const c = "#d9a674", clair = mel(c, "#fff0d8", 0.25), st = `style="position:absolute;left:-18px;top:-6px;width:${CW + 36}px;height:${CH + 16}px;max-width:none"`;
    const fond = image("carton-fond", CW + 36, CH + 16, (g) => { g.translate(18, 6); bombe(g, `M4 ${CB}L-12 ${CB - 14}Q-14 ${CB - 18} -9 ${CB - 18}L${CW * 0.2} ${CB - 12}L${CW * 0.2} ${CB + 4}Z`, [0, CB - 8, 20, 10], clair); bombe(g, `M${CW - 4} ${CB}L${CW + 12} ${CB - 14}Q${CW + 14} ${CB - 18} ${CW + 9} ${CB - 18}L${CW * 0.8} ${CB - 12}L${CW * 0.8} ${CB + 4}Z`, [CW, CB - 8, 20, 10], clair); g.fillStyle = deg(g, CB - 13, CB + 20, "#6d4437", "#8d5b48"); g.fill(rr(4, CB - 13, CW - 8, 40, 6)); });
    const face = image("carton-face", CW + 36, CH + 16, (g) => { g.translate(18, 6); flou(g, "#5c3a34", 0.32, 3, 0, 4, () => g.fill(rr(2, CB, CW - 4, CH - CB, 8))); bombe(g, rr(0, CB, CW, CH - CB, 9), [CW / 2, (CB + CH) / 2, CW / 2, (CH - CB) / 2], c, 0); trait(g, `M8 ${CB + 3}H${CW - 8}`, "#fff0d8", 2.4, 0.55); g.fillStyle = "#fff4de"; g.fill(rr(CW / 2 - 13, CB + 18, 26, 24, 8)); coeur(g, CW / 2, CB + 31, 7, "#f58d86"); });
    return (dedans) => `<img alt="" draggable="false" src="${fond}" ${st}>${dedans}<img alt="" draggable="false" src="${face}" ${st}>`;
  };
  /* le tapis d'un habitant, sa couleur, et ses deux places */
  const natte = (y, h, i, places) => peint(384, h + 20, 0, y - 6, (g) => {
    g.translate(0, 6); const p = rr(12, 0, 360, h, 26), c = ["#f2bfb6", "#c5e2cf", "#d3cbec"][i]; flou(g, "#5c3a34", 0.34, 4, 0, 5, () => g.fill(p)); g.fillStyle = deg(g, 0, h, "#fffaf0", "#f8e8cf"); g.fill(p); const q = rr(17, 5, 350, h - 10, 21); g.fillStyle = deg(g, 0, h, mel(c, "#ffffff", 0.5), mel(c, "#ffffff", 0.18)); g.fill(q); dans(g, q, () => flou(g, mel(c, "#7a4560", 0.4), 0.35, 4, 0, 0, () => { g.lineWidth = 5; g.stroke(q); }));
    for (const [x, t, w, l] of places) { const r = rr(x, t, w, l, 13); g.fillStyle = "rgba(110,70,80,.13)"; g.fill(r); g.save(); g.setLineDash([6, 7]); trait(g, r, "#ffffff", 2.4, 0.95); g.restore(); } ovale(g, 74, h - 13, 44, 5, 0.16);
  }, fin(2));

  /* ---------- la pièce du canapé, vue de haut : le mur rond, le parquet, le tapis à la forme du canapé, et des caisses là où ça ne passe pas ---------- */
  const COUL = ["#c5e2cf", "#d3cbec", "#f3d3ac", "#f2bfb6", "#f3dfa0"], groupes = (B) => { const vu = new Set(), G = []; for (const b of B) { if (vu.has(b.join())) continue; const L = [], q = [b]; vu.add(b.join()); while (q.length) { const [x, y] = q.pop(); L.push([x, y]); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = [x + u, y + v].join(); if (!vu.has(k) && B.some((o) => o.join() === k)) (vu.add(k), q.push([x + u, y + v])); } } G.push(L); } return G; };
  const bornes = (L, C) => { const f = (k) => { const v = L.map((q) => q[k]), a = Math.min(...v), b = Math.max(...v) + 1; return [((a + b) * C) / 2, ((b - a) * C) / 2]; }, [x, rx] = f(0), [y, ry] = f(1); return [x, y, rx, ry]; };
  const planches = (g, W, H, c, n) => { const r = hasard(7), h = H / n; for (let j = 0; j < n; j++) for (let u = -r() * 60; u < W; ) { const L = 90 + r() * 80, k = mel(c, r() < 0.5 ? "#fff0d8" : "#8a4e3c", r() * 0.16), y = j * h, p = rr(u + 0.8, y + 0.8, L - 1.6, h - 1.6, 4); g.fillStyle = deg(g, y, y + h, mel(k, "#fff3e0", 0.16), mel(k, "#7d4636", 0.1)); g.fill(p); dans(g, p, () => { for (let i = 0; i < 3; i++) { const Y = y + (0.2 + 0.3 * i + r() * 0.1) * h; trait(g, `M${u + r() * 20} ${Y}C${u + L * 0.3} ${Y + r() * 4 - 2} ${u + L * 0.6} ${Y + r() * 4 - 2} ${u + L * (0.7 + r() * 0.3)} ${Y}`, mel(k, "#6d3c30", 0.5), 1.2, 0.2); } }); u += L; } };
  const piece = (w, h, C, mur, tapis, G) => {
    const W = w * C, H = h * C, m = 26;
    return peint(W + 2 * m, H + 2 * m, -m, -m, (g) => {
      g.translate(m, m); const tour = rr(-15, -15, W + 30, H + 30, 26); flou(g, "#2b4b5a", 0.32, 5, 0, 6, () => g.fill(tour)); bombe(g, tour, [W / 2, H / 2, W / 2 + 15, H / 2 + 15], mur, 0); trait(g, rr(-11, -11, W + 22, H + 22, 22), "#fff6e6", 3, 0.8);
      const so = rr(0, 0, W, H, 13); dans(g, so, () => { planches(g, W, H, "#c98d62", Math.round(H / 27)); const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, "rgba(255,240,205,.34)"); q.addColorStop(0.5, "rgba(255,235,200,0)"); q.addColorStop(1, "rgba(90,40,60,.16)"); g.fillStyle = q; g.fillRect(0, 0, W, H); flou(g, "#4a2430", 0.5, 7, 0, 3, () => { g.lineWidth = 8; g.stroke(so); }); });
      const t = (d, r) => contour(tapis, C, d, r); flou(g, "#4a2430", 0.4, 2, 0, 2, () => g.fill(t(3, 14))); g.save(); g.lineCap = "butt"; g.setLineDash([2.2, 3.4]); trait(g, t(3, 14), CR, 6); g.restore(); g.fillStyle = "#3f94a4"; g.fill(t(5, 13)); trait(g, t(10, 10), CR, 2.6); trait(g, t(15, 8), "#f2a08f", 4); g.fillStyle = "#62b3bd"; g.fill(t(18, 7)); g.save(); g.setLineDash([5, 6]); trait(g, t(24, 5), CR, 2.4, 0.8); g.restore();
      G.forEach((L, i) => { const c = COUL[i % 5], [, y, , ry] = bornes(L, C); flou(g, "#4a2430", 0.45, 4, 2, 7, () => g.fill(contour(L, C, 2, 15))); g.fillStyle = deg(g, y - ry, y + ry, "#ffffff", mel(c, "#ffffff", 0.55)); g.fill(contour(L, C, 1.5, 15)); const q = contour(L, C, 6.5, 11); g.fillStyle = deg(g, y - ry, y + ry, mel(c, "#ffffff", 0.25), mel(c, "#a8707a", 0.14)); g.fill(q); dans(g, q, () => flou(g, mel(c, "#7a4560", 0.4), 0.5, 3, 0, -2.5, () => { g.lineWidth = 6; g.stroke(q); })); });
    }, fin(2.2));
  };
  /* le canapé en peluche, dessiné autour du milieu de sa case pivot */
  const canape = (FM, C) => { const [x, y, rx, ry] = bornes(FM, C), m = 16; return peint(2 * rx + 2 * m, 2 * ry + 2 * m, x - rx - C / 2 - m, y - ry - C / 2 - m, (g) => {
    g.translate(m - x + rx, m - y + ry); flou(g, "#4a2430", 0.42, 4, 0, 4, () => g.fill(contour(FM, C, 5, 17))); bombe(g, contour(FM, C, 4, 18), [x, y, rx, ry], "#dd6a66", 0); trait(g, contour(FM, C, 8, 14), "#ffb8ab", 2, 0.55);
    for (const [a, b] of FM) { const w = C - 26, X = a * C + 13, Y = b * C + 13; bombe(g, rr(X, Y, w, w, 13), [X + w / 2, Y + w / 2, w / 2, w / 2], "#f6958c", 0.3); flou(g, "#fff3e6", 0.45, 4, 0, 0, () => { g.beginPath(); g.ellipse(X + w * 0.36, Y + w * 0.28, w * 0.22, w * 0.11, -0.4, 0, 7); g.fill(); }); g.fillStyle = "#c9565a"; g.fill(rond(X + w / 2, Y + w / 2, 2.2)); }
  }); };
  return { boite, peint, ovale, chambre, port, bulle, maison, bac, carton, CW, CH, CB, natte, piece, canape, groupes, trait, flou };
})();
