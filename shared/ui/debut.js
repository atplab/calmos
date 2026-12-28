/* ===== Début de l'app : « Le premier poisson » (v2122) =====
   Bienvenue (un écran), l'aquarium vide, puis Zeni montre où toucher, sur les vrais boutons de l'app :
     jouer   : Jeux › Aide les poissons › Pose les tuyaux › Jouer, un petit niveau de deux tuyaux, les premières bulles ;
     acheter : Accueil › Bassin › Boutique › poisson rouge › son nom, Adopter (Zeni offre les bulles qui manquent, le prix ne change pas) ;
     repas   : Nourrir ;
     mots    : le Jeu de mots, par le même chemin, seulement si le joueur en a envie ;
     deco    : Boutique › Décorations › Algues ondulantes › Acheter, la carte du palier 2, puis les poser (Zeni offre encore ce qui manque, une fois) ;
     paliers : le coquillage en haut de l'aquarium, un coup d'œil au chemin ;
     jardin, social : une phrase chacun (Social est sauté quand il est fermé pour l'âge du joueur).
   On suit ce qui est vraiment à l'écran (ROUTE) : si le joueur prend un autre chemin, Zeni montre le bon bouton depuis là où il est.
   Pendant ces étapes, seul le bouton montré répond (garde-fou) ; le ✕ des bulles et des cartes (GUIDE.croix) passe tout le début, dès l'écran de bienvenue.
   Ensuite chaque page se présente en une phrase, la première fois qu'on l'ouvre (page-*).
   tu:debut = 1 commencé, 2 fini ; absent chez les joueurs d'avant : ils ne voient rien de tout ça.
   Quitté en route, on reprend où on en était : tu:joue = 1 : le petit niveau est gagné ; tu:pas = 1 nourri, 2 mots, 3 déco, 4 paliers, 5 jardin.
   tu:cad = 1, tu:cad2 = 1 : les bulles de Zeni pour le poisson, puis pour la déco, sont offertes.
   Les gestes sont montrés par Zeni (shared/ui/guide.js). */
