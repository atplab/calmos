/* Pêche : fenêtre « Nouveau monde débloqué ! » (25 déc. 2026, demandée). Elle remplace le petit message sous le titre.
   - Quand : à la fermeture de la carte du poisson (ou du coffre) qui ouvre le monde, sinon à l'ouverture de la Pêche
     (monde ouvert par une date, comme les Fêtes). Jamais pendant une prise, un tutoriel, une autre fiche ou en mode Noël :
     le monde reste alors à annoncer pour la prochaine fois.
   - Une seule fois par monde : pe:u2n, pe:u3n, pe:u4n, pe:u5n (synchronisés). Plusieurs mondes d'un coup : une seule fenêtre.
   - Un monde où le joueur pêche déjà est noté sans rien montrer. */
(() => {
  const q = (s) => document.querySelector(s);
  const M = {
    2: { s: "La rivière aux pétales", f: (f) => 2 === f.wd, u: () => peUn() },
    3: { s: "Les poissons des événements", f: (f) => !!f.x, u: () => peU3() },
    4: { s: "La cuisine du géant", f: (f) => 4 === f.wd, u: () => peCuF() && peU4() && !peCuAp() },
    5: { s: "La mer de nuages", f: (f) => 5 === f.wd, u: () => peNuSorti() && peU5() },
  };
  const cle = (n) => "pe:u" + n + "n";
  let ouverte = 0; // moment où la fenêtre s'est ouverte : un double toucher sur « Continuer » ne doit rien choisir

  /* mondes ouverts et pas encore annoncés */
  function attente() {
    if (peXm() || UNL()) return [];
    const vu = peSn();
    if (!vu.length) {
      // tout nouveau joueur : les Fêtes sont déjà là pour lui, ce n'est pas un déblocage
      peU3() && !st.get(cle(3), 0) && st.set(cle(3), 1);
      return [];
    }
    return Object.keys(M)
      .map(Number)
      .filter((n) => {
        if (st.get(cle(n), 0) || !M[n].u()) return !1;
        // déjà visité (autre appareil) ; les légendaires ne comptent pas, un coffre en donne d'un monde encore fermé
        const connu = peWd() === n || (3 !== n && PEF.some((f) => M[n].f(f) && "l" !== f.r && vu.includes(f.id)));
        connu && st.set(cle(n), 1);
        return !connu;
      });
  }
  /* rien d'autre en cours : pas de fiche, de tutoriel ni de ligne à l'eau */
  function libre() {
    const o = q("#peov");
    if ("peche" !== cur || !o || !o.hidden || (window.GUIDE && GUIDE.occupe()) || q("[aria-modal=true]")) return !1;
    if (1 === peWd() && window.PELA) return "chasse" === (PELA.etat() || {}).etat;
    if (2 === peWd() && window.PECE) return "chasse" === (PECE.etat() || {}).etat;
    if (5 === peWd()) return "chasse" === ((window.PENU && PENU.etat()) || {}).etat;
    return "idle" === ((window.PETU && PETU()) || {}).st;
  }
  const image = (n) => `<img src="${PE_VUES[n]}" alt="" width="840" height="508" decoding="sync" draggable="false">`;
  const especes = (n) => {
    const L = PEF.filter((f) => !f.nw && M[n].f(f)),
      vu = peSn(),
      g = L.filter((f) => vu.includes(f.id)).length;
    return g ? T(1 === g ? "{g} espèce sur {n} déjà dans ton almanach" : "{g} espèces sur {n} déjà dans ton almanach", { g, n: L.length }) : T("{n} espèces à découvrir", { n: L.length });
  };
  function montrer(L) {
    const o = q("#peov");
    if (!o || !L.length) return;
    const n = L[0];
    o.innerHTML =
      1 === L.length
        ? `<div class="pemo w${n}" role="dialog" aria-modal="true" aria-labelledby="pemot">${image(n)}<div class="pemob"><small>Nouveau monde débloqué !</small><h2 id="pemot">${PE_MN[n - 1]}</h2><p>${M[n].s}</p><p class="pemon">${especes(n)}</p><button class="btn" data-a="peNmGo" data-v="${n}">Y aller</button><button class="btn alt" data-a="peNmX">Plus tard</button></div></div>`
        : `<div class="pemo pl" role="dialog" aria-modal="true" aria-labelledby="pemot"><div class="pemob"><h2 id="pemot">Nouveaux mondes débloqués !</h2>${L.map((n) => `<button class="pemol" data-a="peNmGo" data-v="${n}">${image(n)}<span><b>${PE_MN[n - 1]}</b><small>${M[n].s}</small></span></button>`).join("")}<button class="btn alt" data-a="peNmX">Plus tard</button></div></div>`;
    o.hidden = !1;
    ouverte = performance.now();
    L.forEach((n) => st.set(cle(n), 1));
    try {
      sfx(784, 0.3);
      setTimeout(() => sfx(1047, 0.4), 160);
      vib([20, 40, 30]);
    } catch (e) {}
  }
  const essaie = () => {
    if (!libre()) return !1;
    const L = attente();
    L.length && montrer(L);
    return !0;
  };
  window.PEMO = {
    /* avant d'ouvrir la Pêche : jusqu'à la v2147, on pouvait choisir les Fêtes avant leur ouverture, sans effet ; ce choix
       repart au Lac, sinon le joueur y arriverait le jour venu sans avoir vu la fenêtre */
    avant() {
      3 === st.get("pe:wd", 1) && !st.get(cle(3), 0) && !UNL() && st.set("pe:wd", 1);
    },
    /* tout de suite (carte fermée), sinon dès que l'écran de pêche est prêt et calme */
    annonce(suite) {
      if (suite) return void essaie();
      if (!attente().length) return;
      const g = q("#peg");
      let k = 12;
      const t = () => g.isConnected && !essaie() && --k && setTimeout(t, 400);
      setTimeout(t, 700);
    },
    montrer,
  };
  const fermer = () => {
    const o = q("#peov");
    if (!o || performance.now() - ouverte < 450) return !1;
    o.hidden = !0;
    o.innerHTML = "";
    return !0;
  };
  setTimeout(() => {
    act.peNmGo = (v) => {
      fermer() && act.peWdGo(v);
    };
    act.peNmX = () => {
      if (!fermer()) return;
      const b = q("#peg .pet b.pewt");
      b && b.classList.add("nw");
      msg("Pour y aller, touche le nom du monde, en haut.");
    };
  }, 0);
})();
