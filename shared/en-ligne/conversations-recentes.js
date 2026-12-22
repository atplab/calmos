/* Social : bouton « Conversations » de « Pour toi » et page des conversations récentes (SO.vw = "cvs").
   - Bouton (tuile) : à la place de « Bouteilles · bientôt ». Messages non lus, sinon la dernière discussion.
   - Page : discussions de la plus récente à la plus ancienne (Zeni compris), puis « Écrire à un ami ».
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
  function ligne({ f, x, t, u }) {
    const nm = cvNm(f),
      txt = x
        ? `${x.me && "inv" !== x.k ? "<span>Toi :</span> " : ""}<span translate="no">${esc2(essai(() => cvTxt(x, nm), "").slice(0, 80))}</span>`
        : "Ouvre pour relire vos messages";
    return `<div class="pt-rw"><button class="pt-rwb" data-a="cvOpen" data-v="${esc2(f)}">${tete(f)}<span class="pt-rt"><b translate="no">${esc2(nm)}</b><small class="${u ? "cr-nl" : "mu"}">${txt}</small></span><span class="cr-dr"><small>${esc2(depuis(t))}</small>${u ? `<i class="cr-n" aria-label="${T(u > 1 ? "{n} non lus" : "{n} non lu", { n: u })}">${u > 99 ? "99+" : u}</i>` : ""}</span></button></div>`;
  }

  function page(me) {
    const R = recentes(me),
      deja = new Set(R.map((c) => c.f)),
      /* amitié des deux côtés : un message à quelqu'un qui n'a pas encore accepté resterait invisible */
      N = amis(me)
        .filter((f) => !deja.has(f) && SO.P[f].fr && SO.P[f].fr[SO.uid] > 0)
        .sort((a, b) => cvNm(a).localeCompare(cvNm(b), "fr")),
      zeni = !deja.has(ZENI);
    let h = R.length ? `<div class="pt-gl">${R.map(ligne).join("")}</div>` : `<p class="pt-vide">Aucune conversation pour l’instant.</p>`;
    if (N.length || zeni)
      h += `<h2 class="pt-h2 pt-h2s">Commencer une conversation</h2><div class="pt-gl">${[...N, ...(zeni ? [ZENI] : [])]
        .map(
          (f) =>
            `<div class="pt-rw"><button class="pt-rwb" data-a="cvOpen" data-v="${esc2(f)}">${tete(f)}<span class="pt-rt"><b translate="no">${esc2(cvNm(f))}</b><small class="mu">${f === ZENI ? "Ton guide · toujours là" : "Dis bonjour"}</small></span></button></div>`,
        )
        .join("")}</div>`;
    if (!amis(me).length) h += `<button class="pt-btn tea pt-gr cr-aj" data-a="ptAjout">${ci(IC.ajout, 36)}Ajouter un ami</button>`;
    return `<div class="pt-corps pt-amis cr">${h}</div>`;
  }

  act.ptConv = () => {
    ((SO.vw = "cvs"), (SO.cv = ""), (SO.pf = ""), (SO.h = ""), socRefresh(), window.scrollTo(0, 0));
  };
  window.CVR = { tuile, page, recentes };
})();
