/* Discussions : un défi reçu est-il encore jouable ? (v2084, demandé : « on appuie souvent sur un ancien »)
   CVD.etat(f, x) pour un message x d'une discussion avec f :
     "ok"  jouable (bouton) · "att" partie pas encore lue (pas de bouton, quelques instants)
     "old" remplacé par un plus récent · "exp" trop vieux ou table fermée · "fin" partie finie, jeu retiré
   Durée de vie réelle de chaque jeu :
   - air hockey : la table de l'hôte ferme après 5 min sans invité (reseau.js), ou dès qu'il part ou commence : son
     profil (ah), déjà suivi, le dit tout de suite ;
   - HoHo : salon de 8 h après le dernier coup (unMine), ou fermé (UN.G et un, déjà suivis par unSync) ;
   - Motuiles, échecs, dames, billard : une seule partie par paire d'amis, sans limite de temps ; seule sa fin compte ;
   - salon par code (Carcaché, quiz…) : rm/<code>, l'hôte donne signe toutes les 10 min (salon public : 15 s).
   Lectures : air hockey et HoHo 0 ; tour par tour, billard et salon 1 par défi encore possible, à l'ouverture de la
   discussion (tour par tour : suivi gardé pour la session, comme en ouvrant le jeu ; billard et salon : relus au plus toutes les 2 min). */
