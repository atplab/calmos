/* Synchro de compte, clés en plus (v2004, à sa demande « Corrige tout ») : tutoriels vus, progrès propres à
   certains jeux, achats en bulles, records des modes infinis. Voyagent dans le champ kx du document de chaque
   appareil (synchronisation.js : push → kxRead, onSnap → kxApply). Règle : on garde le plus avancé, rien ne recule.
   Types : n = nombre ou vrai/faux (le plus grand ; -1 « Revoir le tutoriel » n'est jamais écrasé)
           u = liste (union)   o = objet ou tableau de nombres (le plus grand par case)
           w = { own, cur } styles achetés (union des own)   i = records inf:<jeu> (30 meilleurs par clé)
           r = le plus récent gagne (heure locale sync:kt) : sac de pêche, style choisi, tutoriels éteints…
           e = étoiles par niveau (la plus grande par case)   m = moments de calme d’Escale (totaux les plus grands,
           série du jour le plus récent)   j = jardin (le plus avancé, xp ; à égalité le plus récent)
           d = déménagement (dg:s) : la ville la plus avancée ; à égalité la plus récente ; maisons aidées et visites réunies
           a = calendrier de l'avent { d: { jour: 1 } } (union des cases ouvertes)
           v = notifications vues { id : minute × 4 + état } : l'état le plus avancé et la minute la plus récente, 120 au plus
           p = pierres trouvées à Ricochets (une ligne par pierre)
           r, e, m, j et d voyagent avec leur heure : [valeur, heure]. Avant, e, m et j suivaient « r » : un jardin vide
           ouvert sur un autre appareil effaçait le vrai.
   Compteurs (Motuiles coups, Carcaché manches…) : le plus grand, donc deux appareils joués en même temps
   ne s'additionnent pas ; aucun ne recule. */
