/* Synchro de compte, clés en plus (v2004, à sa demande « Corrige tout ») : tutoriels vus, progrès propres à
   certains jeux, achats en bulles, records des modes infinis. Voyagent dans le champ kx du document de chaque
   appareil (synchronisation.js : push → kxRead, onSnap → kxApply). Règle : on garde le plus avancé, rien ne recule.
   Types : n = nombre ou vrai/faux (le plus grand ; -1 « Revoir le tutoriel » n'est jamais écrasé)
           u = liste (union)   o = objet ou tableau de nombres (le plus grand par case)
           w = { own, cur } styles achetés (union des own)   i = records inf:<jeu> (30 meilleurs par clé)
           r = le plus récent gagne (heure locale sync:kt) : sac de pêche, style choisi, séances…
   Compteurs (Motuiles coups, Carcaché manches…) : le plus grand, donc deux appareils joués en même temps
   ne s'additionnent pas ; aucun ne recule. */
const KXT = [
  [/^(tu|tj):[a-z0-9_]+$/, "n"],
  [/^(zn:tut|bi:guide|gf:seen|scr:seen|nb:vu|ct:vu|app:wel2|stx:i|sty:i|zj:vu|zj:inv|zj:bv)$/, "n"],
  [/^(gf:lv|gf:n|cn:lv|ch:il|dm:il|nb:lv|nb:clv|nb:rlv|nb:rbest|scr:cp|scr:pf|scr:ialv|cc:mc|cc:g|cc:w|wd:fin|zc:best|zc:lv|zg:best|zg:lv|sol:inf|qzl:bq|qzl:bb)$/, "n"],
  [/^pe:(u2|u4|u2n|u4n|u2s|w)$/, "n"],
  [/^(sol:d|cd:d|cb:d|ah:d|qz:ok|bi:own|ah:own|xs:own|ds:own|g:unl|g:tap|zj:g)$/, "u"],
  [/^(rc:niv|rc:inf|bi:w)$/, "o"],
  [/^(scr:sk|ch:sk|fl:sk)$/, "w"],
  [/^inf:(?!ls$|sh$)[a-z0-9_]+$/, "i"],
  [/^(pe:bag|pe:cmd|pe:wd|zn:st|bi:skin|ah:skin|gf:sk|gf:bd|gf:st|nb:st|wd:fd|sty:s|jd|zj:l)$/, "r"],
];
const kxType = (k) => {
  for (const [re, t] of KXT) if (re.test(k)) return t;
  return "";
};
const KX = (() => {
  const num = (v) => (true === v ? 1 : false === v || null == v ? 0 : +v);
  const isNum = (v) => "boolean" == typeof v || ("number" == typeof v && isFinite(v));
  const obj = (v) => v && "object" == typeof v;
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* fusion de la valeur locale l et d'une valeur reçue v selon le type ; renvoie la nouvelle valeur locale */
  function fus(t, l, v) {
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
      if ("r" !== kxType(k)) return;
      const m = Object.assign({}, st.get("sync:kt", {}) || {});
      m[k] = Date.now();
      st.set("sync:kt", m);
    },
    read() {
      const o = {},
        T = st.get("sync:kt", {}) || {};
      keys().forEach((k) => {
        const v = st.get(k, null);
        null != v && (o[k] = "r" === kxType(k) ? [v, +T[k] || 0] : v);
      });
      return o;
    },
    /* L = documents kx des autres appareils ; renvoie le nombre de clés changées ici */
    apply(L) {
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
              if (null != l && (+v[1] || 0) <= (+T[k] || 0)) return;
              ((r = v[0]), (T[k] = +v[1] || 0));
            } else r = fus(t, l, v);
            eq(r, l) || (st.set(k, r), n++);
          });
      });
      n && st.set("sync:kt", T);
      return n;
    },
    fus,
  };
})();
