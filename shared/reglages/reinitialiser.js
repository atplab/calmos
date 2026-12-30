/* Réinitialiser (v2086, demandé : « tout sauf ce qui a été acheté, et proposer de garder les amis etc. »).
   Après une remise à zéro, l'appli repart comme à la première ouverture, sauf :
   - les achats en argent réel : packs (pk:, cad:, gift:, rendus dans l'inventaire par polaire.js) et bulles achetées
     (buy:t, total tenu par le serveur) : elles reviennent en entier, puisque ce qu'elles avaient payé est effacé ;
     la clé de Zeni reste (pk:cle_zeni) et redonne ses bulles et ses tenues palier par palier (cle:nv effacé) ;
   - les cadeaux de l'équipe (Poisson cristal, Pouponnière offerte) et les réglages ;
   - au choix dans la fenêtre : amis, discussions et profil Social (oui par défaut).
   RSE = familles de clés effacées, RSG = exceptions gardées. Une nouvelle famille de clés d'un jeu s'ajoute à RSE. */
const RSE = {
  noms: new Set(
    "fl last ms mc fav wd wdy jd rj sty can dgn hdn aq aq2 aq3 aq4 aq5 aq6 aq7 aqpo aqpl fl:sk g:unl g:unl0 g:tap nds-gfalb p:ctm cle:nv".split(" "),
  ),
  fam: new Set(
    "c d k p ski adv ah aq ar av avb bi bl bt bw bz ca cb cc cd cg ch cn ct ctm cz df dg dm ds fm gf hoho inf jd kz lb mz nb nw pe qz qzl rc rf sc scr sd sg sj sol sty stx tj tja tt tu tx vn vt wd wl xm xs zc zg zj zn zr".split(" "),
  ),
};
const RSG = new Set(
  (
    "ct:off ct:calm aq:vgc inf:sh inf:ls wd:gl tt:ctl mz:fl qzl:vdl qzl:voix aq:vitk " + // réglages, lignes à retirer des classements
    "zn:mix zn:nat zn:tm zn:len zn:voice zn:vname zn:vrate zn:br " + // réglages de la méditation
    "aq:xm aq:achm aq:unl0 aq:iv1 aq:rb aq:bt cd:fx1 dm:mig3 " + // migrations déjà faites
    "bi:paid ch:paid dm:paid hoho:paid scr:paid"
  ) /* parties déjà payées */
    .split(" "),
);
/* liées aux amis : gardées ou effacées avec eux */
const RSS = new Set(["df:pay", "nw:br", "nw:brv", "nw:bl", "vt:nr", "vt:nd", "soc:me", "soc:seen", "soc:lg"]);
const rsEfface = (k, amis) =>
  RSS.has(k) || /^cv:/.test(k)
    ? !amis
    : RSE.noms.has(k) || (/^[a-z0-9]+:/.test(k) && RSE.fam.has(k.slice(0, k.indexOf(":"))) && !RSG.has(k) && !/^zn:am:/.test(k));
/* efface la progression de cet appareil ; amis = garder amis, discussions et profil */
function rsVider(amis) {
  const K = new Set(Object.keys(mem));
  try {
    Object.keys(localStorage).forEach((k) => K.add(k));
  } catch (e) {}
  K.forEach((k) => {
    if (!rsEfface(k, amis)) return;
    delete mem[k];
    try {
      localStorage.removeItem(k);
    } catch (e) {}
  });
  const T = st.get("sync:kt", null);
  T && st.set("sync:kt", Object.fromEntries(Object.entries(T).filter(([k]) => !rsEfface(k, amis))));
}
/* bulles achetées, gardées en entier : déjà comptées dans buy:c, buyCredit (achats.js) ne les redonne donc pas */
function rsBulles() {
  const n = Math.max(0, Math.floor((+st.get("buy:t", 0) || 0) - (+st.get("buy:b", 0) || 0)));
  st.set("buy:c", n);
  return n;
}
/* le Zeni du profil redevient classique, comme celui de l'appareil (zj:l effacé) */
const rsZeni = (p, t) => ({ v: ZJ.pid(ZJ.propre(null)), t: Math.max(t, ((p.zj && +p.zj.t) || 0) + 1) });
/* Profil publié avant la remise à zéro (t) : sans sa progression ; sans ses amis ni son nom si amis = 0.
   Les amis retirés gardent une date négative, comme avec « Retirer cet ami » : la fusion ne les ramène pas. */
