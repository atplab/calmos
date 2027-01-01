/* Fenêtres « Avec la marée » (choix de Naka, 24 déc. 2026, « Celles de la marée ») : Règles, Boutique de bulles, Tout effacer,
   Âge et protection familiale, Code multijoueur, annonce du mode histoire. Chaque fenêtre garde son code, ses textes et ses étapes : l'observateur lui donne la
   classe .fenw et pose l'eau (#fenm) juste derrière elle ; quand la fenêtre part, l'eau redescend et l'emporte. La fenêtre
   fait le même trajet que l'eau, à l'arrivée comme au départ.
   Depuis la v2135 (« Les autres fenêtres » et « Les panneaux qui montent du bas », choix de Naka du 24 déc. au soir), toutes les
   autres fenêtres passent aussi ici, sans changer leur code : pan (panneaux des salons), info (questions et petites fenêtres),
   saisie (celles où l'on tape). Leur niveau d'eau est calculé à l'ouverture, en pixels, pour que le contenu tienne sous l'eau.
   Les fenêtres dessinées dans un jeu (Pêche, fins de partie…) ont la même eau, en CSS seulement : fenetres-eau.css.
   Page Social sans connexion : body[data-fcs] et le fond #fcsd. Styles et mouvements (joués par le navigateur) : fenetres-maree.css.
   Les vagues viennent de maree.js (MAR.mer). Mode calme : rien ne bouge. */
