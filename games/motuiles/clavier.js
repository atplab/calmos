// Motuiles au clavier (ordinateur) : cliquer sur une case vide pose un curseur, puis on écrit le mot.
// Flèches : déplacer le curseur ; Espace ou un second clic : changer de sens ; Retour arrière : reprendre la dernière
// lettre ; Entrée : valider ; Échap : reprendre toutes les lettres. Le joker sert quand la lettre manque.
const scrClav = { i: -1, d: 1 }; // d : 1 = vers la droite, 0 = vers le bas
const scrClavPartie = () => {
  const e = "game" === SC.scr && $("#scbw") && scrMine();
  return e &&
    e.my !== undefined &&
    !e.S.e &&
    "swap" !== SC.mode &&
    !SC.busy &&
    !SC.jk &&
    !fenetreOuverte()
    ? e
    : null;
};
const fenetreOuverte = () =>
  !!document.querySelector("dialog[open],[aria-modal=true]:not([hidden])");
const scrClavN = (S) => Math.round(Math.sqrt(S.b.length));
const scrClavVide = (S, i) => "." === S.b[i] && !SC.pend.some((e) => e.i === i);
// Case suivante dans le sens du mot (pas = 1 ou -1), en sautant les lettres déjà posées ; -1 au bord.
function scrClavPas(S, i, pas, saute) {
  const n = scrClavN(S);
  for (;;) {
    const r = (i / n) | 0,
      c = i % n;
    if (scrClav.d ? c + pas < 0 || c + pas >= n : r + pas < 0 || r + pas >= n)
      return -1;
    i += scrClav.d ? pas : pas * n;
    if (!saute || scrClavVide(S, i)) return i;
  }
}
function scrClavPoser(L) {
  const e = scrClavPartie();
  if (!e) return;
  const S = e.S;
  if (scrClav.i < 0 && !SC.pend.length && !/[^.]/.test(S.b))
    ((scrClav.i = (S.b.length - 1) / 2), (scrClav.d = 1));
  if (scrClav.i < 0)
    return (
      (SC.m = "Clique d’abord sur la case où commence ton mot."),
      scrDraw()
    );
  if (!scrClavVide(S, scrClav.i)) {
    const j = scrClavPas(S, scrClav.i, 1, !0);
    if (j < 0) return;
    scrClav.i = j;
  }
  const pris = new Set(SC.pend.map((p) => p.k)),
    main = [...S.r[e.mi]];
  let k = main.findIndex((c, i) => c === L && !pris.has(i)),
    jo = !1;
  k < 0 &&
    ((k = main.findIndex((c, i) => "?" === c && !pris.has(i))), (jo = k >= 0));
  if (k < 0) return ((SC.m = "Tu n’as pas de " + L + "."), scrDraw());
  SC.pend.push({ i: scrClav.i, k, c: L, j: jo });
  ((SC.sel = -1), (SC.m = ""));
  const j = scrClavPas(S, scrClav.i, 1, !0);
  scrClav.i = j;
  sfx(520, 0.04);
  scrDraw();
}
// Clic sur une case sans lettre choisie : curseur (rappelé par act.scc).
function scrClavClic(i) {
  if (!Appareil.souris() || !scrClavPartie()) return !1;
  scrClav.i === i ? (scrClav.d ^= 1) : (scrClav.i = i);
  SC.m = "";
  scrDraw();
  return !0;
}
// Après chaque dessin du plateau.
function scrCurseur() {
  if (scrClav.i < 0) return;
  const e = scrClavPartie(),
    c =
      e && document.querySelector(`#scbw .scc[data-v="${scrClav.i}"]:not(.t)`);
  c ? c.classList.add("kc", scrClav.d ? "kd" : "kb") : (scrClav.i = -1);
}
if (Appareil.souris()) {
  const jeu = () => !!scrClavPartie();
  Input.sur(
    ["saisir", "effacer"],
    (a, i) => {
      const e = i.evt;
      if (
        !jeu() ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        /^(INPUT|TEXTAREA)$/.test((e.target || {}).nodeName)
      )
        return;
      if ("effacer" === a) {
        const p = SC.pend.pop();
        if (!p) return;
        e.preventDefault();
        return ((scrClav.i = p.i), (SC.m = ""), scrDraw());
      }
      const L = String(e.key || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase();
      /^[A-Z]$/.test(L) && (e.preventDefault(), scrClavPoser(L));
    },
    { sources: ["clavier"], actif: jeu },
  );
  Input.sur(
    ["bougerGauche", "bougerDroite", "monter", "descendre", "sauter"],
    (a, i) => {
      const e = scrClavPartie();
      if (
        !e ||
        scrClav.i < 0 ||
        (i.evt.target.closest && i.evt.target.closest("button,input"))
      )
        return;
      i.evt.preventDefault();
      if ("sauter" === a) scrClav.d ^= 1;
      else {
        const d = "monter" === a || "descendre" === a ? 0 : 1,
          sens = scrClav.d;
        scrClav.d = d;
        const j = scrClavPas(
          e.S,
          scrClav.i,
          "bougerGauche" === a || "monter" === a ? -1 : 1,
          !0,
        );
        j >= 0 ? (scrClav.i = j) : (scrClav.d = sens);
      }
      scrDraw();
    },
    { sources: ["clavier"], actif: () => jeu() && scrClav.i >= 0 },
  );
  Input.sur(
    ["valider"],
    (a, i) => {
      if (
        !jeu() ||
        !SC.pend.length ||
        (i.evt.target.closest && i.evt.target.closest("button"))
      )
        return;
      i.evt.preventDefault();
      const b = $('#scg [data-a="scOk"]');
      b && !b.disabled
        ? b.click()
        : ((SC.m = "Ce mot ne se place pas ici."), scrDraw());
    },
    { sources: ["clavier"], actif: () => jeu() && !!SC.pend.length },
  );
  Input.sur(
    ["annuler"],
    (a, i) => {
      if (!jeu() || (!SC.pend.length && scrClav.i < 0)) return;
      i.evt.preventDefault();
      scrClav.i = -1;
      act.scRe();
    },
    {
      sources: ["clavier"],
      actif: () => jeu() && (!!SC.pend.length || scrClav.i >= 0),
    },
  );
}