function rsProfil(p, t, amis) {
  if (!p || "object" != typeof p) return p;
  if (amis) {
    const q = Object.assign({}, p, { zj: rsZeni(p, t) });
    ["g", "q", "qs", "w", "wy", "hs", "fv", "nw"].forEach((k) => delete q[k]);
    return q;
  }
  const fr = {};
  Object.entries(p.fr || {}).forEach(([k, v]) => (fr[k] = +v > 0 ? -Math.max(t, +v + 1) : v));
  return { code: p.code, name: "", nt: 0, fr, s: p.s || {}, av: { k: "z", v: "", t }, zj: rsZeni(p, t), pf: { v: "", t }, ...(p.pv ? { pv: p.pv } : {}) };
}
/* profil en ligne plus vieux que la remise : à nettoyer avant de le réunir à celui de l'appareil (social.js, socMine) */
const rsVieux = (R) => !!R && (+st.get("soc:rz", 0) || 0) > (+R.at || 0);
/* Suites en ligne d'une remise à zéro. Les discussions à effacer attendent dans soc:cvx (mes messages seulement ; hors ligne : à la prochaine connexion) */
let rsApB = 0;
async function rsApres() {
  // mes lignes des classements Global : retirées dès que le compte répond
  if (st.get("soc:rzl", 0) && SO.got && infLbOn()) {
    st.set("soc:rzl", 0);
    infLbSync();
  }
  const L = st.get("soc:cvx", null);
  if (rsApB || !Array.isArray(L) || !SO.uid || !SO.got || !SO.can) return;
  rsApB = 1;
  try {
    const b = await scrDb();
    for (const f of b ? L.slice() : [])
      if (SOK.test(f)) {
        await b.collection("cv").doc(cvId(f, SO.uid)).delete();
        st.set("soc:cvx", (st.get("soc:cvx", []) || []).filter((x) => x !== f));
      }
    b && st.set("soc:cvx", null);
  } catch (e) {}
  rsApB = 0;
}
/* Repart à neuf : plus rien ne s'enregistre jusqu'au rechargement (sinon un jeu ouvert réécrirait sa partie). */
function rsRelance() {
  st.set = () => {};
  location.reload();
}
/* dernière remise à zéro connue des appareils du compte : [heure, amis gardés] */
const rsRz = (L) =>
  L.map((e) => e.rz)
    .filter((z) => Array.isArray(z) && +z[0] > 0)
    .sort((a, b) => b[0] - a[0])
    .map((z) => [+z[0], z[1] ? 1 : 0])[0] || null;
