/* « Chez Zeni » (v2061, demandé ; avant : « Ton Zeni », v2045) : sa maison (zeni-maison.js), et deux vues.
   - Habiller : une section par place (ONG : couleurs, motifs, antennes, chapeaux, visage, cou, corps, dos, mains, amis, effets,
     joues), les objets gagnés puis ceux à débloquer. Une pièce par place ; les mains ont chacune leur objet (E.main). Toucher un objet verrouillé l'essaie sur Zeni
     (E.es, jamais enregistré) et montre sa quête en bas, avec Jouer (ou Acheter).
   - Quêtes : les plus proches, un chemin pour tous les jeux, un pour l'aquarium (avec les objets de la clé de Zeni, encore
     verrouillés : ZJ.enPasse), puis les quêtes par jeu, le cadeau et la boutique, les compagnons.
   Ouvert par le bouton de la page Jeux (zjRangee, à côté de Bouteilles à la mer), les Réglages et « Modifier mon profil »
   (act.zjO). Aussi affiché une fois, sans les quêtes, juste après la bienvenue (act.apSet), avant le prologue ou la visite
   guidée où Zeni apparaît (ZJE.avant couvre aussi dayScreen). Les joueurs actuels gardent le Zeni classique et reçoivent une
   seule invitation (zj:inv). Éléments gagnés : vérifiés au changement d'écran (nv), annoncés par une petite notification,
   comptés dans la bulle turquoise (zj:nw) jusqu'à ce que leur section soit vue. Compagnons : animaux marins de l'aquarium
   ou des packs (ZJ.amis), jamais « gagnés » ici ; sans animal, on dit comment en avoir un. */
