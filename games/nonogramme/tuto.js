/* Tutoriel du Nonogramme (voir shared/ui/guide.js) : une ligne, puis une colonne.
   Zeni prend la plus sûre : pleine si le niveau en a une, sinon le plus long groupe tout seul, sinon la plus simple à plusieurs groupes. */
(() => {
  const q = (s) => document.querySelector(s),
    qa = (s) => [...document.querySelectorAll(s)];
  const N = () => (window.NNTU ? NNTU() : null);
  const juste = (k) => {
    const L = qa("#nng ." + k);
    return L.length > 0 && L.every((b) => b.classList.contains("ok"));
  };
  // les cases d'une ligne (nr) ou d'une colonne (nk)
  const cases = (t, i) => {
    const { W, H } = N();
    return t === "nr" ? [...Array(W).keys()].map((x) => i * W + x) : [...Array(H).keys()].map((y) => y * W + i);
  };
  // la meilleure leçon du niveau : [numéro, sorte], sorte 0 = pleine, 1 = un seul groupe, 2 = plusieurs
  const choisir = (t) => {
    const z = N(),
      I = t === "nr" ? z.R : z.C,
      m = t === "nr" ? z.W : z.H;
    let b = null;
    I.forEach((c, i) => {
      if (!c.length || juste(t + i)) return;
      const s = c.length > 1 || c[0][0] < 2 ? 2 : c[0][0] === m ? 0 : 1,
        n = s === 2 ? c.length * 100 - Math.max(...c.map((x) => x[0])) : -c[0][0];
      if (!b || s < b[1] || (s === b[1] && n < b[2])) b = [i, s, n];
    });
    return b;
  };
  // le prochain groupe à colorier : de sa première case vide à sa dernière (partir d'une case coloriée l'effacerait)
  const groupe = (t, i) => {
    const z = N(),
      G = [];
    let d = null;
    cases(t, i).forEach((c) => (z.S[c] ? (d || G.push((d = [])), d.push(c)) : (d = null)));
    const v = (G.find((x) => x.some((c) => z.g[c] <= 0)) || []).filter((c) => z.g[c] <= 0);
    return v.length ? [v[0], v[v.length - 1]] : null;
  };
  const cel = (i) => GUIDE.milieu(`#nng .nnc[data-i="${i}"]`);
  const etape = (t, T3, plus) => {
    let k = -1;
    return {
      saute: () => {
        const b = choisir(t);
        if (!b) return !0;
        k = b[0];
        const c = (t === "nr" ? N().R : N().C)[k].map((x) => x[0]);
        txt = T(T3[b[1]], { n: c.join(" ") });
        return !1;
      },
      t: () => txt,
      halo: () => qa(`#nng .${t}${k}:not(:empty)`),
      trajet: () => {
        const v = groupe(t, k);
        return v && (v[0] === v[1] ? [cel(v[0])] : v.map(cel));
      },
      jusqua: () => juste(t + k),
      ...plus,
    };
  };
  let txt = "";
  const PLUSIEURS = "<b>{n}</b> : un groupe par chiffre, avec un <b>vide</b> entre eux.";
  TJ.ajouter("nono", {
    ecran: () => cur === "nono" && playing && !!q("#nng .nnc"),
    garde: () => cur === "nono" && !!q("#nng"),
    evite: "#nng",
    etapes: [
      etape("nr", ["<b>{n}</b> : colorie {n} cases, donc toute la ligne.", "<b>{n}</b> : colorie {n} cases <b>de suite</b>, ici.", PLUSIEURS]),
      etape("nk", ["Pareil pour cette colonne : <b>{n}</b> cases.", "Et cette colonne : <b>{n}</b> cases <b>de suite</b>.", PLUSIEURS], { apres: 1500 }),
    ],
    fin: "Les chiffres te guident : une <b>image</b> se cache ici !",
    aides: [
      { id: "croix", si: (r) => r > 9, t: "Le <b>×</b> marque les cases qui restent vides.", sel: "#nnp .nnx" },
      { id: "indice", si: (r) => r > 16, t: "L’<b>ampoule</b> révèle une ligne.", sel: ".hintb" },
    ],
  });
})();
