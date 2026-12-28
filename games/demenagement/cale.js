// La cale du bateau : des casiers. Un meuble prend un rectangle de casiers, parfois avec un petit carton attaché ; on le pose où il tient, on le reprend quand on veut.
// Rien que du calcul : formes, poses permises, solution, et un joueur simulé qui mesure la difficulté. y monte ; une cale tient dans 30 casiers.
const CALE = (() => {
  /* les casiers d'un meuble, ramenés à (0,0) ; dx, dy : où commence le meuble lui-même */
  const cellules = (o) => { const C = []; for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) C.push([x, y]); if (o.c) C.push(o.c); const dx = o.c ? Math.max(0, -o.c[0]) : 0, dy = o.c ? Math.max(0, -o.c[1]) : 0; return { C: C.map(([x, y]) => [x + dx, y + dy]), dx, dy, W: o.w + (o.c && (o.c[0] < 0 || o.c[0] >= o.w) ? 1 : 0), H: o.h + (o.c && (o.c[1] < 0 || o.c[1] >= o.h) ? 1 : 0) }; };
  const compte = (b) => { let n = 0; while (b) (b &= b - 1), n++; return n; };
  const forme = (sol, H) => { const N = sol.length; let plein = 0; const V = []; for (let y = 0; y < H; y++) for (let x = 0; x < N; x++) if (y >= sol[x]) plein |= 1 << (y * N + x); for (let i = 0; i < N * H; i++) { const x = i % N; V.push(((x ? 1 << (i - 1) : 0) | (x < N - 1 ? 1 << (i + 1) : 0) | (i >= N ? 1 << (i - N) : 0) | (i < N * (H - 1) ? 1 << (i + N) : 0)) & plein); } return { sol, N, H, plein, V, n: compte(plein) }; };
  /* toutes les places d'un meuble dans une cale vide : b ses casiers, haut ceux juste au-dessus de lui. Ce qui pend touche le haut, le très lourd touche le fond */
  const poses = (c, o) => { const { C, W, H } = cellules(o), P = []; for (let y = 0; y + H <= c.H; y++) { if (o.p && y + H !== c.H) continue; for (let x = 0; x + W <= c.N; x++) { let b = 0, haut = 0, ok = true; for (const [a, d] of C) { const i = (y + d) * c.N + x + a; if (!((c.plein >> i) & 1)) { ok = false; break; } b |= 1 << i; } if (!ok) continue; for (const [a, d] of C) if (y + d + 1 < c.H) haut |= 1 << ((y + d + 1) * c.N + x + a); haut &= ~b; if (o.l && !C.every(([a, d]) => y + d === c.sol[x + a] || C.some(([e, f]) => e === a && f === d - 1))) continue; P.push({ x, y, b, haut }); } } return P; };
  /* deux meubles vont-ils ensemble ? Rien sur le fragile ; sur un drapeau, seulement un autre drapeau */
  const va = (o, q, p, s) => !(q.b & s.b) && !(o.f && q.haut & s.b) && !(p.f && s.haut & q.b) && !(o.a && !p.a && q.haut & s.b) && !(p.a && !o.a && s.haut & q.b);
  /* complète une cale : deja = [[meuble, place]…] ; rend la suite des poses, ou rien. S'arrête après « max » essais */
  const resout = (c, T, deja = [], max = 60000, r = null) => {
    const P = T.map((o) => { const L = poses(c, o).filter((q) => deja.every(([p, s]) => va(o, q, p, s))); return r ? L.map((q) => [r(), q]).sort((a, b) => a[0] - b[0]).map((x) => x[1]) : L; }); let n = 0;
    const suite = (reste, pris) => { if (!reste.length) return pris; if (++n > max) return null; let k = -1, L = null; for (const i of reste) { const M = P[i].filter((q) => pris.every(([j, s]) => va(T[i], q, T[j], s))); if (!M.length) return null; if (!L || M.length < L.length) (L = M), (k = i); } const R = reste.filter((i) => i !== k); for (const q of L) { const s = suite(R, [...pris, [k, q]]); if (s) return s; if (n > max) return null; } return null; };
    const s = suite([...T.keys()], []); return s && s.map(([i, q]) => [T[i], q]);
  };
  const morceaux = (c, libre) => { const R = []; while (libre) { let r = libre & -libre, f = r; while (f) { let g = 0, q = f; while (q) (g |= c.V[31 - Math.clz32(q & -q)]), (q &= q - 1); f = g & libre & ~r; r |= f; } R.push(r); libre &= ~r; } return R; };
  /* un joueur attentif mais pas devin : les gros d'abord, contre les bords, sans laisser de trou évident ; bloqué, il retire un à trois meubles et repart. Rend le nombre de gestes */
  const joueur = (c, T, P, r, max = 160) => {
    const A = T.map((o) => o.w * o.h + (o.c ? 1 : 0)), mis = T.map(() => null), vide = c.n - A.reduce((a, b) => a + b, 0), vus = new Map(); let occ = 0, coups = 0;
    const bon = (i, q) => !(q.b & occ) && mis.every((s, j) => !s || va(T[i], q, T[j], s)), touche = (b) => { let n = 0, q = b; while (q) { const i = 31 - Math.clz32(q & -q), v = c.V[i]; q &= q - 1; n += 4 - compte(v) + compte(v & occ); } return n; };
    while (coups < max) {
      const L = [...T.keys()].filter((i) => !mis[i]); if (!L.length) return coups; let choix = null, best = -4;
      if (!L.some((i) => !P[i].some((q) => bon(i, q))) || r() < 0.15) {
        const i = L.map((i) => [A[i] + r() * 2.2 + (T[i].p || T[i].l ? 1 : 0), i]).sort((a, b) => b[0] - a[0])[0][1], mini = Math.min(9, ...L.filter((j) => j !== i).map((j) => A[j]));
        for (const q of P[i]) { if (!bon(i, q)) continue; let s = (touche(q.b) / A[i]) * 2 + r() * 1.6 - (vus.get(i + ":" + q.b + ":" + occ) || 0) * 3; if (r() < 0.85) { let perdu = 0; for (const m of morceaux(c, c.plein & ~(occ | q.b))) { const k = compte(m); if (k < mini) perdu += k; } if (perdu > vide) s -= 8; } if (s > best) (best = s), (choix = [i, q]); }
      }
      if (choix) { const [i, q] = choix, k = i + ":" + q.b + ":" + occ; vus.set(k, (vus.get(k) || 0) + 1); mis[i] = q; occ |= q.b; coups++; continue; }
      const M = [...T.keys()].filter((i) => mis[i]); if (!M.length) { coups++; continue; } const d = M[Math.floor(r() * M.length)], S = [d, ...M.filter((i) => i !== d).map((i) => [r() - (morceaux(c, mis[i].b | mis[d].b).length < 2 ? 0.6 : 0), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1])].slice(0, 1 + Math.floor(r() * 3));
      for (const i of S) (occ &= ~mis[i].b), (mis[i] = null), coups++;
    }
    return max;
  };
  /* l'effort d'une cale : combien de gestes en trop, en moyenne, pour un joueur simulé. 0 = tout tombe en place */
  const effort = (c, T, r, N = 24) => { const P = T.map((o) => poses(c, o)); let t = 0; for (let e = 0; e < N; e++) t += joueur(c, T, P, r) - T.length; return t / N; };
  /* les endroits où un petit carton peut s'attacher ; jamais dans le prolongement d'un meuble tout en longueur */
  const attaches = (o) => { const L = []; for (let x = 0; x < o.w; x++) if (o.w > 1) L.push([x, -1], [x, o.h]); for (let y = 0; y < o.h; y++) if (o.h > 1) L.push([-1, y], [o.w, y]); return L; };
  const COQUES = { 4: [[0, 0, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [1, 0, 0, 1], [1, 1, 0, 0], [2, 0, 0, 0]], 5: [[0, 0, 0, 0, 0], [1, 0, 0, 0, 1], [1, 0, 0, 0, 0], [0, 0, 0, 0, 1], [2, 0, 0, 0, 1], [1, 1, 0, 0, 0], [0, 0, 1, 0, 0], [1, 0, 0, 0, 2]] };
  /* cherche, parmi des meubles donnés, un chargement et une coque qui demandent l'effort voulu. q : but, n [de, à], cartons [de, à], regles ("p", "f", "l", "a"),
     H hauteurs, marche, un (combien de meubles d'un seul casier au plus). Même graine, même cale ; « tests » borne le calcul sur le téléphone */
  const trouve = (L0, q, r, tours = 1500, tests = 16, N = 8) => {
    let best = null, faits = 0;
    for (let g = 0; g < tours && faits < tests; g++) {
      const large = q.larg || (r() < 0.4 ? 4 : 5), S = COQUES[large], sol = q.marche ? S[Math.floor(r() * S.length)] : S[0], H = q.H[Math.floor(r() * q.H.length)], n = Math.min(L0.length, q.n[0] + Math.floor(r() * (q.n[1] - q.n[0] + 1)));
      const L = L0.map((o) => [r() - (o.w * o.h > 1 ? 0.3 : 0) - (["p", "f", "l"].some((k) => o.t === k && q.regles.includes(k)) ? 0.35 : 0), o]).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, o]) => ({ ...o, c: null, a: false, p: o.t === "p" && q.regles.includes("p"), f: o.t === "f" && q.regles.includes("f"), l: o.t === "l" && q.regles.includes("l") }));
      const nc = sol.reduce((t, s) => t + H - s, 0) - (q.vide || 0) - L.reduce((t, o) => t + o.w * o.h, 0); if (nc < q.cartons[0] || nc > q.cartons[1] || L.filter((o) => o.w * o.h === 1).length > (q.un ?? 1) || (g < tours * 0.6 && [...q.regles].some((k) => k !== "a" && L0.some((o) => o.t === k) && !L.some((o) => o[k])))) continue;
      const M = L.filter((o) => attaches(o).length).map((o) => [r(), o]).sort((a, b) => a[0] - b[0]).slice(0, nc).map((x) => x[1]); if (M.length < nc) continue; for (const o of M) { const A = attaches(o).filter(([, y]) => !(o.p && y >= o.h) && !(o.l && y < 0)); o.c = A[Math.floor(r() * A.length)]; }
      if (q.regles.includes("a")) for (const o of L.filter((o) => !o.f && !o.l).map((o) => [r(), o]).sort((a, b) => a[0] - b[0]).slice(0, 2)) o[1].a = true;
      const c = forme(sol, H); if (!resout(c, L, [], 2500)) continue; faits++; const e = effort(c, L, r, N), note = Math.abs(e - q.but); if (!best || note < best.note) best = { note, sol, H, L, e }; if (note < 1 + q.but * 0.16) break;
    }
    return best;
  };
  return { trouve, COQUES, cellules, forme, poses, va, resout, joueur, effort, attaches, compte };
})();
