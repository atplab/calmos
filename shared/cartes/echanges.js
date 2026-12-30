/* Cartes à collectionner, étape 8 : Échanger (dons entre amis) et Kiosque de Zeni (maquettes Echange, EchangeDemande,
   Kiosque, KiosqueCarte, KiosqueChoix, KiosqueConfirm, KiosqueMerci, Comptes du canevas 4d45bd3e).
   - Échanger (window.ctEchanger, feuille .cte au-dessus de la marée) : « Ils cherchent » (demandes des amis, cadeaux
     reçus à ranger) et « Je cherche » (3 demandes au plus). Doublons seulement ; 3 dons envoyés et 5 reçus par jour ;
     épiques et légendaires le samedi ; amis (dans les deux sens) depuis 24 h. Adultes, et ados avec l'accord parental
     (CT.echanges()). Aucune notification ni pastille : tout attend ici.
   - Données : champ ct du profil Social (social.js ; publié par ctProfil) = { t, d: demandes, o: { ami: [[don, carte,
     heure]] } (dons pas encore confirmés), a: dons reçus }. Aucune lecture Firebase en plus : les profils des amis sont
     déjà suivis ; un changement de ct = 1 lecture par ami (quelques fois par jour au plus). Le destinataire confirme
     (a) ; l'envoyeur retire alors le don, ou le récupère s'il n'est pas reçu en 14 jours.
   - Kiosque de Zeni (window.ctKiosque, page .ctk) : 3 cartes par jour (CTT.kiosqueJour), payées en doublons
     (2/4/8/15/30) ; Zeni propose les doublons (garde ceux que les amis cherchent et les rares et plus), choix à la main
     possible ; permis à tous les âges. */
