const SOA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const SOR = /^[A-HJKMNP-Z2-9]{8}$/;
const SOK = /^[A-Za-z0-9_-]{1,128}$/;
const SG = 5;
const SMAX = 30;
const SCAP = 5e4;
const SO = {
  pf: "",
  st: "off",
  col: null,
  uid: "",
  unsub: null,
  t10: null,
  got: !1,
  can: !0,
  P: {},
  R: null,
  rec: {},
  gt: +st.get("soc:gt", 0) || 0,
  cf: "",
  cft: null,
  rm: "",
  rmt: null,
  in: "",
  nm: null,
  m: "",
  merr: !1,
  ms: "",
  mse: !1,
  busy: !1,
  again: !1,
  pt: null,
  want: !1,
  h: "",
  rk: "",
  we: !1,
  tries: 0,
};
function socDay() {
  return new Date().toLocaleDateString("sv");
}
const socOn = () => {
  const e = $("#nav>.on");
  return !!e && "soc" === e.dataset.v;
};
const socDev = () => {
  let e = st.get("sync:dev", "");
  return (e || ((e = Math.random().toString(36).slice(2, 10)), st.set("sync:dev", e)), e);
};
const socNew = () => {
  const e = new Uint32Array(8);
  return (
    window.crypto && crypto.getRandomValues
      ? crypto.getRandomValues(e)
      : e.forEach((t, a) => {
          e[a] = Math.floor(4294967296 * Math.random());
        }),
    Array.from(e, (e) => SOA[e % 31]).join("")
  );
};
const socNorm = (e) =>
  String(e || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
const socFmt = (e) => (e ? e.slice(0, 4) + "-" + e.slice(4) : "");
function socMerge(e, t) {
  const a = { code: "", name: "", nt: -1, fr: {}, s: {}, d: {}, sg: {}, cg: {}, cf: {}, av: null };
  return (
    [e, t].forEach((e) => {
      if (!e || "object" != typeof e) return;
      if (
        (!a.code && "string" == typeof e.code && SOR.test(e.code) && (a.code = e.code),
        e.g && "object" == typeof e.g && (+e.g.t || 0) >= ((a.g && a.g.t) || 0))
      ) {
        const t = (e) => Math.max(0, Math.floor(+e) || 0);
        a.g = {
          p: Math.min(SMX, t(e.g.p)),
          n: Math.min(99999, t(e.g.n)),
          f: Math.min(99, t(e.g.f)),
          t: +e.g.t || 0,
          x: Math.min(999, t(e.g.x)),
          ...(window.HISTO && HISTO.lis(e.g.h) ? { h: HISTO.lis(e.g.h) } : {}),
          ...(Array.isArray(e.g.j)
            ? {
                j: e.g.j
                  .filter((e) => Array.isArray(e) && "string" == typeof e[0] && /^[a-z0-9]{1,16}$/.test(e[0]) && +e[1] > 0)
                  .slice(0, 10)
                  .map((e) => [e[0], Math.min(99999, t(e[1])), Math.min(99999, t(e[2]))].concat(+e[3] > 0 ? [Math.min(99999, t(e[3]))] : [])),
              }
            : {}),
        };
      }
      if (e.q && "object" == typeof e.q && WATER.some((t) => t.id === e.q.w)) {
        const t = (Array.isArray(e.q.f) ? e.q.f : [])
            .filter((e) => Array.isArray(e) && FISH.some((t) => t.id === e[0]))
            .slice(0, 40)
            .map((e) => [e[0], aqClN(e[1])]),
          s = (Array.isArray(e.q.d) ? e.q.d : []).filter((e) => DECO.some((t) => t.id === e)).slice(0, 60),
          n = {},
          o = (e) => Math.max(0, Math.min(100, +e || 0));
        (e.q.p &&
          "object" == typeof e.q.p &&
          s.forEach((t) => {
            const a = e.q.p[t];
            Array.isArray(a) && a.length >= 2 && (n[t] = [o(a[0]), o(a[1])]);
          }),
          (a.q = { f: t, d: s, p: n, w: e.q.w }));
      }
      /* profil (déc. 2026) : aquariums ouverts (qs) et fond du profil choisi (pf) */
      Array.isArray(e.qs) &&
        (a.qs = e.qs
          .filter((e) => e && "object" == typeof e && /^(a|b|c|d|e|f|h|po)$/.test(e.v))
          .slice(0, 7)
          .map((e) => ({
            v: e.v,
            n: Math.max(0, Math.min(999, Math.floor(+e.n) || 0)),
            f: (Array.isArray(e.f) ? e.f : []).filter((e) => "string" == typeof e && FISH.some((t) => t.id === e)).slice(0, 6),
          })));
      /* présence légère (port.js) : pr = { g: jeu en cours, t: heure } ; bc = couleur de la barque */
      e.pr &&
        "object" == typeof e.pr &&
        (+e.pr.t || 0) > ((a.pr && a.pr.t) || 0) &&
        (a.pr = { g: "string" == typeof e.pr.g && /^[a-z0-9]{0,16}$/.test(e.pr.g) ? e.pr.g : "", t: +e.pr.t || 0 });
      "string" == typeof e.bc && /^#[0-9a-f]{6}$/.test(e.bc) && (a.bc = e.bc);
      /* look de son Zeni (avatars.js) : zj = { v: look que les versions d'avant la v2114 savent lire (ZJ.ancien), t: heure du
         changement, n: look complet (ZJ.pid), seulement s'il est différent } */
      e.zj &&
        "object" == typeof e.zj &&
        (+e.zj.t || 0) > ((a.zj && a.zj.t) || 0) &&
        "string" == typeof e.zj.v &&
        /^j\d{1,2}\.\d{1,2}\.[a-z.]{0,80}$/.test(e.zj.v) &&
        (a.zj = { v: e.zj.v, t: +e.zj.t, ...("string" == typeof e.zj.n && /^j\d{1,2}\.\d{1,2}\.[a-z.]{0,112}$/.test(e.zj.n) ? { n: e.zj.n } : {}) });
      /* sa maison dans la ville des amis (games/demenagement/pont.js, facades.js) : dg = { v: façade en un mot court, t: heure } */
      e.dg &&
        "object" == typeof e.dg &&
        (+e.dg.t || 0) > ((a.dg && a.dg.t) || 0) &&
        "string" == typeof e.dg.v &&
        /^[a-z0-9.*~_:-]{1,60}$/i.test(e.dg.v) &&
        (a.dg = { v: e.dg.v, t: +e.dg.t });
      /* confidentialité (confidentialite.js) : pv = { s: 1|0 statut en ligne visible, n: 1|0 nouvelles dans le fil, j: 1|0 jeux préférés visibles,
         r: 1|0 trouvable par son pseudo (éteint par défaut, trouver.js), t: heure du choix } */
      e.pv &&
        "object" == typeof e.pv &&
        (+e.pv.t || 0) > ((a.pv && a.pv.t) || 0) &&
        (a.pv = { s: e.pv.s ? 1 : 0, n: e.pv.n ? 1 : 0, j: 0 === e.pv.j ? 0 : 1, r: 1 === e.pv.r ? 1 : 0, t: +e.pv.t || 0 });
      /* Quoi de neuf (nouvelles.js) : nw = mes nouvelles [{i, k "n" niveau | "f" poisson, g, n, f, t}] (14 j, ≤ 10) ;
         bv = mes bravos {"<auteur>~<id>": heure} (21 j, ≤ 60) */
      Array.isArray(e.nw) &&
        e.nw.forEach((d) => {
          if (!d || "object" != typeof d || "string" != typeof d.i || !/^[a-z0-9]{4,16}$/.test(d.i) || ("n" !== d.k && "f" !== d.k)) return;
          const t = Math.max(0, Math.min(1e13, Math.floor(+d.t) || 0));
          if (Date.now() - t > 12096e5) return;
          const x = { i: d.i, k: d.k, t };
          if ("n" === d.k) {
            if ("string" != typeof d.g || !/^[a-z0-9]{1,16}$/.test(d.g)) return;
            ((x.g = d.g), (x.n = Math.max(0, Math.min(1e6, Math.floor(+d.n) || 0))));
          } else {
            if ("string" != typeof d.f || !/^[a-z0-9_]{1,24}$/.test(d.f)) return;
            x.f = d.f;
          }
          const m = a.nw || (a.nw = []);
          m.some((y) => y.i === x.i) || m.push(x);
        });
      e.bv &&
        "object" == typeof e.bv &&
        !Array.isArray(e.bv) &&
        Object.entries(e.bv).forEach(([k, t]) => {
          const q = /^([A-Za-z0-9_-]{1,128})~([a-z0-9]{4,16})$/.exec(k);
          if (!q || !SOK.test(q[1])) return;
          t = Math.max(0, Math.min(1e13, Math.floor(+t) || 0));
          if (!t || Date.now() - t > 18144e5) return;
          const b = a.bv || (a.bv = {});
          t > (b[k] || 0) && (b[k] = t);
        });
      /* visite d'aquarium (vitrine.js) : nr = {"<propriétaire>": jour où je l'ai nourri} ; va = {"<propriétaire>": aquariums applaudis, lettres abcdefhp} */
      e.nr &&
        "object" == typeof e.nr &&
        !Array.isArray(e.nr) &&
        Object.entries(e.nr).forEach(([k, d]) => {
          if (!SOK.test(k) || !(d = Math.max(0, Math.min(1e6, Math.floor(+d) || 0)))) return;
          const m = a.nr || (a.nr = {});
          d > (m[k] || 0) && (m[k] = d);
        });
      e.va &&
        "object" == typeof e.va &&
        !Array.isArray(e.va) &&
        Object.entries(e.va).forEach(([k, v]) => {
          if (!SOK.test(k) || "string" != typeof v || !(v = v.replace(/[^abcdefhp]/g, ""))) return;
          const m = a.va || (a.va = {});
          m[k] = [...new Set(((m[k] || "") + v).split(""))].sort().join("");
        });
      /* conversations (conversations.js) : cm = {"<ami>": heure de mon dernier message} ; l'ami ouvre le suivi de notre
         discussion s'il voit une heure récente pour lui (sinon seules les discussions actives sont suivies) */
      e.cm &&
        "object" == typeof e.cm &&
        !Array.isArray(e.cm) &&
        Object.entries(e.cm).forEach(([k, t]) => {
          if (!SOK.test(k)) return;
          t = Math.max(0, Math.min(1e13, Math.floor(+t) || 0));
          if (!t || Date.now() - t > 2592e6) return;
          const m = a.cm || (a.cm = {});
          t > (m[k] || 0) && (m[k] = t);
        });
      /* cartes à collectionner (shared/cartes/echanges.js) : ct = {t, d: [cartes que je cherche], o: {"<ami>": [[don, carte,
         heure]]} = mes dons pas encore confirmés, a: [dons reçus]} ; le plus récent (t) gagne */
      if (e.ct && "object" == typeof e.ct && (+e.ct.t || 0) > ((a.ct && a.ct.t) || 0)) {
        const C = /^[a-z]{3}[1-9]$/,
          G = /^[a-z0-9]{6,20}$/,
          o = {};
        e.ct.o &&
          "object" == typeof e.ct.o &&
          !Array.isArray(e.ct.o) &&
          Object.entries(e.ct.o)
            .slice(0, 40)
            .forEach(([k, l]) => {
              if (!SOK.test(k) || !Array.isArray(l)) return;
              const m = l
                .filter((x) => Array.isArray(x) && G.test(x[0]) && C.test(x[1]) && +x[2] > 0 && Date.now() - x[2] < 1296e6)
                .slice(0, 10)
                .map((x) => [x[0], x[1], +x[2]]);
              m.length && (o[k] = m);
            });
        a.ct = {
          t: +e.ct.t || 0,
          d: (Array.isArray(e.ct.d) ? e.ct.d : []).filter((x) => "string" == typeof x && C.test(x)).slice(0, 3),
          o,
          a: (Array.isArray(e.ct.a) ? e.ct.a : []).filter((x) => "string" == typeof x && G.test(x)).slice(-40),
        };
      }
      /* déco de la semaine (deco-semaine.js) : dk = {w: semaine "AAAA-MM-JJ" (samedi, heure de l'Est), n: ma part} */
      if (e.dk && "object" == typeof e.dk && "string" == typeof e.dk.w && /^\d{4}-\d\d-\d\d$/.test(e.dk.w)) {
        /* v1999 : a = part de chaque appareil du compte {appareil: n} ; n = la somme (au moins le plus haut n vu).
           Avant, chaque appareil publiait sa propre part et le dernier écrit gagnait (80 sur le téléphone → 30 sur la tablette). */
        const c = (x) => Math.max(0, Math.min(1e5, Math.floor(+x) || 0)),
          n = c(e.dk.n),
          A = {};
        e.dk.a &&
          "object" == typeof e.dk.a &&
          Object.keys(e.dk.a)
            .slice(0, 12)
            .forEach((k) => /^[a-z0-9]{4,12}$/.test(k) && (A[k] = c(e.dk.a[k])));
        if (!a.dk || e.dk.w > a.dk.w) a.dk = { w: e.dk.w, n, a: A };
        else if (e.dk.w === a.dk.w) {
          const M = Object.assign({}, a.dk.a);
          for (const k in A) M[k] = Math.max(M[k] || 0, A[k]);
          a.dk = { w: e.dk.w, n: Math.max(a.dk.n, n), a: M };
        }
        if (a.dk.a) {
          const L = Object.entries(a.dk.a).sort((x, y) => y[1] - x[1]).slice(0, 8);
          a.dk.a = Object.fromEntries(L);
          a.dk.n = Math.min(1e5, Math.max(a.dk.n, L.reduce((s, x) => s + x[1], 0)));
          L.length || delete a.dk.a;
        }
      }
      /* défis entre amis (defis.js) : df = [{i, a, g, l, o, t, e, b, z, r, p, u}], le plus récent (u) gagne par défi */
      Array.isArray(e.df) &&
        e.df.forEach((d) => {
          if (!d || "object" != typeof d || "string" != typeof d.i || !/^[a-z0-9]{4,16}$/.test(d.i) || !SOK.test(d.a)) return;
          if ("string" != typeof d.g || !/^[a-z0-9]{1,16}$/.test(d.g)) return;
          const n = (x, m) => Math.max(0, Math.min(m, Math.floor(+x) || 0)),
            x = { i: d.i, a: d.a, g: d.g, l: n(d.l, 1e6), o: d.o ? 1 : 0, t: n(d.t, 1e13), e: n(d.e, 3), b: n(d.b, 36e7), z: d.z ? 1 : 0, r: d.r ? 1 : 0, p: d.p ? 1 : 0, u: n(d.u, 1e13) };
          if (Date.now() - x.t > 18144e5) return;
          const m = a.df || (a.df = []),
            k = m.findIndex((y) => y.i === x.i);
          k < 0 ? m.push(x) : x.u > m[k].u && (m[k] = x);
        });
      e.pf &&
        "object" == typeof e.pf &&
        (+e.pf.t || 0) >= ((a.pf && a.pf.t) || 0) &&
        (a.pf = { v: /^(a|b|c|d|e|f|h|po)$/.test(e.pf.v) ? e.pf.v : "", t: +e.pf.t || 0 });
      ["w", "wy"].forEach((k) => {
        const w = e[k];
        if (w && "object" == typeof w && /^\d{4}-\d{2}-\d{2}$/.test(w.d) && (!a[k] || w.d >= a[k].d)) {
          const t = (Array.isArray(w.p) ? w.p : []).filter((e) => /^[012]{5}$/.test(e)).slice(0, 6);
          const g = (Array.isArray(w.g) ? w.g : []).map((e) => String(e).toUpperCase()).filter((e) => /^[A-Z]{5}$/.test(e)).slice(0, 6);
          a[k] = { d: w.d, r: 1 === w.r || 2 === w.r ? w.r : 0, n: t.length, p: t, ...(g.length === t.length && g.length ? { g } : {}), t: Math.max(0, Math.min(1e13, +w.t || 0)), ...(w.x ? { x: 1 } : {}) };
        }
      });
      const t = "string" == typeof e.name ? e.name.replace(/\s+/g, " ").trim().slice(0, 20) : "",
        s = +e.nt || 0;
      if (
        (t && s > a.nt && ((a.name = t), (a.nt = s)),
        e.fr &&
          "object" == typeof e.fr &&
          Object.entries(e.fr).forEach(([e, t]) => {
            if (!(t = +t || 0) || !SOK.test(e)) return;
            const s = a.fr[e];
            (void 0 === s || Math.abs(t) > Math.abs(s)) && (a.fr[e] = t);
          }),
        e.d &&
          "object" == typeof e.d &&
          Object.entries(e.d).forEach(([e, t]) => {
            SOK.test(e) && /^\d{4}-\d{2}-\d{2}$/.test(t) && t > (a.d[e] || "") && (a.d[e] = t);
          }),
        e.sg &&
          "object" == typeof e.sg &&
          Object.entries(e.sg).forEach(([e, t]) => {
            SOK.test(e) &&
              Array.isArray(t) &&
              "string" == typeof t[0] &&
              /^[a-z0-9]{1,16}$/.test(t[0]) &&
              (+t[2] || 0) > ((a.sg[e] && a.sg[e][2]) || 0) &&
              (a.sg[e] = [t[0], Math.max(0, Math.min(9999, Math.floor(+t[1]) || 0)), +t[2] || 0]);
          }),
        e.cg &&
          "object" == typeof e.cg &&
          Object.entries(e.cg).forEach(([e, t]) => {
            SOK.test(e) && (t = +t || 0) > (a.cg[e] || 0) && (a.cg[e] = t);
          }),
        e.cf &&
          "object" == typeof e.cf &&
          Object.entries(e.cf).forEach(([e, t]) => {
            SOK.test(e) && (t = +t || 0) && Math.abs(t) > Math.abs(a.cf[e] || 0) && (a.cf[e] = t);
          }),
        e.un &&
          "object" == typeof e.un &&
          "string" == typeof e.un.g &&
          ("" === e.un.g || /^[A-Za-z0-9_-]{3,600}_u$/.test(e.un.g)) &&
          (+e.un.t || 0) > ((a.un && a.un.t) || 0) &&
          (a.un = { g: e.un.g, t: +e.un.t || 0 }),
        e.ah &&
          "object" == typeof e.ah &&
          "string" == typeof e.ah.g &&
          /^[a-z0-9]{0,20}$/.test(e.ah.g) &&
          ("" === e.ah.w || SOK.test(e.ah.w)) &&
          (+e.ah.t || 0) > ((a.ah && a.ah.t) || 0) &&
          (a.ah = { g: e.ah.g, w: e.ah.w, t: +e.ah.t || 0 }),
        e.fv &&
          "object" == typeof e.fv &&
          Array.isArray(e.fv.l) &&
          (+e.fv.t || 0) > ((a.fv && a.fv.t) || 0) &&
          (a.fv = {
            l: e.fv.l.filter((e) => "string" == typeof e && /^[a-z0-9]{1,16}$/.test(e)).slice(0, 12),
            t: +e.fv.t || 0,
          }),
        e.hs && "object" == typeof e.hs && (+e.hs.t || 0) > ((a.hs && a.hs.t) || 0))
      ) {
        const t = {},
          s = {};
        for (const a of ["g2048", "tetris", "pc", "po", "pu", "bl", "gf", "so", "zr", "zb", "zg", "zc", "nb"]) {
          if (e.hs.k && "object" == typeof e.hs.k) {
            const s = Math.floor(+e.hs.k[a]);
            s > 0 && (t[a] = Math.min(1e7, s));
          }
          const n =
            e.hs.m && Array.isArray(e.hs.m[a])
              ? e.hs.m[a]
                  .map((e) => Math.min(1e7, Math.floor(+e) || 0))
                  .filter((e) => e > 0)
                  .slice(0, 30)
              : [];
          n.length && (s[a] = n);
        }
        a.hs = { v: "p" === e.hs.v || "f" === e.hs.v ? e.hs.v : "", t: +e.hs.t || 0, k: t, m: s };
      }
      if (e.av && "object" == typeof e.av) {
        const t = +e.av.t || 0,
          s = e.av.k,
          n = e.av.v;
        t > (a.av ? a.av.t : -1) &&
          (("e" === s && SOAV.includes(n)) ||
          ("p" === s &&
            "string" == typeof n &&
            /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{20,14000}$/.test(n)) ||
          ("f" === s && "string" == typeof n && /^[a-z0-9]{1,16}$/.test(n)) ||
          ("z" === s && "" === n)
            ? (a.av = { k: s, v: n, t: t })
            : s || (a.av = { k: "", v: "", t: t }));
      }
      e.s &&
        "object" == typeof e.s &&
        Object.entries(e.s).forEach(([e, t]) => {
          if (!t || "object" != typeof t || !SOK.test(e)) return;
          const s = a.s[e] || (a.s[e] = {});
          Object.entries(t).forEach(([e, t]) => {
            (t = Math.min(SCAP, Math.max(0, Math.floor(+t) || 0))) &&
              SOK.test(e) &&
              (s[e] = Math.max(s[e] || 0, t));
          });
        });
    }),
    a.nt < 0 && (a.nt = 0),
    a.df && (a.df = a.df.sort((x, y) => y.t - x.t).slice(0, 12)),
    a.nw && (a.nw = a.nw.sort((x, y) => y.t - x.t).slice(0, 10)),
    a.bv && (a.bv = Object.fromEntries(Object.entries(a.bv).sort((x, y) => y[1] - x[1]).slice(0, 60))),
    a.nr && (a.nr = Object.fromEntries(Object.entries(a.nr).sort((x, y) => y[1] - x[1]).slice(0, 30))),
    a.va && (a.va = Object.fromEntries(Object.entries(a.va).slice(0, 40))),
    a.cm && (a.cm = Object.fromEntries(Object.entries(a.cm).sort((x, y) => y[1] - x[1]).slice(0, 30))),
    a
  );
}
/* clé sans la progression, le statut « joue à » ni le look de Zeni ni sa maison (g, dk, pr, zj, dg) : un changement ici est publié tout de suite */
const socKeyP = (e) => socKey(Object.assign({}, e, { g: null, dk: null, pr: null, zj: null, dg: null }));
const socKey = (e) =>
  JSON.stringify([
    e.code,
    e.name,
    e.nt,
    e.ct ? JSON.stringify([e.ct.d, e.ct.o, e.ct.a]) : 0,
    e.g && [e.g.p, e.g.n, e.g.f, e.g.x, JSON.stringify(e.g.j || []), (e.g.h || []).join()],
    e.qs ? JSON.stringify(e.qs) : 0,
    e.pf ? [e.pf.v, e.pf.t] : 0,
    e.pr ? [e.pr.g, e.pr.t] : 0,
    e.bc || 0,
    e.zj ? [e.zj.v, e.zj.t, e.zj.n || 0] : 0,
    e.dg ? [e.dg.v, e.dg.t] : 0,
    e.pv ? [e.pv.s, e.pv.n, e.pv.j, e.pv.t, e.pv.r || 0] : 0,
    e.df ? JSON.stringify(e.df) : 0,
    e.nw ? JSON.stringify(e.nw) : 0,
    e.bv ? JSON.stringify(Object.entries(e.bv).sort()) : 0,
    e.w ? JSON.stringify(e.w) : 0,
    e.wy ? JSON.stringify(e.wy) : 0,
    e.nr ? JSON.stringify(Object.entries(e.nr).sort()) : 0,
    e.va ? JSON.stringify(Object.entries(e.va).sort()) : 0,
    e.dk ? [e.dk.w, e.dk.n] : 0,
    e.w,
    e.q,
    e.av,
    e.fv && e.fv.l,
    e.hs ? [e.hs.v, Object.entries(e.hs.k).sort(), Object.entries(e.hs.m || {}).sort()] : 0,
    Object.entries(e.sg).sort(),
    Object.entries(e.cg || {}).sort(),
    Object.entries(e.cf || {}).sort(),
    e.un ? [e.un.g, e.un.t] : 0,
    e.ah ? [e.ah.g, e.ah.w, e.ah.t] : 0,
    Object.entries(e.fr).sort(),
    Object.entries(e.d).sort(),
    Object.entries(e.s)
      .sort()
      .map(([e, t]) => [e, Object.entries(t).sort()]),
  ]);
/* look de mon Zeni dans mon profil, pour que mes amis voient le bon : seulement s'il a changé sur CET appareil
   (zj:p = dernier look vu ici), sinon deux appareils se le renverraient. Classique = rien à écrire. */
function socZeni(e) {
  const v = ZJ.pid(),
    p = st.get("zj:p", ""),
    r = (e.zj && (e.zj.n || e.zj.v)) || "",
    a = ZJ.ancien();
  (r ? p && v !== p && v !== r : !ZJ.classique(ZJ.look())) && (e.zj = { v: a, t: Math.max(Date.now(), ((e.zj && e.zj.t) || 0) + 1), ...(a !== v ? { n: v } : {}) });
  v !== p && st.set("zj:p", v);
}
function socMine() {
  if (!SO.got || "na" === SO.st) return;
  /* profil en ligne d'avant une remise à zéro : on le nettoie comme celui d'ici, sinon tout reviendrait (reinitialiser.js) */
  const vx = rsVieux(SO.R),
    e = socMerge(vx ? rsProfil(SO.R, st.get("soc:rz", 0), st.get("soc:rza", 1)) : SO.R, st.get("soc:me", null));
  if (SO.got) {
    ((e.g = Object.assign(socProgFus(socProg(), e.g), { t: Date.now() })), (e.w = socWord()),
      (e.wy = socWordY()), (e.q = socAq()), (e.qs = socAqs()));
    {
      const t = favs().slice(0, 12);
      (e.fv && JSON.stringify(e.fv.l) === JSON.stringify(t)) || (e.fv = { l: t, t: Date.now() });
    }
    {
      e.hs && ("p" === e.hs.v || "f" === e.hs.v) && "" === infShr() && st.set("inf:sh", e.hs.v);
      const t = infShr(),
        a = "p" === t || "f" === t ? t : "",
        s = a ? infAll() : {},
        n = a ? infAll5() : {},
        o = JSON.stringify([a, s, n]);
      socZeni(e);
      (!e.hs && !a) ||
        (e.hs && JSON.stringify([e.hs.v, e.hs.k || {}, e.hs.m || {}]) === o) ||
        (e.hs = { v: a, t: Date.now(), k: s, m: n });
    }
  }
  /* cartes : demandes, dons envoyés et reçus (echanges.js ; null = pas d'échanges pour ce compte) */
  try {
    if (window.ctProfil) {
      const c = ctProfil(e.ct);
      c ? (e.ct = c) : delete e.ct;
    }
  } catch (x) {}
  if (!e.code && SO.want && SO.can) {
    const t = new Set(Object.values(SO.P).map((e) => e.code));
    let a;
    do {
      a = socNew();
    } while (t.has(a));
    e.code = a;
  }
  e.code &&
    (e.name || (e.name = "Veilleur " + (100 + Math.floor(900 * Math.random()))),
    st.set("soc:me", e),
    st.set("soc:on", !0),
    SO.can && socKey(e) !== SO.rk && (vx || socKeyP(e) !== SO.rk2 ? socLater() : socPlusTard()));
}
function socCredit() {
  if (!SO.got) return 0;
  const e = Math.max(0, SO.gt - (+st.get("sync:gb", 0) || 0)),
    t = +st.get("sync:g", 0) || 0;
  if (e <= t) return 0;
  const a = e - t;
  return (st.set("sync:g", e), (fl = Math.min(1e8, fl + a)), st.set("fl", fl), chip(), a);
}
/* bulles offertes entre amis retirées (port, étape 2) : plus de message « t’a offert » */
function socNews() {
  return "";
}
function socSeen() {
  const e = Object.assign({}, st.get("soc:seen", {}));
  let t = 0;
  (Object.entries(SO.rec).forEach(([a, s]) => {
    s > (+e[a] || 0) && ((e[a] = s), (t = 1));
  }),
    t && st.set("soc:seen", e));
}
function socDot() {
  const e = $("#nav .sdot");
  if (!e) return;
  const t = st.get("soc:seen", {});
  let a = 0;
  e.hidden = !(a || cvUnreadAll()) || socOn();
}
/* v2083 : tant que l'amitié n'est pas acceptée des deux côtés, on ne garde du profil de l'autre que l'essentiel (pseudo,
   Zeni, code) : ni statut, ni jeux, ni nouvelles, ni aquariums, ni photo. « Seuls tes amis peuvent voir » devient vrai. */
function socVoile(p, id, moi) {
  if (id === SO.uid || (p.fr && p.fr[SO.uid] > 0 && moi && moi.fr && moi.fr[id] > 0)) return p;
  const { g, pr, nw, q, qs, hs, df, w, wy, bv, nr, va, dk, cm, ct, un, ah, fv, cf, av, dg, ...r } = p;
  return av && "object" == typeof av && "p" !== av.k ? Object.assign(r, { av }) : r;
}
function socSnap(e) {
  const t = e.metadata || {};
  if (t.fromCache || t.hasPendingWrites) return;
  clearTimeout(SO.t10);
  const a = {};
  let s = null;
  const moi = st.get("soc:me", null);
  (e.docs.forEach((e) => {
    const t = e.data();
    t &&
      "object" == typeof t &&
      SOK.test(e.id) &&
      ((a[e.id] = socMerge(socVoile(t, e.id, moi), null)), e.id === SO.uid && (s = t));
  }),
    (SO.P = a),
    (SO.R = s),
    (SO.got = !0),
    (SO.rk = s ? socKey(socMerge(s, null)) : ""),
    (SO.rk2 = s ? socKeyP(socMerge(s, null)) : ""),
    ("conn" !== SO.st && "slow" !== SO.st && "err" !== SO.st) || (SO.st = SO.can ? "ok" : "ro"));
  const n = {};
  let o = 0;
  if (
    (Object.entries(a).forEach(([e, t]) => {
      if (e === SO.uid) return;
      let a = 0;
      (Object.values(t.s).forEach((e) => {
        a += e[SO.uid] || 0;
      }),
        (a = Math.min(a, 1e6)),
        a && ((n[e] = a), (o += a)));
    }),
    (SO.rec = n),
    (SO.gt = o),
    st.set("soc:gt", o),
    socMine(),
    rsApres(),
    socCredit(),
    socOn())
  ) {
    const e = socNews();
    (e && ((SO.ms = e), (SO.mse = !1)), socSeen());
  }
  (socDot(), socRefresh(), scrOnProfiles(), chOnProfiles(), unOnProfiles(), window.TROUVE && TROUVE.publier());
}
function socErr(e) {
  (clearTimeout(SO.t10),
    (SO.unsub = null),
    (SO.col = null),
    (SO.got = !1),
    (SO.st = "err"),
    (SO.ec = String((e && (e.code || e.message)) || "").slice(0, 40)),
    socRefresh());
}
/* économie Firebase : après 2 min en arrière-plan, le suivi des profils (et des discussions) est coupé ; il reprend
   au retour (cache local : seuls les profils qui ont changé sont relus si le retour a lieu dans les 30 min) */
let socPz = 0;
document.addEventListener("visibilitychange", () => {
  clearTimeout(socPz);
  if (document.hidden)
    socPz = setTimeout(() => {
      if (!document.hidden || !SO.unsub) return;
      try {
        SO.unsub();
      } catch (e) {}
      ((SO.unsub = null), (SO.pause = 1));
      try {
        "function" == typeof cvPause && cvPause();
      } catch (e) {}
    }, 12e4);
  else if (SO.pause && SO.col) ((SO.pause = 0), (SO.unsub = SO.col.onSnapshot(socSnap, socErr)));
});
async function socInit() {
  if (!SO.col && "conn" !== SO.st) {
    ((SO.st = "conn"), socRefresh());
    try {
      const e = window.claude;
      if (!e || !e.use) return ((SO.st = "na"), socRefresh());
      const [t, a] = await Promise.all([e.use("db"), e.use("user")]);
      if (!t || !a) return ((SO.st = "na"), socRefresh());
      const s = await a.id();
      if (!s || !SOK.test(s)) return ((SO.st = "na"), socRefresh());
      let n = null;
      try {
        n = await a.can("data.write");
      } catch (e) {}
      {
        DVU.compte(s);
        const e = st.get("soc:uid", "");
        (e && e !== s && (st.set("soc:me", null), st.set("soc:seen", {})), st.set("soc:uid", s));
      }
      ((SO.uid = s),
        (SO.can = !1 !== n),
        (SO.col = t.collection("profiles")),
        (SO.ec = ""),
        (SO.t10 = setTimeout(() => {
          SO.got || ((SO.st = "slow"), socRefresh());
        }, 1e4)),
        (SO.unsub = SO.col.onSnapshot(socSnap, socErr)));
    } catch (e) {
      ((SO.st = "na"), (SO.col = null), socRefresh());
    }
  }
}
document.addEventListener("visibilitychange", () => {
  document.hidden && SO.pt && (clearTimeout(SO.pt), (SO.pt = 0), socPush());
});
const socLater = () => {
  (clearTimeout(SO.pt),
    (SO.pt = setTimeout(() => ((SO.pt = 0), socPush()), Math.max(300, (SO.lw || 0) + 2e4 - Date.now()))));
};
/* seule la progression a changé (niveaux, jeux préférés, part de la déco) ou le statut « joue à » (port.js) : au plus toutes les 5 min
   (et tout de suite quand l'appli passe en arrière-plan) */
const socPlusTard = () => {
  SO.pt || (SO.pt = setTimeout(() => ((SO.pt = 0), socPush()), Math.max(300, (SO.lw || 0) + 3e5 - Date.now())));
};
async function socPush() {
  if (!SO.col || !SO.got || !SO.can) return;
  if (SO.busy) return void (SO.again = !0);
  const e = st.get("soc:me", null);
  if (e && e.code) {
    SO.busy = !0;
    SO.lw = Date.now();
    try {
      const D = {
        code: e.code,
        name: e.name,
        nt: e.nt,
        fr: e.fr,
        s: e.s,
        d: e.d,
        sg: e.sg || {},
        cg: e.cg || {},
        cf: e.cf || {},
        av: e.av || { k: "", v: "", t: 0 },
        fv: e.fv || { l: [], t: 0 },
        hs: e.hs || { v: "", t: 0, k: {} },
        ...(e.un ? { un: e.un } : {}),
        ...(e.ah ? { ah: e.ah } : {}),
        g: Object.assign(socProg(), { t: e.pv && 0 === e.pv.s ? 0 : Date.now() }, e.pv && 0 === e.pv.j ? { j: [] } : {}),
        w: socWord(),
        ...(socWordY() ? { wy: socWordY() } : {}),
        q: socAq(),
        qs: socAqs(),
        pf: e.pf || { v: "", t: 0 },
        ...(e.pr && !(e.pv && 0 === e.pv.s) ? { pr: e.pr } : {}),
        ...(e.pv ? { pv: e.pv } : {}),
        ...(e.bc ? { bc: e.bc } : {}),
        ...(e.zj ? { zj: e.zj } : {}),
        ...(e.dg ? { dg: e.dg } : {}),
        ...(e.df && e.df.length ? { df: e.df } : {}),
        ...(e.nw && e.nw.length && !(e.pv && 0 === e.pv.n) ? { nw: e.nw } : {}),
        ...(e.bv && Object.keys(e.bv).length ? { bv: e.bv } : {}),
        ...(e.nr && Object.keys(e.nr).length ? { nr: e.nr } : {}),
        ...(e.va && Object.keys(e.va).length ? { va: e.va } : {}),
        ...(e.dk && e.dk.n ? { dk: e.dk } : {}),
        ...(e.cm && Object.keys(e.cm).length ? { cm: e.cm } : {}),
        ...(e.ct ? { ct: e.ct } : {}),
        at: Date.now(),
      },
        K = JSON.stringify(Object.assign({}, D, { g: Object.assign({}, D.g, { t: 0 }), at: 0 }));
      if (K === SO.lk && !SO.we) return void ((SO.busy = !1), SO.again && ((SO.again = !1), socPush()));
      (await SO.col.doc(SO.uid).set(D),
        (SO.lk = K),
        (SO.we = !1),
        (SO.tries = 0));
    } catch (e) {
      const t = e && e.code;
      "invalid_argument" === t || "not_granted" === t
        ? ((SO.can = !1), (SO.st = "ro"))
        : ((SO.we = !0), SO.tries++ < 3 && (clearTimeout(SO.pt), (SO.pt = setTimeout(socPush, 2e4))));
    }
    ((SO.busy = !1), SO.again && ((SO.again = !1), socPush()), socRefresh(), window.TROUVE && TROUVE.publier());
  }
}
/* progression publiée : n = niveaux terminés de tous les jeux, j = 10 jeux les plus avancés [id, faits, total],
   x = niveau de l'aquarium (profil-donnees.js : pjJeux) */
const socProg = () => {
  let e = 0,
    j = [];
  try {
    if ("function" == typeof pjJeux) {
      const l = pjJeux();
      (l.forEach((t) => (e += t[1])), (j = l.slice(0, 10)));
    } else
      readState().lv.forEach((t) =>
        t.forEach((t) => {
          t && e++;
        }),
      );
  } catch (e) {}
  let t = 0;
  try {
    t = Object.keys(aqRead().f || {}).length;
  } catch (e) {}
  let x = 0;
  try {
    x = (window.AQXP && AQXP.niveau().L) || 0;
  } catch (e) {}
  return { p: styRead().p, n: e, f: t, j: j, x: x, ...(window.HISTO ? { h: HISTO.moi() } : {}) };
};
/* v2004 : le profil est commun aux appareils du compte ; la liste des jeux (j) garde le plus avancé de chaque jeu
   entre ce qui est déjà publié (o) et cet appareil (g), et les totaux ne reculent pas. Avant, l'appareil qui publiait
   en dernier remplaçait tout (un appareil neuf faisait tomber Motuiles 40 à rien). */
const socProgFus = (g, o) => {
  if (!o || "object" != typeof o) return g;
  const M = {};
  [o.j, g.j].forEach((L) =>
    (Array.isArray(L) ? L : []).forEach((x) => {
      if (!Array.isArray(x) || "string" != typeof x[0]) return;
      const y = M[x[0]];
      M[x[0]] = y ? y.map((v, i) => Math.max(+v || 0, +x[i] || 0)).concat(x.slice(y.length)).map((v, i) => (i ? v : x[0])) : x.slice();
    }),
  );
  const j = Object.values(M).sort((a, b) => b[1] - a[1]).slice(0, 10);
  return Object.assign({}, g, {
    j,
    n: Math.max(+g.n || 0, +o.n || 0),
    f: Math.max(+g.f || 0, +o.f || 0),
    x: Math.max(+g.x || 0, +o.x || 0),
    p: Math.max(+g.p || 0, +o.p || 0),
    ...(window.HISTO && (g.h || o.h) ? { h: HISTO.fus(HISTO.lis(g.h), HISTO.lis(o.h)) } : {}),
  });
};
const socAqs = () => {
  try {
    return "function" == typeof pjAqs ? pjAqs() : [];
  } catch (e) {
    return [];
  }
};
const socAq = () => {
  const e = aqRead(),
    t = aqNames(e),
    a = {};
  return (
    DECO.forEach((t) => {
      const s = e.p && e.p[t.id];
      e.d[t.id] &&
        s &&
        "number" == typeof s.x &&
        "number" == typeof s.b &&
        (a[t.id] = [+s.x.toFixed(1), +s.b.toFixed(1)]);
    }),
    {
      f: aqOn(e).map((e) => [e.id, t[e.id] || ""]),
      d: DECO.filter((t) => e.d[t.id]).map((e) => e.id),
      p: a,
      w: e.w,
    }
  );
};
function socTank(e) {
  const t = Date.now(),
    a = { f: {}, d: {}, p: {}, ws: [e.w], w: e.w, fc: t, wc: t, at: t };
  (e.f.forEach(([e, s]) => {
    a.f[e] = { on: 1, t: t, n: s };
  }),
    e.d.forEach((e) => {
      a.d[e] = 1;
    }),
    Object.entries(e.p).forEach(([e, s]) => {
      a.p[e] = { x: s[0], b: s[1], t: t };
    }));
  const s = aqEd,
    n = AQR;
  let o;
  ((aqEd = !1), (AQR = 4 / 3));
  try {
    o = tankHTML(a);
  } finally {
    ((aqEd = s), (AQR = n));
  }
  return o
    .replace('id="tank"', 'id="ftank"')
    .replace(/ data-a="aqfish" data-v="[^"]*" role="button" tabindex="0"/g, ' role="img"')
    .replace(/<span class="hg">[^<]*<\/span>/g, "");
}
/* Mot du jour : w = aujourd'hui, wy = hier (couleurs p, mots g montrés aux autres seulement quand ils ont fini ; t = heure de fin).
   Partage « Privé » (inf:sh, même réglage que les scores des autres jeux) : rien n'est montré (x = 1). */
const wdShOk = () => {
  try {
    return /^[pf]$/.test(infShr());
  } catch (e) {
    return !1;
  }
};
const socWord = () => {
  const e = wdRead(),
    t = wKey(e.d);
  return !wdShOk()
    ? { d: e.d, r: 0, n: 0, p: [], t: 0, x: 1 } // même forme que socMerge, sinon socMine croit à un changement urgent
    : e.g.length
      ? { d: e.d, r: e.r, n: e.g.length, p: e.g.map((e) => wdEval(e, t).join("")), g: e.g, t: e.t || 0 }
      : { d: e.d, r: 0, n: 0, p: [], t: 0 };
};
const socWordY = () => {
  const y = st.get("wdy", null),
    d = jourHier();
  return y && y.d === d && wdShOk() ? { d: y.d, r: y.r, n: y.p.length, p: y.p, ...(Array.isArray(y.g) ? { g: y.g } : {}), t: y.t || 0 } : null;
};
function socPj(e) {
  return (
    '<div class="fvp-w"><div class="sy-h" style="margin-top:0">Jouer ensemble</div><div class="fvp">' +
    [
      ["scrabble", "Motuiles"],
      ["chess", "Échecs"],
      ["hoho", "HoHo"],
      ["airhockey", "Air hockey"],
    ]
      .map(([t, a]) => {
        const s = ALL.find((e) => e.id === t);
        return `<button class="btn alt" data-a="socPlay" data-v="${t}:${esc(e)}">${s ? gSv(s) : ""} ${a}</button>`;
      })
      .join("") +
    "</div></div>"
  );
}
function socFv(e, t, a) {
  const s = ((t && t.l) || []).map((e) => ALL.find((t) => t.id === e)).filter((e) => e && !gHid(e.id));
  let n =
    '<div class="sy-h">Jeux favoris</div>' +
    (s.length
      ? `<div class="fvl">${s.map((e) => `<span class="fvc"><i>${gSv(e)}</i>${esc(e.n || e.t)}</span>`).join("")}</div>`
      : '<p class="note" style="margin:0">' +
        (a ? "Tes jeux favoris (étoile ★) apparaîtront ici." : "Aucun jeu favori pour l’instant.") +
        "</p>");
  return (a || SO.pt, n);
}
function socProfile(e, t, a, s, n) {
  const o = e === SO.uid,
    i = a && a.g,
    r = a && a.w,
    l = a && a.q,
    c = socDay(),
    d = i ? CHP[sCh(i.p)] : null,
    f = i
      ? `<div class="pf-g"><div><b>${i.p}</b><small>/ ${SMX} étapes</small></div><div><b>${i.n}</b><small>niveaux terminés</small></div><div><b>${i.f}</b><small>poisson${i.f > 1 ? "s" : ""}</small></div></div><p class="note" style="margin:10px 0 0">Chapitre : ${d ? esc(d.t) : "—"}</p>`
      : '<p class="note" style="margin:0">Pas encore de progression : ton ami doit rouvrir l’onglet Social avec la dernière version du jeu.</p>';
  let u;
  if (r && r.d === c) {
    const e = r.p.length
      ? `<div class="wmini" aria-hidden="true">${r.p.map((e) => `<div>${[...e].map((e) => `<i class="${["no", "pr", "ok"][+e]}"></i>`).join("")}</div>`).join("")}</div>`
      : "";
    u = `<p class="note" style="margin:0">${1 === r.r ? "Trouvé en " + r.n + " essai" + (r.n > 1 ? "s" : "") + " ✓" : 2 === r.r ? "Pas trouvé aujourd’hui (" + r.n + " / 6 essais)" : r.n ? "En cours : " + r.n + " / 6 essais" : "Pas encore joué aujourd’hui."}</p>${e}`;
  } else u = '<p class="note" style="margin:0">Pas encore joué aujourd’hui.</p>';
  return `<button class="lnk fr-bk" data-a="socPb">${o ? "‹ Social" : "‹ Mes amis"}</button><section class="glass play soc-i pf-c"><div class="pf-r"><button class="pf-h" data-a="socPb" aria-label="Fermer le profil de ${esc(o ? t.name || "moi" : n(e))}">${s(e)}<span class="pf-n">${esc(o ? t.name || "Moi" : n(e))}</span></button>${o ? "" : `<button class="sb buy pf-pt${SO.pt === e ? " on" : ""}" data-a="socPt" data-v="${esc(e)}" aria-expanded="${SO.pt === e}">Jouer ensemble</button>`}</div>${o ? socAvEd(t) : ""}${o || SO.pt !== e ? "" : socPj(e)}<div class="sy-h">Progression</div>${f}${socFv(e, o ? t.fv : a && a.fv, o)}<div class="sy-h">Aquarium</div>${l ? `<div class="ftk">${socTank(l)}</div><p class="note" style="margin:10px 0 0">${l.f.length} poisson${l.f.length > 1 ? "s" : ""} · ${l.d.length} décor${l.d.length > 1 ? "s" : ""}</p>` : '<p class="note" style="margin:0">Pas encore visible : ton ami doit rouvrir l’onglet Social avec la dernière version du jeu.</p>'}<div class="sy-h">Mot du jour</div>${u}${o ? "" : scrProf(e) + `<button class="lnk fr-rm" data-a="socRm" data-v="${esc(e)}">${SO.rm === e ? "Confirmer le retrait" : "Retirer de mes amis"}</button><div class="pfmod"><button class="lnk" data-a="cvRep" data-v="${esc(e)}">Signaler ce joueur</button><button class="lnk" data-a="cvBlk" data-v="${esc(e)}">${cvBk(e) ? "Débloquer ce joueur" : "Bloquer ce joueur"}</button></div>`}</section>`;
}
function socBody() {
  const e = st.get("soc:me", null),
    t = (e, t) =>
      `<section class="glass play soc-i"><h2>${e}</h2><p class="note" style="margin:0">${t}</p></section>`;
  if ("na" === SO.st)
    return t(
      "Une connexion est nécessaire",
      'Connecte-toi pour ajouter des amis et discuter avec eux.<br><button class="btn" style="margin-top:12px" data-a="fbIn">Se connecter ou créer un compte</button>',
    );
  if (!(SO.can || (e && e.code)))
    return t(
      "Accès en lecture seule",
      "Pour ajouter des amis et envoyer des bulles, il faut le rôle Contributeur sur cette page. Demande à la personne qui te l’a partagée de changer ton accès.",
    );
  if (!SO.got || !e || !e.code) {
    const e = "slow" === SO.st || "err" === SO.st;
    return t(
      e ? "Pas de réponse pour l’instant" : "Un instant…",
      e
        ? "Le Social se connectera dès que possible : il réessaie tout seul. Tes bulles et tes niveaux ne bougent pas." +
            (SO.ec ? ' <small style="opacity:.7">(' + esc(SO.ec) + ")</small>" : "") +
            '</p><button class="btn" style="margin-top:14px" data-a="socRetry">Réessayer maintenant</button><p style="display:none">'
        : "Ton profil se prépare.",
    );
  }
  const a = SO.uid,
    s = SO.P,
    n = SO.can && SO.got && !!SO.col,
    o = (e) => (s[e] && s[e].name) || "Ami",
    i = (e) => socAv(e),
    r = Object.entries(e.fr)
      .filter(([, e]) => e > 0)
      .map(([e]) => e)
      .sort((e, t) => o(e).localeCompare(o(t), "fr")),
    l = Object.keys(s)
      .filter((t) => t !== a && s[t].fr[a] > 0 && !(e.fr[t] > 0))
      .sort((e, t) => o(e).localeCompare(o(t), "fr"));
  if ("__av" === SO.cv && znAdm()) return avBody();
  if (SO.cv && (e.fr[SO.cv] > 0 || "zeni" === SO.cv)) return cvBody(SO.cv);
  if (((SO.dy = socDay()), SO.pf && SO.pf === a)) return socProfile(a, e, socSelf(e), i, o);
  if (SO.pf && e.fr[SO.pf] > 0) return socProfile(SO.pf, e, s[SO.pf], i, o);
  SO.pf = "";
  const c =
      e.nt > 0
        ? `<section class="glass play soc-i"><div class="sy-h" style="margin-top:0">Mon code ami</div><div class="sadd"><div class="code" id="soc-code" aria-label="Mon code ami">${socFmt(e.code)}</div><button class="btn alt" data-a="socCp" id="soc-cp">Copier</button></div><div class="sy-h">Mon pseudo</div><div class="sadd"><input class="ci nm" id="soc-nm" type="text" maxlength="20" autocomplete="off" spellcheck="false" aria-label="Mon pseudo" value="${esc(null === SO.nm ? e.name : SO.nm)}"><button class="btn alt" data-a="socNm"${SO.can ? "" : " disabled"}>Enregistrer</button></div><p class="note" style="margin:10px 0 0">Ton pseudo et ton code sont visibles par les personnes qui ont accès à cette page.</p></section>`
        : `<section class="glass play soc-i"><div class="sy-h" style="margin-top:0">① Choisis ton pseudo</div><div class="sadd"><input class="ci nm" id="soc-nm" type="text" maxlength="20" autocomplete="off" spellcheck="false" placeholder="Ton pseudo" aria-label="Choisis ton pseudo" value="${esc(SO.nm || "")}"><button class="btn" data-a="socNm"${SO.can ? "" : " disabled"}>Valider</button></div><div class="sy-h">② Ton code ami</div><div class="sadd"><div class="code lock" aria-label="Code ami verrouillé">🔒 ••••-••••</div><button class="btn alt" disabled>Copier</button></div><p class="note" style="margin:10px 0 0"><b>Choisis d’abord ton pseudo</b> : ton code ami se débloque dès que tu l’as validé. Il sera visible, avec ton pseudo, par les personnes qui ont accès à cette page.</p></section>`,
    d = e.nt > 0 ? `<h2 class="s">Ajouter un ami</h2><section class="glass play soc-i"><div class="sadd"><input class="ci" id="soc-in" type="text" maxlength="14" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="Code de ton ami" aria-label="Code ami à ajouter" value="${esc(SO.in)}"><button class="btn" data-a="socAdd"${n ? "" : " disabled"}>Ajouter</button></div><p class="m${SO.merr ? " err" : ""}" id="soc-m" role="status" aria-live="polite">${esc(SO.m)}</p></section>` : `<h2 class="s">Ajouter un ami</h2><section class="glass play soc-i"><div class="sadd"><input class="ci" type="text" disabled placeholder="🔒 Code de ton ami" aria-label="Ajouter un ami : verrouillé"><button class="btn" disabled>Ajouter</button></div><p class="note" style="margin:10px 0 0"><b>Choisis d’abord ton pseudo</b> pour pouvoir ajouter un ami.</p></section>`,
    f = `<h2 class="s">Mes amis · ${r.length} / 30</h2><section class="glass play soc-i">${znRow()}${
      r.length
        ? `${r
            .map((t) => {
              const n = s[t],
                r = SO.rec[t];
              return (
                (e.d || {})[t],
                `<div class="fr-i"><button class="fr-o" data-a="cvOpen" data-v="${esc(t)}" aria-label="Discuter avec ${esc(o(t))}"><span data-a="socProf" data-v="${esc(t)}" style="display:contents" aria-label="Voir le profil de ${esc(o(t))}">${i(t)}</span><span class="fr-t"><b>${esc(o(t))}</b>${cvPv(t, n ? (n.fr[a] > 0 ? "Amis" : "N’a pas encore ajouté ton code") : "Profil introuvable")}</span></button><div class="fr-b"><button class="sb cvb" data-a="cvOpen" data-v="${esc(t)}" aria-label="Discuter avec ${esc(o(t))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v10H9l-4 3.5v-3.5H4z"/></svg>${cvUnread(t) ? `<i>${cvUnread(t)}</i>` : ""}</button></div></div>`
              );
            })
            .join("")}`
        : '<p class="note" style="margin:0">Pas encore d’amis. Donne ton code à quelqu’un, ou saisis le sien ci-dessus.</p>'
    }<p class="m${SO.mse ? " err" : ""}" id="soc-ms" role="status" aria-live="polite">${esc(SO.ms)}</p>${SO.we ? '<p class="note" style="margin:0;text-align:center">Envoi en attente : il repartira dès que possible.</p>' : ""}</section>`,
    u = l.length
      ? `<h2 class="s">Ils t’ont ajouté</h2><section class="glass play soc-i">${l.map((e) => `<div class="fr-i">${i(e)}<div class="fr-t"><b>${esc(o(e))}</b><small>T’a ajouté(e) avec ton code</small></div><div class="fr-b"><button class="sb buy" data-a="socBack" data-v="${esc(e)}"${n ? "" : " disabled"}>Ajouter</button></div></div>`).join("")}</section>`
      : "";
  return (
    (znAdm()
      ? `<section class="glass play soc-i"><div class="fr-i"><button class="fr-o" data-a="avOpen">${znAv()}<span class="fr-t"><b>Avis reçus</b><small>Messagerie des avis envoyés à Zeni</small></span></button><div class="fr-b"><button class="sb buy" data-a="avOpen">Ouvrir</button></div></div></section>`
      : "") +
    `<section class="glass play soc-i"><div class="fr-i"><button class="fr-o" data-a="socMe" aria-label="Voir mon profil">${i(a)}<span class="fr-t"><b>${esc(e.name || "Moi")}</b><small>Mon profil · photo, progression, aquarium</small></span></button></div></section>` +
    f +
    u +
    d +
    c
  );
}
