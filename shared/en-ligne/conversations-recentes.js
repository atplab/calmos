/* Social : bouton « Conversations » de « Pour toi » et page des conversations récentes (SO.vw = "cvs").
   - Bouton (tuile) : à la place de « Bouteilles · bientôt ». Messages non lus, sinon la dernière discussion.
   - Page (v2080, « Bulles et tiroir ») : une bulle par discussion, rangées par jour, comme dans une discussion ouverte :
     blanche = non lue, mauve = défi reçu (bouton Jouer), bleu nuit = le reste. Tiroir du bas : écrire à un ami (recherche
     par nom) et tri Toutes / Non lues / Défis / Favoris.
   - 0 lecture Firebase en plus : tout vient de CV.D (discussions déjà suivies par cvSync) et de cv:act (heure du
     dernier message des discussions de plus de 30 jours, qui ne se chargent qu'en les ouvrant, comme avant).
   - Seulement des amis que le joueur a acceptés (fr > 0), sans les joueurs bloqués. La page n'existe que si le port
     est ouvert (port.js ferme() : moins de 14 ans, ou 14–17 ans sans accord parental = « Le port est calme »). */
(() => {
  if (!window.PORT) return;
  const { avatar, ci, IC, IC2, esc2, etat, depuis } = PORT;
  const ZENI = "zeni";
  const essai = (f, d) => {
    try {
      return f();
    } catch (e) {
      return d;
    }
  };
  const nonLus = (f) => essai(() => cvUnread(f) || 0, 0);
  const amis = (me) => Object.keys(me.fr || {}).filter((f) => me.fr[f] > 0 && SO.P[f] && !cvBk(f));

  /* heure du dernier message d'une discussion pas chargée : cv:act, ou cm (mon dernier message, le sien) des profils déjà lus */
  const derniere = (me, A, f) => Math.max(+A[f] || 0, +((me.cm || {})[f] || 0), +(((SO.P[f] || {}).cm || {})[SO.uid] || 0));

  /* [{ f, t: heure du dernier message, x: dernier message (absent si la discussion n'est pas chargée), u: non lus }] */
  function recentes(me) {
    const A = st.get("cv:act", null) || {};
    return [ZENI, ...amis(me)]
      .map((f) => {
        const M = essai(() => cvMsgs(f), []),
          x = M[M.length - 1];
        return { f, x, t: x ? +x.t : f === ZENI ? 0 : derniere(me, A, f), u: nonLus(f) };
      })
      .filter((c) => c.t > 0)
      .sort((a, b) => b.t - a.t);
  }

  function tuile(me) {
    const L = recentes(me),
      n = L.reduce((s, c) => s + c.u, 0),
      d = L.find((c) => c.f !== ZENI),
      s = n ? T(n > 1 ? "{n} non lus" : "{n} non lu", { n }) : d ? `<span translate="no">${esc2(cvNm(d.f))}</span> · ${esc2(depuis(d.t))}` : "Écrire à un ami";
    return `<span class="df-tw"><button class="pt-btn ble pt-tl" data-a="ptConv">${ci(IC2.ecrire, 32)}<span><b>Conversations</b><small>${s}</small></span></button>${n ? '<i class="ndot pt-nd" aria-hidden="true"></i>' : ""}</span>`;
  }

  const tete = (f) => {
    if (f === ZENI) return `<span class="pt-avw"><span class="pt-av zn m">${essai(znAv, "")}</span></span>`;
    const p = SO.P[f];
    return `<span class="pt-avw">${avatar(f, p, " m")}${etat(f, p).on ? '<i class="pt-on" aria-hidden="true"></i>' : ""}</span>`;
  };

  /* ---------- défi reçu ---------- */
  const H = 36e5;
  /* partie déjà finie ? Seulement d'après ce qui est déjà chargé (aucun suivi Firebase lancé d'ici) */
  const finie = (g, f) =>
    essai(() => {
      const e = "scrabble" === g ? SC.G[f] : "chess" === g ? CH.G[f] : "draughts" === g ? DM.G[f] : null;
      return !!e && !!("scrabble" === g ? e.e : "chess" === g ? chRes(e) : dmRes(e));
    }, !1);
  /* "ok" = on peut jouer, "exp" = trop vieux (la table d'air hockey vit 15 min, un salon un jour, les jeux au tour
     par tour une semaine), "fin" = partie finie ou jeu retiré du mode en ligne */
  function etatDefi(f, x) {
    if (CVX[x.g] || finie(x.g, f)) return "fin";
    const age = Date.now() - x.t;
    if ("airhockey" === x.g) return age < H / 4 || essai(() => ahInv().some((i) => i.id === f), !1) ? "ok" : "exp";
    return age < (["scrabble", "chess", "draughts"].includes(x.g) ? 168 : 24) * H ? "ok" : "exp";
  }
  /* dernier défi de l'ami auquel je n'ai pas répondu (rien envoyé depuis) */
  function defiDe(f) {
    if (f === ZENI) return null;
    const M = essai(() => cvMsgs(f), []);
    for (let i = M.length - 1; i >= 0 && !M[i].me; i--) if ("inv" === M[i].k) return "ok" === etatDefi(f, M[i]) ? M[i] : null;
    return null;
  }

  /* ---------- page : bulles et tiroir (v2080) ----------
     CR.f = tri (t toutes, n non lues, d défis, f favoris) ; CR.e = 1 quand on cherche à qui écrire, CR.q = texte tapé. */
  const CR = { f: "t", e: 0, q: "" };
  const { ICV } = PORT;
  const SV = {
    lu: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 6.5h17v11.5h-17z" fill="#5fd0c4" stroke="#4a2210" stroke-width="1.6" stroke-linejoin="round"/><path d="M3.8 7l8.2 6.4L20.2 7" fill="none" stroke="#4a2210" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    x: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="#4a2210" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  };
  const groupe = (t) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return t >= +d ? "Aujourd’hui" : t >= d - 864e5 ? "Hier" : t >= d - 6 * 864e5 ? "Cette semaine" : "Plus ancien";
  };
  const etiq = (t) => `<p class="pt-cvj"><span>${t}</span></p>`;
  const bulle = (f, cls, nm, t, tx, plus = "", go = "") =>
    `<div class="cr-rw${cls}"><button class="cr-o" data-a="cvOpen" data-v="${esc2(f)}">${tete(f)}<span class="cr-b"><span class="cr-l"><b translate="no">${esc2(nm)}</b>${t ? `<small>${esc2(t)}</small>` : ""}</span><span class="cr-t">${tx}</span></span></button>${go}${plus}</div>`;
  function ligne({ f, x, t, u }) {
    const nm = cvNm(f),
      d = defiDe(f),
      jeu = (y) => esc2(T(CVG[y.g] || ""));
    let tx;
    if (d) tx = T("Te défie {jeu}", { jeu: jeu(d) });
    else if (!x) tx = "Ouvre pour relire vos messages";
    else if ("inv" === x.k) tx = x.me ? T("Ton défi {jeu} est envoyé", { jeu: jeu(x) }) : T("exp" === etatDefi(f, x) ? "Défi {jeu} expiré" : "Défi {jeu} terminé", { jeu: jeu(x) });
    else tx = `${x.me ? "<span>Toi :</span> " : ""}<span translate="no">${esc2(essai(() => cvTxt(x, nm), "").slice(0, 80))}</span>`;
    return bulle(
      f,
      (d ? " df" : u ? " nl" : "") + (u ? " u" : ""),
      nm,
      depuis(t),
      tx,
      u ? `<i class="cr-n" aria-label="${T(u > 1 ? "{n} non lus" : "{n} non lu", { n: u })}">${u > 99 ? "99+" : u}</i>` : "",
      d ? `<button class="pt-wh cr-go" data-a="crGo" data-v="${esc2(f + "|" + cvGoV(d))}">Jouer</button>` : "",
    );
  }
  const simple = (f) => bulle(f, "", cvNm(f), "", f === ZENI ? "Ton guide · toujours là" : "Dis bonjour");
  const grille = (L) =>
    L.length < 3
      ? L.map(simple).join("")
      : `<div class="cr-am">${L.map((f) => `<button data-a="cvOpen" data-v="${esc2(f)}">${tete(f)}<b translate="no">${esc2(cvNm(f))}</b></button>`).join("")}</div>`;
  const zeniDit = (t, plus = "") => `<div class="cr-rw nl cr-z"><div class="cr-o">${tete(ZENI)}<span class="cr-b"><span class="cr-l"><b>Zeni</b></span><span class="cr-t">${t}</span></span></div></div>${plus}`;
  const net = (s) =>
    String(s)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  /* amitié des deux côtés : un message à quelqu'un qui n'a pas encore accepté resterait invisible */
  const joignables = (me) => amis(me).filter((f) => SO.P[f].fr && SO.P[f].fr[SO.uid] > 0);
  const parNom = (a, b) => cvNm(a).localeCompare(cvNm(b), "fr");
  const AJOUT = `<button class="pt-btn tea pt-gr cr-aj" data-a="ptAjout">${ci(IC.ajout, 36)}Ajouter un ami</button>`;

  function corps(me) {
    const R = recentes(me),
      deja = new Set(R.map((c) => c.f)),
      N = joignables(me)
        .filter((f) => !deja.has(f))
        .sort(parNom);
    if (CR.e) {
      const q = net(CR.q),
        L = [...R.map((c) => c.f), ...N, ...(deja.has(ZENI) ? [] : [ZENI])].filter((f) => net(cvNm(f)).includes(q));
      return etiq(q ? "Tes amis" : TROUVE.adulte() ? "Écris le nom d’un ami ou un pseudo" : "Écris le nom d’un ami") + (L.length ? grille(L) : zeniDit("Personne à ce nom parmi tes amis.")) + TROUVE.bloc(CR.q, zeniDit, etiq, AJOUT);
    }
    if ("n" === CR.f) return R.filter((c) => c.u).map(ligne).join("") || zeniDit("Tu as tout lu.");
    if ("d" === CR.f) {
      const D = R.filter((c) => defiDe(c.f)),
        s = window.DEFIS ? `<button class="pt-btn vio cr-ds" data-a="ptDefis">${ci(IC.defi, 32)}<span>Voir les défis de score</span></button>` : "";
      return (D.map(ligne).join("") || zeniDit("Aucun défi en attente.")) + s;
    }
    if ("f" === CR.f) {
      const fv = (f) => essai(() => cvFv(f), !1);
      return (
        R.filter((c) => fv(c.f)).map(ligne).join("") + N.filter(fv).map(simple).join("") || zeniDit("Aucun favori. Touche l’étoile dans une discussion pour en ajouter un.")
      );
    }
    let h = "",
      g = "";
    R.forEach((c) => {
      const k = groupe(c.t);
      (k !== g && ((g = k), (h += etiq(k))), (h += ligne(c)));
    });
    R.length || (h = zeniDit(N.length ? "Aucune conversation pour l’instant. À qui veux-tu dire bonjour ?" : "Aucune conversation pour l’instant."));
    const D = [...N, ...(deja.has(ZENI) ? [] : [ZENI])];
    D.length && (h += etiq("Commencer une conversation") + grille(D));
    amis(me).length || (h += AJOUT);
    return h;
  }
  function onglets(me) {
    const R = recentes(me),
      o = (k, t, ic, n) =>
        `<button role="tab" class="pt-cvtb${CR.f === k && !CR.e ? " on" : ""}" aria-selected="${CR.f === k && !CR.e}" data-a="crTri" data-v="${k}">${ci(ic, 34)}${t}${n ? `<i class="cr-n" aria-hidden="true">${n > 99 ? "99+" : n}</i>` : ""}</button>`;
    return (
      o("t", "Toutes", ICV.msg) +
      o("n", "Non lues", SV.lu, R.filter((c) => c.u).length) +
      o("d", "Défis", ICV.def, R.filter((c) => defiDe(c.f)).length) +
      o("f", "Favoris", IC2.etoile)
    );
  }
  function page(me) {
    return `<div class="pt-corps cr"><i class="pt-eau"></i><div class="cr-li" id="crl">${corps(me)}</div><div class="cr-ti"><div class="pt-cvf"><label class="cr-ch">${TROUVE.LOUPE}<input class="pt-cvin" id="crq" type="text" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="${T("Écris le nom d’un ami")}" aria-label="Chercher un ami par son nom" value="${esc2(CR.q)}"></label><button class="pt-gal pt-cvsend${CR.e ? "" : " cr-off"}" id="crx" data-a="crEcr" aria-label="Fermer la recherche">${SV.x}</button></div><div class="pt-cvtabs" id="cro" role="tablist" aria-label="Trier les conversations">${onglets(me)}</div></div></div>${SO.pvO ? PORT.pvSheet(me) : ""}`;
  }

  /* Mise à jour sur place (liste, onglets, bouton) : le champ n'est jamais recréé pendant la frappe (le clavier se
     fermerait) et la liste garde sa position quand un message arrive. */
  const ici = () => "cvs" === SO.vw && !SO.cv && !SO.pf && document.getElementById("crl");
  /* les dessins reçoivent des identifiants neufs à chaque rendu : ignorés pour comparer (comme socRefresh) */
  const sansIds = (h) => h.replace(/(\bid="[^"]*|url\(#[^)]*|href="#[^"]*)_[0-9a-z]+(?=[")])/g, "$1");
  function surPlace() {
    const l = ici(),
      p = l && l.closest(".port"),
      me = st.get("soc:me", null);
    if (!p || "" === SO.h || !me || p.dataset.m !== PORT.moment()) return;
    const t = socBody();
    if (sansIds(t) === sansIds(SO.h)) return;
    const d = document.createElement("template");
    d.innerHTML = t;
    const n = (i) => d.content.getElementById(i);
    if (!n("crl") || d.content.querySelector(".pv-ov") || p.querySelector(".pv-ov")) return;
    SO.h = t;
    if (l.innerHTML !== n("crl").innerHTML) l.innerHTML = n("crl").innerHTML;
    document.getElementById("cro").innerHTML = n("cro").innerHTML;
    const x = document.getElementById("crx");
    x.className = n("crx").className;
  }
  /* hauteur : du ciel à la barre de navigation, ou au clavier quand il est ouvert */
  function caler() {
    const l = ici(),
      c = l && l.closest(".cr");
    if (!c) return;
    const V = window.visualViewport,
      n = document.getElementById("nav"),
      vb = V ? V.offsetTop + V.height : innerHeight,
      i = document.getElementById("crq"),
      foc = document.activeElement === i;
    foc || (caler.h = innerHeight);
    const kb = foc && (innerHeight - vb > 120 || (caler.h || 0) - innerHeight > 120);
    c.classList.toggle("clav", kb);
    const z = c.offsetWidth ? c.getBoundingClientRect().width / c.offsetWidth || 1 : 1,
      bas = kb ? vb : n && !n.hidden && n.offsetHeight ? n.getBoundingClientRect().top : innerHeight,
      h = Math.max(240, Math.floor((bas - c.getBoundingClientRect().top) / z));
    c.style.height !== h + "px" && (c.style.height = h + "px");
  }
  const _ref = window.socRefresh;
  window.socRefresh = socRefresh = function () {
    essai(surPlace);
    const r = _ref.apply(this, arguments);
    caler();
    return r;
  };
  addEventListener("resize", caler);
  window.visualViewport && (visualViewport.addEventListener("resize", caler), visualViewport.addEventListener("scroll", caler));
  const refaire = (haut) => {
    socRefresh();
    const l = document.getElementById("crl");
    haut && l && (l.scrollTop = 0);
  };
  document.addEventListener("focusin", (e) => {
    if ("crq" !== e.target.id) return;
    CR.e || ((CR.e = 1), refaire(1));
    [60, 300, 700].forEach((d) => setTimeout(caler, d));
  });
  document.addEventListener("focusout", (e) => "crq" === e.target.id && setTimeout(caler, 120));
  document.addEventListener("input", (e) => {
    "crq" === e.target.id && ((CR.q = e.target.value), refaire(1));
  });
  document.addEventListener("keydown", (e) => {
    if ("crq" !== e.target.id || "Enter" !== e.key || e.isComposing) return;
    e.preventDefault();
    const b = CR.q.trim() && document.querySelector('#crl [data-a="cvOpen"]');
    b ? b.click() : CR.q.trim() ? (e.target.blur(), TROUVE.chercher(CR.q)) : e.target.blur();
  });
  const sortir = () => {
    const i = document.getElementById("crq");
    ((CR.e = 0), (CR.q = ""), i && ((i.value = ""), i.blur()));
  };

  act.ptConv = () => {
    ((CR.f = "t"), (CR.e = 0), (CR.q = ""), (SO.vw = "cvs"), (SO.cv = ""), (SO.pf = ""), (SO.h = ""), socRefresh(), window.scrollTo(0, 0));
  };
  const _ouvrir = act.cvOpen;
  Object.assign(act, {
    crTri: (k) => {
      (sortir(), (CR.f = k), refaire(1));
    },
    crEcr: () => {
      if (CR.e) return (sortir(), refaire(1));
      const i = document.getElementById("crq");
      i && i.focus();
    },
    /* « Jouer » sur un défi reçu : même chemin que le bouton de la discussion */
    crGo: (v) => {
      const i = String(v).indexOf("|"),
        f = String(v).slice(0, i);
      ((SO.cv = f), essai(() => (cvRead(f), socDot())), act.cvGo(String(v).slice(i + 1)));
    },
    cvOpen: (f) => {
      ((CR.e = 0), (CR.q = ""));
      return _ouvrir(f);
    },
  });
  window.CVR = { tuile, page, recentes };
})();