(function () {
  const COUL = ["#e8cf98", "#4fcf8e", "#5aa8ff", "#b07cff", "#ffd98a", "#a9c8ff"];
  const RNOM = ["Commune", "Peu commune", "Rare", "Épique", "Légendaire", "Conte"];
  const NOMBT = { p: "petite bouteille", v: "bouteille verte", b: "bouteille bleue", m: "bouteille violette", o: "bouteille dorée" };
  const J14 = 12096e5,
    J1 = 864e5;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const jour = () => CTT.jourDe(Date.now());
  const C = (id) => CTD.CARTES[id];
  const colNom = (id) => CTD.COLL.find((c) => c.id === C(id).col).nom;
  const img = (id) => `<img src="cartes/img/${encodeURIComponent(id)}.webp" alt="" loading="lazy" decoding="async">`;
  // Cartes au standard actuel (cadre usé selon la rareté, ruban et étoiles en verre : ctCarte d'albums.js).
  const carteH = (id, o) => (window.ctCarte ? ctCarte(id, o) : img(id));
  const vign = (id, cls) => `<span class="ct-vg ${cls || ""}" style="--rc:${COUL[C(id).r]}">${carteH(id, { mini: true })}</span>`;
  const URLS = {};
  const art = (n) => {
    if (!(n in URLS)) {
      const s = (window.CTART || {})[n];
      URLS[n] = s ? URL.createObjectURL(new Blob([s], { type: "image/svg+xml" })) : "";
    }
    return URLS[n];
  };
  const ICO = {
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    g: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    dbl: '<svg class="ct-dbl" viewBox="0 0 20 20" aria-hidden="true"><rect x="2.2" y="3.4" width="9.6" height="12.6" rx="1.8" transform="rotate(-14 7 9.7)" fill="#cbb98f" stroke="#7a5a2c" stroke-width="1.4"/><rect x="7.6" y="3.2" width="9.6" height="12.6" rx="1.8" transform="rotate(10 12.4 9.5)" fill="#f1e6c8" stroke="#7a5a2c" stroke-width="1.4"/><rect x="9.5" y="5.4" width="5.8" height="5" rx=".8" transform="rotate(10 12.4 9.5)" fill="#7cc6d6"/><path d="M12.1 12.2l.55 1.1 1.2.18-.87.85.2 1.2-1.08-.57-1.08.57.2-1.2-.87-.85 1.2-.18z" transform="rotate(10 12.4 9.5)" fill="#3fa98f"/></svg>',
  };
  const toast = (t) => typeof gToast === "function" && gToast(t);

  // ---------- amis et profil ----------
  const SOk = () => typeof SO !== "undefined" && SO.uid && SO.got;
  const moi = () => (typeof st !== "undefined" && st.get("soc:me", null)) || null;
  const bloque = (f) => {
    try {
      return typeof cvBk === "function" && cvBk(f);
    } catch (e) {
      return false;
    }
  };
  const nomAmi = (f) => {
    const p = SO.P[f];
    return (p && p.name) || "Ton ami";
  };
  // Amis dans les deux sens, non bloqués, qui ont les échanges (champ ct). ok = amis depuis 24 h.
  function amis() {
    if (!SOk()) return [];
    const m = moi(),
      u = SO.uid;
    if (!m || !m.fr) return [];
    return Object.keys(m.fr)
      .filter((f) => m.fr[f] > 0 && f !== u && SO.P[f] && SO.P[f].fr && SO.P[f].fr[u] > 0 && SO.P[f].ct && !bloque(f))
      .map((f) => {
        const p = SO.P[f],
          depuis = Math.max(m.fr[f], p.fr[u]);
        return { f, p, nom: nomAmi(f), ok: Date.now() - depuis >= J1 };
      })
      .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  }
  // Cartes cherchées par mes amis (Zeni les garde de côté au Kiosque) : { idCarte: nom du premier ami }.
  function cherchees() {
    const r = {};
    for (const a of amis()) for (const id of a.p.ct.d) r[id] || (r[id] = a.nom);
    return r;
  }
  // Cadeaux reçus pas encore rangés, du plus ancien au plus récent.
  function recus(e) {
    if (!SOk()) return [];
    const L = [],
      r = new Set(e.r || []);
    for (const a of amis())
      for (const x of a.p.ct.o[SO.uid] || []) if (!r.has(x[0]) && C(x[1])) L.push({ g: x[0], k: x[1], t: x[2], f: a.f, nom: a.nom });
    return L.sort((x, y) => x.t - y.t);
  }
  // Mes demandes encore utiles (pas trouvées entre-temps).
  const demandes = (e) => ((e.dm && e.dm.l) || []).filter((id) => !CTT.nb(e, id));

  // Champ ct de mon profil (appelé par socMine) ; prev gardé tel quel s'il n'a pas changé.
  window.ctProfil = (prev) => {
    if (typeof CT === "undefined" || !CT.echanges()) return null;
    const e = CT.etat(),
      o = {};
    for (const x of e.s || []) (o[x.f] = o[x.f] || []).push([x.g, x.k, x.t]);
    const c = { d: demandes(e), o, a: (e.r || []).slice(-40) };
    if (prev && JSON.stringify([prev.d, prev.o, prev.a]) === JSON.stringify([c.d, c.o, c.a])) return prev;
    return Object.assign({ t: Date.now() }, c);
  };
  const publier = () => {
    try {
      typeof socMine === "function" && socMine();
    } catch (e) {}
  };

  // À chaque nouvel instantané des profils : dons confirmés par l'ami (retirés), dons trop vieux (rendus),
  // demandes trouvées entre-temps (retirées).
  let dernierP = null;
  function suivre() {
    if (!SOk() || SO.P === dernierP || typeof CT === "undefined") return;
    dernierP = SO.P;
    const rendus = [];
    let ch = false;
    CT.maj((e) => {
      for (const x of (e.s || []).slice()) {
        const p = SO.P[x.f];
        if (p && p.ct && p.ct.a.includes(x.g)) CTT.finDon(e, x.g, false), (ch = true);
        else if (Date.now() - x.t > J14) CTT.finDon(e, x.g, true), rendus.push(x), (ch = true);
      }
      if (e.dm && e.dm.l.some((id) => CTT.nb(e, id))) (e.dm = { t: Date.now(), l: demandes(e) }), (ch = true);
    });
    for (const x of rendus) toast(`Ton cadeau pour ${nomAmi(x.f)} t’est revenu : « ${C(x.k).nom} »`);
    if (ch) publier(), E && rendreE();
  }
  const accroche = () => {
    const o = window.socRefresh;
    if (typeof o !== "function" || o.__ct) return;
    const w = function () {
      try {
        suivre();
      } catch (e) {}
      return o.apply(this, arguments);
    };
    w.__ct = 1;
    window.socRefresh = w;
  };

  // Coffres et bulles d'un résultat de CTT.gagner.
  function annoncer(r) {
    if (!r || typeof r !== "object") return;
    for (const c of r.coffres || []) {
      const Co = CTD.COLL.find((x) => x.id === c.col);
      toast(`Collection « ${Co.nom} » terminée ! +${c.bulles} bulles${c.bouteille ? " et une " + NOMBT[c.bouteille.c] : ""}`);
    }
    if ((r.coffres || []).some((c) => c.bouteille)) window.dispatchEvent(new CustomEvent("calmos-bouteilles"));
    if (r.bulles) toast(`Carte déjà au complet : +${r.bulles} bulles`);
  }
  // Page posée par-dessus : la marée arrête sa boucle (ctMaree.couvrir), Retour du téléphone.
  function poser(el, retour, ferme) {
    document.body.appendChild(el);
    requestAnimationFrame(() => el.isConnected && el.classList.add("on"));
    const o = { bk: window.__calmosBack };
    o.fn = window.__calmosBack = () => (retour(), !0);
    return () => {
      window.__calmosBack === o.fn && (window.__calmosBack = o.bk);
      el.classList.remove("on");
      setTimeout(() => el.remove(), 260);
      ferme && ferme();
    };
  }

  // ================= Échanger =================
  // Une seule page sur le bois du port (maquette RetenueEchanger, 5B dans le style 5C) : tableau de liège « Il me manque »
  // (3 demandes épinglées), cadeaux reçus, « Mes amis cherchent » (une note en parchemin par ami), règles sur 3 étiquettes.
  // vue « epingler » : choisir une carte qui manque pour l'épingler.
  let E = null;
  function ctEchanger(opt = {}) {
    if (typeof CT === "undefined" || !CT.visible() || E) return;
    if (!CT.echanges()) return toast("Les échanges sont réservés aux adultes et aux ados avec l’accord d’un parent");
    accroche();
    const el = document.createElement("div");
    el.className = "cte";
    el.innerHTML = '<div class="cte-voile" data-a="cteFin"></div><div class="cte-f" role="dialog" aria-modal="true" aria-labelledby="cte-t"></div>';
    E = { el, vue: null, sel: null, dec: null };
    E.fermer = poser(el, retourE, opt.ferme);
    rendreE();
  }
  function retourE() {
    if (!E) return;
    if (E.vue) return (E.vue = null), (E.sel = null), rendreE(true);
    const f = E.fermer;
    E = null;
    f();
  }
  const ROT = [-2, 1.5, -1];
  // Tableau de liège : les demandes épinglées puis les places libres.
  function liegeE(e) {
    const D = demandes(e),
      R = CTD.REGLES.demandes,
      manque = CTD.COLL.some((c) => !c.h && CTT.collActive(c, jour()) && c.ids.some((id) => !CTT.nb(e, id)));
    let g = "";
    for (let i = 0; i < R; i++) {
      const id = D[i],
        r = `transform:rotate(${ROT[i % 3]}deg)`;
      if (id) {
        const dec = E.dec === id;
        g += `<div class="cte-pin" style="${r};--rc:${COUL[C(id).r]}"><i class="cte-pun" aria-hidden="true"></i><button class="cte-pinb" data-a="ctePin" data-v="${id}" aria-label="${esc(C(id).nom)}, épinglée pour tes amis${dec ? "" : " : toucher pour la décrocher"}">${img(id)}<b>${esc(C(id).nom)}</b>${dec ? "" : "<small>Épinglée pour tes amis</small>"}</button>${dec ? `<button class="cte-dec" data-a="cteRetirer" data-v="${id}">Décrocher</button>` : ""}</div>`;
      } else
        g += `<button class="cte-libre" style="${r}" data-a="cteEpingler" ${manque ? "" : "disabled"}><span aria-hidden="true">+</span>${manque ? "Épingler" : "Rien ne manque"}</button>`;
    }
    return `<div class="cte-liege"><div class="cte-lh"><b>Il me manque</b><span>${D.length} / ${R} demande${R > 1 ? "s" : ""}</span></div><div class="cte-lg">${g}</div></div>`;
  }
  const avE = (a) => `<span class="cte-av">${typeof socAv === "function" ? socAv(a.f) : esc(a.nom.charAt(0))}</span>`;
  // Notes « Mes amis cherchent » : une par ami (depuis 24 h) qui cherche quelque chose.
  function amisE(e, A) {
    const j = e.dj && e.dj.d === jour() ? e.dj : { s: 0 },
      ok = A.filter((a) => a.ok),
      avec = ok.filter((a) => a.p.ct.d.length);
    let h = "";
    for (const a of avec) {
      const lignes = a.p.ct.d
        .filter((id) => C(id))
        .map((id) => {
          const n = CTT.nb(e, id),
            deja = (e.s || []).some((x) => x.f === a.f && x.k === id);
          let act = "";
          if (deja) act = '<span class="cte-et ok">Offerte</span>';
          else if (n >= 2 && !CTT.donnable(id, jour())) act = '<span class="cte-et">Samedi seulement</span>';
          else if (n >= 2 && j.s >= CTD.REGLES.donsEnvoyes) act = '<span class="cte-et">Demain</span>';
          else if (n >= 2) act = `<button class="cte-don" data-a="cteDonner" data-v="${esc(a.f)}|${id}">Donner</button>`;
          const ch = n > 1 ? `tu en as ${n - 1}` : n ? "pas en double chez toi" : "pas encore chez toi";
          return `<span class="cte-ar"><span class="cte-at">cherche <b style="--rc:${COUL[C(id).r]}">${esc(C(id).nom)}</b> · ${ch}</span>${act}</span>`;
        })
        .join("");
      h += `<div class="cte-ami">${avE(a)}<span class="cte-an"><b>${esc(a.nom)}</b>${lignes}</span></div>`;
    }
    let vide = "";
    if (!SOk()) vide = "Ouvre le port des amis (onglet Social) pour voir ce que tes amis cherchent.";
    else if (!A.length) vide = "Aucun ami ne peut encore échanger. Ajoute des amis dans le port des amis !";
    else if (!ok.length) vide = "Tes nouveaux amis pourront échanger 24 h après être devenus amis.";
    else if (!avec.length) vide = ok.length > 1 ? `Tes ${ok.length} amis ne cherchent rien pour l’instant.` : "Ton ami ne cherche rien pour l’instant.";
    else if (ok.length > avec.length) {
      const k = ok.length - avec.length;
      vide = k > 1 ? `Tes ${k} autres amis ne cherchent rien pour l’instant.` : "Ton autre ami ne cherche rien pour l’instant.";
    }
    const nv = A.length - ok.length;
    if (nv && ok.length) vide += `${vide ? " " : ""}${nv > 1 ? `${nv} nouveaux amis pourront échanger` : "Un nouvel ami pourra échanger"} 24 h après être devenus amis.`;
    return `<div class="cte-amis"><div class="cte-st">Mes amis cherchent</div>${h}${vide ? `<div class="cte-vide">${vide}</div>` : ""}</div>`;
  }
  // Cadeaux reçus pas encore rangés (5 par jour).
  function recusE(e) {
    const R = recus(e);
    if (!R.length) return "";
    const j = e.dj && e.dj.d === jour() ? e.dj : { r: 0 },
      place = Math.max(0, CTD.REGLES.donsRecus - j.r);
    return `<div class="cte-st">${R.length > 1 ? "Cadeaux reçus" : "Cadeau reçu"}</div>${R.map(
      (x, i) =>
        `<div class="cte-ami cad">${vign(x.k)}<span class="cte-an"><small>${esc(x.nom)} t’a offert</small><b>${esc(C(x.k).nom)}</b></span>${
          i < place ? `<button class="cte-don" data-a="cteRanger" data-v="${x.g}">Ranger</button>` : '<span class="cte-et">Demain</span>'
        }</div>`,
    ).join("")}${R.length > place ? `<div class="cte-vide">${place ? "Les autres" : "Ils"} t’attendront demain (${CTD.REGLES.donsRecus} par jour).</div>` : ""}`;
  }
  // Les règles sur 3 étiquettes en parchemin.
  function reglesE(e) {
    const j = e.dj && e.dj.d === jour() ? e.dj : { s: 0, r: 0 },
      R = CTD.REGLES,
      sam = CTT.samedi(jour());
    return `<div class="cte-regles"><span style="transform:rotate(-1.5deg)"><b>${j.s} / ${R.donsEnvoyes}</b><small>dons aujourd’hui</small></span><span style="transform:rotate(1deg)"><b>${j.r} / ${R.donsRecus}</b><small>reçus</small></span><span style="transform:rotate(-.8deg)"><b>${sam ? "Samedi !" : "Samedi"}</b><small>${sam ? "épiques permises" : "épiques, légendaires"}</small></span></div><div class="cte-pied">Amis depuis au moins 24 h · aucune notification</div>`;
  }
  // Choisir une carte à épingler.
  function epinglerE(e) {
    const D = demandes(e),
      R = CTD.REGLES.demandes,
      sam = CTT.samedi(jour()),
      cols = CTD.COLL.filter((c) => !c.h && CTT.collActive(c, jour()) && c.ids.some((id) => !CTT.nb(e, id)));
    const corps = cols.length
      ? cols
          .map(
            (c) =>
              `<div class="cte-col">${esc(c.nom)}</div><div class="cte-gr">${c.ids
                .filter((id) => !CTT.nb(e, id))
                .map((id) => {
                  const dem = D.includes(id),
                    sa = C(id).r >= 3 && !sam;
                  return `<button class="cte-m${dem ? " dem" : ""}${E.sel === id ? " sel" : ""}${sa ? " sam" : ""}" style="--rc:${COUL[C(id).r]}" data-a="cteSel" data-v="${id}" aria-label="${esc(C(id).nom)}, ${RNOM[C(id).r]}${dem ? ", épinglée" : sa ? ", le samedi seulement" : ""}" ${sa || dem ? "disabled" : ""}>${carteH(id, { a: false, im: true, nom: false })}<i>?</i>${dem ? "<em>Épinglée</em>" : sa ? "<em>Samedi</em>" : ""}</button>`;
                })
                .join("")}</div>`,
          )
          .join("") + `<button class="cte-lien" data-a="cteAlbums">Voir toutes mes collections</button>`
      : `<div class="cte-vide">Il ne te manque aucune carte. Bravo !</div>`;
    const s = E.sel && !D.includes(E.sel) && !CTT.nb(e, E.sel) ? E.sel : null;
    const bas = `<div class="cte-bas">${s ? `<div class="cte-choix">« ${esc(C(s).nom)} » · ${RNOM[C(s).r]}</div>` : '<div class="cte-choix">Touche une carte qui te manque</div>'}<button class="ctm-pap cte-dem" data-a="cteDemander" ${!s || D.length >= R ? "disabled" : ""}>${D.length >= R ? `Tableau complet · ${R} / ${R}` : `Épingler cette carte · ${D.length + (s ? 1 : 0)} / ${R}`}</button></div>`;
    return { corps, bas };
  }
  function rendreE(haut0) {
    if (!E) return;
    const e = CT.etat(),
      f = E.el.querySelector(".cte-f");
    let haut, corps, bas;
    if (E.vue === "epingler") {
      haut = `<div class="cte-poi"></div><div class="cte-h"><button class="ctm-pap cte-x" data-a="cteVueFin" aria-label="Retour">${ICO.g}</button><h2 id="cte-t">Épingler une carte</h2></div>`;
      ({ corps, bas } = epinglerE(e));
    } else {
      haut = `<div class="cte-poi"></div><div class="cte-h"><h2 id="cte-t">Échanger</h2><button class="ctm-pap cte-x" data-a="cteFin" aria-label="Fermer">${ICO.x}</button></div>`;
      corps = liegeE(e) + recusE(e) + amisE(e, amis());
      bas = reglesE(e);
    }
    const c0 = f.querySelector(".cte-c"),
      y = haut0 || !c0 ? 0 : c0.scrollTop;
    f.classList.toggle("ep", E.vue === "epingler");
    f.innerHTML = `${haut}<div class="cte-c">${corps}</div>${bas}`;
    f.querySelector(".cte-c").scrollTop = y;
  }
  function donnerE(v) {
    const [f, id] = String(v).split("|");
    if (!E || !SOk() || !C(id)) return;
    const a = amis().find((x) => x.f === f);
    if (!a || !a.ok || !a.p.ct.d.includes(id)) return toast("Cette demande n’est plus là"), rendreE();
    const r = CT.maj((e) => CTT.donner(e, f, id));
    if (typeof r === "string") toast({ limite: "Tu as déjà offert 3 cartes aujourd’hui", doublon: "Il te faut un doublon de cette carte", samedi: "Les épiques et légendaires se donnent le samedi", deja: "Tu lui as déjà offert cette carte" }[r]);
    else toast(`Tu as offert « ${C(id).nom} » à ${a.nom} 🎁`), publier();
    rendreE();
  }
  function rangerE(g) {
    if (!E) return;
    const x = recus(CT.etat()).find((y) => y.g === g);
    if (!x) return rendreE();
    const r = CT.maj((e) => CTT.ranger(e, x));
    if (r === "limite") toast("Tu as déjà reçu 5 cartes aujourd’hui : la suite demain");
    else if (r) toast(`« ${C(x.k).nom} » est rangée dans ton album`), annoncer(r), publier();
    rendreE();
  }
  function demanderE() {
    if (!E || !E.sel) return;
    const id = E.sel;
    CT.maj((e) => {
      const D = demandes(e);
      if (D.length < CTD.REGLES.demandes && !D.includes(id) && !CTT.nb(e, id)) e.dm = { t: Date.now(), l: D.concat(id) };
    });
    E.sel = null;
    E.vue = null;
    toast(`« ${C(id).nom} » est épinglée : tes amis la verront`);
    publier();
    rendreE(true);
  }
  function retirerE(id) {
    CT.maj((e) => (e.dm = { t: Date.now(), l: demandes(e).filter((x) => x !== id) }));
    E && (E.dec = null);
    publier();
    rendreE();
  }

  // ================= Kiosque de Zeni =================
  let K = null;
  function ctKiosque(opt = {}) {
    if (typeof CT === "undefined" || !CT.visible() || K) return;
    accroche();
    kj();
    const el = document.createElement("div");
    el.className = "ctk";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Le kiosque de Zeni");
    K = { el, place: null, vue: null, pay: null, merci: null };
    K.fermer = poser(el, retourK, opt.ferme);
    const k = kj(),
      e = CT.etat();
    void k, e; // place choisie en touchant une carte (vue en grand, d'où l'on troque)
    rendreK();
  }
  function retourK() {
    if (!K) return;
    if (K.vue === "choix" && K.depuis === "conf") return (K.vue = "conf"), rendreK();
    if (K.vue) return (K.vue = null), rendreK();
    if (K.merci) return (K.merci = null), rendreK();
    const f = K.fermer;
    K = null;
    f();
  }
  const prix = (id) => CTD.KIOSQUE.prix[C(id).r];
  // Vitrine du jour (tirée et gardée une seule fois par jour).
  const kj = () => {
    const e = CT.etat();
    return e.k && e.k.d === jour() ? e.k : CT.maj((x) => CTT.kiosqueJour(x, jour()));
  };
  const somme = (pay) => Object.values(pay || {}).reduce((t, x) => t + x, 0);
  function carteK(k, i, e) {
    const id = k.v[i],
      vendue = k.x.includes(i);
    if (vendue) return `<div class="ctk-pl vendue" style="--i:${i}"><span class="ctk-c vide"><span class="ctk-vd">Vendue !</span></span><span class="ctk-et"></span></div>`;
    return `<button class="ctk-pl" style="--i:${i};--rc:${COUL[C(id).r]}" data-a="ctkCarte" data-v="${i}" aria-label="${esc(C(id).nom)}, ${RNOM[C(id).r]}, ${prix(id)} doublons : voir en grand"><span class="ctk-c">${carteH(id, { nom: false })}${CTT.nb(e, id) ? "" : '<em class="ctk-man">Il te manque</em>'}</span><span class="ctk-et"></span><span class="ctk-px">${ICO.dbl}${prix(id)}</span></button>`;
  }
  function rendreK() {
    if (!K) return;
    const e = CT.etat(),
      k = kj(),
      d = CTT.doublons(e),
      tout = k.x.length >= CTD.KIOSQUE.places,
      M = K.merci;
    const bulle = M ? "Merci ! Elle est magnifique, prends-en soin !" : tout ? "Tout est parti ! Reviens demain pour de nouveaux trésors." : "Bienvenue ! Trois trésors aujourd’hui, contre tes doublons.";
    let panneau = "";
    if (M) {
      const id = M.id,
        nouv = M.r.cartes[0] && M.r.cartes[0].nouveau;
      panneau = `<div class="ctm-pap ctk-fiche">${vign(id)}<div class="ctk-ft"><small style="color:#2f6fc0">${nouv ? "Nouvelle carte !" : M.r.bulles ? "Déjà au complet : +" + M.r.bulles + " bulles" : "Un exemplaire de plus"}</small><b>${esc(C(id).nom)}</b><span>Rangée dans ton album · reste ${d} doublon${d > 1 ? "s" : ""}</span></div></div><button class="ctm-pap ctk-gros" data-a="ctkAlbum" data-v="${C(id).col}">Voir dans l’album</button><button class="ctk-lien" data-a="ctkMerciFin">Retour à la vitrine</button>`;
    }
    let feuille = "";
    if (K.vue === "zoom") feuille = zoomK(k, e, d);
    else if (K.vue === "conf") feuille = confK(k, e, d);
    else if (K.vue === "choix") feuille = choixK(k, e);
    K.el.innerHTML = `<div class="ctk-in"><div class="ctk-haut"><button class="ctm-pap ctk-rond" data-a="ctkRetour" aria-label="Retour">${ICO.g}</button><h1>Le kiosque de Zeni</h1><div class="ctm-pap ctk-nb" aria-label="${d} doublons">${ICO.dbl}${d}</div></div><div class="ctk-sc"><img class="ctk-fond" src="${art("kiosque-fond")}" alt=""><img class="ctk-zeni${M ? " ravi" : ""}" src="${art(M ? "zeni-ravi" : "zeni-content")}" alt="Zeni"><img class="ctk-fond" src="${art("kiosque-comptoir")}" alt="">${[0, 1, 2].map((i) => carteK(k, i, e)).join("")}<img class="ctk-fond" src="${art("kiosque-cadre")}" alt=""><div class="ctk-bul" role="status">${bulle}</div>${M ? '<i class="ctk-scint" aria-hidden="true"></i>' : ""}</div>${M ? "" : ardoiseK()}${panneau ? `<div class="ctk-bas">${panneau}</div>` : ""}</div>${feuille}`;
  }
  // Ardoise « Les prix de Zeni » sous le comptoir (maquette KiosqueB, 6B) ; cachée en CSS s'il n'y a pas la place.
  function ardoiseK() {
    const et = `<img src="${art("etoile-verre")}" alt="">`;
    const l = RNOM.map(
      (n, r) =>
        `<li><span class="ctk-arde" aria-hidden="true">${et.repeat(r + 1)}</span><span class="ctk-ardn">${n}</span><span class="ctk-ardp">${CTD.KIOSQUE.prix[r]}${ICO.dbl}</span></li>`,
    ).join("");
    return `<div class="ctk-ardz"><div class="ctk-ard"><div class="ctk-ardo"><b>Les prix de Zeni</b><ul aria-label="Prix en doublons">${l}</ul></div><span>La vitrine change chaque matin</span></div></div>`;
  }
  function zoomK(k, e, d) {
    const id = k.v[K.place],
      p = prix(id),
      r = C(id).r;
    return `<div class="ctk-zm" role="dialog" aria-modal="true" aria-label="${esc(C(id).nom)}"><div class="ctk-zv" data-a="ctkVueFin"></div><div class="ctk-zc"><div class="ctk-rub" style="--rc:${COUL[r]}">${RNOM[r].toUpperCase()}</div><div class="ctk-zcarte" style="--rc:${COUL[r]}">${carteH(id)}${CTT.nb(e, id) ? "" : '<em class="ctk-man">Il te manque</em>'}</div><div class="ctk-zinfo">Collection ${esc(colNom(id))} · ${p} doublons</div><button class="ctm-pap ctk-gros" data-a="ctkTroquer" ${d < p ? 'aria-disabled="true"' : ""}>${d < p ? `Il te faut ${p} doublons` : `Troquer · ${p} doublons`}</button><button class="ctk-lien" data-a="ctkVueFin">Fermer</button></div></div>`;
  }
  function confK(k, e, d) {
    const id = k.v[K.place],
      p = prix(id),
      t = somme(K.pay);
    return `<div class="ctk-sh" role="dialog" aria-modal="true" aria-labelledby="ctk-st"><div class="ctk-shv" data-a="ctkVueFin"></div><div class="ctk-shf"><div class="ctk-poi"></div><div class="ctk-shh"><h2 id="ctk-st">Zeni prend ces doublons</h2><span class="ctk-pas">${ICO.dbl}${t} / ${p}</span></div><div class="ctk-lst">${Object.keys(K.pay)
      .filter((x) => K.pay[x])
      .map((x) => `<div class="ctk-it">${vign(x)}<b>${esc(C(x).nom)}</b><span>×${K.pay[x]}</span></div>`)
      .join("")}</div><div class="ctk-apres">Après le troc : ${d - t} doublon${d - t > 1 ? "s" : ""}</div><button class="ctm-pap ctk-gros" data-a="ctkOk">Troquer · ${p} doublons</button><button class="ctk-lien sou" data-a="ctkChoix">Changer les doublons</button></div></div>`;
  }
  function choixK(k, e) {
    const id = k.v[K.place],
      p = prix(id),
      t = somme(K.pay),
      ch = cherchees();
    const L = Object.keys(e.n)
      .filter((x) => CTT.nb(e, x) > 1)
      .sort((a, b) => C(a).r - C(b).r || (a < b ? -1 : 1));
    return `<div class="ctk-sh haut" role="dialog" aria-modal="true" aria-labelledby="ctk-ct"><div class="ctk-shv" data-a="ctkRetour"></div><div class="ctk-shf"><div class="ctk-poi"></div><div class="ctk-shh"><h2 id="ctk-ct">Choisis tes doublons</h2><span class="ctk-pas${t === p ? "" : " pas"}">${ICO.dbl}${t} / ${p}</span></div>${K.note ? `<div class="ctk-note">${K.note}</div>` : ""}<div class="ctk-gr">${L.map((x) => {
      const m = CTT.nb(e, x) - 1,
        v = K.pay[x] || 0,
        g = ch[x];
      return `<div class="ctk-ch${v ? " on" : ""}${g ? " garde" : ""}">${v ? `<b class="ctk-n">${v}</b>` : ""}${vign(x)}<b>${esc(C(x).nom)}</b>${g ? `<small class="rouge">${esc(g)} la cherche</small>` : `<small>${RNOM[C(x).r]} · ×${m}</small>`}<div class="ctk-pm"><button data-a="ctkMoins" data-v="${x}" aria-label="Un de moins" ${v ? "" : "disabled"}>−</button><span>${v}</span><button data-a="ctkPlus" data-v="${x}" aria-label="Un de plus" ${v < m && t < p ? "" : "disabled"}>+</button></div></div>`;
    }).join("")}</div><button class="ctm-pap ctk-gros" data-a="ctkOk" ${t === p ? "" : 'aria-disabled="true"'}>${t === p ? `Troquer · ${p} doublons` : `Encore ${p - t} doublon${p - t > 1 ? "s" : ""}`}</button><button class="ctk-lien" data-a="ctkRetour">Retour</button></div></div>`;
  }
  function troquerK() {
    if (!K || K.place == null) return;
    const e = CT.etat(),
      k = kj(),
      id = k.v[K.place],
      p = prix(id),
      d = CTT.doublons(e);
    if (d < p) return toast(`Il te faut ${p} doublons : tu en as ${d}`);
    const pr = CTT.proposer(e, p, new Set(Object.keys(cherchees())));
    K.pay = pr.pay;
    K.note = "";
    if (pr.tot < p) {
      K.note = "Zeni garde les cartes que tes amis cherchent et les rares : choisis le reste.";
      K.depuis = null;
      K.vue = "choix";
    } else K.vue = "conf";
    rendreK();
  }
  function okK() {
    if (!K || K.place == null) return;
    const e0 = CT.etat(),
      k = kj(),
      p = prix(k.v[K.place]);
    if (somme(K.pay) !== p) return toast(`Choisis ${p} doublons`);
    const pay = {};
    for (const x in K.pay) K.pay[x] && (pay[x] = K.pay[x]);
    const r = CT.maj((e) => CTT.troquer(e, K.place, pay));
    if (typeof r === "string") return toast(r === "vendue" ? "Cette carte est déjà partie" : "Ces doublons ne suffisent pas"), (K.vue = null), rendreK();
    K.merci = { id: r.id, r };
    st.set("zj:kq", (+st.get("zj:kq", 0) || 0) + 1); // compte pour la Moustache de Zeni (shared/ui/zeni-joueur.js)
    K.vue = null;
    K.pay = null;
    annoncer(Object.assign({}, r, { bulles: 0 }));
    publier();
    try {
      typeof sfx === "function" && sfx("win");
    } catch (x) {}
    rendreK();
  }
  function plusK(x, dlt) {
    if (!K || !K.pay) return;
    const e = CT.etat(),
      m = CTT.nb(e, x) - 1,
      p = prix(kj().v[K.place]);
    const v = Math.max(0, Math.min(m, (K.pay[x] || 0) + dlt));
    if (dlt > 0 && somme(K.pay) >= p) return;
    K.pay[x] = v;
    const c = K.el.querySelector(".ctk-sh .ctk-gr"),
      y = c ? c.scrollTop : 0,
      sy = K.el.querySelector(".ctk-shf") ? K.el.querySelector(".ctk-shf").scrollTop : 0;
    rendreK();
    const c2 = K.el.querySelector(".ctk-sh .ctk-gr");
    c2 && (c2.scrollTop = y);
    const f2 = K.el.querySelector(".ctk-shf");
    f2 && (f2.scrollTop = sy);
  }

  window.ctEchanger = ctEchanger;
  window.ctKiosque = ctKiosque;
  ctEchanger.etat = () => E && { vue: E.vue, sel: E.sel };
  ctKiosque.etat = () => K && { place: K.place, vue: K.vue, merci: !!K.merci, pay: K.pay };
  // Pour les tests et le tutoriel.
  window.ctEchanges = { amis, recus, cherchees, suivre: () => ((dernierP = null), suivre()) };
  setTimeout(() => {
    accroche();
    Object.assign(act, {
      cteFin: retourE,
      cteEpingler: () => E && ((E.vue = "epingler"), (E.sel = null), (E.dec = null), rendreE(true)),
      cteVueFin: () => E && ((E.vue = null), (E.sel = null), rendreE(true)),
      ctePin: (id) => E && ((E.dec = E.dec === id ? null : id), rendreE()),
      cteDonner: donnerE,
      cteRanger: rangerE,
      cteSel: (id) => E && ((E.sel = E.sel === id ? null : id), rendreE()),
      cteDemander: demanderE,
      cteRetirer: retirerE,
      cteAlbums: () => window.ctAlbums && ctAlbums(null, {}),
      ctkRetour: retourK,
      ctkCarte: (i) => K && ((K.place = +i), (K.vue = "zoom"), rendreK()),
      ctkVueFin: () => K && ((K.vue = null), rendreK()),
      ctkTroquer: troquerK,
      ctkChoix: () => K && ((K.depuis = "conf"), (K.note = ""), (K.vue = "choix"), rendreK()),
      ctkPlus: (x) => plusK(x, 1),
      ctkMoins: (x) => plusK(x, -1),
      ctkOk: okK,
      ctkMerciFin: () => K && ((K.merci = null), (K.place = null), rendreK()),
      ctkAlbum: (col) => window.ctAlbums && ctAlbums(col, {}),
    });
  }, 0);
})();
