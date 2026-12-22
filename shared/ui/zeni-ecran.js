/* Écran « Ton Zeni » (v2045, huit sortes de choix depuis v2047 : ONG) avec aperçu en grand. Affiché une fois, juste après la
   bienvenue (act.apSet), avant le prologue ou la visite guidée où Zeni apparaît (ZJE.avant couvre aussi dayScreen), puis depuis les Réglages et « Modifier mon profil » (act.zjO).
   Les joueurs actuels gardent le Zeni classique et reçoivent une seule invitation (zj:inv).
   Éléments gagnés : vérifiés au changement d'écran (nv), annoncés par une petite notification. Compagnons : animaux marins
   de l'aquarium ou des packs (ZJ.amis), jamais « gagnés » ici ; sans animal, on dit comment en avoir un. */
const ZJE = (() => {
  const COUL = ["Blanc", "Menthe", "Abricot", "Ciel", "Rose", "Miel", "Galet", "Lagon", "Lilas", "Corail", "Algue", "Perle mauve"],
    /* retirées (v2048, demandé) : trop proches d'une autre ; un Zeni qui en porte déjà une la garde */
    RETIR = [6, 8, 9, 10, 11],
    ETO = ["Dorée", "Rose", "Turquoise", "Verte", "Violette", "Orange", "Argentée", "Rouge"],
    CAD = '<svg class="zj-cad" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 5.5V4a2.5 2.5 0 0 1 5 0v1.5" stroke="#ffe27a" stroke-width="1.5" fill="none"/><rect x="2" y="5.5" width="8" height="5.5" rx="1.2" fill="#ffe27a"/></svg>';
  /* une sorte par onglet : clé du look, nom, « sans », cadre des vignettes (on s'approche de ce qui change) */
  const ONG = [
    ["c", "Couleur", "", "-21 -45 42 46"],
    ["m", "Motif", "Sans motif", "-21 -45 42 46"],
    ["e", "Antenne", "", "-25 -68 57 57"],
    ["a", "Accessoire", "Sans accessoire", "-35 -64 70 68"],
    ["h", "Dans les mains", "Rien dans les mains", "-30 -54 72 58"],
    ["k", "Compagnon", "Sans compagnon", "-47 -50 63 53"],
    ["f", "Autour", "Sans effet", "-35 -64 70 68"],
    ["j", "Joues", "Taches de rousseur", "-18 -32 36 30"],
  ];
  const ong = (k) => ONG.find((x) => x[0] === k);
  const VIDE = { c: 0, m: "", e: 0, a: "", h: "", k: "", f: "", j: "" };
  /* E = écran ouvert : { l look, on onglet, debut, fin, i message } */
  let E = null;
  const zeni = (l, e, v) => {
    const s = ZJ.h(qzGuy0(e || ""), { look: l });
    return v ? s.replace(/viewBox="[^"]+"/, `viewBox="${v}"`) : s;
  };
  const nouveaux = () => st.get("zj:nw", []) || [];
  const nomJeu = (id) => T((ALL.find((g) => g.id === id) || {}).n || id);
  const cond = (x) => T(x.t, { n: x.but, x: x.jeu ? nomJeu(x.jeu) : "" }) + " (" + T("{a} sur {b}", { a: ZJ.avance(x), b: x.but }) + ")";
  /* tous les choix d'une sorte : { v valeur, n nom, ok, x élément à gagner, ami } ; les plus proches d'être gagnés d'abord */
  function choix(k) {
    /* couleurs et étoiles numérotées : offertes, à gagner ou pas encore sorties, selon leur ligne dans ZJ.LISTE */
    const num = (N, f) =>
      N.map((n, i) => Object.assign({ v: i, n, ok: ZJ.ok(k, i), x: ZJ.item(k, i) }, f && f(n))).filter((o) => o.v === ZJ.look()[k] || (o.x ? ZJ.sorti(o.x) : "c" !== k || !RETIR.includes(o.v)));
    const base = "c" === k ? num(COUL) : "e" === k ? num(ETO, (n) => ({ n: T("Étoile : {x}", { x: T(n).toLowerCase() }), dit: 1 })) : [{ v: "", n: ong(k)[2], ok: true }];
    const L = base.concat("k" === k ? ZJ.amis().map((x) => ({ v: x.v, n: x.n, ok: ZJ.ok("k", x.v), ami: x })) : ZJ.visibles(k).filter((x) => !base.some((o) => o.x === x)).map((x) => ({ v: x.v, n: x.n, ok: ZJ.a(x.id), x })));
    const part = (o) => (!o.x ? 0 : o.x.px ? Math.min(0.99, fl / o.x.px) : ZJ.avance(o.x) / o.x.but);
    return L.filter((o) => o.ok).concat(L.filter((o) => !o.ok).sort((p, q) => part(q) - part(p)));
  }
  const nom = (o) => (o.dit ? o.n : T(o.n));
  const comment = (o) => {
    if (!o.ami) {
      if (!o.x.px) return T("À gagner :") + " " + cond(o.x);
      const p = ZJ.prix(o.x);
      return p ? T("À acheter : {n} bulles (tu en as {a})", { n: p, a: FLX() }) : T("Dans le calendrier de l’avent, le 24 décembre");
    }
    if (o.ami.pk) return T("Vient du {x}", { x: T((window.PKS && PKS[o.ami.pk] && PKS[o.ami.pk].n) || "Pack") });
    return o.ami.niv ? T("À adopter dans ton aquarium, dès le niveau {n}", { n: o.ami.niv }) : T("À adopter dans ton aquarium");
  };
  /* élément choisi dans l'onglet ouvert, à vendre et payable maintenant */
  const aVendre = () => {
    const x = ZJ.item(E.on, E.l[E.on]),
      p = x && !ZJ.ok(E.on, E.l[E.on]) && ZJ.sorti(x) ? ZJ.prix(x) : 0;
    return p && fl >= p ? { x, p } : null;
  };
  const porte = () => ONG.every((g) => ZJ.ok(g[0], E.l[g[0]]));

  function info() {
    const o = choix(E.on).find((x) => x.v === E.l[E.on]);
    if ("k" === E.on && !E.l.k)
      return ZJ.amis().some((x) => ZJ.ok("k", x.v))
        ? `<b>${T("Sans compagnon")}</b><span>${T("Choisis un animal marin de ton aquarium.")}</span>`
        : `<b>${T("Pas encore de compagnon")}</b><span>${T("Adopte un animal marin dans ton aquarium : l’hippocampe arrive au niveau 5.")}</span>`;
    return o ? `<b>${nom(o)}</b>${o.ok ? "" : `<span>${comment(o)}</span>`}` : "";
  }
  function liste() {
    const nw = nouveaux(),
      cadre = ong(E.on)[3];
    return choix(E.on)
      .map((o) => {
        const l = Object.assign({}, E.l, { [E.on]: o.v });
        /* vignettes lisibles : sans l'objet tenu, l'effet ni le compagnon, sauf dans leur onglet */
        ["h", "f", "k"].forEach((k) => k !== E.on && (l[k] = ""));
        "ajkf".includes(E.on) || (l.a = "");
        return `<button type="button" class="zj-v${o.ok ? "" : " non"}" data-zj="v" data-v="${o.v}" aria-pressed="${E.l[E.on] === o.v}" aria-label="${nom(o)}${o.ok ? "" : ", " + comment(o)}">${zeni(l, "", cadre)}${o.ok ? (o.x && nw.includes(o.x.id) ? '<i class="zj-nw"></i>' : "") : CAD}</button>`;
      })
      .join("");
  }
  function dessine(haut) {
    const o = document.getElementById("zjo");
    if (!o || !E) return;
    const c = o.querySelector(".zj-choix"),
      y = haut ? 0 : c.scrollTop,
      L = choix(E.on),
      nw = nouveaux().map((id) => (ZJ.de(id) || {}).k),
      t = o.querySelector(".zj-t");
    o.querySelector(".zj-scene").innerHTML = zeni(E.l, E.ok || "", ZJ.cadre(E.l));
    t.querySelectorAll("[role=tab]").forEach((b) => {
      const on = b.dataset.v === E.on;
      b.setAttribute("aria-selected", on);
      b.tabIndex = on ? 0 : -1;
      b.classList.toggle("nw", nw.includes(b.dataset.v));
      /* l'onglet choisi reste visible, au milieu de la rangée */
      on && haut && (t.scrollLeft = b.offsetLeft - (t.clientWidth - b.offsetWidth) / 2);
    });
    c.dataset.on = E.on;
    c.innerHTML = liste();
    c.scrollTop = y;
    /* onglet ouvert : le choix en cours est à l'écran */
    const ch = haut && c.querySelector('[aria-pressed="true"]');
    ch && ch.offsetTop - c.offsetTop + ch.offsetHeight > c.clientHeight && (c.scrollTop = ch.offsetTop - c.offsetTop - (c.clientHeight - ch.offsetHeight) / 2);
    o.querySelector(".zj-info").innerHTML = info();
    o.querySelector(".zj-nb").textContent = L.filter((x) => x.ok && "" !== x.v).length + "/" + L.filter((x) => "" !== x.v).length;
    const av = aVendre();
    o.querySelector(".zj-ok").dataset.zj = av ? "ach" : "ok";
    o.querySelector(".zj-ok").textContent = av ? T("Acheter · {n} 🫧", { n: av.p }) : porte() ? T("C’est lui !") : T("Garder sans");
  }
  function ouvrir(p) {
    fermer();
    ZJ.verifier();
    const l = ZJ.look();
    E = Object.assign({ l, on: "c" }, p);
    const o = document.createElement("div");
    o.className = "sfr zjo";
    o.id = "zjo";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "zjh");
    o.innerHTML = `<div class="zj-c">${E.debut ? "" : `<button type="button" class="zj-x" data-zj="x" aria-label="${T("Fermer")}">✕</button>`}
<div class="zj-h"><div class="zj-scene" aria-hidden="true"></div><div class="zj-tx"><h2 id="zjh">${T("Ton Zeni")}</h2><p class="zj-info" aria-live="polite"></p></div><small class="zj-nb"></small></div>
<div class="zj-p"><div class="zj-t" role="tablist">${ONG.map((g) => `<button type="button" role="tab" data-zj="t" data-v="${g[0]}" aria-selected="false">${T(g[1])}</button>`).join("")}</div>
<div class="zj-choix"></div>
<div class="zj-b"><button type="button" data-zj="k" aria-label="${T("Zeni classique")}">${T("Classique")}</button><button type="button" data-zj="h">${T("Au hasard")}</button><button type="button" class="zj-ok" data-zj="ok"></button></div></div></div>`;
    o.addEventListener("click", clic);
    o.querySelector(".zj-t").addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d || !E) return;
      e.preventDefault();
      E.on = ONG[(ONG.findIndex((g) => g[0] === E.on) + d + ONG.length) % ONG.length][0];
      dessine(1);
      o.querySelector('[aria-selected="true"]').focus({ preventScroll: !0 });
    });
    document.body.appendChild(o);
    dessine(1);
    o.querySelector("[role=tab]").focus({ preventScroll: !0 });
  }
  function clic(e) {
    const b = e.target.closest("[data-zj]");
    if (!b || !E) return;
    const k = b.dataset.zj,
      v = b.dataset.v;
    e.stopPropagation();
    E.ok = "";
    if ("t" === k) return (E.on = v), dessine(1);
    if ("v" === k) {
      const w = "c" === E.on || "e" === E.on ? +v : v,
        it = ZJ.item(E.on, w);
      E.l = Object.assign({}, E.l, { [E.on]: w });
      it && nouveaux().includes(it.id) && st.set("zj:nw", nouveaux().filter((x) => x !== it.id));
      /* content de son nouveau choix ; pas avec un objet en mains : il le lâcherait en levant les bras */
      E.ok = "cem".includes(E.on) || E.l.h || !ZJ.ok(E.on, w) || !w ? "" : "ok";
      dessine();
      const n = document.querySelector('#zjo .zj-v[aria-pressed="true"]');
      return void (n && n.focus({ preventScroll: !0 }));
    }
    if ("h" === k) {
      /* souvent une couleur et une antenne ; le reste de temps en temps, pour garder des Zeni lisibles */
      const P = { c: 1, e: 0.9, a: 0.75, m: 0.35, h: 0.3, k: 0.4, f: 0.3, j: 0.35 };
      E.l = Object.assign({}, VIDE);
      ONG.forEach(([g]) => {
        const L = choix(g).filter((x) => x.ok);
        Math.random() < P[g] && (E.l[g] = L[Math.floor(Math.random() * L.length)].v);
      });
      E.ok = E.l.h ? "" : "ok";
      return dessine();
    }
    if ("k" === k) return (E.l = Object.assign({}, VIDE)), dessine();
    if ("ach" === k) {
      const av = aVendre();
      av && ZJ.acheter(av.x) && ((E.ok = E.l.h ? "" : "ok"), vib && vib(15));
      dessine();
      return void document.querySelector("#zjo .zj-ok").focus({ preventScroll: !0 });
    }
    if ("ok" === k) {
      ONG.forEach(([g]) => ZJ.ok(g, E.l[g]) || (E.l = Object.assign({}, E.l, { [g]: VIDE[g] })));
      return valider();
    }
    "x" === k && retour();
  }
  function valider() {
    const f = E.fin,
      deb = E.debut,
      ch = ZJ.pid(E.l) !== ZJ.pid();
    st.set("zj:vu", 1);
    (ch || st.get("zj:l", null)) && st.set("zj:l", ZJ.propre(E.l));
    fermer();
    rafraichir();
    try {
      ch && !deb && shToast(T("Voici ton nouveau Zeni !"));
      ch && !deb && document.getElementById("soc") && ((SO.h = ""), socRefresh());
    } catch (e) {}
    f && f();
  }
  function fermer() {
    const o = document.getElementById("zjo");
    o && o.remove();
    E = null;
  }
  /* bouton retour du téléphone et ✕ : on ferme sans rien changer ; avant le prologue, il faut choisir  */
  const retour = () => {
    E && !E.debut && fermer();
  };
  /* Zeni sur la carte de l'histoire : la carte est gardée d'une ouverture à l'autre, on remet seulement son dessin */
  function rafraichir() {
    const g = document.querySelector("#guy svg");
    if (!g) return;
    const x = ZJ.pid() + (sxOn() ? "x" : "s");
    g.dataset.z !== x && ((g.dataset.z = x), (g.innerHTML = ZJ.h(sxOn() ? GUYSVG : GUYAQ)));
  }
  const avant = (f) => (st.get("zj:vu", 0) ? f() : ouvrir({ debut: 1, fin: f }));

  /* ---------- invitation (joueurs actuels, une fois) et accessoires gagnés ---------- */
  const ATT = ".sfr, #sfr, #lgdep, #famlock, #apsc, #ntt, #apm, #tuo, #tuc, #semo, #dsbv, [aria-modal=true], .pv-ov, #ptleg, .aqnv, .pou-cad, .bqkpop";
  const libre = () => {
    const n = document.getElementById("nav");
    return !("undefined" != typeof playing && playing) && !!n && !n.hidden && !document.querySelector(ATT);
  };
  function inviter(k = 0) {
    if (st.get("zj:vu", 0) || st.get("zj:inv", 0) || !st.get("app:wel2", 0) || !(st.get("sty:i", 0) || styRead().p > 0)) return;
    if (!libre()) return void (k < 90 && setTimeout(() => inviter(k + 1), 2e3));
    st.set("zj:inv", 1);
    const o = document.createElement("div");
    o.className = "sfr";
    o.id = "zjinv";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "zjih");
    const Z = [
      { c: 7, e: 1, a: "tuque" },
      { c: 0, e: 0, a: "" },
      { c: 1, e: 5, a: "lunettes" },
    ];
    o.innerHTML = `<div class="glass sfc zj-inv"><div class="zj-trio" aria-hidden="true">${Z.map((l) => zeni(l, l.a ? "" : "ok")).join("")}</div><h2 id="zjih">${T("Crée ton Zeni")}</h2><p>${T("Choisis sa couleur, son antenne, ses accessoires et son compagnon. Il te suivra dans les jeux et les histoires.")}</p><button type="button" class="btn" data-k="1">${T("Créer mon Zeni")}</button><button type="button" class="btn alt" data-k="0">${T("Plus tard")}</button><small>${T("Tu peux le changer quand tu veux dans les Réglages.")}</small></div>`;
    o.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]");
      if (!b) return;
      o.remove();
      "1" === b.dataset.k && ouvrir({});
    });
    document.body.appendChild(o);
  }
  let vT = 0,
    att = [];
  function annoncer(k = 0) {
    if (!att.length) return;
    if (!libre()) return void (k < 30 && (vT = setTimeout(() => annoncer(k + 1), 2e3)));
    const L = att;
    att = [];
    try {
      gToast(1 === L.length ? T("Nouveau pour ton Zeni : {x}", { x: T(ZJ.de(L[0]).n) }) : T("{n} nouveautés pour ton Zeni", { n: L.length }));
    } catch (e) {}
  }
  function voir() {
    clearTimeout(vT);
    vT = setTimeout(() => {
      if ("undefined" != typeof playing && playing) return;
      let L = [];
      try {
        L = ZJ.verifier();
      } catch (e) {}
      if (L.length) {
        st.set("zj:nw", nouveaux().concat(L));
        /* pas encore vu l'écran : les éléments déjà mérités y attendent, sans annonce */
        st.get("zj:vu", 0) && (att = att.concat(L));
      }
      annoncer();
    }, 1500);
  }
  const _nv = nv;
  nv = function () {
    const r = _nv.apply(this, arguments);
    voir();
    return r;
  };
  setTimeout(() => {
    act.zjO = () => ouvrir({});
    /* bravos donnés (nouvelles et aquariums des amis) : comptés au moment où ils partent */
    ["nwBravo", "vtBv"].forEach((n) => {
      const f = act[n];
      f &&
        (act[n] = function () {
          const total = ZJ.bravos(),
            avant = ZJ.bravosProfil(),
            r = f.apply(this, arguments),
            d = ZJ.bravosProfil() - avant;
          d > 0 && st.set("zj:bv", total + d);
          return r;
        });
    });
    const s = act.apSet;
    act.apSet = function () {
      const r = s.apply(this, arguments);
      st.get("zj:vu", 0) || ouvrir({ debut: 1 });
      return r;
    };
    voir();
    setTimeout(inviter, 3500);
  }, 600);
  return { ouvrir, avant, retour, rafraichir, inviter };
})();
window.ZJE = ZJE;
