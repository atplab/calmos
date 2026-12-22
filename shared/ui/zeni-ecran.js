/* Écran « Ton Zeni » (v2045) : couleur, étoile, accessoire, avec aperçu en grand. Affiché une fois, juste après la
   bienvenue (act.apSet), avant le prologue ou la visite guidée où Zeni apparaît (ZJE.avant couvre aussi dayScreen), puis depuis les Réglages et « Modifier mon profil » (act.zjO).
   Les joueurs actuels gardent le Zeni classique et reçoivent une seule invitation (zj:inv).
   Accessoires gagnés : vérifiés au changement d'écran (nv), annoncés par une petite notification. */
const ZJE = (() => {
  const COUL = ["Lavande", "Menthe", "Abricot", "Ciel", "Rose", "Miel", "Galet", "Lagon", "Lilas", "Corail", "Algue", "Perle mauve"],
    ETO = ["Dorée", "Rose", "Turquoise", "Verte", "Violette", "Orange", "Argentée", "Rouge"],
    CAD = '<svg class="zj-cad" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 5.5V4a2.5 2.5 0 0 1 5 0v1.5" stroke="#ffe27a" stroke-width="1.5" fill="none"/><rect x="2" y="5.5" width="8" height="5.5" rx="1.2" fill="#ffe27a"/></svg>';
  /* E = écran ouvert : { l look, on onglet, debut, fin, garde dernier accessoire gagné choisi, i message } */
  let E = null;
  const zeni = (l, e) => ZJ.h(qzGuy0(e || ""), { look: l });
  const nouveaux = () => st.get("zj:nw", []) || [];
  const cond = (x) => T(x.t, { n: x.but }) + " (" + T("{a} sur {b}", { a: ZJ.avance(x), b: x.but }) + ")";

  function info() {
    if (E.i) return E.i;
    if ("c" === E.on) return T(COUL[E.l.c]);
    if ("e" === E.on) return T("Étoile : {x}", { x: T(ETO[E.l.e]).toLowerCase() });
    const x = ZJ.de(E.l.a);
    if (!x) return T("Sans accessoire");
    return ZJ.a(x.id) ? T(x.n) : `<b>${T(x.n)}</b><span>${T("À gagner :")} ${cond(x)}</span>`;
  }
  function liste() {
    const v = (k, val, nom, l, plus = "", cl = "") =>
      `<button type="button" class="zj-v${cl}" data-zj="v" data-v="${val}" aria-pressed="${E.l[k] === val}" aria-label="${nom}">${zeni(l)}${plus}</button>`;
    if ("c" === E.on) return COUL.map((n, i) => v("c", i, T(n), Object.assign({}, E.l, { c: i }))).join("");
    if ("e" === E.on) return ETO.map((n, i) => v("e", i, T(n), Object.assign({}, E.l, { e: i }))).join("");
    const nw = nouveaux(),
      L = ZJ.visibles();
    return (
      v("a", "", T("Sans accessoire"), Object.assign({}, E.l, { a: "" })) +
      L.filter((x) => ZJ.a(x.id))
        .concat(L.filter((x) => !ZJ.a(x.id)))
        .map((x) => {
          const ok = ZJ.a(x.id);
          return v("a", x.id, T(x.n) + (ok ? "" : ", " + T("À gagner :") + " " + cond(x)), Object.assign({}, E.l, { a: x.id }), ok ? (nw.includes(x.id) ? '<i class="zj-nw"></i>' : "") : CAD, ok ? "" : " non");
        })
        .join("")
    );
  }
  function dessine(haut) {
    const o = document.getElementById("zjo");
    if (!o || !E) return;
    const c = o.querySelector(".zj-choix"),
      y = haut ? 0 : c.scrollTop,
      L = ZJ.visibles(),
      ok = ZJ.a(E.l.a);
    o.querySelector(".zj-scene").innerHTML = zeni(E.l, E.ok || "");
    o.querySelectorAll("[role=tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.v === E.on));
    c.innerHTML = liste();
    c.scrollTop = y;
    o.querySelector(".zj-info").innerHTML = info();
    o.querySelector(".zj-nb").textContent = L.filter((x) => ZJ.a(x.id)).length + "/" + L.length;
    o.querySelector(".zj-ok").textContent = ok ? T("C’est lui !") : T("Garder sans l’accessoire");
  }
  function ouvrir(p) {
    fermer();
    ZJ.verifier();
    const l = ZJ.look();
    E = Object.assign({ l, on: "c", garde: l.a, i: "" }, p);
    const o = document.createElement("div");
    o.className = "sfr zjo";
    o.id = "zjo";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "zjh");
    const tab = (k, t, x = "") => `<button type="button" role="tab" data-zj="t" data-v="${k}" aria-selected="false">${T(t)}${x}</button>`;
    o.innerHTML = `<div class="zj-c">${E.debut ? "" : `<button type="button" class="zj-x" data-zj="x" aria-label="${T("Fermer")}">✕</button>`}
<div class="zj-h"><h2 id="zjh">${T("Ton Zeni")}</h2><p>${T("C’est lui qui t’accompagnera partout dans Calmos.")}</p></div>
<div class="zj-scene" aria-hidden="true"></div>
<div class="zj-p"><div class="zj-t" role="tablist">${tab("c", "Couleur")}${tab("e", "Étoile")}${tab("a", "Accessoire", ' <small class="zj-nb"></small>')}</div>
<div class="zj-choix"></div><p class="zj-info" aria-live="polite"></p>
<div class="zj-b"><button type="button" data-zj="h">${T("Au hasard")}</button><button type="button" class="zj-ok" data-zj="ok"></button></div>
<button type="button" class="zj-l" data-zj="k">${T(E.debut ? "Garder le Zeni classique" : "Revenir au Zeni classique")}</button></div></div>`;
    o.addEventListener("click", clic);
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
    E.i = "";
    E.ok = "";
    if ("t" === k) return (E.on = v), dessine(1);
    if ("v" === k) {
      E.l = Object.assign({}, E.l, { [E.on]: "a" === E.on ? v : +v });
      "a" === E.on && ZJ.a(v) && (E.garde = v);
      nouveaux().includes(v) && st.set("zj:nw", nouveaux().filter((x) => x !== v));
      E.ok = "a" === E.on && ZJ.a(v) ? "ok" : "";
      dessine();
      const n = document.querySelector('#zjo .zj-v[aria-pressed="true"]');
      return void (n && n.focus({ preventScroll: !0 }));
    }
    if ("h" === k) {
      const r = (n) => Math.floor(Math.random() * n),
        L = [""].concat(ZJ.visibles().filter((x) => ZJ.a(x.id)).map((x) => x.id));
      E.l = { c: r(COUL.length), e: r(ETO.length), a: L[r(L.length)] };
      E.garde = E.l.a;
      E.ok = "ok";
      return dessine();
    }
    if ("k" === k) {
      E.l = { c: 0, e: 0, a: "" };
      E.garde = "";
      return E.debut ? valider() : dessine();
    }
    if ("ok" === k) return ZJ.a(E.l.a) || (E.l = Object.assign({}, E.l, { a: "" })), valider();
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
      ch && !deb && "soc" === cur && socRefresh();
    } catch (e) {}
    f && f();
  }
  function fermer() {
    const o = document.getElementById("zjo");
    o && o.remove();
    E = null;
  }
  /* bouton retour du téléphone et ✕ : on ferme sans rien changer ; avant le prologue, il faut choisir (ou « classique ») */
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
    o.innerHTML = `<div class="glass sfc zj-inv"><div class="zj-trio" aria-hidden="true">${Z.map((l) => zeni(l, l.a ? "" : "ok")).join("")}</div><h2 id="zjih">${T("Crée ton Zeni")}</h2><p>${T("Choisis sa couleur, son étoile et son accessoire. Il te suivra dans les jeux et les histoires.")}</p><button type="button" class="btn" data-k="1">${T("Créer mon Zeni")}</button><button type="button" class="btn alt" data-k="0">${T("Plus tard")}</button><small>${T("Tu peux le changer quand tu veux dans les Réglages.")}</small></div>`;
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
      gToast(1 === L.length ? T("Nouvel accessoire pour ton Zeni : {x}", { x: T(ZJ.de(L[0]).n) }) : T("{n} nouveaux accessoires pour ton Zeni", { n: L.length }));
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
        /* pas encore vu l'écran : les accessoires déjà mérités y attendent, sans annonce */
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