const FEN = (() => {
  /* sorte : [sélecteur, options de l'eau, ciel au-dessus] */
  const SORTES = {
    regles: [".rlo", {}],
    boutique: ["#shpo", {}],
    effacer: ["#rsmo", { plate: 1, rayons: !1 }],
    age: ["#famlock", { fond: 1, varech: 1 }, 1],
    code: ["#rmov", {}],
    annonce: ["#avan, #naan", {}],
    pan: ["#vzsh, #wlsh, .sgsht, .sjsht, .infd", {}],
    saisie: [".fbo, #aqnm:not(.aqad), .cmq:has(input[type=number])", {}],
    /* gardées telles quelles : prologue, Chez Zeni, fiches de l'aquarium et du jardin, déco de la semaine (leur propre décor), Affichage et Range tes jeux (on voit la page derrière) */
    info: [".sfr:not(.pro, .zjo, .aqad, .vuf, .rgj, #zjinv, #dsbv), .cmq, #chdl, #advm, .ccov", {}],
  };
  const TOUT = Object.values(SORTES).map((s) => s[0]).join(",");
  const GENRE = { pan: 1, saisie: 1, info: 1 }; // niveau d'eau calculé
  const sorte = (e) => Object.keys(SORTES).find((k) => e.matches(SORTES[k][0]));
  const calme = () => APLD.calme();

  /* ---------- le ciel de l'âge : Zeni flotte sur l'eau ---------- */
  const etoiles = () => {
    let r = 77,
      s = "";
    const q = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++)
      s += `<circle cx="${(q() * 384).toFixed(0)}" cy="${(q() * 200).toFixed(0)}" r="${(0.5 + q() * 1.1).toFixed(1)}" fill="#e6f2ff" opacity="${(0.35 + q() * 0.6).toFixed(2)}"/>`;
    return s;
  };
  const poisson = (id, m) => {
    const f = FISH.find((x) => x.id === id);
    return f
      ? fishSVG(f)
          .replace(/ id="([^"]+)"/g, ' id="fen$1"')
          .replace(/url\(#([^)]+)\)/g, "url(#fen$1)")
          .replace(/href="#([^"]+)"/g, 'href="#fen$1"')
          .replace(/<svg\b[^>]*>/, `<svg viewBox="0 -8 84 64"><g${m ? ' transform="translate(84 0) scale(-1 1)"' : ""}>`)
          .replace(/<\/svg>$/, "</g></svg>")
      : "";
  };
  const ciel = () => {
    const n = document.body.dataset.tx === "n";
    return `<div class="fen-h">${
      n
        ? `<svg class="fen-et" viewBox="0 0 384 220" preserveAspectRatio="xMidYMin slice">${etoiles()}</svg><svg class="fen-as" viewBox="0 0 80 80"><circle cx="40" cy="40" r="38" fill="#fff3cf" opacity=".12"/><circle cx="40" cy="40" r="21" fill="#fff3cf"/><circle cx="34" cy="34" r="3.6" fill="#efe0b0"/><circle cx="47" cy="46" r="2.4" fill="#efe0b0"/></svg>`
        : '<svg class="fen-as" viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="#fff8d8" opacity=".6"/><circle cx="40" cy="40" r="23" fill="#ffeeb0"/></svg><svg class="fen-nu" viewBox="22 26 62 38"><path d="M34 62C20 62 20 44 34 44C36 30 56 28 62 40C70 34 84 40 80 52Q80 62 70 62Z" fill="#fff" opacity=".95"/></svg>'
    }</div><div class="fen-z">${LBS.zeni(0, 0, 58, 68).replace(/<svg [^>]*viewBox/, "<svg viewBox")}</div>`;
  };

  /* ---------- l'eau, posée juste avant la fenêtre ---------- */
  let mer = null, // l'eau
    qui = null, // sa fenêtre
    nuit = "";
  const oter = (e) => Element.prototype.remove.call(e);
  function descendre() {
    const m = mer,
      e = qui;
    mer = qui = null;
    document.documentElement.classList.remove("fnon");
    if (!m) return;
    if (calme()) return m.remove();
    m.classList.remove("monte");
    m.classList.add("baisse");
    setTimeout(() => {
      m.remove();
      e.classList.contains("out") && oter(e);
    }, 385);
  }
  /* Une fenêtre que son code enlève reste le temps de redescendre avec l'eau, sans pouvoir être touchée (.out) ; si une autre
     s'ouvre, elle part tout de suite. On retarde le retrait au lieu de la remettre après : un calque tout neuf montre un trou
     pendant deux ou trois images (règle de la v2085). */
  function retarder(e) {
    e.remove = () => {
      if (calme() || e !== qui || e.classList.contains("out")) return oter(e);
      /* un panneau de salon peut être redessiné dans le même geste : l'ancien ne doit plus répondre à son nom */
      /^(vzsh|wlsh|infd)$/.test(e.id) && e.removeAttribute("id");
      e.classList.add("out");
      e.inert = !0;
      e.setAttribute("aria-hidden", "true");
      e.removeAttribute("aria-modal");
      e.removeAttribute("role");
      Promise.resolve().then(poser);
    };
  }
  function monter(e, k) {
    const avant = mer,
      [, o, haut] = SORTES[k];
    /* un panneau qui se redessine (enlevé puis remis d'un coup) : la même eau reste, au même niveau */
    if (mer && qui && qui !== e && (qui.classList.contains("out") || !qui.isConnected) && GENRE[k] && mer.classList.contains("fen-" + k) && mer.parentNode === e.parentNode && nuit === document.body.dataset.tx) {
      const y = parseInt(mer.style.getPropertyValue("--y"), 10);
      oter(qui);
      mer.classList.remove("monte");
      qui = e;
      niveau(e, y);
      return;
    }
    qui && qui !== e && qui.classList.contains("out") && oter(qui);
    mer = document.createElement("div");
    mer.id = "fenm";
    mer.className = `fen fen-${k}${calme() ? "" : " vit"}${calme() || avant ? "" : " monte"}`;
    mer.setAttribute("aria-hidden", "true");
    mer.style.zIndex = getComputedStyle(e).zIndex;
    mer.innerHTML = (haut ? ciel() : '<div class="fen-v"></div>') + `<div class="fen-e">${MAR.mer(o)}</div>`;
    avant && avant.remove();
    e.before(mer);
    document.documentElement.classList.add("fnon"); // la page cachée derrière se repose
    qui = e;
    nuit = document.body.dataset.tx;
    (k === "code" || k === "age") && caler(e);
    GENRE[k] && niveau(e);
  }
  /* Le niveau de l'eau des fenêtres de tailles variées : une petite question reste en bas, sous le pouce ; une longue liste
     monte presque en haut. Mesuré une fois, avant le premier dessin, puis plus rien ne bouge. y : garder ce niveau. */
  function niveau(e, y) {
    const { h } = mesurer(),
      b = e.querySelector(":scope > .fen-b"),
      haut = h < 480 ? 14 : e.matches(".fw-saisie") ? (h < 900 ? 44 : 92) : h <= 560 ? 40 : Math.round(Math.min(e.matches(".fw-pan") ? 92 : 130, h * 0.15));
    px(e, "--h", h);
    px(mer, "--h", h);
    if (!y) {
      px(e, "--y", haut);
      const d = b && b.lastElementChild;
      y = haut;
      if (d && !e.matches(".fw-saisie")) {
        const t = d.getBoundingClientRect().bottom - b.getBoundingClientRect().top + b.scrollTop;
        t > 60 && (y = Math.max(haut, Math.min(Math.round(h * 0.44), Math.round(h - t - 74))));
      }
    }
    px(e, "--y", y);
    px(mer, "--y", y);
  }
  /* Code multijoueur et âge : on y tape du texte, donc le clavier s'ouvre dessus et raccourcit la page. L'eau est mesurée
     avant lui, en pixels, et rien ne dépend plus de la hauteur de la page : ni l'eau, ni le ciel, ni le voile ne bougent ou ne
     sont redessinés quand le clavier monte ou descend. La fenêtre du code garde aussi sa hauteur : elle est rangée dès
     l'ouverture dans la moitié haute ; celle de l'âge défile au-dessus du clavier. Un clavier plus haut que prévu (CLAV,
     clavier-ecran.js) : le titre du code laisse sa place (.mini). .bas : écran couché, boutons à côté des cases. */
  let place = null;
  const mesurer = () => ({ w: innerWidth, h: innerHeight + CLAV.perdu() });
  const px = (x, n, v) => x.style.getPropertyValue(n) !== v + "px" && x.style.setProperty(n, v + "px");
  function caler(e) {
    const { w, h } = place;
    if (e.matches(".fw-age")) {
      const y = h <= 560 ? 84 : Math.round(Math.min(178, h * 0.24));
      px(e, "--y", y);
      px(mer, "--y", y);
      px(mer, "--h", h);
      return mer.classList.toggle("court", h <= 560);
    }
    const bas = w > h && h < 700;
    e.classList.toggle("bas", bas);
    [e, mer].forEach((x) => {
      px(x, "--y", h < 480 ? 12 : bas ? 30 : h < 900 ? 44 : 92);
      px(x, "--h", h);
    });
  }
  let large = innerWidth,
    tm = 0;
  /* La hauteur seule a changé : le clavier, le plus souvent, parfois en plusieurs fois. On attend que ce soit fini, et on ne
     mesure de nouveau l'âge et Social que si ce n'était pas lui (fenêtre d'ordinateur agrandie, par exemple). */
  function apres() {
    const a = document.activeElement;
    if (CLAV.ouvert() || (a && a.matches("input, textarea"))) return;
    fcs && mesurerSocial();
    if (qui && qui.matches(".fw-age")) {
      place = mesurer();
      caler(qui);
    }
  }
  function clavier() {
    const e = qui,
      code = e && e.matches(".fw-code");
    clearTimeout(tm);
    if (fcs || (e && e.matches(".fw-age"))) tm = setTimeout(apres, 700);
    if (Math.abs(innerWidth - large) >= 60) {
      large = innerWidth; // l'écran a tourné
      fcs && mesurerSocial();
      if (e && e.matches(".fw-pan, .fw-info, .fw-saisie")) niveau(e);
      if (e && e.matches(".fw-code, .fw-age")) {
        place = mesurer();
        e.classList.remove("mini");
        caler(e);
      }
      return;
    }
    if (!code) return;
    const b = e.querySelector("#rmno");
    if (!CLAV.ouvert()) return e.classList.remove("mini");
    b && !e.matches(".mini, .bas") && e.classList.toggle("mini", b.getBoundingClientRect().bottom > CLAV.bas());
  }
  addEventListener("resize", clavier);
  window.visualViewport && visualViewport.addEventListener("resize", clavier);
  /* .desc : la bande d'eau qui cache ce qui passe sous la surface, une fois descendu. Le doigt, lui, fait défiler la boîte par
     le navigateur seul (même montage que la boutique de l'aquarium) : aucun écouteur de toucher ici, sinon ça saccade. */
  function bande(e) {
    const voir = () => e.classList.toggle("desc", [...e.children].some((x) => x.scrollTop > 4));
    e.addEventListener("scroll", voir, { capture: !0, passive: !0 });
    new MutationObserver(voir).observe(e, { childList: !0 });
  }
  /* pan, info, saisie : la boîte qui défile (.fen-b) et, pour les petites fenêtres, une seule ardoise où lire : tout ce qui n'est
     ni un titre, ni un bouton. Refait si la fenêtre se réécrit. */
  const HORS = "h1, h2, .btn, .lnk, .chrow, .lvb, .infx, .shph, .gorhd, .gorl, .advi, .fen-a, .fen-i, .pecard, form, br";
  function ranger(e, k) {
    const b = e.firstElementChild;
    if (!b) return;
    b.classList.contains("fen-b") || b.classList.add("fen-b");
    if (k !== "info") return;
    let a = b.querySelector(":scope > .fen-a");
    for (const x of [...b.children]) {
      if (x.matches(HORS)) continue;
      /* le petit dessin tout en haut (🍾, 🌊) reste sur l'eau */
      if (x === b.firstElementChild && x.matches("div[style]") && !x.children.length && x.textContent.length < 4) {
        x.classList.add("fen-i");
        continue;
      }
      if (!a) {
        a = document.createElement("div");
        a.className = "fen-a";
        x.before(a);
      }
      /* « Ne plus afficher », après les boutons : sa propre petite ardoise */
      if (x.matches("label") && x.previousElementSibling && x.previousElementSibling.matches(".btn")) {
        x.classList.add("fen-a");
        continue;
      }
      x.compareDocumentPosition(a) & 4 ? a.prepend(x) : a.append(x);
    }
    a && !a.children.length && a.remove();
  }
  function habiller(e, k) {
    e.classList.add("fenw", "fw-" + k);
    bande(e);
    retarder(e);
    (k === "code" || k === "age") && (place = mesurer());
    if (GENRE[k]) {
      ranger(e, k);
      const o = new MutationObserver(() => ranger(e, k));
      o.observe(e, { childList: !0 });
      return;
    }
    /* une seule ardoise à lire : on y range les lignes telles quelles */
    const lignes =
      k === "regles"
        ? [...e.querySelectorAll(".rlp > :is(.rlg,.rls,.rlt)")]
        : k === "effacer"
          ? [...e.querySelectorAll(".rsc > :is(p,.tg)")]
          : [];
    if (lignes.length) {
      const a = document.createElement("div");
      a.className = "fen-a";
      lignes[0].before(a);
      a.append(...lignes);
    }
    if (k === "regles")
      new MutationObserver(() => e.classList.contains("out") && qui === e && descendre()).observe(e, { attributes: !0, attributeFilter: ["class"] });
  }
  function poser() {
    const L = [...document.body.querySelectorAll(":scope > :is(" + TOUT + "), :scope > #app > :is(" + TOUT + ")")].filter((e) => !e.classList.contains("out"));
    L.forEach((e) => e.classList.contains("fenw") || habiller(e, sorte(e)));
    /* celle du dessus */
    const z = (e) => +getComputedStyle(e).zIndex || 0,
      e = L.reduce((a, b) => (a && z(a) > z(b) ? a : b), null);
    if (!e) return descendre();
    if (e !== qui || nuit !== document.body.dataset.tx) monter(e, sorte(e));
  }

  /* ---------- Social sans connexion : la même eau en pleine page, deux poissons se retrouvent ---------- */
  let fcs = null;
  /* en pixels, sans compter le clavier (celui de la fenêtre de connexion s'ouvre par-dessus) */
  function mesurerSocial() {
    const h = innerHeight + CLAV.perdu(),
      b = document.body;
    px(fcs, "--h", h);
    px(b, "--fst", Math.round(Math.min(h * 0.39, h - 430)));
    b.dataset.fcs !== (h <= 560 ? "court" : "1") && (b.dataset.fcs = h <= 560 ? "court" : "1");
  }
  function social() {
    const oui = !!document.querySelector('#soc .pt-att [data-a="fbIn"]'),
      n = document.body.dataset.tx;
    if (!oui) {
      if (fcs) {
        fcs.remove();
        fcs = null;
        delete document.body.dataset.fcs;
        document.body.style.removeProperty("--fst");
      }
      return;
    }
    if (fcs && fcs.dataset.n === n) return;
    fcs && fcs.remove();
    fcs = document.createElement("div");
    fcs.id = "fcsd";
    fcs.dataset.n = n;
    fcs.setAttribute("aria-hidden", "true");
    fcs.innerHTML = `${MAR.rayons()}<div class="fcs-p"><div>${poisson("clown")}</div><div>${poisson("chirurgien", 1)}</div><div>${MAR.bulle(24)}</div><div>${MAR.bulle(16)}</div><div>${MAR.bulle(10)}</div></div><div class="fcs-f">${MAR.fond()}</div>`;
    document.body.insertBefore(fcs, document.body.firstChild);
    mesurerSocial();
  }

  /* un doigt posé pendant que l'ancienne fenêtre redescend : elle s'enlève tout de suite, la suivante repart de zéro */
  document.addEventListener("pointerdown", () => {
    const o = document.querySelector("body > .fenw.out, #app > .fenw.out");
    o && o.matches(".fw-pan") && oter(o);
  }, !0);

  addEventListener("DOMContentLoaded", () => {
    /* --vag : la vague des panneaux dessinés en CSS (fenetres-eau.css), préparée quand l'app est au repos */
    setTimeout(() => {
      const e = document.createElement("style");
      e.id = "eauv";
      e.textContent = `body{--vag:url("${MAR.crete(!1)}")}body[data-tx="n"]{--vag:url("${MAR.crete(!0)}")}`;
      document.head.appendChild(e);
    }, 1500);
    new MutationObserver(poser).observe(document.body, { childList: !0 });
    new MutationObserver(() => {
      mer && poser();
      fcs && social();
    }).observe(document.body, { attributes: !0, attributeFilter: ["data-tx"] });
    /* #soc se réécrit tout seul : on ne regarde l'intérieur que de lui, pas des jeux */
    const a = document.getElementById("app"),
      dedans = new MutationObserver(social);
    a &&
      new MutationObserver(() => {
        const s = document.getElementById("soc");
        poser(); // une fenêtre posée dans la page (Déménagement, nom d'un poisson)
        dedans.disconnect();
        s && dedans.observe(s, { childList: !0, subtree: !0 });
        social();
      }).observe(a, { childList: !0 });
    poser();
    social();
  });
  /* une icône de la barre du bas (le contour blanc ne sert que la nuit) */
  const icone = (v) => {
    const s = document.querySelector(`#nav > button[data-v="${v}"] svg`);
    return s ? s.outerHTML : "";
  };
  return { poser, social, icone };
})();