(() => {
  const MIN = 6e4,
    H = 36e5,
    TABLE = 5.5 * MIN,
    TOUR = ["scrabble", "chess", "draughts"];
  const essai = (f, d) => {
    try {
      return f();
    } catch (e) {
      return d;
    }
  };
  const msgs = (f) => essai(() => cvMsgs(f), []);
  const code = (x) => (!x.k && (/Code\s*:\s*([A-Z0-9]{5})/.exec(x.x || "") || [])[1]) || "";
  const profil = (u) => (u === SO.uid ? st.get("soc:me", null) : SO.P[u]) || {};

  /* ---------- lectures : billard et salons (une fois, puis au plus toutes les 2 min) ---------- */
  /* première demande de chaque lecture : pendant 4 s au plus on attend la réponse (« un instant… ») au lieu de montrer un
     bouton peut-être mort */
  const DEM = {};
  const attend = (k, charge) => {
    if (charge && !DEM[k]) ((DEM[k] = Date.now()), [250, 700, 1500, 4100].forEach((d) => setTimeout(() => socRefresh(), d)));
    return !!DEM[k] && Date.now() - DEM[k] < 4e3;
  };
  const LU = {}; // clé -> { t: heure de lecture, v: undefined (pas lu) | null (rien) | document, e: erreur }
  function lire(k, col, id, propre) {
    const c = LU[k];
    if (c && Date.now() - c.t < 2 * MIN) return c;
    const n = (LU[k] = { t: Date.now(), v: c ? c.v : void 0 });
    (async () => {
      try {
        const d = await scrDb();
        if (!d) throw 0;
        const s = await d.collection(col).doc(id).get();
        n.v = s.exists ? propre(s.data()) : null;
      } catch (e) {
        n.e = 1;
      }
      socRefresh();
    })();
    return n;
  }

  /* partie au tour par tour : { lu, vit, joue } sans rien demander si charge est faux */
  function tour(g, f, charge) {
    return essai(
      () => {
        const S = "scrabble" === g ? SC : "chess" === g ? CH : DM;
        S.subs[f] || !charge || ("scrabble" === g ? scrWatch(f) : "chess" === g ? chWatch(f) : dmWatch(f));
        const e = S.G[f];
        return {
          lu: !!S.got[f],
          err: !!S.err[f],
          vit: !!e && !("scrabble" === g ? e.e : "chess" === g ? chRes(e) : dmRes(e)),
          joue: !!e && ("scrabble" === g ? +e.n > 1 : (e.mv || []).length > 1),
        };
      },
      { err: !0 },
    );
  }

  /* plus récent que x pour le même jeu ? Tour par tour et billard : une partie par paire, donc d'un côté ou de l'autre.
     Air hockey, HoHo, salon : une table par hôte, donc seulement du même joueur. */
  function remplace(f, x) {
    const c = code(x),
      paire = TOUR.includes(x.g) || "billard" === x.g;
    return msgs(f).some((y) => y.t > x.t && (c ? !!code(y) && !y.me === !x.me : "inv" === y.k && y.g === x.g && (paire || !y.me === !x.me)));
  }

  function etat(f, x, charge) {
    const now = Date.now(),
      age = now - x.t,
      c = code(x),
      hote = x.me ? SO.uid : f;
    if (!c && CVX[x.g]) return "fin";
    if (remplace(f, x)) return "old";
    if (c) {
      if (age > 6 * H) return "exp";
      const k = "rm:" + c,
        r = charge ? lire(k, "rm", c, (d) => essai(() => JSON.parse(d.j), null)) : LU[k];
      if (!r || void 0 === r.v) return (!r || !r.e) && attend(k, charge) ? "att" : age < H ? "ok" : "exp";
      if (!r.v || "x" === r.v.st) return "exp";
      const la = (r.v.p || []).some((p) => p.u === SO.uid);
      if ("w" !== r.v.st) return la && now - r.v.at < H ? "ok" : "exp";
      return now - Math.max(+r.v.at || 0, x.t) < 20 * MIN ? "ok" : "exp";
    }
    if ("airhockey" === x.g) {
      const a = profil(hote).ah;
      /* son profil a changé depuis l'invitation et ne montre plus cette table : elle est fermée */
      if (a && +a.t > x.t + 2e3 && (x.c ? a.g !== x.c : !a.g)) return "exp";
      return age < TABLE ? "ok" : "exp";
    }
    if ("hoho" === x.g) {
      const u = profil(hote).un,
        G = essai(() => u && u.g && UN.G[u.g], null);
      if (u && +u.t > x.t + 2e3 && !u.g) return "exp";
      if (G && (+G.at || 0) >= x.t - 5 * MIN) return "end" === G.st || "off" === G.st ? "fin" : now - G.at < 8 * H ? "ok" : "exp";
      return age < 8 * H ? "ok" : "exp";
    }
    if ("billard" === x.g) {
      const k = "bl:" + f,
        r = charge ? lire(k, "sc", [SO.uid, f].sort().join("_") + "_bl", (d) => biClean(d)) : LU[k];
      if (r && void 0 !== r.v) return r.v ? (r.v.over < 0 ? "ok" : "fin") : age < 2 * MIN ? "ok" : "fin";
      /* sans réponse (hors ligne) : le dernier défi garde son bouton, une partie longue ne doit pas le perdre */
      return !(r && r.e) && attend(k, charge) ? "att" : "ok";
    }
    const p = tour(x.g, f, charge);
    if (p.lu) return p.vit ? "ok" : age < 2 * MIN ? "ok" : "fin";
    return !p.err && attend(x.g + ":" + f, charge) ? "att" : "ok";
  }

  /* dernier défi reçu encore jouable (page Conversations) ; répondre par un message ne l'efface plus. Une partie au tour
     par tour déjà commencée n'est plus un défi à relever. */
  function recu(f, charge) {
    const M = msgs(f);
    for (let i = M.length - 1; i >= 0; i--) {
      const x = M[i];
      if (x.me || "inv" !== x.k || "ok" !== etat(f, x, charge)) continue;
      if (TOUR.includes(x.g) && tour(x.g, f).joue) continue;
      return x;
    }
    return null;
  }

  const MOT = { old: "remplacé", exp: "expiré", fin: "terminé", att: "un instant…" };
  /* un défi mort touché quand même (écran pas encore à jour) : on le dit, sans ouvrir le jeu */
  const dire = (f, e) => {
    shToast(T("old" === e ? "Un défi plus récent de {n} t’attend plus bas." : "fin" === e ? "Cette partie avec {n} est terminée." : "Ce défi de {n} n’est plus ouvert.", { n: cvNm(f) }));
    socRefresh();
  };
  const poser = () => {
    const go = act.cvGo;
    go &&
      !go.cvd &&
      ((act.cvGo = function (v) {
        const f = SO.cv,
          [g, c] = String(v || "").split(":"),
          L = msgs(f).filter((x) => !x.me && "inv" === x.k && x.g === g),
          x = (c && L.filter((y) => y.c === c).pop()) || L[L.length - 1],
          e = x && !CVX[g] ? etat(f, x, 1) : "ok";
        return "ok" === e || "att" === e ? go.apply(this, arguments) : dire(f, e);
      }),
      (act.cvGo.cvd = 1));
  };
  setTimeout(poser, 0);

  /* discussion ou liste ouverte : ce qui expire à l'heure perd son bouton sans rien toucher (aucune lecture ici, sauf
     salon ou billard affichés, au plus toutes les 2 min) */
  setInterval(() => {
    document.hidden || !socOn() || (!SO.cv && "cvs" !== SO.vw) || "zeni" === SO.cv || socRefresh();
  }, 1e4);
  window.CVD = { etat, recu, code, MOT, dire, TABLE };
})();