const ZJE = (() => {
  const COUL = ["Blanc", "Menthe", "Abricot", "Ciel", "Rose", "Miel", "Galet", "Lagon", "Lilas", "Corail", "Algue", "Perle mauve"],
    /* retirées (v2048, demandé) : trop proches d'une autre ; un Zeni qui en porte déjà une la garde */
    RETIR = [6, 8, 9, 10, 11],
    ETO = ["dorée", "rose", "turquoise", "verte", "violette", "orange", "argentée", "rouge"].map((x) => "Étoile " + x),
    CAD = '<svg class="zj-cad" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.5" fill="#0b2f47"/><rect x="7" y="11" width="10" height="7" rx="1.8" fill="#bfdcea"/><path d="M9 11V9a3 3 0 0 1 6 0v2" fill="none" stroke="#bfdcea" stroke-width="1.8"/></svg>';
  /* une sorte par section : clé du look, nom, « sans », cadre des vignettes (on s'approche de ce qui change), exemple */
  const ONG = [
    ["c", "Couleurs", "", "-21 -45 42 46", 4],
    ["m", "Motifs", "Sans motif", "-21 -45 42 46", "pois"],
    ["e", "Antennes", "", "-22 -68 50 50", 2],
    ["a", "Chapeaux", "Sans chapeau", "-28 -65 58 66", "tuque"],
    ["v", "Visage", "Visage nature", "-21 -45 42 46", "lunettes"],
    ["u", "Cou", "Rien au cou", "-21 -45 42 46", "papillon"],
    ["b", "Corps", "Sans vêtement", "-23 -45 46 49", "serrure"],
    ["d", "Dos", "Rien dans le dos", "-32 -66 64 70", "ailes"],
    ["h", "Mains", "Rien dans cette main", "-30 -66 68 70", "canne"],
    ["k", "Amis", "Sans compagnon", "-54 -45 46 46", "hippo"],
    ["f", "Effets", "Sans effet", "-32 -62 66 63", "bulles"],
    ["j", "Joues", "Taches de rousseur", "-18 -32 36 32", "roses"],
  ];
  const ong = (k) => ONG.find((x) => x[0] === k);
  const VIDE = ZJ.propre(null);
  const boite = (l, b) => ((b = ZJ.boite(l, b)), [b[0], b[1], b[2] - b[0], b[3] - b[1]].map((x) => +x.toFixed(1)).join(" "));
  /* cadre d'une vignette : celui de la section, élargi si la pièce est grande */
  const cadre = (k, v) => {
    const [x, y, w, h] = ong("g" === k ? "h" : k)[3].split(" ").map(Number);
    return "k" === k || !v ? ong("g" === k ? "h" : k)[3] : boite(ZJ.propre({ [k]: v }), "g" === k ? [-x - w, y, -x, y + h] : [x, y, x + w, y + h]);
  };
  /* met une pièce à sa place. Un objet déjà dans l'autre main change de main ; ukulélé et livre prennent les deux */
  const mettre = (l, k, v) => {
    l = Object.assign({}, l, { [k]: v });
    if ("g" === k || "h" === k) {
      const o = "g" === k ? "h" : "g";
      if (ZJ.DEUX.includes(v)) (l.h = v), (l.g = "");
      else (l[o] === v || ZJ.DEUX.includes(l[o])) && (l[o] = "");
    }
    return l;
  };
  /* E = écran ouvert : { l look, vue "h" ou "q", on section, main "h" droite ou "g" gauche, es { k, v } essai verrouillé, vus sections
     vues, debut, fin, ok } */
  let E = null;
  /* clé du look que change la section ouverte */
  const cl = () => ("h" === E.on ? E.main : E.on);
  /* sections qui ont au moins un choix en plus de « rien » */
  const sections = () => ONG.filter(([k]) => "k" === k || choix(k).length > 1);
  /* pièce montrée sur l'onglet : la sienne, ou la première de la section si elle est cachée (achats fermés) */
  const icone = ([k, , , , v]) => {
    const L = choix(k);
    return ACHATS_OUVERTS || L.some((o) => o.v === v) ? v : (L.find((o) => "" !== o.v) || { v }).v;
  };
  const zeni = (l, e, v) => {
    const s = ZJ.h(qzGuy0(e || ""), { look: l });
    return v ? s.replace(/viewBox="[^"]+"/, `viewBox="${v}"`) : s;
  };
  const nouveaux = () => st.get("zj:nw", []) || [];
  const nomJeu = (id) => T((ALL.find((g) => g.id === id) || {}).n || id);
  const but = (x) => T(x.t, { n: x.but, x: x.jeu ? nomJeu(x.jeu) : "" });
  const part = (x) => ("pack" === x.par ? 0 : x.px ? Math.min(0.99, fl / x.px) : "passe" === x.par && !cle() ? 0 : ZJ.avance(x) / x.but);
  /* tous les choix d'une sorte : { v valeur, n nom, ok, x élément à gagner, ami } ; les plus proches d'être gagnés d'abord,
     puis ceux d'un pack et ceux du passe */
  function choix(k) {
    /* couleurs et étoiles numérotées : offertes, à gagner ou pas encore sorties, selon leur ligne dans ZJ.LISTE */
    const num = (N) =>
      N.map((n, i) => ({ v: i, n, ok: ZJ.ok(k, i), x: ZJ.item(k, i) })).filter((o) => o.v === ZJ.look()[k] || (o.x ? ZJ.sorti(o.x) || ("passe" === o.x.par && ZJ.enPasse(k).includes(o.x)) : "c" !== k || !RETIR.includes(o.v)));
    const base = "c" === k ? num(COUL) : "e" === k ? num(ETO) : [{ v: "", n: ong(k)[2], ok: true }];
    const L = base.concat(
      "k" === k
        ? ZJ.amis().map((x) => ({ v: x.v, n: x.n, ok: ZJ.ok("k", x.v), ami: x }))
        : ZJ.visibles(k)
            .concat(ZJ.enPack(k), ZJ.enPasse(k))
            .filter((x) => !base.some((o) => o.x === x))
            .map((x) => ({ v: x.v, n: x.n, ok: ZJ.a(x.id), x })),
    );
    const rang = (o) => (!o.x ? 0 : "pack" === o.x.par ? -0.5 : "passe" === o.x.par && !cle() ? -o.x.but : part(o.x));
    return L.filter((o) => o.ok).concat(L.filter((o) => !o.ok).sort((p, q) => rang(q) - rang(p)));
  }
  const nom = (o) => T(o.n);
  const nomPack = (a) => T((window.PKS && PKS[a.pk] && PKS[a.pk].n) || "Pack");
  /* comment l'avoir, en une phrase */
  const comment = (o) => {
    if (!o.ami) {
      if ("pack" === o.x.par) return T("Vient du {x}", { x: nomPack(o.x) });
      if (!o.x.px) return but(o.x);
      const p = ZJ.prix(o.x);
      return p ? T("À acheter : {n} bulles", { n: p }) : T("Dans le calendrier de l’avent, le 24 décembre");
    }
    if (o.ami.pk) return T("Vient du {x}", { x: nomPack(o.ami) });
    return o.ami.niv ? T("À adopter dans ton aquarium, dès le palier {n}", { n: o.ami.niv }) : T("À adopter dans ton aquarium");
  };
  /* où on en est, en deux mots, sous la vignette */
  const compte = (o) => {
    if (o.ami) return o.ami.pk ? T("Pack") : T("Palier {n}", { n: o.ami.niv });
    if ("pack" === o.x.par) return T("Pack");
    if (o.x.px) return ZJ.prix(o.x) ? ZJ.prix(o.x) + " 🫧" : T("24 déc.");
    return "passe" === o.x.par && !cle() ? (1 === o.x.but ? T("Dès l’achat") : T("Palier {n}", { n: o.x.but })) : ZJ.avance(o.x) + " / " + o.x.but;
  };
  /* petit parchemin de la clé de Zeni (aquarium/cle-dessins.js) */
  const PASSE = () => `<span class="zj-pa">${CLEZD.etiq(196, T("Clé"))}</span>`;
  const cle = () => CLEZ.aLui();
  const bulle = (n) => (n ? `<span class="zj-bu"${n < 0 ? ` role="img" aria-label="${T("Nouveau")}"` : ""}>${n < 0 ? "" : n}</span>` : "");
  const jauge = (a, b) =>
    `<span class="zj-ja" role="img" aria-label="${T("{a} sur {b}", { a, b })}"><s><i style="width:${Math.min(100, (100 * a) / b).toFixed(1)}%"></i></s><u>${a} <small>/ ${b}</small></u></span>`;

  /* ---------- où gagner un objet : [mot du bouton, ce qu'il ouvre] ---------- */
  function chemin(o) {
    const tab = (v) => () => act.tab(v);
    if (o.ami) return o.ami.pk ? null : ["Y aller", tab("aqua")];
    const x = o.x || o;
    if ("pack" === x.par) return window.BQPOP ? ["Voir", () => BQPOP.ouvrir(x.pk)] : null;
    if ("bulles" === x.par || ("passe" === x.par && !cle())) return null;
    if ("avent" === x.par) return ZJ.prix(x) ? null : ["Y aller", () => act.adv()];
    if ("tous" === x.cle) return ["Jouer", tab("games")];
    if ("aqua" === x.cle) return ["Y aller", tab("aqua")];
    if ("bravo" === x.cle) return ["Y aller", tab("soc")];
    if ("bouteille" === x.cle) return window.ctMaree ? ["Y aller", () => (act.tab("games"), ctMaree())] : null;
    if ("kiosque" === x.cle) return window.ctKiosque ? ["Y aller", () => (act.tab("games"), ctKiosque())] : null;
    if ("mot" === x.cle) return ["Jouer", () => (act.tab("games"), act.wd())];
    const id = { quiz: "quiz", peche: "peche", manche: "carcache", hockey: "airhockey", differences: "cherche" }[x.cle] || x.cle;
    return ALL.some((g) => g.id === id) ? ["Jouer", () => act.open(id)] : null;
  }
  const bGo = (o) => {
    const c = !E.debut && chemin(o);
    return c ? `<button type="button" class="zj-go" data-zj="go" data-id="${o.ami ? "k_" + o.v : (o.x || o).id}">${T(c[0])}</button>` : "";
  };

  /* ---------- vue Habiller ---------- */
  /* quelque chose en mains : pas de bras levés, il le lâcherait */
  const tient = () => !!(E.l.h || E.l.g);
  const essaye = () => (E.es ? choix("g" === E.es.k ? "h" : E.es.k).find((o) => o.v === E.es.v) : null);
  function tuile(o, nw) {
    const k = cl(),
      es = E.es && E.es.k === k,
      on = es ? E.es.v === o.v : E.l[k] === o.v,
      l = mettre(E.l, k, o.v);
    /* vignettes lisibles : seulement la pièce de la section, sur la couleur, le motif et l'antenne choisis */
    ZJ.CLES.forEach((q) => q !== k && !"cemj".includes(q) && !("g" === k && "h" === q && ZJ.DEUX.includes(o.v)) && (l[q] = VIDE[q]));
    const autre = "h" === E.on && o.v && !on && E.l["g" === k ? "h" : "g"] === o.v;
    const pa = !o.ok && o.x && "passe" === o.x.par && !cle();
    return `<button type="button" class="zj-v${o.ok ? "" : " non"}" data-zj="v" data-v="${o.v}" aria-pressed="${on}" aria-label="${nom(o)}${o.ok ? "" : ", " + comment(o)}">${zeni(l, "", cadre(k, o.v))}<b>${nom(o)}</b>${o.ok ? (autre ? `<small>${T("Dans l’autre main")}</small>` : "") + (o.x && nw.includes(o.x.id) ? bulle(-1) : "") : `<small>${compte(o)}</small>${pa ? PASSE() : CAD}`}</button>`;
  }
  function liste() {
    const nw = nouveaux(),
      L = choix(E.on),
      A = L.filter((o) => o.ok),
      B = L.filter((o) => !o.ok),
      vrai = (o) => "" !== o.v,
      t = (o) => tuile(o, nw);
    const aide = "k" === E.on && !A.some(vrai) ? `<p class="zj-ri">${T("Adopte un animal marin dans ton aquarium : l’hippocampe arrive au palier 5.")}</p>` : "";
    /* la section Mains : quelle main on remplit */
    const mains = "h" === E.on ? `<div class="zj-mn" role="group" aria-label="${T("Quelle main ?")}">${[["g", "Main gauche"], ["h", "Main droite"]].map(([k, n]) => `<button type="button" data-zj="main" data-v="${k}" aria-pressed="${k === E.main}">${T(n)}</button>`).join("")}</div>` : "";
    return `${mains}<h3>${T("À toi")}<small class="zj-nb">${T("{a} sur {b}", { a: A.filter(vrai).length, b: L.filter(vrai).length })}</small></h3><div class="zj-gr">${A.map(t).join("")}</div>${aide}${B.length ? `<h3>${T("À débloquer")}</h3><div class="zj-gr">${B.map(t).join("")}</div>` : ""}`;
  }
  /* barre du bas : la quête de l'objet essayé, sinon Classique, Au hasard et C'est lui */
  function barre() {
    const o = essaye();
    if (!o)
      return `<button type="button" data-zj="k" aria-label="${T("Zeni classique")}">${T("Classique")}</button><button type="button" data-zj="h">${T("Au hasard")}</button><button type="button" class="zj-ok" data-zj="ok">${T("C’est lui !")}</button>`;
    const p = o.x && o.x.px ? ZJ.prix(o.x) : 0,
      pa = o.x && "passe" === o.x.par && !cle(),
      j = o.ami || pa || "pack" === o.x.par ? "" : p ? jauge(Math.min(fl, p), p) : o.x.px ? "" : jauge(ZJ.avance(o.x), o.x.but);
    return `<div class="zj-qb"><span class="zj-qt"><b>${nom(o)}</b><em>${comment(o)}</em>${j}</span>${pa ? `<button type="button" class="zj-cl" data-a="clezPop">${CLEZD.etiq(296, T("Prendre la clé"))}</button>` : p ? (fl >= p ? `<button type="button" class="zj-go" data-zj="ach">${T("Acheter")}</button>` : "") : bGo(o)}</div>`;
  }

  /* ---------- vue Quêtes ---------- */
  const vign = (k, v) => `<span class="zj-im">${zeni(Object.assign({}, VIDE, { [k]: v }), "", cadre(k, v))}</span>`;
  const rang = (x) => {
    const p = x.px ? ZJ.prix(x) : 0;
    return `<div class="zj-q"><button type="button" class="zj-qv" data-zj="m" data-id="${x.id}" aria-label="${T("Essayer : {x}", { x: nom(x) })}">${vign(x.k, x.v)}</button><span class="zj-qt"><b>${nom(x)}</b><em>${comment({ x })}</em>${p ? jauge(Math.min(fl, p), p) : x.px || "pack" === x.par ? "" : jauge(ZJ.avance(x), x.but)}</span>${p && fl >= p ? `<button type="button" class="zj-go" data-zj="m" data-id="${x.id}">${T("Voir")}</button>` : bGo(x)}</div>`;
  };
  /* un chemin : tous les objets d'une même progression, du plus proche au plus lointain, le prochain en évidence */
  function route(fil, titre, ou) {
    const L = ZJ.LISTE.filter((x) => x.cle === fil && "jeu" === x.par && ZJ.sorti(x))
      .concat("aqua" === fil ? ZJ.enPasse() : [])
      .sort((p, q) => p.but - q.but);
    if (!L.length) return "";
    const n = L[0].fait();
    let av = 0,
      su = 0;
    const N = L.map((x) => {
      const r = Math.max(0, Math.min(1, (n - av) / (x.but - av || 1))) * 100,
        pa = "passe" === x.par && !cle(),
        ok = ZJ.a(x.id),
        c = ok ? "ok" : pa ? "ps" : su ? "" : ((su = 1), "su");
      av = x.but;
      return `<button type="button" class="zj-nd ${c}" style="--r:${r.toFixed(0)}%" data-zj="m" data-id="${x.id}" aria-label="${nom(x)}, ${ok ? T("à toi") : but(x)}">${vign(x.k, x.v)}${pa && !ok ? PASSE() : ""}<b>${x.but}</b><span>${nom(x)}</span></button>`;
    }).join("");
    return `<h3>${titre}<small>${ou(n)}</small></h3><div class="zj-ro"><div class="zj-rt">${N}</div>${ACHATS_OUVERTS && "aqua" === fil && !cle() ? `<button type="button" class="zj-lg" data-a="clezPop">${PASSE()}${T("S’ouvre avec la clé de Zeni")}</button>` : ""}</div>`;
  }
  function quetes() {
    const Q = ZJ.LISTE.filter((x) => "jeu" === x.par && ZJ.sorti(x) && !ZJ.a(x.id)).sort((p, q) => part(q) - part(p) || p.but - q.but),
      P = Q.slice(0, 3),
      J = Q.filter((x) => !["tous", "aqua"].includes(x.cle) && !P.includes(x)),
      B = ZJ.LISTE.filter((x) => x.px && ZJ.sorti(x) && !ZJ.a(x.id)).concat(ZJ.enPack().filter((x) => !ZJ.a(x.id))),
      li = (L) => `<div class="zj-li">${L.map(rang).join("")}</div>`;
    const amis = ZJ.amis()
      .map((x) => ({ v: x.v, n: x.n, ok: ZJ.ok("k", x.v), ami: x }))
      .sort((p, q) => q.ok - p.ok);
    return (
      (P.length ? `<h3>${T(part(P[0]) >= 0.5 ? "Presque à toi" : "Pour commencer")}</h3>${P.map((x) => rang(x)).join("")}` : `<p class="zj-ri">${T("Tu as tout gagné. De nouveaux objets arriveront plus tard.")}</p>`) +
      route("tous", T("Tous tes jeux"), (n) => T(n > 1 ? "{n} niveaux réussis" : "{n} niveau réussi", { n })) +
      route("aqua", T("Ton aquarium"), (n) => T("palier {n}", { n })) +
      (J.length ? `<h3>${T("Dans un jeu")}</h3>${li(J)}` : "") +
      (B.length ? `<h3>${T(B.some((x) => "avent" === x.par && !ZJ.prix(x)) ? "Cadeau et boutique" : "Boutique")}</h3>${li(B)}` : "") +
      `<h3>${T("Compagnons")}</h3><div class="zj-gr">${amis
        .map((o) => `<button type="button" class="zj-v${o.ok ? "" : " non"}" data-zj="m" data-id="k_${o.v}" aria-label="${nom(o)}, ${o.ok ? T("à toi") : comment(o)}">${zeni(Object.assign({}, VIDE, { k: o.v }), "", cadre("k"))}<b>${nom(o)}</b><small>${o.ok ? T("Avec toi") : compte(o)}</small></button>`)
        .join("")}</div>`
    );
  }

  /* ---------- l'écran ---------- */
  const q$ = (s) => document.querySelector("#zjo " + s);
  /* copie d'essai seulement (jamais dans l'app) : regarder Chez Zeni comme il sera un samedi à venir (ZJ.maintenant), et
     tout avoir pour l'essayer (mode illimité, UNL) */
  function essaiJour() {
    if (true !== window.__artf || E.debut) return "";
    const j = +st.get("zj:jour", 0),
      o = (v, n) => `<option value="${v}"${v === j ? " selected" : ""}>${n}</option>`;
    return `<label class="zj-ej">Essai : voir au <select data-zj="jour">${o(0, "jour d’aujourd’hui")}${ZJ.DATES.map(([d]) => {
      const v = Date.parse(d + "T15:00:00Z") + 1000;
      return o(v, new Date(v).toLocaleDateString("fr-CA", { day: "numeric", month: "long" }));
    }).join("")}</select></label><button type="button" class="zj-eu" data-zj="unl" aria-pressed="${UNL()}">${UNL() ? "Essai : tout est à toi" : "Essai : tout avoir"}</button>`;
  }
  /* une section vue n'a plus rien de nouveau, une fois quittée */
  function vues() {
    const L = nouveaux(),
      R = L.filter((id) => !E.vus[(ZJ.de(id) || {}).k]);
    R.length < L.length && st.set("zj:nw", R);
    E.vus = {};
  }
  function dessine(haut) {
    const o = document.getElementById("zjo");
    if (!o || !E) return;
    const hab = "h" === E.vue,
      c = q$(".zj-choix"),
      y = haut ? 0 : c.scrollTop,
      nw = nouveaux().map((id) => (ZJ.de(id) || {}).k),
      l = E.es ? mettre(E.l, E.es.k, E.es.v) : E.l;
    q$(".zj-z").innerHTML = zeni(l, E.ok || "", boite(ZJ.propre(l), [-50, -70, 50, 6]));
    o.querySelectorAll(".zj-ong button").forEach((b) => {
      const on = b.dataset.vue === E.vue;
      b.setAttribute("aria-selected", on);
      b.tabIndex = on ? 0 : -1;
      "h" === b.dataset.vue && (b.querySelector("i").innerHTML = bulle(nw.length));
    });
    o.classList.toggle("zj-qu", !hab);
    if (hab) {
      E.vus[E.on] = 1;
      const t = q$(".zj-t");
      t.querySelectorAll("[role=tab]").forEach((b) => {
        const on = b.dataset.v === E.on;
        b.setAttribute("aria-selected", on);
        b.tabIndex = on ? 0 : -1;
        b.querySelector("i").innerHTML = !on && nw.includes(b.dataset.v) ? bulle(-1) : "";
        /* la section choisie reste visible, au milieu de la rangée */
        on && haut && (t.scrollLeft = b.offsetLeft - (t.clientWidth - b.offsetWidth) / 2);
      });
      q$(".zj-b").innerHTML = barre();
      q$(".zj-b").classList.toggle("qu", !!E.es);
    }
    c.innerHTML = essaiJour() + (hab ? liste() : quetes());
    c.scrollTop = y;
    /* le choix en cours est à l'écran, au-dessus de la barre du bas */
    const ch = hab && c.querySelector('[aria-pressed="true"]');
    if (ch) {
      const d = ch.getBoundingClientRect().bottom - c.getBoundingClientRect().bottom + 38;
      d > 0 && (c.scrollTop += d);
    }
    hab ||
      c.querySelectorAll(".zj-rt").forEach((r) => {
        const s = r.querySelector(".su") || r.lastElementChild;
        haut && s && (r.scrollLeft = s.offsetLeft - (r.clientWidth - s.offsetWidth) / 2);
      });
  }
  function ouvrir(p) {
    fermer();
    const g = ZJ.verifier();
    g.length && st.set("zj:nw", nouveaux().concat(g));
    const nw = nouveaux().map((id) => (ZJ.de(id) || {}).k);
    E = Object.assign({ l: ZJ.look(), vue: "h", on: (ONG.find((g) => nw.includes(g[0])) || ONG[0])[0], main: "h", es: null, vus: {} }, p);
    const o = document.createElement("div");
    o.className = "sfr zjo" + (E.debut ? " zj-deb" : "");
    o.id = "zjo";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "zjh");
    const vue = (v, n) => `<button type="button" role="tab" data-zj="vue" data-vue="${v}" aria-selected="false">${T(n)}<i></i></button>`;
    o.innerHTML = `<div class="zj-c"><div class="zj-scene"><div class="zj-ma"><img src="${ZMAISON()}" alt=""><div class="zj-z" aria-hidden="true"></div></div><h2 id="zjh">${T(E.debut ? "Ton Zeni" : "Chez Zeni")}</h2>${E.debut ? "" : `<button type="button" class="zj-x" data-zj="x" aria-label="${T("Fermer")}"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3 3 15"/></svg></button>`}</div>
${E.debut ? "" : `<div class="zj-ong" role="tablist">${vue("h", "Habiller")}${vue("q", "Quêtes")}</div>`}
<div class="zj-t" role="tablist" aria-label="${T("Sections")}">${sections().map((g) => `<button type="button" role="tab" data-zj="t" data-v="${g[0]}" aria-selected="false">${vign(g[0], icone(g))}${T(g[1])}<i></i></button>`).join("")}</div>
<div class="zj-choix"></div><div class="zj-b" aria-live="polite"></div></div>`;
    o.addEventListener("click", clic);
    o.addEventListener("change", (e) => {
      if ("jour" !== e.target.dataset.zj) return;
      st.set("zj:jour", +e.target.value);
      garder();
      ouvrir({ vue: E.vue });
    });
    o.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key],
        b = d && e.target.closest("[role=tab]");
      if (!b || !E) return;
      e.preventDefault();
      if (b.dataset.vue) E.vue = "h" === E.vue ? "q" : "h";
      else {
        const S = sections();
        ((E.on = S[(S.findIndex((g) => g[0] === E.on) + d + S.length) % S.length][0]), (E.es = null));
      }
      dessine(1);
      q$((b.dataset.vue ? ".zj-ong" : ".zj-t") + ' [aria-selected="true"]').focus({ preventScroll: !0 });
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
    if ("vue" === k) return (E.vue = b.dataset.vue), (E.es = null), dessine(1);
    if ("t" === k) return (E.on = v), (E.es = null), dessine(1);
    if ("unl" === k) return st.set("unl", !UNL()), garder(), ouvrir({ vue: E.vue, on: E.on });
    if ("main" === k) return (E.main = v), (E.es = null), dessine(1), void q$('.zj-mn [aria-pressed="true"]').focus({ preventScroll: !0 });
    if ("m" === k) {
      /* depuis les quêtes : l'objet, essayé sur Zeni dans sa section */
      const am = /^k_/.test(b.dataset.id),
        x = am ? null : ZJ.de(b.dataset.id),
        kk = am ? "k" : x.k,
        w = am ? b.dataset.id.slice(2) : x.v;
      ((E.vue = "h"), (E.on = kk), (E.main = "h"), (E.es = null));
      ZJ.ok(kk, w) ? (E.l = mettre(E.l, kk, w)) : (E.es = { k: kk, v: w });
      dessine(1);
      const n = q$('.zj-v[aria-pressed="true"]');
      return void (n && n.focus({ preventScroll: !0 }));
    }
    if ("v" === k) {
      const w = "c" === E.on || "e" === E.on ? +v : v,
        it = ZJ.item(E.on, w);
      if (ZJ.ok(E.on, w)) ((E.l = mettre(E.l, cl(), w)), (E.es = null));
      else E.es = E.es && E.es.v === w ? null : { k: cl(), v: w };
      it && nouveaux().includes(it.id) && st.set("zj:nw", nouveaux().filter((x) => x !== it.id));
      /* content de son nouveau choix */
      E.ok = "cem".includes(E.on) || tient() || E.es || !w ? "" : "ok";
      dessine();
      const n = q$(`.zj-v[data-v="${v}"]`);
      return void (n && n.focus({ preventScroll: !0 }));
    }
    if ("h" === k) {
      /* souvent une couleur et une antenne ; le reste de temps en temps, pour garder des Zeni lisibles */
      const P = { c: 1, e: 0.9, a: 0.65, v: 0.25, u: 0.3, b: 0.35, d: 0.2, m: 0.35, h: 0.3, g: 0.12, k: 0.4, f: 0.3, j: 0.35 };
      E.l = Object.assign({}, VIDE);
      ONG.concat([["g"]]).forEach(([g]) => {
        const L = choix("g" === g ? "h" : g).filter((x) => x.ok);
        Math.random() < P[g] && (E.l = mettre(E.l, g, L[Math.floor(Math.random() * L.length)].v));
      });
      E.ok = tient() ? "" : "ok";
      dessine();
      return void q$('[data-zj="h"]').focus({ preventScroll: !0 });
    }
    if ("k" === k) return (E.l = Object.assign({}, VIDE)), dessine(), void q$('[data-zj="k"]').focus({ preventScroll: !0 });
    if ("ach" === k) {
      const o = essaye();
      if (o && o.x && ZJ.acheter(o.x)) {
        E.l = mettre(E.l, E.es.k, E.es.v);
        E.es = null;
        E.ok = tient() ? "" : "ok";
        vib && vib(15);
      }
      dessine();
      const n = q$(".zj-ok");
      return void (n && n.focus({ preventScroll: !0 }));
    }
    if ("go" === k) {
      const id = b.dataset.id,
        c = chemin(/^k_/.test(id) ? { ami: ZJ.amis().find((x) => x.id === id) } : ZJ.de(id));
      return void (c && (garder(), fermer(), rafraichir(), c[1]()));
    }
    if ("ok" === k) return valider();
    "x" === k && retour();
  }
  /* garde le look choisi, sans ce qui n'est pas à lui ; renvoie vrai s'il a changé */
  function garder() {
    ZJ.CLES.forEach((g) => ZJ.ok(g, E.l[g]) || (E.l = Object.assign({}, E.l, { [g]: VIDE[g] })));
    const ch = ZJ.pid(E.l) !== ZJ.pid();
    st.set("zj:vu", 1);
    (ch || st.get("zj:l", null)) && st.set("zj:l", ZJ.garde(E.l));
    return ch;
  }
  function valider() {
    const f = E.fin,
      deb = E.debut,
      ch = garder();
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
    E && vues();
    E = null;
    majBouton();
  }
  /* bouton retour du téléphone et ✕ : on ferme sans rien changer ; avant le prologue, il faut choisir  */
  const retour = () => {
    E && !E.debut && fermer();
  };

  /* ---------- bouton de la page Jeux, à droite de Bouteilles à la mer (dessin : zjCadre et zjRangee, shared/cartes/bouton-jeux.js) ---------- */
  function bouton() {
    let p = null;
    try {
      p = ZJ.LISTE.filter((x) => "jeu" === x.par && ZJ.sorti(x) && !ZJ.a(x.id)).sort((a, b) => part(b) - part(a) || a.but - b.but)[0];
    } catch (e) {}
    const n = st.get("zj:vu", 0) ? nouveaux().length : 0,
      so = p ? `<span>${nom(p)}</span> ${ZJ.avance(p)}/${p.but}` : `<span>${T("Habiller · Quêtes")}</span>`;
    return zjCadre(T("Chez Zeni"), so, `${T("Chez Zeni")}${n ? ", " + T("{n} nouveautés pour ton Zeni", { n }) : ""}`, n);
  }
  const majBouton = () => rangMaj();
  window.zjBouton = bouton;
  /* Zeni sur la carte de l'histoire : la carte est gardée d'une ouverture à l'autre, on remet seulement son dessin */
  function rafraichir() {
    const g = document.querySelector("#guy svg");
    if (!g) return;
    const x = ZJ.pid() + (sxOn() ? "x" : "s");
    g.dataset.z !== x && ((g.dataset.z = x), (g.innerHTML = ZJ.h(sxOn() ? GUYSVG : GUYAQ)));
  }
  const avant = (f) => (st.get("zj:vu", 0) ? f() : ouvrir({ debut: 1, fin: f }));

  /* ---------- invitation (joueurs actuels, une fois) et accessoires gagnés ---------- */
  const ATT = ".sfr, #sfr, #lgdep, #famlock, #apsc, #ntt, #apm, #tuo, #tuc, #semo, #dsbv, [aria-modal=true], .pv-ov, #ptleg, .aqnv, .clz-nv, .clz-vo, .clz, .pou-cad, .bqkpop";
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
    o.innerHTML = `<div class="zj-inv"><div class="zj-iv" aria-hidden="true"><img src="${ZMAISON()}" alt=""><div class="zj-trio">${Z.map((l) => zeni(l, l.a ? "" : "ok")).join("")}</div></div><h2 id="zjih">${T("Crée ton Zeni")}</h2><p>${T("Il te suivra dans les jeux et les histoires, et tu gagneras de quoi l’habiller en jouant.")}</p><div class="zj-ib"><button type="button" data-k="0">${T("Plus tard")}</button><button type="button" class="on" data-k="1">${T("Créer mon Zeni")}</button></div><small>${T("Tu le retrouves Chez Zeni, sur la page Jeux.")}</small></div>`;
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
        majBouton();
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
    /* pack acheté : ses pièces pour Zeni arrivent comme des nouveautés */
    const g = window.aqPkGrant;
    g &&
      (window.aqPkGrant = function (k) {
        const avant = ZJ.duPack(k).filter((x) => !ZJ.a(x.id)),
          r = g.apply(this, arguments),
          L = avant.filter((x) => ZJ.a(x.id)).map((x) => x.id);
        L.length && (st.set("zj:nw", nouveaux().concat(L)), majBouton());
        return r;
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
  return { ouvrir, avant, retour, rafraichir, inviter, chemin };
})();
window.ZJE = ZJE;
/* la page Jeux est souvent déjà affichée : le bouton reçoit tout de suite sa quête et ses nouveautés */
try {
  rangMaj();
} catch (e) {}
