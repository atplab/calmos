/* Social : trouver de nouveaux amis par leur pseudo (v2082, demandé).
   - Être trouvable est un choix, éteint par défaut : 4e option de « Ta confidentialité » (me.pv.r = 1, port.js).
     Adultes seulement, des deux côtés (tranche « 18 ans et plus » de controle-parental.js).
   - Annuaire Firestore : nom/<clé du pseudo>/e/<uid> = { n: pseudo, z: look du Zeni }. Il faut connaître le pseudo
     entier (accents, majuscules, espaces et ponctuation ignorés) : aucune liste de joueurs ne peut être parcourue.
     Pas de photo, de niveau, de statut ni de code dedans. 1 à 5 lectures par recherche (1 si personne).
   - Demander en ami = me.fr, comme avec un code : l'autre voit « Demande d'ami » et accepte, refuse, signale ou bloque.
     Avant son accord, aucun message, et chacun ne voit que le pseudo et le Zeni de l'autre (socVoile, social.js).
   - Artifact (sans Firestore) : cherche dans les profils déjà là, et TROUVE_ESSAI (joueurs d'essai, jamais dans l'app). */
(() => {
  if (!window.PORT) return;
  const { avatar, ci, IC, esc2 } = PORT;
  const MAXJ = 40,
    MAXD = 10,
    GARDE = 6e5;
  const TR = { r: {}, m: "" };
  const me = () => st.get("soc:me", null);
  const cle = (s) =>
    String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "")
      .slice(0, 40);
  const adulte = () => {
    try {
      const f = CalmosFamily.get();
      return !!f && "adult" === f.band;
    } catch (e) {
      return !1;
    }
  };
  const base = () => (window.__fb && __fb.nomGet ? __fb : null);
  /* compteurs du jour, sur l'appareil */
  const jour = () => new Date().toLocaleDateString("sv");
  const compte = (k, plus) => {
    const c = st.get("soc:lim", null) || {},
      d = c.d === jour() ? c : { d: jour() };
    plus && ((d[k] = (d[k] || 0) + 1), st.set("soc:lim", d));
    return d[k] || 0;
  };

  /* ---------- ma ligne d'annuaire : écrite, déplacée ou effacée selon mes choix (rien si elle est déjà bonne) ---------- */
  let occ = 0;
  async function publier() {
    const m = me(),
      b = base();
    if (!b || occ || !m || !SO.uid || !SO.got) return;
    const v = st.get("soc:nom", null),
      a = v && v.u === SO.uid ? v : null,
      k = adulte() && m.nt > 0 && m.pv && 1 === m.pv.r ? cle(m.name) : "",
      z = (m.zj && String(m.zj.v || "").slice(0, 120)) || "",
      ok = k.length >= 2;
    if (ok ? a && a.k === k && a.n === m.name && a.z === z : !a) return;
    occ = 1;
    try {
      a && a.k !== k && (await b.nomDel(a.k));
      ok ? (await b.nomPut(k, m.name, z), st.set("soc:nom", { u: SO.uid, k, n: m.name, z })) : st.set("soc:nom", null);
    } catch (e) {}
    occ = 0;
  }
  setInterval(() => document.hidden || publier(), 6e4);

  /* ---------- recherche ---------- */
  const lien = (f) => {
    const m = me() || { fr: {} },
      p = SO.P[f];
    const moi = (m.fr || {})[f] > 0,
      lui = !!(p && p.fr && p.fr[SO.uid] > 0);
    return moi && lui ? "ami" : moi ? "att" : lui ? "dem" : "";
  };
  async function chercher(q) {
    const k = cle(q),
      d = TR.r[k];
    TR.m = "";
    if (!adulte() || k.length < 2 || (d && ("att" === d.s || ("ok" === d.s && Date.now() - d.t < GARDE)))) return;
    if (!SO.uid || !SO.got) return void ((TR.r[k] = { s: "err" }), socRefresh());
    if (base() && compte("r") >= MAXJ) return void ((TR.r[k] = { s: "max" }), socRefresh());
    ((TR.r[k] = { s: "att" }), socRefresh());
    try {
      let L;
      if (base()) (compte("r", 1), (L = await __fb.nomGet(k)));
      else
        L = Object.entries(SO.P)
          .filter(([, p]) => p.pv && 1 === p.pv.r)
          .map(([id, p]) => ({ id, n: p.name, z: (p.zj && p.zj.v) || "" }))
          .concat(window.TROUVE_ESSAI || []);
      /* la clé écrite doit être celle du pseudo affiché : personne ne se range sous le nom d'un autre */
      L = L.filter((x) => x.id !== SO.uid && cle(x.n) === k && !cvBk(x.id)).slice(0, 5);
      TR.r[k] = { s: "ok", t: Date.now(), L };
    } catch (e) {
      TR.r[k] = { s: "err" };
    }
    socRefresh();
  }

  /* ---------- bloc affiché sous les amis, dans la page Conversations ---------- */
  const LOUPE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 15l5.5 5.5" fill="none" stroke="#4a2210" stroke-width="4.6" stroke-linecap="round"/><path d="M15.2 15.2l5.1 5.1" fill="none" stroke="#c98a3a" stroke-width="2.2" stroke-linecap="round"/><circle cx="10" cy="10" r="6.6" fill="#8fd3f0" stroke="#4a2210" stroke-width="1.7"/><path d="M6.6 9.4a3.6 3.6 0 0 1 2.6-2.8" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  const joueur = (x) => {
    const l = lien(x.id),
      v = esc2(x.id);
    return `<div class="tr-j">${avatar(x.id, { zj: { v: x.z, t: 1 } }, " m")}<b translate="no">${esc2(x.n)}</b>${
      "ami" === l
        ? `<button class="pt-wh" data-a="cvOpen" data-v="${v}">Écrire</button>`
        : "att" === l
          ? "<small>Demande envoyée</small>"
          : "dem" === l
            ? `<button class="pt-wh" data-a="trOui" data-v="${v}">Accepter</button>`
            : `<button class="pt-wh" data-a="trDem" data-v="${v}">Demander en ami</button>`
    }</div>`;
  };
  function bloc(q, dit, etiq, ajout) {
    if (!adulte()) return ajout;
    const k = cle(q),
      r = TR.r[k],
      on = !!((me() || {}).pv && 1 === me().pv.r),
      moi = `<button class="tr-moi" data-a="pvOpen">${ci(IC.cadenas, 26)}<span>${on ? "On peut te trouver par ton pseudo" : "On ne peut pas te trouver par ton pseudo"}</span><u>Changer</u></button>`;
    if (k.length < 2) return etiq("Nouveaux amis") + dit("Pour trouver un joueur, écris son <b>pseudo en entier</b>.") + moi;
    let h = etiq("Nouveaux amis");
    if (!r) h += `<button class="pt-btn tea tr-go" data-a="trGo">${ci(LOUPE, 32)}<span>${T("Chercher « {n} » parmi les joueurs", { n: `<b translate="no">${esc2(String(q).trim())}</b>` })}</span></button>`;
    else if ("att" === r.s) h += dit("Je cherche…");
    else if ("max" === r.s) h += dit("Assez cherché pour aujourd’hui ! Reviens demain, ou ajoute ton ami avec son code.") + ajout;
    else if ("err" === r.s) h += dit("La recherche ne répond pas. Réessaie dans un moment.") + `<button class="pt-btn tea tr-go" data-a="trGo">${ci(LOUPE, 32)}<span>Réessayer</span></button>`;
    else if (!r.L.length) h += dit("Personne à ce pseudo. Il ou elle a peut-être choisi de ne pas être trouvable : demande-lui son code ami.") + ajout;
    else h += `<div class="tr-l">${r.L.map(joueur).join("")}</div>${r.L.length > 1 ? dit("Plusieurs joueurs ont ce pseudo. Si tu hésites, demande plutôt le code ami.") : ""}`;
    return h + (TR.m ? `<p class="tr-m" role="status">${esc2(TR.m)}</p>` : "") + moi;
  }

  /* ---------- demandes reçues (Mes amis) ---------- */
  const refus = () => st.get("soc:rf", null) || {};
  const recues = (m) =>
    Object.keys(SO.P)
      .filter((f) => f !== SO.uid && SO.P[f].fr && SO.P[f].fr[SO.uid] > 0 && !(m.fr[f] > 0) && !cvBk(f) && !refus()[f])
      .sort((a, b) => (SO.P[a].name || "").localeCompare(SO.P[b].name || "", "fr"));
  const refuser = (f) => {
    const r = Object.assign({}, refus());
    ((r[f] = Date.now()), st.set("soc:rf", Object.fromEntries(Object.entries(r).slice(-200))));
  };
  const carte = (f, peut) =>
    `<div class="pt-btn ora pt-dem tr-dem"><div class="tr-dl">${avatar(f, SO.P[f], " m")}<p><small>Demande d’ami</small><br><b translate="no">${esc2(SO.P[f].name || "Un joueur")}</b></p></div><div class="tr-ch"><button class="pt-wh" data-a="socBack" data-v="${esc2(f)}"${peut ? "" : " disabled"}>Accepter</button><button class="pt-wh" data-a="trNon" data-v="${esc2(f)}">Refuser</button></div><div class="tr-pl"><button data-a="cvRep" data-v="${esc2(f)}">Signaler</button><button data-a="trBlk" data-v="${esc2(f)}">Bloquer</button></div></div>`;
  /* demandes envoyées, pas encore acceptées */
  const attente = (f, p) =>
    `<div class="pt-rw"><div class="pt-rwb"><span class="pt-avw">${avatar(f, p, " m")}</span><span class="pt-rt"><b translate="no">${esc2(p.name || "Ami")}</b><small class="mu">Attend sa réponse</small></span></div><button class="pt-wh" data-a="trAnn" data-v="${esc2(f)}">Annuler</button></div>`;

  Object.assign(act, {
    trGo: () => {
      const i = document.getElementById("crq");
      i && (i.blur(), chercher(i.value));
    },
    trDem: (f) => {
      const m = me();
      if (!m || !SO.can || !SO.got || !adulte()) TR.m = "Le Social n’est pas prêt : réessaie dans un instant.";
      else if (!(m.nt > 0)) TR.m = "Choisis d’abord ton pseudo pour pouvoir ajouter un ami.";
      else if (compte("d") >= MAXD) TR.m = "Tu as envoyé beaucoup de demandes aujourd’hui. Reviens demain.";
      else {
        const r = socAddId(f);
        TR.m = "max" === r ? "Tu as atteint la limite de 30 amis." : "";
        "ok" === r && compte("d", 1);
      }
      socRefresh();
    },
    trOui: (f) => {
      const r = socAddId(f);
      ((TR.m = "max" === r ? "Tu as atteint la limite de 30 amis." : ""), socRefresh());
    },
    trNon: (f) => {
      (refuser(f), shToast("Demande refusée. La personne n’est pas prévenue."), (SO.h = ""), socRefresh());
    },
    trBlk: (f) => {
      (refuser(f), cvBk(f) || act.cvBlk(f));
    },
    trAnn: (f) => {
      const m = me();
      if (!m || !(m.fr[f] > 0)) return;
      ((m.fr[f] = -Math.max(Date.now(), Math.abs(m.fr[f]) + 1)), st.set("soc:me", m), socLater(), shToast("Demande annulée."), (SO.h = ""), socRefresh());
    },
  });
  window.TROUVE = { cle, adulte, publier, chercher, bloc, recues, carte, attente, lien, LOUPE };
})();
