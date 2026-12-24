/* Profil Social (refonte déc. 2026, étape 2 : maquette « D · Style aquarium ») — remplace socProfile (social.js).
   - Fond = décor peint d'un aquarium (AQMES.vignette, peint après le rendu par peindre()) + eau du thème ;
     par défaut le dernier aquarium débloqué, sinon celui choisi dans « Modifier mon profil » (soc:me.pf).
   - Ami : menu ⋯ (retirer, signaler, bloquer), Jouer ensemble (dernier jeu joué ensemble, Carcaché par défaut),
     Discuter (perle = messages non lus), Carte postale verrouillée (bientôt).
   - Top 3 des jeux (niveaux terminés) + les 7 suivants dans un panneau collé au bouton ; aquariums en hublots.
   - État : SO.pm (menu ouvert pour ce profil), SO.ptop (7 suivants), SO.ped (panneau de modification). */
(() => {
  const AQV = ["a", "b", "c", "d", "e", "f", "h", "po"];
  const COURT = { a: "Lagon", b: "Atlantide", c: "Jardin zen", d: "Abysses", e: "Récif", f: "Étoiles", h: "Mangrove", po: "Polaire" };
  const nomAq = (v) => (window.AQJ && AQJ.NM[v]) || "Aquarium";
  const eau = (v) => {
    const T = window.AQTHEMES && AQTHEMES[v],
      w = T && "undefined" != typeof WATER && WATER.find((x) => x.id === T.id);
    return w ? [w.c1, w.c2] : ["#2f7fb4", "#18295f"];
  };
  const jeu = (id) => (window.pjJeu ? pjJeu(id) : ALL.find((x) => x.id === id));
  const nomJ = (id) => {
    const g = jeu(id);
    return (g && (g.n || g.t)) || id;
  };
  const icJ = (id) => {
    try {
      const g = jeu(id);
      return g ? gSv(g) : "";
    } catch (e) {
      return "";
    }
  };
  const lab = (j, court) => {
    if (window.pjLab) return pjLab(j, court);
    const u = window.PJ_U && PJ_U[j[0]];
    return u ? j[1] + " " + u : j[2] ? j[1] + " / " + j[2] + (court ? " niv." : " niveaux") : j[1] + " niv.";
  };
  const SV = {
    bk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    dots: '<svg viewBox="0 0 18 4" aria-hidden="true"><circle cx="2" cy="2" r="2"/><circle cx="9" cy="2" r="2"/><circle cx="16" cy="2" r="2"/></svg>',
    ch: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pad: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 7h9c2.6 0 4.2 2 4.7 5l.7 4c.3 1.9-1.6 3.1-3.1 1.9L16.5 16h-9l-2.3 1.9C3.7 19.1 1.8 17.9 2.1 16l.7-4c.5-3 2.1-5 4.7-5z" fill="#6a4ec0"/><path d="M7.5 9.6v3.6M5.7 11.4h3.6" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><circle cx="15.6" cy="10.4" r="1.05" fill="#fff"/><circle cx="17.6" cy="12.4" r="1.05" fill="#fff"/></svg>',
    bul: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4c4.8 0 8.5 3 8.5 7s-3.7 7-8.5 7c-1 0-2-.1-2.9-.4L5 20l1.1-3.6C4.5 15.1 3.5 13.2 3.5 11c0-4 3.7-7 8.5-7z" fill="#1f8a86"/><circle cx="8.6" cy="11" r="1.2" fill="#fff"/><circle cx="12" cy="11" r="1.2" fill="#fff"/><circle cx="15.4" cy="11" r="1.2" fill="#fff"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>',
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16z M14 7l3 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>',
  };
  const coq = (n) =>
    `<span class="pf2-coq" role="img" aria-label="Palier d’aquarium ${n}"><svg viewBox="0 0 42 42" aria-hidden="true"><path d="M21 4C10 4 4 14 5 24l3 8h26l3-8c1-10-5-20-16-20z" fill="#ffe9a8" stroke="#c98a3a" stroke-width="2"/><path d="M21 6v26M13 9l4 23M29 9l-4 23M8 15l5 17M34 15l-5 17" stroke="#c98a3a" stroke-width="1.4" opacity=".7"/><rect x="11" y="31" width="20" height="7" rx="3" fill="#c98a3a"/></svg><b>${n}</b></span>`;
  const vu = (t) => {
    const j = Math.floor((Date.now() - t) / 864e5);
    return !t ? "" : j <= 0 ? "Actif aujourd’hui" : 1 === j ? "Actif hier" : "Actif il y a " + j + " jours";
  };
  const amis = (ms) =>
    ms > 1e12 ? "Amis depuis " + new Date(ms).toLocaleDateString("fr", { month: "long", year: "numeric" }) : "";
  const POS = [
    [26, 34, 0.9],
    [58, 52, 0.75],
    [34, 64, 0.6],
    [62, 28, 0.55],
  ];

  socProfile = function (e, t, a, s, n) {
    SO.pfVu !== e && ((SO.pfVu = e), (SO.pm = ""), (SO.ptop = !1), (SO.ped = 0));
    const o = e === SO.uid,
      g = (a && a.g) || null,
      nom = o ? t.name || "Moi" : n(e),
      Q = (a && a.qs) || [],
      fd = pjFond(a),
      [c1, c2] = eau(fd),
      J = ((g && g.j) || []).filter((j) => jeu(j[0])),
      nAm = Object.values(t.fr || {}).filter((x) => x > 0).length,
      sous = o
        ? "Mon profil · " + nAm + " / 30 amis"
        : [amis(Math.abs((t.fr || {})[e] || 0)), g && vu(g.t)].filter(Boolean).join(" · ") || "Ami";
    let h = `<div class="pf2" style="--w1:${c1};--w2:${c2}"><div class="pf2-bg" aria-hidden="true"><div class="pf2-fd" data-pv="${fd}"></div><i></i><i></i><i></i></div><div class="pf2-c">`;
    /* en-tête */
    h += `<div class="pf2-hd"><button class="pf2-gl" data-a="socPb" aria-label="${o ? "Retour au Social" : "Retour à mes amis"}">${SV.bk}</button><span class="pf2-tt">${o ? "Social" : "Mes amis"}</span>${
      o
        ? t.code && t.nt > 0
          ? `<span class="pf2-pill">Code ami · ${socFmt(t.code)}</span>`
          : ""
        : `<button class="pf2-gl" data-a="pfMenu" aria-label="Options" aria-haspopup="menu" aria-expanded="${SO.pm === e}">${SV.dots}</button>${
            SO.pm === e
              ? `<div class="pf2-mn" role="menu"><button role="menuitem" data-a="socRm" data-v="${esc(e)}">${SO.rm === e ? "Confirmer le retrait" : "Retirer cet ami"}</button><button role="menuitem" data-a="cvRep" data-v="${esc(e)}">Signaler</button><button role="menuitem" class="rg" data-a="cvBlk" data-v="${esc(e)}">${cvBk(e) ? "Débloquer" : "Bloquer"}</button></div>`
              : ""
          }`
    }</div>`;
    /* identité */
    h += `<div class="pf2-id"><div class="pf2-av">${s(e)}${g && g.x ? coq(g.x) : ""}</div><h2 class="pf2-nm">${esc(nom)}</h2><span class="pf2-pill">${esc(sous)}</span></div>`;
    h += g
      ? `<div class="pf2-st"><div class="pf2-cd c1"><b>${g.n}</b><small>niveaux terminés</small></div><div class="pf2-cd c3"><b>${g.p}<span>/${SMX}</span></b><small>étapes du conte</small></div></div>`
      : `<p class="pf2-vide">Pas encore de progression : ${o ? "elle apparaîtra dans un instant." : "ton ami doit ouvrir Calmos avec la dernière version."}</p>`;
    /* actions */
    if (o) h += `<button class="pf2-mod" data-a="pfEd">${SV.pen}Modifier mon profil</button>`;
    else {
      const u = cvUnread(e);
      h += `<div class="pf2-ac"><button class="pf2-je" data-a="socJe" data-v="${esc(e)}"><span class="pf2-duo">${s(SO.uid)}${s(e)}<span class="pf2-gl pf2-pad">${SV.pad}</span></span><b>Jouer ensemble</b><span class="pf2-gl pf2-go">${SV.go}</span></button><div class="pf2-ac2"><button class="pf2-di" data-a="cvOpen" data-v="${esc(e)}"><span class="pf2-gl">${SV.bul}</span><b>Discuter</b>${
        u ? `<span class="pf2-perle" aria-label="${u} message${u > 1 ? "s" : ""} non lu${u > 1 ? "s" : ""}">${u > 9 ? "9+" : u}</span><i class="pf2-bu1"></i><i class="pf2-bu2"></i>` : ""
      }</button><button class="pf2-cp" disabled>${SV.lock}Carte · bientôt</button></div></div>`;
    }
    /* jeux préférés */
    h += `<section class="pf2-sec"><h3>${o ? "Mes" : "Ses"} jeux préférés</h3>`;
    if (!J.length)
      h += `<p class="pf2-vide">${g && !g.j && !o ? "Ton ami doit mettre à jour Calmos pour afficher ses jeux." : "Aucun niveau terminé pour l’instant."}</p>`;
    else {
      const j1 = J[0];
      h += `<div class="pf2-t1"><span class="pf2-rk">1</span><span class="pf2-tx"><span class="pf2-gn"><i class="pf2-gi">${icJ(j1[0])}</i><b>${esc(nomJ(j1[0]))}</b></span><span class="pf2-pr">${lab(j1)}</span></span></div>`;
      J.length > 1 &&
        (h += `<div class="pf2-t23">${J.slice(1, 3)
          .map(
            (j, i) =>
              `<div class="pf2-t2 k${i + 2}"><span class="pf2-rk">${i + 2}</span><i class="pf2-gi">${icJ(j[0])}</i><b>${esc(nomJ(j[0]))}</b><span class="pf2-pr">${lab(j, 1)}</span></div>`,
          )
          .join("")}</div>`);
      if (J.length > 3) {
        const op = !!SO.ptop;
        h += `<button class="pf2-tg${op ? " on" : ""}" data-a="pfTop" aria-expanded="${op}"><span>${op ? "Masquer" : "Voir les " + (J.length - 3) + " suivants"}</span><span class="pf2-gl pf2-ch">${SV.ch}</span></button>`;
        op &&
          (h += `<div class="pf2-ls">${J.slice(3)
            .map(
              (j, i) =>
                `<div class="pf2-li"><span class="pf2-rk">${i + 4}</span><i class="pf2-gi">${icJ(j[0])}</i><b>${esc(nomJ(j[0]))}</b><span>${lab(j, 1)}</span></div>`,
            )
            .join("")}</div>`);
      }
    }
    h += "</section>";
    /* aquariums en hublots */
    h += `<section class="pf2-sec"><h3>${o ? "Mes" : "Ses"} aquariums${Q.length ? ` <span class="pf2-nb">${Q.length}</span>` : ""}</h3>`;
    h += Q.length
      ? `<div class="pf2-hbs">${Q.map((q) => {
          const fi = q.f
            .slice(0, 4)
            .map((id, i) => {
              const F = FISH.find((x) => x.id === id);
              return F
                ? `<i class="pf2-fi" style="left:${POS[i][0]}%;top:${POS[i][1]}%;--s:${POS[i][2]}">${fishSVG(F)}</i>`
                : "";
            })
            .join("");
          return `<div class="pf2-hb"><div class="pf2-hub"><div class="pf2-vi" data-pv="${q.v}"></div>${fi}<i class="pf2-rf"></i></div><b>${esc(nomAq(q.v))}</b><span class="pf2-pr">${q.n} poisson${q.n > 1 ? "s" : ""}</span></div>`;
        }).join("")}</div>`
      : `<p class="pf2-vide">${o ? "Tes aquariums apparaîtront ici." : "Ton ami doit mettre à jour Calmos pour montrer ses aquariums."}</p>`;
    h += "</section></div>";
    /* panneau « Modifier mon profil » */
    if (o && SO.ped) {
      const ok = Q.map((q) => q.v),
        def = pjFond({ qs: Q });
      h += `<div class="pf2-sh" role="dialog" aria-modal="true" aria-label="Modifier mon profil"><div class="pf2-shp"><span class="pf2-gr"></span><div class="pf2-shh"><h2>Modifier mon profil</h2><button class="pf2-gl" data-a="pfEdX" aria-label="Fermer">${SV.x}</button></div><label class="pf2-lb" for="soc-nm">Pseudo</label><div class="pf2-row"><input class="pf2-in" id="soc-nm" type="text" maxlength="20" autocomplete="off" spellcheck="false" value="${esc(null === SO.nm ? t.name : SO.nm)}"><button class="pf2-ok" data-a="socNm"${SO.can ? "" : " disabled"}>Enregistrer</button></div><div class="pf2-lb">Fond du profil</div><div class="pf2-fds">${AQV.map((v) => {
        const lk = !ok.includes(v),
          on = v === fd,
          tag = "po" === v ? "Pack Polaire" : v === def ? "Dernier" : "";
        return `<button class="pf2-ft${on ? " on" : ""}" data-a="pfFd" data-v="${v}" aria-pressed="${on}"${lk ? " disabled" : ""}><span class="pf2-fv" data-pv="${v}"></span>${tag || lk ? `<em>${lk && "po" !== v ? "Verrouillé" : tag}</em>` : ""}${lk ? `<i class="pf2-lk">${SV.lock}</i>` : ""}<b>${COURT[v]}</b></button>`;
      }).join("")}</div><p class="pf2-note">Par défaut : le fond de ton dernier aquarium débloqué. D’autres fonds à acheter avec les bulles arrivent bientôt.</p><div class="pf2-lb">Avatar</div><div class="pf2-ave">${socAvEd(t)}</div><button class="pf2-fin" data-a="pfEdX">Terminé</button></div></div>`;
    }
    return h + "</div>";
  };

  /* décors peints (canvas) posés après chaque rendu */
  function peindre() {
    if (!window.AQMES || !AQMES.vignette) return;
    document.querySelectorAll("#soc [data-pv]:not([data-ok])").forEach((el) => {
      let src;
      try {
        src = AQMES.vignette(el.dataset.pv);
      } catch (e) {
        return;
      }
      const r = el.getBoundingClientRect(),
        d = Math.min(2, window.devicePixelRatio || 1),
        w = Math.max(1, Math.round(r.width * d)),
        hh = Math.max(1, Math.round(r.height * d));
      if (!src || r.width < 2) return;
      const c = document.createElement("canvas"),
        k = Math.max(w / src.width, hh / src.height),
        sw = w / k,
        sh = hh / k;
      ((c.width = w), (c.height = hh));
      try {
        c.getContext("2d").drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, w, hh);
      } catch (e) {
        return;
      }
      (el.appendChild(c), (el.dataset.ok = 1));
    });
  }
  const _r = socRefresh;
  socRefresh = function () {
    const r = _r.apply(this, arguments);
    return (peindre(), r);
  };

  Object.assign(act, {
    pfMenu: () => {
      ((SO.pm = SO.pm === SO.pf ? "" : SO.pf), (SO.rm = ""), socRefresh());
    },
    pfTop: () => {
      ((SO.ptop = !SO.ptop), socRefresh());
    },
    pfEd: () => {
      ((SO.ped = 1), (SO.nm = null), (SO.ms = ""), socRefresh());
    },
    pfEdX: () => {
      ((SO.ped = 0), (SO.ms = ""), socRefresh());
    },
    pfFd: (v) => {
      const m = st.get("soc:me", null);
      if (!m || !pjAqs().some((q) => q.v === v)) return;
      ((m.pf = { v, t: Math.max(Date.now(), ((m.pf && m.pf.t) || 0) + 1) }), st.set("soc:me", m), socLater(), socRefresh());
    },
    socJe: (f) => {
      ((SO.pm = ""), act.socPlay((((g) => (g && !CVX[g] ? g : "carcache"))((st.get("soc:lg", {}) || {})[f])) + ":" + f));
    },
  });
  /* menu ⋯ : se ferme en touchant ailleurs */
  document.addEventListener("click", (e) => {
    if (!SO.pm || e.target.closest(".pf2-mn,[data-a='pfMenu']")) return;
    ((SO.pm = ""), socRefresh());
  });
})();