const KXT = [
  [/^tu:off$/, "r"], // Réglages › Tutoriels : le dernier choix gagne (avant la ligne tu:…, où le plus grand gagne)
  [/^(tu|tj):[a-z0-9_-]+$/, "n"],
  [/^(zn:tut|bi:guide|gf:seen|scr:seen|nb:vu|ct:vu|app:wel2|stx:i|sty:i|zj:vu|zj:inv|zj:bv|zj:kq|cle:nv)$/, "n"],
  [/^(gf:lv|gf:n|cn:lv|tx:lv|fm:lv|vn:lv|ch:il|dm:il|nb:lv|nb:clv|nb:rlv|nb:rbest|scr:cp|scr:pf|scr:ialv|cc:mc|cc:g|cc:w|wd:fin|zc:best|zc:lv|zg:best|zg:lv|sol:inf|qzl:bq|qzl:bb)$/, "n"],
  [/^pe:(u\d+|u\d+n|u2s|w)$/, "n"], // mondes ouverts, annoncés (les prochains mondes suivent tout seuls)
  /* v2165 : niveaux et records qui restaient sur l'appareil (Bulles, Récif, Attaque marine, Crabes et leurs niveaux de
     fêtes, Galacfish, Cuisine, Bouchons au ponton, Boule de neige, Ricochets) */
  [/^(bz|zr|zc|zg):(lv|best|bw|rkb|sb|xlv|xbest|xbw)$/, "n"],
  [/^(gf:best|gf:ib|gf:rkb|kz:t|kz:t2|kz:ar\d+|cn:b:\d+|nb:echarpe|nb:gardien|rc:emp|sty:end)$/, "n"],
  [/^(rc:rec|rc:inv|scr:iaw|pe:nuh|pe:lah|pe:ceh)$/, "o"],
  [/^rc:jrn$/, "p"],
  [/^adv:\d{4}$/, "a"],
  [/^(bz:cur|bz:xcur|scr:iagl|pe:cmdr|aq:mar|rc:reg|xs:on)$/, "r"],
  [/^(sol:d|cd:d|cb:d|ah:d|qz:ok|bi:own|ah:own|xs:own|ds:own|g:unl|g:tap|zj:g|rtr:done)$/, "u"],
  [/^(rc:niv|rc:inf|bi:w|ml:niv)$/, "o"], // ml:niv = Matchalot, { niveau : 1 normal, 2 difficile }
  [/^(scr:sk|ch:sk|fl:sk)$/, "w"],
  [/^inf:(?!ls$|sh$)[a-z0-9_]+$/, "i"],
  [/^(pe:bag|pe:cmd|pe:wd|bi:skin|ah:skin|gf:sk|gf:bd|wd:fd|sty:s|zj:l)$/, "r"],
  [/^(gf:st|nb:st)$/, "e"],
  [/^zn:st$/, "m"],
  [/^jd$/, "j"],
  [/^av:(z|vu|m|fi|f2|fn|fj|fc|an)$/, "n"],
  [/^av:b$/, "u"], // les niveaux de l'aventure déjà payés en bulles
  [/^dg:s$/, "d"],
  /* v2224 : « déjà vu » (deja-vu.js) */
  [/^(aq:nv|cle:of|na:\d{4})$/, "n"],
  [/^(cv:rd|nw:bl|vt:nd|df:pay|soc:rf)$/, "o"],
  [/^nt:vu$/, "v"],
  [/^(fge:(vu|mel|n)|fgv:(vu|n))$/, "n"], // Fusion à gogo, Sous l'eau : scènes déjà vues, « Réunir » déjà compris (les niveaux réussis sont dans c:)
];
const kxType = (k) => {
  for (const [re, t] of KXT) if (re.test(k)) return t;
  return "";
};
const kxH = (t) => /^[remjd]$/.test(t); // types qui voyagent avec leur heure
const KX = (() => {
  const num = (v) => (true === v ? 1 : false === v || null == v ? 0 : +v);
  const isNum = (v) => "boolean" == typeof v || ("number" == typeof v && isFinite(v));
  const obj = (v) => v && "object" == typeof v;
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* jardin : une plante vendue ou compostée sur un appareil (jd.vd) ne revient pas avec l'état d'un autre ; g = état gardé, o = l'autre.
     La première heure gagne : celui qui l'a vendue après rend ses bulles (jardin.js, doubles). */
  function ventes(g, o) {
    if (!obj(g) || !obj(o) || !obj(o.vd)) return g;
    const d = Object.assign({}, g.vd);
    let n = 0,
      c = 0;
    Object.entries(o.vd).forEach(([k, x]) => {
      if (!d[k]) c += +x[2] || 0;
      if (!d[k] || x[0] < d[k][0]) (d[k] = x), n++;
    });
    if (!n) return g;
    const la = (L) => (Array.isArray(L) ? L.filter((x) => !(x && d[x.e + ":" + x.sd])) : L),
      r = Object.assign({}, g, { vd: d, r: la(g.r) });
    g.j && g.j.lagon && (r.j = Object.assign({}, g.j, { lagon: Object.assign({}, g.j.lagon, { p: la(g.j.lagon.p) }) }));
    c && (r.pk = Math.min(99, (+g.pk || 0) + c));
    return r;
  }
  /* notifications vues : les 120 plus récentes, dans un ordre fixe (le même sur tous les appareils) */
  const vus = (o) =>
    Object.fromEntries(
      Object.entries(o)
        .sort((a, b) => (b[1] >> 2) - (a[1] >> 2) || (a[0] < b[0] ? -1 : 1))
        .slice(0, 120),
    );
  /* fusion de la valeur locale l et d'une valeur reçue v selon le type ; renvoie la nouvelle valeur locale */
  function fus(t, l, v, tl, tv) {
    if (null == v) return l;
    if (null == l) return "r" === t ? l : v;
    switch (t) {
      case "n":
        if (!isNum(v) || !isNum(l)) return l;
        return num(l) >= 0 && num(v) > num(l) ? v : l;
      case "u":
        if (!Array.isArray(v) || !Array.isArray(l)) return l;
        return l.concat(v.filter((x) => !l.some((y) => eq(x, y))));
      case "o": {
        if (Array.isArray(l) && Array.isArray(v)) {
          const r = l.slice();
          v.forEach((x, i) => isNum(x) && (!isNum(r[i]) || num(x) > num(r[i])) && (r[i] = x));
          return r;
        }
        if (!obj(l) || !obj(v) || Array.isArray(l) || Array.isArray(v)) return l;
        const r = Object.assign({}, l);
        Object.entries(v).forEach(([k, x]) => isNum(x) && (!isNum(r[k]) || num(x) > num(r[k])) && (r[k] = x));
        return r;
      }
      case "e":
        return fus("o", l, v);
      case "v": {
        if (!obj(l) || !obj(v)) return l;
        const r = Object.assign({}, l);
        Object.entries(v).forEach(([k, x]) => {
          const y = +r[k] || 0;
          +x > 0 && (r[k] = Math.max(x >> 2, y >> 2) * 4 + Math.max(x & 3, y & 3));
        });
        return vus(r);
      }
      case "a":
        return obj(l) && obj(v) && obj(v.d) ? Object.assign({}, l, { d: fus("o", obj(l.d) ? l.d : {}, v.d) }) : l;
      case "p":
        if (!Array.isArray(v) || !Array.isArray(l)) return l;
        return l.concat(v.filter((x) => obj(x) && !l.some((y) => y.t === x.t))).sort((x, y) => (+x.d || 0) - (+y.d || 0));
      case "m": {
        // m, n = totaux ; d, s = dernier jour et série : ceux du jour le plus récent
        const g = (k) => Math.max(+l[k] || 0, +v[k] || 0),
          a = String(l.d || ""),
          b = String(v.d || ""),
          x = b > a ? v : l, // le jour le plus récent
          y = b > a ? l : v,
          suite = Math.round((Date.parse(x.d) - Date.parse(y.d)) / 864e5) === 1, // séances deux jours de suite, sur deux appareils
          c = a === b ? { d: a, s: g("s") } : { d: x.d, s: Math.max(+x.s || 0, suite ? (+y.s || 0) + 1 : 0) };
        return Object.assign({}, l, c, { m: g("m"), n: g("n") });
      }
      case "j": {
        const a = +l.xp || 0,
          b = +v.xp || 0,
          g = b > a || (b === a && tv > tl) ? v : l;
        return ventes(g, g === v ? l : v);
      }
      case "d": {
        const av = (x) => (+(x.voy || {}).v || 0) * 100 + Object.keys(x.ville || {}).length * 10 + ((x.pl || {}).fait ? 5 : 0) + Object.values(x.niv || {}).reduce((a, b) => a + (+b || 0), 0) / 1e3,
          a = av(l),
          b = av(v),
          g = b > a || (b === a && tv > tl) ? v : l, // la base : le plus avancé
          o = g === v ? l : v,
          r = Object.assign({}, o, g, { ville: Object.assign({}, o.ville, g.ville), niv: fus("o", o.niv || {}, g.niv || {}) }),
          q = (g.zeni || {}).q || {},
          p = (o.zeni || {}).q || {};
        /* sa maison et sa façade : la dernière décorée, d'où qu'elle vienne ; les petites quêtes ne reculent pas */
        const m = tv > tl ? v : l;
        const z = m.zeni || g.zeni || o.zeni;
        z && (r.zeni = Object.assign({}, z, { q: Object.assign({}, p, q, { clients: Math.max(+q.clients || 0, +p.clients || 0), visites: [...new Set((q.visites || []).concat(p.visites || []))] }) }));
        (m.amis || o.amis || g.amis) && (r.amis = m.amis || g.amis || o.amis);
        return r;
      }
      case "w": {
        if (!obj(l) || !obj(v)) return l;
        const o = Object.assign({}, obj(v.own) ? v.own : {}, obj(l.own) ? l.own : {});
        return Object.assign({}, l, { own: o, cur: l.cur || v.cur });
      }
      case "i": {
        if (!obj(l) || !obj(v)) return l;
        const r = Object.assign({}, l);
        Object.entries(v).forEach(([k, x]) => {
          const L = (y) => ("number" == typeof y ? [{ s: y, t: 0 }] : Array.isArray(y) ? y : []);
          const a = L(r[k]),
            b = L(x).filter((p) => obj(p) && +p.s > 0 && !a.some((q) => q.s === p.s && q.t === p.t));
          b.length && (r[k] = a.concat(b).sort((p, q) => q.s - p.s).slice(0, 30));
        });
        return r;
      }
    }
    return l;
  }
  const keys = () => {
    const K = new Set(Object.keys(mem));
    try {
      for (let i = 0; i < localStorage.length; i++) K.add(localStorage.key(i));
    } catch (e) {}
    return [...K].filter(kxType);
  };
  return {
    /* heure de la dernière modif locale d'une clé « r » (appelé par onSet) */
    touch(k) {
      if (!kxH(kxType(k))) return;
      const m = Object.assign({}, st.get("sync:kt", {}) || {});
      m[k] = Date.now();
      st.set("sync:kt", m);
    },
    read() {
      const o = {},
        T = st.get("sync:kt", {}) || {};
      keys().forEach((k) => {
        const v = st.get(k, null);
        null != v && (o[k] = kxH(kxType(k)) ? [v, +T[k] || 0] : v);
      });
      return o;
    },
    /* seulement les « déjà vu » d'une fiche */
    seul: (x) => Object.fromEntries(Object.entries(x || {}).filter(([k]) => /^(aq:nv|cle:of|na:\d{4}|cv:rd|nw:bl|vt:nd|df:pay|soc:rf|nt:vu)$/.test(k))),
    /* L = documents kx des autres appareils ; renvoie le nombre de clés changées ici
       premier : l'appareil rejoint le compte ; son sac de pêche est réuni à celui du compte au lieu de le remplacer */
    apply(L, premier) {
      let n = 0;
      const T = Object.assign({}, st.get("sync:kt", {}) || {});
      L.forEach((x) => {
        obj(x) &&
          Object.entries(x).forEach(([k, v]) => {
            const t = kxType(k);
            if (!t) return;
            const l = st.get(k, null);
            let r;
            if ("r" === t) {
              if (!Array.isArray(v) || null == v[0]) return;
              const tl = +T[k] || 0,
                tv = +v[1] || 0;
              if (premier && "pe:bag" === k && obj(l)) ((r = fus("o", l, v[0])), (T[k] = Math.max(tl, tv) + 1));
              else {
                if (null != l && tv <= tl) return;
                ((r = v[0]), (T[k] = tv));
              }
            } else if (kxH(t)) {
              if (!Array.isArray(v) || !obj(v[0])) return;
              const tl = +T[k] || 0,
                tv = +v[1] || 0;
              r = obj(l) ? fus(t, l, v[0], tl, tv) : v[0];
              tv > tl && (T[k] = tv);
            } else r = fus(t, l, v);
            eq(r, l) || (st.set(k, r), n++);
          });
      });
      n && st.set("sync:kt", T);
      return n;
    },
    fus,
    vus,
  };
})();
