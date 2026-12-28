/* Profil : la carte verte des histoires (v2193, demandée le 28 déc. 2026). Même taille que « niveaux terminés » : les étapes et
   le nom de l'histoire en cours, puis un petit livre par histoire (histoires-livres.js). Au toucher : les livres sur leur planche.
   Publié dans le profil : g.h = [étapes du voyage]. Avant, la carte lisait g.p, le progrès de l'ANCIEN voyage. Un ami dont
   l'app n'est pas à jour n'a pas g.h : ancienne carte. Noël retiré (v2195, « elle va disparaître »).
   Nouvelle histoire : une ligne dans LISTE, sa place dans g.h (moi, lis), son livre. */
window.HISTO = (() => {
  const LISTE = (h) => [
    { id: "voyage", t: "Le voyage de Zeni", k: h[0], m: SMX },
    { id: "raccommode", t: "Le monde raccommodé", k: 0, m: 0 } /* m = 0 : pas encore ouverte */,
  ];
  const lis = (h) => (Array.isArray(h) ? [Math.max(0, Math.min(SMX, Math.floor(+h[0]) || 0))] : null);
  const moi = () => lis([Math.max((st.get("av:z", 0) | 0) % 1000, st.get("av:m", 0) | 0)]);
  const fus = (a, b) => (a && b ? a.map((v, i) => Math.max(v, b[i] || 0)) : a || b);
  const etat = (x) => (!x.k ? 0 : x.k < x.m ? 1 : 2);
  /* l'histoire en cours : la première ouverte pas finie, sinon la dernière finie */
  const cours = (L) => L.find((x) => x.m && x.k < x.m) || L.filter((x) => x.m).pop();

  function carte(g, uid) {
    const h = lis(g.h);
    if (!h) return `<div class="pt-btn ver pt-st2"><b>${g.p}<span>/${SMX}</span></b><small>étapes du conte</small></div>`;
    const L = LISTE(h),
      x = cours(L);
    return `<button class="pt-btn ver pt-st2 hs-c" data-a="hsOpen" data-v="${esc(uid)}" aria-haspopup="dialog"><b>${x.k}<span>/${x.m}</span></b><small>${x.t}</small><span class="hs-r" aria-hidden="true">${L.map((y) => HSLIVRE.petit(y.id, etat(y), !y.m)).join("")}</span></button>`;
  }

  /* sous chaque livre : le chapitre en cours et le compte ; fermée : ce qu'il reste avant qu'elle s'ouvre */
  const sous = (x, L) => {
    if (x.m) return `<b>${2 === etat(x) ? T("Terminée") : T("Chapitre {c}", { c: Math.floor(x.k / 10) + 1 })}</b>${T("{n} / {t} niveaux", { n: x.k, t: x.m })}`;
    const r = L[0].m - L[0].k;
    return `<b>${T("Fermée")}</b>${r ? T(r > 1 ? "Encore {n} niveaux" : "Encore {n} niveau", { n: r }) : T("Bientôt")}`;
  };
  function feuille() {
    const u = SO.hsO,
      o = u === SO.uid,
      p = u && (o ? { g: { h: moi() } } : SO.P[u]),
      h = p && p.g && lis(p.g.h);
    if (!h || SO.pf !== u) return "";
    const nv = document.getElementById("nav"),
      bas = nv ? Math.max(0, Math.round(window.innerHeight - nv.getBoundingClientRect().top)) + 6 : 0,
      L = LISTE(h),
      x = cours(L);
    let e = "";
    for (let i = 0; i < L.length; i += 3) {
      const R = L.slice(i, i + 3);
      e += HSLIVRE.etagere(R.map((y) => ({ id: y.id, t: y.t, e: etat(y), f: !y.m, k: y.k, m: y.m }))) + `<div class="hs-dit">${[0, 1, 2].map((k) => `<small>${R[k] ? sous(R[k], L) : ""}</small>`).join("")}</div>`;
    }
    return `<div class="pv-ov" style="bottom:${bas}px" data-a="hsX" role="dialog" aria-modal="true" aria-labelledby="hs-t"><div class="pv-p pv-fx hs-p" data-a="hsN"><h2 id="hs-t">${o ? "Mes histoires" : "Ses histoires"}</h2>${e}<div class="pv-ac2"><button class="pt-wh" data-a="hsX">Fermer</button>${o ? `<button class="pt-gal pt-gal2" data-a="hsGo">${2 === etat(x) ? "Voir les histoires" : x.k ? "Continuer" : "Commencer"}</button>` : ""}</div></div></div>`;
  }
  Object.assign(act, {
    hsOpen: (u) => ((SO.hsO = u), socRefresh()),
    hsX: () => ((SO.hsO = ""), socRefresh()),
    hsN: () => {},
    hsGo: () => ((SO.hsO = ""), act.tab("daily")),
  });
  return { moi, lis, fus, carte, feuille };
})();
