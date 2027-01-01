/* Les amis de passage : de temps en temps, quelqu'un arrive en nageant et montre, dans sa bulle, l'objet qu'il aimerait. On le fabrique (ou plus
   gros), il laisse une étoile et repart. C'est un bonus : il vient au hasard, dans un niveau sur trois environ, et de plus en plus sûrement quand
   on dépasse le nombre de coups prévu du niveau (L.coups). Ce n'est jamais un piège, et le niveau se finit très bien sans lui.
   X = ce que prête la scène : c, E(), yL(), dis, unefois, humeur, lueur, avancee (0 à 1), Bruit, gagne, neuve(k) */
const AMIS = {
  tortue: { d: 1, s: 1.12, mot: "La petite tortue aimerait {o}.", merci: "Merci ! La tortue te laisse une étoile." },
  hippocampe: { d: -1, s: 1.06, mot: "L’hippocampe aimerait {o}.", merci: "Merci ! L’hippocampe te laisse une étoile." },
  clown: { d: 1, s: 1.05, mot: "Le poisson-clown aimerait {o}.", merci: "Merci ! Le poisson-clown te laisse une étoile." },
  grandmere: { d: -1, s: 1.05, mot: "La grand-mère poisson aimerait {o}.", merci: "Merci ! Elle te laisse une étoile." },
};
const ENVIES = { 1: "une perle", 2: "un oursin", 3: "une méduse", 4: "un coquillage", 5: "un poisson-globe" };
function faitVisites(X, L) {
  const { c, etincelles } = X,
    G = L.autres || ["hippocampe"],
    COUPS = L.coups || 45;
  let ici = null, /* celui qui est là */
    n = 0, /* combien sont venus */
    fin = 0, /* le lancer où le dernier est reparti */
    vu = 0; /* le dernier lancer où l'on a tiré au sort */
  const cote = (v) => (v.i % 2 ? -1 : 1), /* 1 = contre la paroi de droite */
    ou = (v) => {
      const s = cote(v),
        u = doux(cl(v.t / 1.5)) - doux(cl((v.part || 0) / 1.6)),
        y = X.yL() + MONDE.sens * 112;
      if (AMIS[v.qui].fleur && v.fait) {
        /* il a sa fleur à offrir : il va la poser, puis s'envole */
        const S = X.sui(),
          p = doux(cl((v.fait - 0.3) / 1.1)),
          q = doux(cl((v.part || 0) / 1.6)),
          x1 = lerp(s > 0 ? 308 : 52, S.x - AMIS[v.qui].fleur[0] * -s, p),
          y1 = lerp(y, S.y - 34, p) - Math.sin(p * PI) * 18;
        return [lerp(x1, 420, q), lerp(y1, y - 40, q) + Math.sin(X.E().t * 1.3) * 4 * (1 - p + q), s];
      }
      return [lerp(s > 0 ? 410 : -50, s > 0 ? 308 : 52, u), y + Math.sin(X.E().t * 1.3) * 4 + (1 - u) * 26, s];
    };
  /* sa chance de venir, à chaque lancer : r = où on en est des coups prévus. Avant : un niveau sur trois en tout, une seule fois. Après : elle
     monte, et vers 1,75 fois les coups prévus il est presque sûrement passé. Toujours un vrai répit entre deux visites */
  const chance = (r) => (r < 0.2 ? 0 : r < 1 ? (n ? 0 : 0.5) : 0.5 + 8 * Math.min(1.2, (r - 1) / 0.75)) / COUPS;
  /* combien de fusions pour obtenir un k avec ce qu'il y a dans la pile */
  const cout = (k, N) => {
    let q = 1;
    for (let i = 0; i < 2; i++)
      if (k < 1 || N[k - 1] > 0) k > 0 && N[k - 1]--;
      else if (k > 1) q += cout(k - 1, N);
    return q;
  };
  /* ce qu'il demande se gagne : deux ou trois fusions d'ici là, jamais un seul coup évident, jamais hors de portée */
  const K0 = X.dur ? 3 : 2; /* au verger, un vrai cadeau : jamais plus petit qu'une clémentine, et trois ou quatre fusions */
  const envie = (max) => {
    const N = Array(12).fill(0),
      R = [];
    for (const b of CORPS) if (!b.mort) N[b.k]++;
    let m = 0,
      M = 99;
    for (let k = K0; k <= max; k++) {
      const q = cout(k, N.slice());
      if (k === X.autre()) continue;
      if (q === K0 || q === K0 + 1) R.push(k);
      if (q > K0 - 1 && q < M) (M = q), (m = k);
    }
    return R.length ? R[Math.floor(Math.random() * R.length)] : m || (X.dur ? (X.autre() === max ? max - 1 : max) : Math.min(3, max));
  };
  return {
    etat: () => [n, 0, ici && [ici.qui, ici.k, Math.round(ici.t), ici.ok, ici.fait, ici.part]],
    garde: () => [n, ici ? X.E().lances : fin],
    reprend(m) {
      if (Array.isArray(m)) [n, fin] = m;
      vu = X.E().lances;
    },
    /* ce qu'il attend encore, pour l'aide */
    veut: () => (ici && !ici.ok && ici.t > 1.5 ? ici.k : 0),
    fusion(k, x, y) {
      const v = ici;
      if (!v || v.ok || v.t < 1.2 || k < v.k || X.E().fini) return;
      v.ok = 0.001;
      v.vol = { x, y, t: -0.35 };
    },
    avance(dt) {
      const E = X.E();
      if (E.fini) return void (ici && !ici.part && (ici.part = 0.001), ici && (ici.part += dt));
      if (!ici) {
        if (E.lances === vu) return;
        vu = E.lances;
        if (E.nf < 2 || (n && vu - fin < Math.max(10, COUPS * 0.4)) || Math.random() > chance(vu / COUPS)) return;
        ici = { qui: G[(X.niv + n) % G.length], k: envie(L.petit ? 3 : 5), i: n++, t: 0, att: 0, saut: 0 };
        Bruit.note(5, 0.05);
        return;
      }
      const v = ici,
        t0 = v.t;
      v.t += dt;
      v.saut = Math.max(0, v.saut - dt * 1.6);
      if (t0 < 1.1 && v.t >= 1.1) X.dis(window.T(AMIS[v.qui].mot, { o: window.T((L.envies || ENVIES)[v.k]) }), 4.2);
      /* jamais le même souhait que la vedette : on verrait deux fois le même fruit */
      if (!v.ok && X.autre() === v.k) (v.k += v.k > (X.dur ? 3 : 1) ? -1 : 1), (v.saut = 1);
      if (!v.ok) {
        /* il s'adapte s'il attend depuis longtemps : la pile a changé */
        if ((v.att += E.parti ? 0 : dt) > 32) {
          const k = envie(v.k);
          v.att = 10;
          if (k < v.k) (v.k = k), (v.saut = 1), Bruit.note(4, 0.04);
        }
      } else if (v.vol) {
        v.vol.t += dt / 0.9;
        if (v.vol.t >= 1) {
          v.vol = null;
          v.fait = 0.001;
          const [x, y] = ou(v);
          etincelles(x, y, 16, "#ffe39a", 90);
          Bruit.fleur(2 + v.i);
          if (!AMIS[v.qui].fleur) X.dis(AMIS[v.qui].merci, 3), X.etoile();
        }
      } else if (v.fait) {
        v.fait += dt;
        if (AMIS[v.qui].fleur && v.fait > 1.75 && !v.pose) {
          v.pose = 1;
          X.etoile();
          X.dis(AMIS[v.qui].merci, 3.4);
          etincelles(X.sui().x, X.sui().y + 4, 12, "#ffe39a", 60);
          Bruit.note(6, 0.06);
        }
        if (v.fait > 2.4) v.part = (v.part || 0) + dt;
        if (v.part > 1.6) (ici = null), (fin = E.lances);
      }
    },
    fond() {
      if (ici && !(ici.fait && AMIS[ici.qui].fleur)) this.peint();
    },
    peint() {
      const v = ici;
      const E = X.E(),
        [x, y, s] = ou(v),
        a = AMIS[v.qui],
        f = v.fait ? "ok" : v.saut > 0.4 ? "oh" : "n",
        d = a.fleur ? (v.part ? 1 : -s) : v.part || v.t < 0.2 ? (v.part ? s : -s) : -s;
      halo(c, x, y, 46, "#ffe9c0", 0.3 + (v.fait && !v.part ? 0.3 : 0));
      c.save();
      c.translate(x, y - (v.fait && !v.part && !a.fleur ? Math.abs(Math.sin(v.fait * 5)) * 6 : 0));
      c.scale(d * a.d, 1);
      if (a.fleur && !v.pose) {
        /* la fleur qu'il offre, bien tenue ; il la lâche juste au-dessus de la souche */
        const q = cl(((v.fait || 0) - 1.45) / 0.3),
          [fx, fy] = a.fleur;
        halo(c, fx * a.s, fy * a.s, 22, "#fff2b8", 0.55 + 0.2 * Math.sin(E.t * 2.4));
        if (!q) trait(c, a.tige.map((n) => n * a.s), 1.6, "#5fae55");
        dessineObjet(c, 10, fx * a.s, fy * a.s + 14 * q * q, 12 / OBJ[10].r, { ...REPOS, t: E.t, joie: 1 });
      }
      vedette(c, v.qui, 0, 0, a.s, f, Math.sin(E.t * 1.6) * 0.05, E.t + v.i * 3);
      c.restore();
      /* sa bulle : l'objet qu'il aimerait */
      const u = doux(cl((v.t - 0.9) / 0.5)) * (1 - doux(cl((v.fait || 0) / 0.4))) * (1 - doux(cl((v.part || 0) / 0.4)));
      if (u <= 0) return;
      const r = 23 * (1 + 0.12 * Math.sin(v.saut * PI)),
        bx = x - s * 52,
        by = y - 34 + Math.sin(E.t * 1.7) * 1.5;
      c.globalAlpha = u;
      c.fillStyle = "#f4fbff";
      for (const [q, p] of [[0.24, 2.6], [0.44, 4.2]]) rond(c, lerp(x - s * 14, bx, q), lerp(y - 14, by, q), p), c.fill();
      ombreDouce(c, bx, by + 2, r + 5);
      rond(c, bx, by, r * u);
      c.fillStyle = "#f4fbff";
      c.fill();
      if (!v.ok || v.vol) dessineObjet(c, v.k, bx, by, (15.5 / OBJ[v.k].r) * u, { ...REPOS, t: E.t, joie: 1 });
      c.globalAlpha = 1;
    },
    devant() {
      const v = ici;
      if (v && v.fait && AMIS[v.qui].fleur) this.peint();
      if (!v || !v.vol || v.vol.t <= 0) return;
      const [x, y, s] = ou(v);
      X.lueur(v.vol, x - s * 52, y - 34);
    },
  };
}
const ombreDouce = (c, x, y, r) => {
  const g = c.createRadialGradient(x, y, r * 0.6, x, y, r);
  g.addColorStop(0, "rgba(10,24,90,.3)");
  g.addColorStop(1, "rgba(10,24,90,0)");
  c.fillStyle = g;
  rond(c, x, y, r);
  c.fill();
};
