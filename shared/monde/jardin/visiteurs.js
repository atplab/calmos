/* Jardin, étape 2 (déc. 2026) : visiteurs et carnet.
   - Les visiteurs sont les espèces de l'Aquarium (dessins fishSVG), à sa demande, pour rester cohérent.
   - Chacun aime certaines plantes (adultes ou fleuries) ; il passe quand on n'est pas là, par créneaux de 2 h,
     avec une chance fixée par créneau (même résultat à chaque ouverture : tirage pseudo-aléatoire stable).
   - Toucher un visiteur : sa fiche, et son cadeau en bulles une fois par créneau. Première venue = « Nouveau ! ».
   - Carnet : plantes découvertes et visiteurs rencontrés, avec un indice pour ceux qu'on n'a pas encore vus.
   État dans jd : c.v { id: nombre de visites vues }, vg { id: n° du dernier créneau dont le cadeau est pris }. */
(() => {
  if (!window.JD || typeof fishSVG !== "function") return;
  const J = JD, F = (n) => (+n).toFixed(1);
  const CR = 2 * 36e5; // créneau de 2 h
  /* sh : dessin de l'aquarium ; aime : espèces de plantes ; fl : il faut une plante fleurie ; nuit : 1 la nuit seulement,
     -1 le jour seulement ; sol : marche sur le sable ; w : largeur ; p : chance par créneau ; c : cadeau en bulles */
  const VIS = [
    { id: "clown", n: "Poisson-clown", sh: "zv_clown", aime: ["anemone"], w: 46, p: 0.75, c: 6, h: "Vit dans les anémones" },
    { id: "crevette", n: "Crevette", sh: "zv_crevette", aime: ["anemone", "raisin"], sol: 1, w: 54, p: 0.65, c: 5, h: "Aime les anémones et les perles vertes" },
    { id: "bernard", n: "Bernard-l’ermite", sh: "zv_bernard", aime: ["champi", "tube"], sol: 1, w: 52, p: 0.6, c: 6, h: "Aime les coraux posés sur le sable" },
    { id: "papillon", n: "Poisson-papillon", sh: "zn_papillon", aime: ["tube", "champi"], fl: 1, w: 44, p: 0.55, c: 8, h: "Vient voir les coraux en fleur" },
    { id: "hippo", n: "Hippocampe", sh: "zv_hippo", aime: ["laitue", "posidonie", "gorgone"], w: 92, p: 0.5, c: 9, h: "Se cache dans les herbiers" },
    { id: "crabe", n: "Crabe", sh: "zv_crabe", aime: ["anubias", "fougere"], sol: 1, w: 56, p: 0.55, c: 7, h: "Aime les larges feuilles" },
    { id: "chirurgien", n: "Poisson-chirurgien", sh: "zn_chirurgien", aime: ["kelp", "cabomba"], w: 52, p: 0.45, c: 10, h: "Nage autour des grandes tiges" },
    { id: "mandarin", n: "Poisson-mandarin", sh: "zv_mandarin", aime: ["raisin", "plumerose"], fl: 1, w: 50, p: 0.35, c: 12, h: "Aime les plantes roses et les perles" },
    { id: "meduse", n: "Méduse", sh: "zv_meduse", aime: ["lilas", "anemone", "fougere"], nuit: 1, w: 62, p: 0.6, c: 8, h: "Ne sort que la nuit" },
    { id: "lanterne", n: "Poisson-lanterne", sh: "zv_lanterne", aime: ["fougere", "lilas"], nuit: 1, fl: 1, w: 62, p: 0.35, c: 14, h: "Suit les lueurs de la nuit" },
    { id: "homard", n: "Homard", sh: "zv_homard", aime: ["kelp"], nuit: 1, sol: 1, w: 64, p: 0.4, c: 12, h: "Se promène la nuit sous le kelp" },
    { id: "perroquet", n: "Poisson-perroquet", sh: "zn_perroquet", aime: ["champi", "tube", "gorgone"], tous: 1, w: 56, p: 0.45, c: 18, h: "Veut trois sortes de coraux" },
    { id: "bhippo", n: "Petit hippocampe rose", sh: "zn_bhippo", aime: ["gorgone", "plumerose"], tous: 1, fl: 1, w: 80, p: 0.3, c: 20, h: "Très rare : gorgone et cabomba rose en fleur" },
    { id: "cristal", n: "Poisson cristal", sh: "crys", g: "grotte", aime: ["champilune", "anemonelune"], w: 60, p: 0.5, c: 22, h: "Ne vit que dans la grotte lumineuse" },
    { id: "napoleon", n: "Poisson Napoléon", sh: "zn_napoleon", g: "recif", aime: ["arcenciel", "table"], w: 80, p: 0.45, c: 24, h: "Ne vit que dans le récif arc-en-ciel" },
    { id: "tortue", n: "Tortue de mer", sh: "zv_tortue", aime: ["laitue", "posidonie", "kelp", "kelpgeant"], un2: 1, w: 100, p: 0.3, c: 25, h: "Rare : veut un vrai herbier, deux sortes de grandes plantes" },
  ];
  const VI = Object.fromEntries(VIS.map((v) => [v.id, v]));
  const hash = (a, b) => {
    let h = 2166136261;
    for (const c of a + "|" + b) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    return (h % 10000) / 10000;
  };
  /* plantes qui l'attirent dans le jardin (adultes, ou fleuries si fl) */
  const attirants = (s, v, t) => {
    const P = J.G(s).p.filter((x) => v.aime.includes(x.e) && J.etape(x, t) >= (v.fl ? 4 : 3));
    if (v.tous && !v.aime.every((e) => P.some((x) => x.e === e))) return [];
    if (v.un2 && new Set(P.map((x) => x.e)).size < 2) return [];
    return P;
  };
  /* visiteurs présents pendant le créneau courant (4 au plus) */
  function presents(s, t = Date.now()) {
    const n = J.nuit(), cr = Math.floor(t / CR), L = [];
    VIS.forEach((v) => {
      if ((v.nuit === 1 && !n) || (v.nuit === -1 && n)) return;
      if (v.g && v.g !== J.gc()) return;
      const P = attirants(s, v, t);
      if (!P.length) return;
      /* nettoyer le jardin (étape 3) peut faire venir un visiteur de plus : s.ap = { id, cr } */
      const force = s.ap && s.ap.id === v.id && s.ap.cr === cr;
      if (!force && hash(v.id, cr) > v.p) return;
      L.push({ v, x: P[Math.floor(hash(v.id + "x", cr) * P.length)] });
    });
    L.sort((a, b) => hash(a.v.id + "o", cr) - hash(b.v.id + "o", cr));
    return { cr, L: L.slice(0, 4) };
  }
  const dessin = (sh, cx, cy, w, flip) => {
    let s = fishSVG({ sh, b: "#ff7a4d", f: "#ffb089" });
    const h = (w * 64) / 84;
    s = s.replace("<svg ", `<svg x="${F(cx - w / 2)}" y="${F(cy - h / 2)}" width="${F(w)}" height="${F(h)}" `);
    return flip ? `<g transform="translate(${F(2 * cx)} 0) scale(-1 1)">${s}</g>` : s;
  };
  /* visiteurs dans la scène */
  J.HK.scene.push((s, t, n) => {
    const { cr, L } = presents(s, t);
    const vg = s.vg || {};
    return L.map(({ v, x }, i) => {
      const P = J.PL(x.k), sp = J.ES[x.e], haut = J.HT[sp.tp] * P.sc;
      const flip = hash(v.id + "f", cr) < 0.5 ? 1 : 0;
      const cx = Math.max(30, Math.min(360, P.x + (flip ? -1 : 1) * (14 + v.w * 0.3)));
      const cy = v.sol ? P.y - v.w * 0.22 : P.y - haut * (0.45 + 0.4 * hash(v.id + "y", cr));
      const cadeau = vg[v.id] !== cr;
      const halo = n && v.nuit ? `<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(v.w * 0.75)}" fill="url(#jdvh)"/>` : "";
      return `<g class="jdv${v.sol ? " sol" : ""}" data-a="jdv" data-v="${v.id}" style="--vd:${F(7 + i * 1.7)}s;--vl:${F(-i * 2.3)}s">${halo}<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(v.w * 0.6)}" fill="#000" fill-opacity="0"/>${dessin(v.sh, cx, cy, v.w, flip)}${cadeau ? `<g class="jdvc"><circle cx="${F(cx + v.w * 0.32)}" cy="${F(cy - v.w * 0.42)}" r="8.5" fill="url(#jdbul)" stroke="#e8fbff" stroke-width="1"/><circle cx="${F(cx + v.w * 0.32 - 2.6)}" cy="${F(cy - v.w * 0.42 - 3)}" r="2.2" fill="#fff"/></g>` : ""}</g>`;
    }).join("") + `<defs><radialGradient id="jdvh"><stop offset="0" stop-color="#b8a0ff" stop-opacity=".45"/><stop offset="1" stop-color="#b8a0ff" stop-opacity="0"/></radialGradient></defs>`;
  });
  const nomsPlantes = (v) => v.aime.map((e) => (J.ES[e] ? T(J.ES[e].n) : e)).join(", ");
  const grand = (sh, w = 150) => `<svg viewBox="0 -8 84 64" style="width:${w}px;height:auto">${fishSVG({ sh, b: "#ff7a4d", f: "#ffb089" }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg>`;
  /* fiche d'un visiteur (et son cadeau) */
  function fiche(id) {
    const v = VI[id];
    if (!v) return;
    const s = J.lire(), { cr, L } = presents(s);
    if (!L.some((o) => o.v.id === id)) return J.redessiner();
    s.c = s.c || {};
    s.c.v = s.c.v || {};
    const nouveau = !s.c.v[id];
    s.vg = s.vg || {};
    let don = 0;
    if (s.vg[id] !== cr) {
      s.vg[id] = cr;
      don = v.c * (nouveau ? 2 : 1);
      if (!(typeof UNL === "function" && UNL())) (fl += don), st.set("fl", fl);
      s.xp += nouveau ? 10 : 2;
      s.c.v[id] = (s.c.v[id] || 0) + 1;
      try {
        sfx(880, 0.08);
        setTimeout(() => sfx(1320, 0.1), 80);
      } catch (e) {}
    }
    J.ecrire(s);
    chip();
    J.feuille(`${nouveau ? '<span class="jdnew">Nouveau !</span>' : ""}<div class="jdvf">${grand(v.sh)}</div><p class="jdinfo">${v.h}. Il aime : ${nomsPlantes(v)}.</p>${don ? `<p class="jdgift"><i></i>Il t’a laissé <b>${don} bulles</b>${nouveau ? " pour sa première visite" : ""}.</p>` : `<p class="jdnote">Tu as déjà pris son cadeau. Il en laissera un autre plus tard.</p>`}<div class="jdbt"><button class="jdbtn" data-a="jdx">Merci !</button></div>`, { t: v.n });
    J.redessiner();
  }
  /* carnet */
  let onglet = "v";
  function carnet(o) {
    onglet = o || onglet;
    const s = J.lire(), c = s.c || {}, cp = Object.assign({}, c.p || {}), cv = c.v || {};
    J.G(s).p.concat(s.r).forEach((x) => (cp[x.e] = 1));
    const nP = J.ESP.filter((e) => cp[e.e]).length, nV = VIS.filter((v) => cv[v.id]).length, R = Object.keys(c.r || {});
    const TB = [
      ["p", "Plantes " + nP + "/" + J.ESP.length, `<svg viewBox="-60 -150 120 160" aria-hidden="true">${J.mini("rubis", 4).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`, ["#c8f7c0", "#2fae6e"], "jdcn", onglet === "p"],
      ["v", "Visiteurs " + nV + "/" + VIS.length, `<svg viewBox="0 -8 84 64" aria-hidden="true">${fishSVG({ sh: "zv_clown", b: "#ff7a4d", f: "#ffb089" }).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`, ["#ffe08a", "#f39a3a"], "jdcn", onglet === "v"],
      ["r", "Rares " + R.length, '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5 L24.6 14.3 L34.8 15.8 L27.4 23 L29.2 33.2 L20 28.4 L10.8 33.2 L12.6 23 L5.2 15.8 L15.4 14.3 Z" fill="#ffd54a" stroke="#e0a020" stroke-width="1.2" stroke-linejoin="round"/><path d="M31 6v5M28.5 8.5h5M9 28v4M7 30h4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>', ["#e0c6ff", "#8a5ee0"], "jdcn", onglet === "r"],
    ];
    J.vignettesJ && J.vignettesJ();
    const LK = J.LOCK || "";
    const esc3 = (x) => String(x).replace(/"/g, "&quot;");
    /* carte de l'aquarium : fond peint du jardin, dessin en grand ; inconnu = silhouette sombre + cadenas */
    const carte = (o) => `<div class="bqc jdcc jg-${o.g}${o.lk ? " lk" : ""}"${o.a ? ` data-a="${o.a}" data-v="${esc3(o.v)}" role="button" tabindex="0"` : ""} aria-label="${esc3(o.n)}"><div class="bqart${o.f ? " jdfa2" : ""}">${o.art}</div><b class="bqn">${o.n}</b>${o.p || ""}</div>`;
    const fish = (sh) => `<svg viewBox="0 -8 84 64" aria-hidden="true">${fishSVG({ sh, b: "#ff7a4d", f: "#ffb089" }).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
    let h = "";
    if (onglet === "p")
      h = J.ESP.map((e) =>
        cp[e.e]
          ? carte({ g: e.g || J.gc(), art: J.artP(e.e), n: e.n, a: "jdfc", v: e.e })
          : carte({ g: e.g || J.gc(), lk: 1, art: J.artP(e.e), n: "???", p: `<span class="bqp lkp">${LK} Niveau ${e.nv}</span>`, a: "bqlk", v: "Une plante à découvrir : elle s’ouvre au niveau " + e.nv + " du jardin." }),
      ).join("");
    else if (onglet === "r")
      h = R.length
        ? R.map((k) => {
            const [e, c2] = k.split(":");
            return J.ES[e] && J.VAR[c2] ? carte({ g: J.ES[e].g || J.gc(), art: J.artP(e, c2), n: J.ES[e].n, p: `<span class="bqp own">${J.VAR[c2].n}</span>` }) : "";
          }).join("")
        : `<p class="bqvide">Les couleurs rares viennent des petites envies des plantes, des boutures en taillant et des pousses nées entre deux voisines en fleur.</p>`;
    else
      h = VIS.map((v) =>
        cv[v.id]
          ? carte({ g: v.g || J.gc(), f: 1, art: fish(v.sh), n: v.n, p: `<span class="bqp own">${cv[v.id]} visite${cv[v.id] > 1 ? "s" : ""}</span>` })
          : carte({ g: v.g || J.gc(), f: 1, lk: 1, art: fish(v.sh), n: "???", p: `<span class="bqp lkp">${LK} Indice</span>`, a: "bqlk", v: v.h + "." }),
      ).join("");
    J.feuille(`<div class="bqgw"><div class="bqg" style="--c:3;--ch:168px">${h}</div></div>`, { t: "Carnet du jardin", g: 1, tb: TB });
  }
  J.HK.dock.push(() => {
    const s = J.lire(), cv = (s.c && s.c.v) || {}, { L } = presents(s), neuf = L.some((o) => !cv[o.v.id]);
    return J.rond("jdcn", "jdrc", '<path d="M4 5.5c2.6-1.5 5.4-1.5 8 .5 2.6-2 5.4-2 8-.5V19c-2.6-1.5-5.4-1.5-8 .5-2.6-2-5.4-2-8-.5V5.5Z"/><path d="M12 6v13.5"/>', "Carnet", neuf ? '<i class="jddot"></i>' : "");
  });
  /* à l'ouverture : un nouveau visiteur se présente tout seul */
  J.HK.ouvert.push((s) => {
    const cv = (s.c && s.c.v) || {}, { L } = presents(s), o = L.find((o) => !cv[o.v.id]);
    o && setTimeout(() => document.querySelector(".jdfs") && !document.querySelector(".jdsh.open") && fiche(o.v.id), 900);
  });
  setTimeout(() => Object.assign(act, { jdv: fiche, jdcn: carnet }), 0);
  J.VIS = VIS;
  J.presents = presents;
})();