(() => {
  const dors = (ms) => new Promise((r) => setTimeout(r, ms)),
    calme = () => document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches,
    B = document.body.classList;
  let E = null, // pièces
    N = 0, // essai en cours
    lance = 0, // les questions obligatoires (langue, âge) sont passées
    coi = ""; // la page où il a passé le début : les autres tutoriels s'y taisent
  const tuyau = { f: [[2, 2]], x: "2hb 7hb 17hb 27hb", s: "12hb 22hb", o: [5, 24] };

  function monter() {
    demonter();
    const d = document.createElement("div");
    d.id = "db";
    d.innerHTML =
      `<div class="dbv"></div><div class="dbu" aria-hidden="true">${[...Array(16).keys()].map((i) => `<i style="width:${10 + ((i * 7) % 26)}px;height:${10 + ((i * 7) % 26)}px"></i>`).join("")}</div>` +
      `<div class="dbz" aria-hidden="true"><div>${GUIDE.zeni()}</div></div>` +
      `<div class="dbt"><h1>Calmos</h1><p>${T("Des jeux doux pour se détendre, à ton rythme.")}</p><div class="dbk"><button class="dbo" data-db="ok">${T("Commencer")}</button>${GUIDE.croix()}</div><div class="dbmo" role="group" aria-label="${T("Animations")}"><button data-db="reg">${T("Régulier")}</button><button data-db="calm">${T("Animations douces")}</button></div><div class="dbn">${T("En continuant, tu acceptes les")} <button data-db="cond">${T("conditions d’utilisation")}</button>.</div></div>` +
      `<div class="dbc"><div class="a" role="status"></div><div class="b" role="status"></div>${GUIDE.croix()}</div>`;
    document.body.appendChild(d);
    const q = (s) => d.querySelector(s);
    E = { d, v: q(".dbv"), u: [...d.querySelectorAll(".dbu i")], z: q(".dbz"), t: q(".dbt"), c: q(".dbc"), f: [q(".dbc .a"), q(".dbc .b")], k: 0, att: null };
    mode();
    d.addEventListener("click", (e) => {
      if (e.target.closest(".gdx")) return void (lance && finir());
      const b = e.target.closest("[data-db]");
      if (!b) return;
      const a = b.dataset.db;
      if (a === "reg" || a === "calm") {
        /* même réglage que « Mode calme » dans Réglages */
        const p = prefs();
        p.calm = a === "calm";
        savePrefs();
        apply();
        B.toggle("calm", a === "calm");
        return mode();
      }
      if (a === "cond") return act.apTerms();
      const r = E.att;
      E.att = null;
      r && r(a);
    });
  }
  const mode = () => {
    const c = !!prefs().calm;
    E.d.querySelectorAll(".dbmo button").forEach((x) => (x.classList.toggle("on", (x.dataset.db === "calm") === c), x.setAttribute("aria-pressed", (x.dataset.db === "calm") === c)));
  };
  const demonter = () => {
    E && E.d.remove();
    E = null;
  };
  const choix = () => new Promise((r) => (E.att = r));
  const T0 = (x, y, e = 1, r = 0) => `translate(${x}px,${y}px) scale(${e}) rotate(${r}deg)`;
  /* Zeni nage d'un point à l'autre ; (0, 0) = le milieu en haut de l'écran */
  let zp = [0, -200, 1];
  function zeni(x, y, e = 1, ms = 1100) {
    const de = getComputedStyle(E.z).transform,
      a = E.z.animate([{ transform: de === "none" ? T0(...zp) : de, opacity: getComputedStyle(E.z).opacity }, { transform: T0(x, y, e), opacity: 1 }], { duration: calme() ? 400 : ms, easing: "cubic-bezier(.45,.05,.25,1)", fill: "forwards" });
    zp = [x, y, e];
    return a.finished;
  }
  function zeniPart(cote = -1) {
    const w = innerWidth / 2 + 90;
    return E.z.animate([{ transform: T0(...zp), opacity: 1 }, { transform: T0(zp[0] - cote * 14, zp[1] + 6, zp[2], 4), opacity: 1, offset: 0.25 }, { transform: T0(cote * w, zp[1] - 120, zp[2] * 0.8, -12), opacity: calme() ? 0 : 1 }], { duration: 800, easing: "ease-in", fill: "forwards" }).finished.then(() => (zp = [cote * w, zp[1] - 120, zp[2] * 0.8]));
  }
  /* la carte est au milieu quand l'aquarium est vide, en bas dès qu'il y a un poisson à regarder */
  let bas = 0;
  const carteY = () => Math.round(bas ? innerHeight - 168 - 26 : Math.min(innerHeight * 0.52, innerHeight - 330));
  addEventListener("resize", () => {
    if (!E || !E.c.classList.contains("on")) return;
    const y = carteY();
    E.c.animate([{ transform: getComputedStyle(E.c).transform, opacity: 1 }, { transform: `translateY(${y}px)`, opacity: 1 }], { duration: 220, easing: "ease-out", fill: "forwards" });
    zeni(zp[0], y - (bas ? 46 : 62), zp[2], 220);
  });
  /* une phrase, avec ou sans boutons : fondu dans la même carte */
  function dire(h) {
    const a = E.f[E.k],
      b = E.f[(E.k ^= 1)];
    b.innerHTML = GUIDE.colle(h);
    E.c.style.top = "0";
    if (!E.c.classList.contains("on")) {
      const y = carteY();
      a.classList.remove("on");
      b.classList.add("on");
      E.c.classList.add("on");
      E.c.animate([{ transform: `translateY(${y + 16}px) scale(.96)`, opacity: 0 }, { transform: `translateY(${y}px)`, opacity: 1 }], { duration: 380, easing: "ease-out", fill: "forwards" });
    } else {
      a.classList.remove("on");
      setTimeout(() => b.classList.add("on"), 160);
    }
  }
  const taire = () => {
    if (!E.c.classList.contains("on")) return;
    E.c.classList.remove("on");
    const y = getComputedStyle(E.c).transform;
    return E.c.animate([{ transform: y, opacity: 1 }, { transform: y, opacity: 0 }], { duration: 260, fill: "forwards" }).finished;
  };
  const lever = () => E && E.v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: "ease-out", fill: "forwards" }).finished;
  const son = (...L) => L.forEach((f, i) => setTimeout(() => { try { sfx(f, 0.12); } catch (e) {} }, i * 130));

  const bassinPret = async () => {
    const t = Date.now();
    while (Date.now() - t < 3500 && !document.querySelector(".tank.g3on")) await dors(120);
    await dors(250);
  };
  /* le vrai jeu Pose les tuyaux, avec un niveau à deux tuyaux ; pas de poisson rouge ici : on croirait l'avoir gagné */
  let gagne = null,
    phase = ""; // jouer, acheter, repas, mots, deco, paliers, jardin, social
  const TN = TuyauxNiveaux[0],
    EQ = APLD.equipe;
  const niveau = (on) => {
    TuyauxNiveaux[0] = on ? tuyau : TN;
    /* un seul poisson, et seulement dans le petit niveau : les vrais niveaux gardent toujours leur équipe */
    APLD.equipe = on ? (l, n) => (l === 0 && n === 1 ? [{ id: "clown", nom: T("Le poisson-clown") }] : EQ(l, n)) : EQ;
    B.toggle("dbtuy", !!on);
  };
  /* puis un tout petit niveau du Jeu de mots : deux mots, quatre lettres */
  const MOTS = LGD("DBMOTS", ["beau", "eau"]),
    motsDebut = (on) => {
      on ? (GENC["mots:0"] = MOTS) : delete GENC["mots:0"];
      B.toggle("dbmot", !!on);
    };
  /* « Jouer » ouvre toujours le petit niveau, même si le joueur est déjà plus loin (compte retrouvé, sauvegarde gardée).
     Rien de la petite partie n'est gardé (snap) : la partie en cours au vrai niveau 1 et « Reprendre » restent les siennes */
  let cote = null; // petit() = le jeu dont le petit niveau attend
  const SALON = { tuyaux: "tuyaux,familles,voisins", mots: "mots,ana,caches,croises,phrase" }, // le salon où on le trouve
    petit = () => ({ jouer: "tuyaux", mots: "mots" })[phase] || "",
    rendre = () => (st.set(cote.p, cote.v), st.set("last", cote.l), cote.r && st.set("rj", cote.r)),
    ouvrir = () => {
      const p = "p:" + petit() + ":0";
      cote = { p, v: st.get(p, null), l: st.get("last", null), r: st.get("rj", null) };
      st.set(p, null);
      start(petit(), !1, 0);
      snap = null;
      rendre();
    };
  setTimeout(() => {
    const o = act.play;
    act.play = function () {
      return petit() && SALON[petit()].split(",").includes(cur) ? ouvrir() : o.apply(this, arguments);
    };
  }, 1500);
  /* la vraie fenêtre « Bien joué » s'ouvre, puis le début continue */
  setTimeout(() => {
    const w = win;
    win = function () {
      const g = gagne;
      gagne = null;
      const r = w.apply(this, arguments);
      if (g) {
        cote && cote.l && rendre();
        /* « Niveau suivant » emmènerait dans un vrai niveau, sans la barre du bas : ici, le grand bouton continue le début */
        const b = document.querySelector("#app .vwb [data-a=next]"),
          q = document.querySelector("#app .vw .vwr");
        if (b) {
          b.dataset.a = "tab";
          b.dataset.v = "games";
          b.firstElementChild.textContent = T("Continuer");
          q && q.remove();
        }
        g();
      }
      return r;
    };
  }, 1500);

  /* un poisson choisi par le joueur ; ceux qu'on lui a donnés (Poisson cristal, packs) ne comptent pas : après « Réinitialiser », le début se joue */
  const poisson = () => Object.keys(aqRead().f || {}).some((k) => k !== "cristalf" && !(FISH.find((x) => x.id === k) || {}).pk),
    ROUGE = FISH.find((x) => x.id === "rouge");
  /* Zeni offre les bulles qui manquent pour le poisson rouge, puis pour la première déco (les prix ne changent pas) */
  const ALGUES = DECO.find((x) => x.id === "algues"), // palier 1, côté gratuit du chemin
    sienne = () => void 0 !== (aqRead().d || {}).algues;
  let don = 0;
  function cadeau(prix = ROUGE.p, cle = "tu:cad") {
    const d = UNL() ? 0 : Math.max(0, prix - fl);
    if (!d) return;
    don = d;
    const b = window.__flBrut;
    window.__flBrut = 1; // un cadeau, sans le bonus du palier
    fl += don;
    st.set("fl", fl);
    window.__flBrut = b;
    st.set(cle, 1);
  }
  /* la déco : une seule fois, même quittée puis reprise ; sans elle, l'étape se passe */
  const peutDeco = () => !sienne() && (UNL() || fl >= ALGUES.p || !st.get("tu:cad2", 0));
  /* on voit le compte monter dans la Boutique */
  function compte(de) {
    const t = document.querySelector("#aqsh .bqsol"),
      x = t && [...t.childNodes].find((k) => k.nodeType === 3 && /\d/.test(k.data));
    if (!x || !don) return;
    const fin = x.data,
      a = fl,
      t0 = performance.now();
    son(659, 784, 988);
    (function pas() {
      const u = Math.min(1, (performance.now() - t0) / 1100);
      if (!x.isConnected) return;
      x.data = u < 1 ? fin.replace(/\d+/, Math.round(de + (a - de) * u)) : fin;
      u < 1 && requestAnimationFrame(pas);
    })();
  }
  setTimeout(() => {
    const o = act.aqshop;
    act.aqshop = (v) => {
      const avant = fl;
      phase === "acheter" && cadeau();
      phase === "deco" && peutDeco() && cadeau(ALGUES.p, "tu:cad2");
      const r = o(v);
      /^(acheter|deco)$/.test(phase) && avant < fl && setTimeout(compte, 260, avant);
      return r;
    };
  }, 1500);

  /* ---------- le vrai parcours : ce qu'il faut toucher, d'après ce qui est à l'écran ---------- */
  const nue = (e) => {
      /* le bouton est bien là, et rien ne le couvre */
      const r = e.getBoundingClientRect(),
        x = r.width && document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find((x) => !x.closest("#gd,#db"));
      return !!x && (x === e || e.contains(x) || x.contains(e));
    },
    trouve = (s) => [...document.querySelectorAll(s)].find(nue) || null,
    /* tuile de la page Jeux : la page descend jusqu'à elle */
    tuile = (s) => {
      const e = GUIDE.vis("#app " + s);
      if (!e) return null;
      const r = e.getBoundingClientRect(),
        n = GUIDE.vis("#nav"),
        fin = (n ? n.getBoundingClientRect().top : innerHeight) - 112;
      if (r.top < 60 || r.bottom > fin) {
        const t = Date.now();
        if (t - glisse > 900) (glisse = t), scrollBy({ top: r.top + r.height / 2 - (60 + fin) / 2, behavior: calme() ? "instant" : "smooth" });
        return { e: null };
      }
      return { e: Date.now() - glisse < 450 || !nue(e) ? null : e }; // sous une fenêtre du joueur (Code…) : rien à montrer
    },
    /* petit écran : la fiche d'adoption descend jusqu'au nom et au bouton */
    descendre = (p) => {
      const t = Date.now();
      if (p && t - glisse > 900) (glisse = t), p.scrollTo({ top: p.scrollHeight, behavior: calme() ? "instant" : "smooth" });
      return null;
    },
    /* Boutique bien remplie (joueur déjà avancé) : elle défile jusqu'à la carte */
    carte = (q) => {
      const e = trouve(q) || GUIDE.vis(q);
      if (!e || nue(e)) return e;
      let p = e.parentElement;
      while (p && p.id !== "aqsh" && !(p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
      const t = Date.now();
      if (p && t - glisse > 900) (glisse = t), p.scrollBy({ top: e.getBoundingClientRect().top - p.getBoundingClientRect().top - p.clientHeight / 2 + e.offsetHeight / 2, behavior: calme() ? "instant" : "smooth" });
      return null;
    },
    onglet = (v) => trouve(`#nav>button[data-v="${v}"]`),
    page = (v) => !!GUIDE.vis(`#nav>button[data-v="${v}"].on`),
    suis = (v) => ({ e: null, t: "Suis-moi, je te <b>ramène</b> !", ram: v }),
    /* la page demandée ; dans un jeu ou un écran sans barre du bas, Zeni y ramène lui-même (veiller) */
    va = (v, t) => {
      if (GUIDE.vis("#aqsh.open") && !(page(v) && /^(acheter|deco)$/.test(phase))) return { e: trouve("#aqsh [data-a=aqclose]"), t: "Ferme la <b>Boutique</b>." };
      if (!page(v)) return GUIDE.vis("#nav") ? { e: onglet(v), t } : suis(v);
      if (v !== "aqua") return null;
      const f = trouve('.aqfs [data-a="aqed"]');
      if (f) return { e: f, libre: ".aqfs", t: "Touche <b>Terminer</b>." };
      return phase !== "jardin" && auJardin() ? { e: trouve('.aqfs [data-a="jdaq"]'), t: "Ton aquarium est à côté. Touche <b>Aquarium</b>." } : null;
    },
    /* une autre fiche s'est ouverte dans la Boutique */
    autre = (f, id) => ((f.dataset.f || f.dataset.v || id).replace(/^[a-z]:/, "") === id ? null : { e: trouve("#aqnm [data-a=aqnc]"), t: "Pas celui-là. Touche <b>Annuler</b>." }),
    /* la Boutique est triée par aquarium : la carte cherchée n'y est pas */
    tout = (q) => {
      const b = !GUIDE.vis(q) && trouve('#aqsh [data-a=bqf][data-v="t"]:not(.on)');
      return b && { e: b, t: "Touche <b>Tout</b>." };
    },
    dit = (o, t) => o && { ...o, t };
  let glisse = 0;
  const ROUTE = {
    jouer: () =>
      GUIDE.vis(".tuys")
        ? null
        : dit(((e) => e && { e })(trouve('[data-a="adlGo"]')), "Voici <b>Pose les tuyaux</b>. Touche <b>Jouer</b> !") ||
          (GUIDE.vis(".adl") && dit({ e: trouve('[data-a="adlB"][data-v="0"]') }, "Touche <b>Pose les tuyaux</b>.")) ||
          va("games", "Pour acheter un poisson, il faut des bulles. On en gagne dans <b>Jeux</b> !") ||
          dit(tuile('#pjx .tile[data-v="tuyaux"]'), "Touche <b>Pose les tuyaux</b>.") ||
          dit(tuile('.tile[data-v="aidepoissons"]'), "On commence avec <b>Aide les poissons</b>. Touche-le !") ||
          suis("games"), // une autre catégorie est ouverte
    acheter() {
      const f = GUIDE.vis("#aqnm");
      if (f) return autre(f, "rouge") || { e: trouve("#aqnm [data-a=aqny]") || descendre(f.querySelector(".aqadp")), t: "Choisis son nom si tu veux, puis touche <b>Adopter</b>." };
      if (GUIDE.vis(".vwb")) return { e: trouve('.vw [data-a=tab][data-v="games"]'), t: "Voilà tes premières bulles ! Touche <b>Continuer</b>." };
      const o = va("aqua", "Allons choisir ton poisson. Touche <b>Bassin</b>.");
      if (o) return o;
      if (!document.querySelector("#aqsh.open")) return { e: trouve("[data-a=aqshop]"), t: "Les poissons s’achètent dans la <b>Boutique</b>." };
      const k = '#aqsh [data-a=aqbuy][data-v="f:rouge"]',
        r = carte(k) || (GUIDE.vis('#aqsh [data-a=aqtab][data-v="fish"].on') ? tout(k) : null);
      if (r && r.t) return r;
      return r || GUIDE.vis('#aqsh [data-a=aqtab][data-v="fish"].on')
        ? { e: r, t: don ? T("Il coûte <b>{p} bulles</b>. Je t’offre les {n} qui manquent !", { p: ROUGE.p, n: don }) : T("Il coûte {p} bulles, et tu les as. <b>Touche-le</b> !", { p: ROUGE.p }) }
        : { e: trouve('#aqsh [data-a=aqtab][data-v="fish"]'), t: "Ils sont dans <b>Poissons</b>." };
    },
    repas: () => va("aqua", "Ton poisson est dans <b>Bassin</b>.") || { e: trouve("#aqb[data-a=aqfeed]"), g: 44, t: T("<b>{nom}</b> a faim. Touche <b>Nourrir</b> !", { nom: esc(aqRead().f.rouge.n) }) },
    mots: () =>
      GUIDE.vis(".pg-mots")
        ? null
        : dit(((e) => e && { e })(trouve(".wlgo")), "Touche <b>Jouer</b> !") ||
          va("games", "C’est aussi dans <b>Jeux</b>.") ||
          dit(tuile('#pjx .tile[data-v="mots"]'), "Touche <b>Jeu de mots</b>.") ||
          dit(tuile('.tile[data-v="jeuxmots"]'), "Ouvre la catégorie <b>Mots</b>.") ||
          suis("games"),
    /* une première déco : Boutique, Décorations, achat ; le palier monte, puis on la pose où on veut */
    deco() {
      const c = GUIDE.vis(".clz-nv");
      if (c) return { e: c.classList.contains("on") ? trouve(".clz-nv .clz-lk") || descendre(c) : null, t: T("<b>Palier {n}</b> ! Tes achats ici te font monter. Touche <b>Continuer</b>.", { n: AQXP.niveau().L }) };
      if (sienne()) {
        pose0 = pose0 || Date.now();
        const f = trouve('.aqfs [data-a="aqed"]');
        if (!f || Date.now() - pose0 < 2000) return { e: null, bloque: Date.now() - pose0 < 2000, t: "" }; // la carte du palier arrive d'abord
        const m = document.getElementById("m-aq");
        m && m.textContent && (m.textContent = ""); // la même consigne, écrite par l'aquarium
        return { e: f, libre: ".aqfs", t: "Glisse-les où tu veux, puis touche <b>Terminer</b>." };
      }
      const q = GUIDE.vis("#aqnm");
      if (q) return autre(q, "algues") || { e: trouve("#aqnm [data-a=aqdcok]") || descendre(q.querySelector(".aqadp")), t: "Elles sont belles ! Touche <b>Acheter</b>." };
      if (GUIDE.vis(".vwb")) return { e: trouve('.vw [data-a=tab][data-v="games"]'), t: "Encore des bulles ! Touche <b>Continuer</b>." };
      const o = va("aqua", "On décore ton aquarium ? Touche <b>Bassin</b>.");
      if (o) return o;
      if (!document.querySelector("#aqsh.open")) return { e: trouve("[data-a=aqshop]"), t: "On décore ? Ouvre la <b>Boutique</b>." };
      const k = '#aqsh [data-a=aqbuy][data-v="d:algues"]',
        r = carte(k) || (GUIDE.vis('#aqsh [data-a=aqtab][data-v="deco"].on') ? tout(k) : null);
      if (r && r.t) return r;
      return r || GUIDE.vis('#aqsh [data-a=aqtab][data-v="deco"].on')
        ? { e: r, t: don ? T("Ces algues coûtent <b>{p} bulles</b>. Je t’offre les {n} qui manquent !", { p: ALGUES.p, n: don }) : T("Ces algues coûtent {p} bulles, et tu les as. <b>Touche-les</b> !", { p: ALGUES.p }) }
        : { e: trouve('#aqsh [data-a=aqtab][data-v="deco"]'), t: "Touche <b>Décorations</b>." };
    },
    /* le chemin des paliers : un coup d'œil ; la clé de Zeni (payante) y est, il n'en parle pas */
    paliers() {
      if (GUIDE.vis(".clz")) {
        vu0 = vu0 || Date.now();
        return { e: Date.now() - vu0 > 2600 ? trouve(".clz .clz-x") : null, bloque: Date.now() - vu0 <= 2600, libre: ".clz", t: "Chaque palier ouvre des poissons et des décorations. Ferme <b>en haut</b> !" };
      }
      return va("aqua", "Ton palier est dans <b>Bassin</b>.") || { e: trouve(".aqfs .aqxp"), t: "Ton palier est ici. Touche le <b>coquillage</b>." };
    },
    jardin: () => (auJardin() ? null : va("aqua", "Ton jardin est dans <b>Bassin</b>.") || { e: trouve('.aqfs [data-a="jdopen"]'), t: "Zeni garde ton jardin dans sa coquille. Touche <b>Jardin</b>." }),
    social: () => va("soc", "Dernier arrêt : touche <b>Social</b>."),
  };
  const auJardin = () => !!window.COINJ && COINJ.la() && !!GUIDE.vis(".aqfs");
  let pose0 = 0, // la déco vient d'être achetée
    pfin = "", // la page où le début s'est fini
    vu0 = 0; // le chemin des paliers vient de s'ouvrir
  const but = () => {
    try {
      if (!phase || !ROUTE[phase]) return null;
      /* il a rouvert le chemin des paliers : il le regarde, puis le ferme */
      if (GUIDE.vis(".clz") && phase !== "paliers") return { e: trouve(".clz .clz-x"), libre: ".clz", t: "Ferme cette page, <b>en haut</b>, pour continuer." };
      return ROUTE[phase]() || null;
    } catch (e) {
      return null;
    }
  };
  /* un seul geste qui suit le joueur d'écran en écran */
  const route = (id, jusqua, plus) =>
    TJ.ajouter("debut-" + id, {
      memo: 0,
      ecran: () => phase === id && !!E && !!but(),
      garde: () => phase === id && !!E,
      sur: "#aqnm,.clz-nv,.clz",
      tait: 1,
      etapes: [
        {
          t: () => (but() || {}).t || "",
          cible() {
            const o = but();
            if (!o || !o.e) return null;
            const r = o.e.getBoundingClientRect();
            return [r.left + Math.min(o.g || 1e3, r.width / 2), r.top + r.height / 2];
          },
          halo: () => [(but() || {}).e].filter(Boolean),
          evite: () => [
            ...document.querySelectorAll("#aqnm .aqadp, .vwb, #aqsh.open .bqhd, .clz-ht, .clz-bb, .aqfs [data-a=aqed]"),
            /* la carte du nouveau palier se lit en entier ; la barre du bas reste libre */
            ...[...document.querySelectorAll(".clz-cn, #nav")].filter((x) => x.id !== "nav" || nue(x)).map((x) => ((r) => ({ left: r.left, top: r.top, width: r.width, height: r.height, p: 4 }))(x.getBoundingClientRect())),
          ],
          jusqua,
        },
      ],
      ...plus,
    });
  /* posée : la carte du palier est fermée, et le placement terminé */
  const posee = () => sienne() && pose0 && Date.now() - pose0 > 2000 && !GUIDE.vis(".clz-nv") && !GUIDE.vis('.aqfs [data-a="aqed"]');
  /* l'étape est faite */
  const FAIT = {
    acheter: () => !!aqRead().f.rouge,
    repas: () => (aqRead().f.rouge || {}).t > Date.now() - 6e4,
    deco: () => posee() || !(sienne() || peutDeco()),
    paliers: () => vu0 && !GUIDE.vis(".clz"),
    jardin: () => auJardin(),
    social: () => page("soc"),
  };
  route("jouer", () => !!GUIDE.vis(".tuys"), { bref: 1 });
  route("acheter", FAIT.acheter, { fin: () => T("Bienvenue, <b>{nom}</b> !", { nom: esc(aqRead().f.rouge.n) }) });
  route("repas", FAIT.repas, { fin: "Miam ! Tes poissons aussi te donnent des <b>bulles</b>." });
  route("mots", () => !!GUIDE.vis(".pg-mots"), { bref: 1 });
  route("deco", FAIT.deco, { bref: 1 });
  route("paliers", FAIT.paliers, { bref: 1 });
  route("jardin", FAIT.jardin, { fin: "Tes plantes y poussent, et elles donnent aussi des <b>bulles</b>." });
  route("social", FAIT.social, { fin: "Ici, tu retrouves <b>tes amis</b> pour jouer et discuter." });

  /* garde-fou : pendant que Zeni montre un bouton, lui seul répond ; ailleurs, Zeni le remontre.
     Il ne bloque jamais si Zeni n'est pas à l'écran ou ne montre rien (sauf bloque : une courte attente, 2,6 s au plus). */
  const EV = ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchmove", "touchend", "click", "wheel"];
  function garder(e) {
    const t = e.target,
      g = GUIDE.etat(),
      o = but();
    if (!o || !(o.bloque || (o.e && nue(o.e))) || !g || g.fin || !(o.bloque || document.querySelector("#gd.on")) || !t || !t.closest || t.closest("#db,#gd,#aqnm,#apm,.sfr,.cmqp,.pou-cad,#mar")) return;
    if (o.e && o.e.contains(t)) return void (e.type === "click" && coup(o));
    if (t.closest(".clz .clz-x")) return; // un ✕ répond toujours
    /* une fenêtre imprévue s'est ouverte (progression retrouvée sur le compte…) : elle répond, le chemin reprend après */
    const f = t.closest("[role=dialog],[role=alertdialog],[aria-modal=true]");
    if (f && !f.matches(".clz,.clz-cn,.vwb") && !(o.e && f.contains(o.e))) return;
    /* poser la déco, faire défiler le chemin : tout glisse librement, seuls les autres boutons attendent */
    if (o.libre && t.closest(o.libre) && !(e.type === "click" && t.closest("button,[data-a],[data-c]"))) return;
    e.stopImmediatePropagation();
    e.cancelable && e.preventDefault();
    e.type === "pointerup" && GUIDE.remontre();
  }
  const fou = (on) => EV.forEach((k) => (on ? addEventListener : removeEventListener)(k, garder, { capture: !0, passive: !1 }));

  /* Personne ne reste coincé : si Zeni n'a rien à montrer (bouton absent, écran imprévu), ou si le bouton montré ne fait rien,
     il ramène le joueur à la bonne page, puis fait l'étape lui-même, puis le laisse jouer. */
  const PAGE = { jouer: "games", mots: "games", acheter: "aqua", repas: "aqua", deco: "aqua", paliers: "aqua", jardin: "aqua", social: "soc" };
  let seul = 0, // temps sans rien à montrer (ms)
    aide = 0, // secours déjà donnés à cette étape
    pv = "",
    muet = 0,
    clic = { k: "", n: 0, t: 0 };
  function coup(o) {
    const t = Date.now(),
      k = phase + o.t;
    if (clic.k !== k) clic = { k, n: 1, t };
    else if (t - clic.t > 500) clic = { k, n: clic.n + 1, t };
    /* touché plusieurs fois, et rien n'a changé */
    if (clic.n > 2) setTimeout(() => clic.n > 2 && phase + (but() || {}).t === k && ((clic.n = 0), secours(2)), 800);
  }
  /* les fenêtres du parcours : fiche d'adoption, chemin des paliers, Boutique, placement */
  function fermer() {
    try {
      document.querySelector("#aqnm") && act.aqnc();
      GUIDE.vis(".clz") && CLEZ.fermer();
      aqShut();
      "undefined" != typeof aqEd && aqEd && page("aqua") && act.aqed();
    } catch (e) {}
  }
  function secours(n) {
    if (!E || !phase) return;
    fermer();
    try {
      if (n > 1 && petit()) return (cur = petit()), ouvrir();
      act.tab(PAGE[phase]);
      if (n < 2) return;
      if (phase === "acheter" || phase === "deco") act.aqshop(), aqTabTo(phase === "deco" ? "deco" : "fish");
      else if (phase === "repas") act.aqfeed();
      else if (phase === "paliers") act.aqxpt();
      else if (phase === "jardin") act.jdopen();
    } catch (e) {}
  }
  /* une fenêtre que le joueur a ouverte lui-même (Code, cadeau, Chez Zeni…) ; celles du parcours n'en sont pas */
  const PARC = "#app,#nav,#aqnm,#aqsh,#db,#gd,.clz,.clz-nv,.vw";
  function fenetre() {
    let x = document.elementsFromPoint(innerWidth / 2, innerHeight / 2).find((x) => !x.closest("#gd,#db"));
    while (x && x.parentElement && x.parentElement !== document.body) x = x.parentElement;
    return (x && x.parentElement && !x.matches(PARC)) || [...document.querySelectorAll("[role=dialog],[role=alertdialog],.sfr,#zjo")].some((x) => nue(x) && !x.closest(PARC.replace("#app,", "")));
  }
  function veiller() {
    if (!E || !phase || phase === "fin" || document.hidden) return void (seul = 0);
    if (pv !== phase) (pv = phase), (seul = aide = muet = 0);
    /* seul le petit niveau cache son en-tête : un vrai niveau garde sa flèche */
    const z = window.TUYTU && TUYTU();
    B.toggle("dbtuy", phase === "jouer" && !(z && z.lv > 0));
    B.toggle("dbmot", phase === "mots" && !(cur === "mots" && lv > 0));
    const joue = GUIDE.vis(phase === "jouer" ? ".tuys" : phase === "mots" ? ".pg-mots" : ".aucun");
    if (joue || (FAIT[phase] && FAIT[phase]())) return void (seul = 0);
    /* une fenêtre du joueur, ou le clavier : on attend */
    if (fenetre() || (document.activeElement && document.activeElement.matches("input,textarea"))) return void (seul = 0);
    /* deux touchers sur l'eau : la vue d'ensemble cache tous les boutons ; Zeni les fait revenir */
    if (B.contains("aqovw")) document.getElementById("tank") ? AQVUE.zoom(0) : ((AQVUE.etat().z = 0), B.remove("aqovw"));
    /* il manque des bulles alors que la Boutique est ouverte (arrivé par un autre chemin) */
    if (document.querySelector("#aqsh.open") && !GUIDE.vis("#aqnm")) {
      const a = fl;
      if (phase === "acheter") cadeau();
      else if (phase === "deco" && peutDeco()) cadeau(ALGUES.p, "tu:cad2");
      if (a < fl) aqTabTo(phase === "deco" ? "deco" : "fish"), setTimeout(compte, 260, a);
    }
    /* son guide est parti trop tôt (il est ressorti du jeu) : il revient */
    muet = GUIDE.occupe() ? 0 : muet + 300;
    if (muet >= 1800) (muet = 0), TJ.oublier("debut-" + phase);
    const o = but();
    if (o && (o.e || o.bloque)) return void (seul = 0);
    seul += 300;
    if (o && o.ram && seul >= 1500) (seul = 0), aide++ < 3 ? act.tab(o.ram) : secours(2);
    else if (seul >= 3000 && aide < 1) (aide = 1), secours(1);
    else if (seul >= 6600 && aide < 2) (aide = 2), secours(2);
    else if (seul >= 12000) finir();
  }
  setInterval(veiller, 300);

  /* Zeni vient dire une phrase au-dessus de la carte, depuis le côté */
  const vient = async (cote = 1) => {
    zp = [cote * (innerWidth / 2 + 90), carteY() - 180, 0.6];
    zeni(0, carteY() - 46, 0.74, 1100);
    await dors(800);
  };
  const jusque = async (f, ok) => {
    while (ok() && !f()) await dors(150);
  };
  async function lancer() {
    const n = ++N,
      ok = () => n === N && E,
      deja = st.get("tu:debut", 0) === 1; // quitté en route
    bas = don = pose0 = vu0 = 0;
    phase = "";
    ["jouer", "tuyaux", "acheter", "repas", "mots", "petitmot", "deco", "paliers", "jardin", "social"].forEach((x) => TJ.oublier("debut-" + x));
    B.add("dbut", "dbnu");
    coi = "";
    lance = 1;
    E || monter();
    E.d.classList.add("plein");
    act.tab("aqua");
    /* 1. bienvenue */
    if (!deja) {
      zeni(0, innerHeight * 0.4, 1.25, 1);
      E.t.classList.add("on");
      await choix();
      if (!ok()) return;
      st.set("app:wel2", 1);
      E.t.classList.remove("on");
      son(523, 659);
      await dors(300);
      /* déjà des poissons (sauvegarde retrouvée) : rien à raconter */
      if (poisson()) return st.set("tu:debut", 2), partir();
      st.set("tu:debut", 1);
      ["tu:joue", "tu:pas", "tu:cad2"].forEach((k) => st.set(k, 0));
    }
    /* 2. l'aquarium vide */
    zeni(0, carteY() - 62, 1, deja ? 1 : 1300);
    await bassinPret();
    if (!ok()) return;
    E.d.classList.remove("plein");
    lever();
    await dors(700);
    if (!ok()) return;
    /* repris en route, avec son poisson : Zeni passe, sans se représenter */
    if (!aqRead().f.rouge) dire(`<p>${Object.keys(aqRead().f || {}).length ? T("Moi, c’est <b>Zeni</b>.<br>On va chercher un poisson rouge ?") : T("Moi, c’est <b>Zeni</b>.<br>Mon aquarium est bien vide…")}</p>`);
    await dors(aqRead().f.rouge ? 600 : 2600);
    if (!ok()) return;
    taire();
    zeniPart(-1);
    B.remove("dbnu"); // la barre du bas et les boutons arrivent
    B.add("dbfin", "dbtr");
    fou(1);
    await dors(700);
    if (!ok()) return;
    /* 3. jouer : le chemin, puis un petit niveau de tuyaux */
    const pas = +st.get("tu:pas", 0) || 0; // 1 poisson nourri, 2 jeu de mots fait ou refusé, 3 déco, 4 paliers, 5 jardin
    if (!st.get("tu:joue", 0) && !aqRead().f.rouge) {
      niveau(1);
      phase = "jouer";
      await new Promise((r) => (gagne = r));
      if (!ok()) return;
      st.set("tu:joue", 1);
      niveau(0);
      await dors(1300); // on lit ce qu'on a gagné
      if (!ok()) return;
    }
    /* 4. acheter le poisson */
    if (!aqRead().f.rouge) {
      phase = "acheter";
      await jusque(FAIT.acheter, ok);
      if (!ok()) return;
      son(784, 988);
      await jusque(() => !GUIDE.occupe(), ok);
      if (!ok()) return;
    }
    /* 5. son repas */
    if (pas < 1) {
      const t = aqRead();
      t.f.rouge.t = 0; // il a faim
      t.wc = Date.now(); // et sa vitre est propre : le bouton est bien « Nourrir »
      aqSave(t);
      aqStatus();
      phase = "repas";
      await jusque(FAIT.repas, ok);
      if (!ok()) return;
      st.set("tu:pas", 1);
      await dors(4600);
      if (!ok()) return;
      phase = "";
    }
    /* 6. un deuxième jeu, très différent, seulement s'il en a envie (et si ses mots existent dans sa langue) */
    if (pas < 2 && Langue.contenu("mots")) {
      bas = 1;
      B.add("dbnu");
      await vient();
      if (!ok()) return;
      dire(`<p>${T("On gagne d’autres <b>bulles</b> avec un petit jeu de mots ?")}</p><div class="dbl"><button class="dbo" data-db="jouer">${T("On joue !")}</button><button class="dbo b" data-db="tard">${T("Plus tard")}</button></div>`);
      const veut = (await choix()) === "jouer";
      if (!ok()) return;
      st.set("tu:pas", 2);
      son(587, 740);
      taire();
      zeniPart(1);
      B.remove("dbnu");
      await dors(500);
      if (!ok()) return;
      if (veut) {
        motsDebut(1);
        phase = "mots";
        await new Promise((r) => (gagne = r));
        if (!ok()) return;
        motsDebut(0);
        st.set("tj:mots", 1); // il sait déjà jouer
        await dors(1300);
        if (!ok()) return;
      }
    }
    /* 7. une déco, et le palier qui monte ; 8. le chemin des paliers ; 9. le jardin, puis Social, vite fait */
    const tour = async (n, id) => {
      if (pas >= n) return ok();
      don = 0;
      phase = id;
      await jusque(FAIT[id], ok);
      if (!ok()) return 0;
      await dors(300);
      await jusque(() => !GUIDE.occupe(), ok); // on lit la phrase
      if (!ok()) return 0;
      st.set("tu:pas", n);
      return 1;
    };
    if (peutDeco() || (sienne() && pose0)) {
      if (!(await tour(3, "deco"))) return;
    }
    if (AQXP.niveau().L && !UNL()) {
      if (!(await tour(4, "paliers"))) return;
    }
    if (!(await tour(5, "jardin"))) return;
    if (!social()) {
      act.jdaq(); // la fin se dit devant l'aquarium
      await dors(900);
      if (!ok()) return;
    } else if (!(await tour(6, "social"))) return;
    /* 10. la suite est à lui */
    ["jeux", "social"].forEach((k) => st.set("tj:page-" + k, 1)); // il connaît déjà ces pages
    st.set("tu:debut", 2);
    pfin = page("soc") ? "soc" : "aqua";
    partir();
    phase = "fin";
  }
  /* Social est fermé pour les plus jeunes (« Le port est calme ») : Zeni n'y va pas */
  const social = () => !(window.PORT && PORT.ferme());
  /* « ✕ » : l'app s'ouvre, avec les bulles du premier poisson ; la page Bassin montre la Boutique */
  function finir() {
    st.set("app:wel2", 1);
    poisson() || st.get("tu:cad", 0) || (cadeau(), st.set("tu:cad", 1));
    st.set("tu:debut", 2);
    fermer();
    partir();
    act.tab("aqua");
    coi = "aqua";
  }
  /* le décor du début s'en va */
  function partir() {
    N++;
    lance = 0;
    gagne = null;
    phase = "";
    bas = 0;
    fou(0);
    GUIDE.arreter();
    niveau(0);
    motsDebut(0);
    B.remove("dbnu", "dbut");
    B.add("dbfin", "dbtr");
    setTimeout(() => B.remove("dbtr"), 1500); // dbfin reste jusqu'à la fermeture : retirer un calque ferait clignoter
    if (!E) return;
    const e = E;
    taire();
    E.t.classList.remove("on");
    zp[0] === 0 && zeniPart(1);
    e.d.classList.remove("plein");
    e.v.animate([{ opacity: getComputedStyle(e.v).opacity }, { opacity: 0 }], { duration: 500, fill: "forwards" });
    setTimeout(() => (e.d.remove(), E === e && (E = null)), 1000);
  }
  TJ.ajouter("debut-fin", { memo: 0, bref: 1, ecran: () => phase === "fin", garde: () => phase === "fin", evite: ".vwb,.vwr", etapes: [{ t: "Voilà ! Joue, gagne des <b>bulles</b>, et achète d’autres poissons." }] });
  window.DEBUT = {
    lancer,
    /* l'eau et Zeni derrière la question de l'âge, dès l'ouverture */
    fond() {
      B.add("dbut", "dbnu");
      monter();
      E.d.classList.add("plein");
    },
    actif: () => !!E,
    passable: () => !!E && !!lance, // le ✕ est là
    passer: () => finir(),
    fenetre,
    petit,
    /* les autres tutoriels attendent la fin du début, puis que le joueur change de page (sinon le port se présente encore sur Social) */
    tait(id) {
      if (/^debut-/.test(id)) return !1;
      if (E) return !0;
      if (coi && !page(coi)) coi = "";
      if (phase === "fin" && !page(pfin)) phase = "";
      return phase === "fin" || !!coi;
    },
  };
  /* nouveau joueur (ou progression remise à zéro) : après le choix de la langue et de l'âge */
  const nouveau = () => null === st.get("app:mode", null) || !st.get("app:wel2", 0);
  /* quitté en route : on reprend à l'étape où il en était (tu:joue, son poisson rouge, puis tu:pas) */
  if (nouveau() || (st.get("tu:debut", 0) === 1 && !TJ.coupe() && (!poisson() || aqRead().f.rouge))) {
    DEBUT.fond();
    setTimeout(function va() {
      if (document.querySelector("#famlock,#lgdep")) return setTimeout(va, 250);
      nouveau() && apMode("reg");
      lancer();
    }, 700);
  } else if (st.get("tu:debut", 0) === 1) st.set("tu:debut", 2); // il a déjà d'autres poissons : la suite est à lui

  /* ---------- les petits guides du début ---------- */
  {
    const Z = () => (window.TUYTU && TUYTU()) || null,
      la = () => B.contains("dbtuy") && cur === "tuyaux" && !!Z();
    let n0 = 0;
    /* un tuyau au mauvais endroit : Zeni le remontre jusqu'à ce que tout soit bien posé */
    const pose = (t, apres, jusqua) => ({ t: () => (Z().mal() ? T("Pas ici. Mets-le dans <b>le trou</b>.") : T(t)), apres, saute: () => !Z().geste(1), avant: () => (n0 = Z().justes()), trajet: () => Z().geste(1), jusqua: () => Z().fini || jusqua() });
    TJ.ajouter("debut-tuyaux", {
      memo: 0,
      ecran: () => la() && !Z().fini && !!Z().geste(1),
      garde: la,
      /* le bocal et sa pancarte, et les tuyaux à poser */
      evite: () => {
        const a = GUIDE.vis(".tuycs"),
          b = GUIDE.vis(".tuys"),
          r = a && a.getBoundingClientRect(),
          t = b && b.getBoundingClientRect();
        return [r && { left: r.left - 20, right: r.right + 20, top: r.top - 46, bottom: r.bottom + 70 }, t && { left: t.left - 90, right: t.right + 90, top: t.top - 10, bottom: t.bottom + 10 }].filter(Boolean);
      },
      etapes: [pose("Glisse le tuyau dans <b>le trou</b>.", 900, () => Z().justes() > n0), pose("Encore un, et il peut <b>filer</b> !", 3500, () => !Z().geste(1))],
      fin: "Regarde-le filer !",
    });
  }
  {
    const M = () => (window.MOTU && MOTU()) || null,
      ici = () => B.contains("dbmot") && cur === "mots" && !!M();
    let m0 = 0;
    const mot = () => M().mots.filter((w, i) => !M().got.includes(i)).sort((a, b) => a.length - b.length)[0] || "",
      chemin = () => {
        const m = M(),
          r = m.el.getBoundingClientRect(),
          P = [...mot()].map((c) => m.pos[[...m.L].indexOf(c)]);
        return P.length && P.every(Boolean) ? P.map(([x, y]) => [r.left + (x * r.width) / 100, r.top + (y * r.height) / 100]) : null;
      },
      etape = (e) => ({ ...e, trajet: chemin, jusqua: () => M().got.length > m0 });
    TJ.ajouter("debut-petitmot", {
      memo: 0,
      ecran: ici,
      garde: ici,
      evite: ".pg-mots",
      etapes: [
        etape({
          apres: 900,
          avant() {
            m0 = M().got.length;
            this.t = T("Glisse d’une lettre à l’autre : <b>{mot}</b>.", { mot: [...mot()].join(", ") });
          },
        }),
        etape({ t: "Il reste <b>un mot</b>. À toi !", apres: 5000, avant: () => (m0 = M().got.length) }),
      ],
      fin: "Bravo !",
    });
  }
  /* ---------- chaque page se présente une fois, en une phrase (nouveaux joueurs seulement) ---------- */
  const la = (v) => page(v) && !cur; // pas dans le lobby d'un jeu
  const presente = (id, v, t, plus) => TJ.ajouter("page-" + id, { bref: 1, ecran: () => st.get("tu:debut", 0) === 2 && !E && la(v) && (!plus || plus()), garde: () => la(v), etapes: [{ t }] });
  {
    /* début passé : le premier poisson attend dans la Boutique */
    const seul = () => st.get("tu:debut", 0) === 2 && !E && la("aqua") && !poisson(),
      ouverte = () => !!document.querySelector("#aqsh.open");
    TJ.ajouter("page-bassin", {
      bref: 1,
      ecran: () => seul() && !ouverte() && !!trouve("[data-a=aqshop]"),
      garde: seul,
      etapes: [{ t: "Je t’offre des bulles ! Ton premier poisson attend dans la <b>Boutique</b>.", sel: "[data-a=aqshop]", jusqua: ouverte }],
    });
  }
  presente("jeux", "games", "Joue à ce que tu veux : tu gagnes des <b>bulles</b> !", () => !!GUIDE.vis(".tile"));
  presente("social", "soc", "Ici, tu retrouves <b>tes amis</b> pour jouer et discuter.", () => !!GUIDE.vis("#soc [data-a=fbIn]"));
  presente("histoire", "daily", "Ici, ce sera <b>mon histoire</b>. Je la prépare encore !", () => !!GUIDE.vis("#srec"));
  presente("reglages", "set", "Ici, tu règles la <b>musique</b>, les animations et le reste.");

  /* ---------- « Visite guidée avec Zeni » (Réglages) : le joueur ouvre lui-même chaque page ---------- */
  const ici = (v, t) => ({ t, sel: `#nav>button[data-v="${v}"]`, jusqua: () => la(v), apres: 1200 });
  TJ.ajouter("visite", {
    memo: 0,
    ecran: () => !1,
    garde: () => !!GUIDE.vis("#nav"),
    etapes: [
      ici("aqua", "Tes poissons et ton jardin sont dans <b>Bassin</b>. Touche-le !"),
      ici("games", "Ils vivent bien ici ! Pour gagner des bulles, touche <b>Jeux</b>."),
      ici("soc", "Plein de jeux doux ! Et pour jouer entre amis, touche <b>Social</b>."),
      ici("daily", "Et mon grand voyage ? Touche <b>Histoire</b>."),
    ],
    /* l'aventure ouverte ou non aux joueurs (OUVERTE, aventure/ecran.js) */
    fin: () => T(window.HISTOIRE_OUVERTE ? "Voilà, tu connais <b>tout Calmos</b> !" : "Je la prépare encore. Voilà, tu connais <b>tout Calmos</b> !"),
  });
  act.tuStart = () => (TJ.oublier("visite"), TJ.lancer("visite"));
})();