/* cet appareil vient de suivre une remise faite ailleurs : l'appli se recharge une fois, avec un mot d'explication */
function rsSuivi(ep) {
  try {
    if (localStorage.getItem("sync:ep") !== String(ep)) return; // rien ne s'enregistre ici : recharger bouclerait
  } catch (e) {
    return;
  }
  st.set("sync:rzm", 1);
  rsRelance();
}
setTimeout(() => {
  if (!st.get("sync:rzm", 0)) return;
  st.set("sync:rzm", 0);
  gToast("Ton compte a été réinitialisé depuis un autre appareil.");
}, 2500);
const rsAmis = () => {
  const m = st.get("soc:me", null);
  return !!(m && m.code && (st.get("sync:acc", !1) || (window.__fb && window.__fb.u) || (SO.got && SO.can)));
};
function rsAsk() {
  const o = document.getElementById("rsmo");
  o && o.remove();
  const e = document.createElement("div");
  e.id = "rsmo";
  e.className = "sfr";
  e.setAttribute("role", "dialog");
  e.setAttribute("aria-modal", "true");
  e.innerHTML =
    '<div class="glass sfc"><div class="pecard rsc"><small style="color:#ff9a9a">Attention</small><h2>Réinitialiser la progression ?</h2><p>Tes niveaux, tes bulles gagnées, tes aquariums, tes jardins, tes cartes, les tenues de ton Zeni, tes scores et ton histoire seront effacés. <b class="rsdf">Cette action est définitive.</b></p>' +
    (st.get("sync:acc", !1) ? "<p>Ton compte et tes autres appareils seront remis à zéro aussi.</p>" : "") +
    `<p class="kzsm">${ACHATS_OUVERTS ? "Tes achats (packs, clé de Zeni et bulles achetées), tes cadeaux et tes réglages sont gardés." : "Tes achats, tes cadeaux et tes réglages sont gardés."}</p>` +
    (rsAmis()
      ? '<button class="tg on" role="switch" aria-checked="true" data-a="rstAm"><span>Garder mes amis<small>Avec tes discussions et ton profil Social</small></span><i></i></button>'
      : "") +
    '<div class="rsb"><button class="btn alt" data-a="rstNo">Annuler</button><button class="btn rsd" data-a="rstGo">Oui, tout effacer</button></div></div></div>';
  document.body.appendChild(e);
}
Object.assign(act, {
  rst: () => rsAsk(),
  rstNo: () => {
    const m = document.getElementById("rsmo");
    m && m.remove();
  },
  rstAm: () => {
    const b = document.querySelector('#rsmo [data-a="rstAm"]');
    b && b.setAttribute("aria-checked", b.classList.toggle("on"));
  },
  rstGo: () => {
    const m = document.getElementById("rsmo"),
      b = m && m.querySelector('[data-a="rstAm"]'),
      amis = !b || b.classList.contains("on"),
      lie = rsAmis(),
      t = Date.now(),
      moi = st.get("soc:me", null);
    m && m.remove();
    rc = !1;
    if (moi && !amis) {
      const A = st.get("cv:act", null) || {},
        F = Object.keys(moi.fr || {}).filter((f) => moi.fr[f] > 0 || A[f]);
      st.set("soc:cvx", [...new Set(F.concat(Object.keys(A)))].slice(0, 60));
    }
    quiet = !0;
    rsVider(amis);
    if (moi) {
      st.set("soc:me", rsProfil(moi, t, amis));
      st.set("zj:p", rsZeni(moi, t).v); // son prochain look sera publié, même choisi avant que Social réponde
    }
    /* compte connecté : la remise vaut pour tout le compte (synchronisation.js) ; sinon, cet appareil seulement :
       il rejoindra le compte comme un appareil neuf, sans rien y effacer */
    if (st.get("sync:acc", !1)) {
      st.set("sync:ep", (st.get("sync:ep", 0) + 1) & 15);
      st.set("sync:et", st.get("sync:uid", "") || 1);
      st.set("sync:rz", [t, amis ? 1 : 0]);
    } else st.set("sync:dev", "");
    if (lie) {
      st.set("soc:rz", t);
      st.set("soc:rza", amis ? 1 : 0);
      st.set("soc:rzl", 1);
    }
    st.set("sync:o", 0);
    st.set("sync:b", 0);
    st.set("sync:gb", SO.gt);
    st.set("sync:g", 0);
    st.set("buy:b", 0);
    fl = rsBulles();
    st.set("fl", fl);
    apMode("reg");
    delete mem["app:mode"];
    try {
      localStorage.removeItem("app:mode");
    } catch (e) {}
    quiet = !1;
    rsRelance();
  },
});
