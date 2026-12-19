(() => {
  /* Résumé de la semaine : notification « Ta semaine » le samedi (encore là dimanche et lundi si l'app n'a pas été ouverte).
     Nouveautés en langage joueur (NV, à tenir à jour à chaque version), poissons nourris (vt:nr) et bravos reçus (nw:br)
     du dimanche au samedi. Tout est local : 0 lecture Firestore. Toucher la notification ouvre le détail (qui). */
  // [date AAAA-MM-JJ, n = nouveau | c = changé | f = corrigé, emoji, texte] ; une date future sort toute seule ce jour-là.
  const NV = [
    ["2026-12-19", "n", "🧀", "Pêche : le Roi des fromages peut sortir d’un coffre comme les autres légendaires, et un coffre peut maintenant donner un poisson épique du monde où tu pêches à la place des 50 bulles."],
    ["2026-12-19", "c", "🫧", "Bien joué : la victoire s’ouvre dans une grande bulle par-dessus ton plateau, avec un bouton Salon pour revenir au salon du jeu, et une petite bulle de la couleur de la bouteille quand tu en gagnes une."],
    ["2026-12-19", "c", "🔍", "Regarde bien : les 12 premiers niveaux ont 4 objets ou différences, les Différences du début sont bien plus visibles (objet remplacé, couleur franche, plus de vert sur vert) et toucher un objet ne valide plus son voisin."],
    ["2026-12-19", "c", "🌴", "Regarde bien : le tapis de la bibliothèque suit la perspective, l’allée de la serre s’arrête avant la vitre, et les arbres de la serre et du jardin japonais touchent bien le sol."],
    ["2026-12-19", "n", "🔎", "Différences : de nouvelles sortes au fil des niveaux, fenêtres allumées ou éteintes, pois et rayures, une bûche ou une planche en moins, une porte qui manque, un panneau penché."],
    ["2026-12-19", "n", "🎱", "Billard en ligne : quand ton ami est à la table en même temps que toi, tu le vois viser en direct et son coup part tout de suite."],
    ["2026-12-19", "f", "🏒", "Air hockey : le jeu en ligne marche de nouveau, les boutons Créer un code, Entrer un code et Jouer répondent."],
    ["2026-12-19", "n", "🎉", "Déco de la semaine : quand tu la gagnes, un petit message te le dit à l’ouverture de Calmos, avec un bouton pour la voir."],
    ["2026-12-19", "c", "🔤", "Mot du jour : le classement Global montre tous les joueurs, et tes amis restent affichés à Aujourd’hui et Hier. En Privé, les résultats des amis sont cachés."],
    ["2026-12-19", "c", "🧩", "Motuiles, Échecs et Dames : une partie ouverte depuis Social ou « En cours » te ramène dans la ludothèque."],
    ["2026-12-19", "n", "🌍", "Calmos parle anglais : choisis English dans Réglages › Son et affichage (traduction encore en cours)."],
    ["2026-12-18", "c", "🗂️", "Page des jeux : deux onglets en haut, « Tes derniers jeux » et « En cours » pour retrouver tes parties avec tes amis."],
    ["2026-12-18", "c", "🃏", "Jeux de cartes : le bouton Skins s’affiche tout de suite avec le reste du salon."],
    ["2026-12-18", "c", "🧵", "Jeux de réflexion : le plateau est posé sur un feutre bleu bordé d’une fine ligne dorée, et le salon s’allège : plus de carte, de grands onglets soulignés d’or. Relie les points montre son logo, ou celui de ton skin, sous un ciel de constellations, et un nouveau skin Crépuscule coûte 50 bulles."],
    ["2026-12-17", "n", "🎨", "Relie les points : 3 skins à débloquer avec tes bulles (Néon doux, Aube pastel, Phares), qui changent le lobby et la grille."],
    ["2026-12-17", "c", "🔗", "Relie les points : les premiers niveaux montent en difficulté plus doucement."],
    ["2026-12-16", "n", "🔤", "Mot du jour tout neuf : tuiles de bois, clavier de galets, et les résultats de tes amis aujourd’hui et hier (avec un Bravo)."],
    ["2026-12-14", "n", "🍾", "Bouteilles à la mer : joue des niveaux, reçois des bouteilles et collectionne des cartes dans tes albums."],
    ["2026-12-14", "n", "🔁", "Échange tes cartes en double avec tes amis ou au Kiosque de Zeni."],
    ["2026-12-14", "c", "🔤", "Motuiles et Carcaché : chaque mot posé et chaque manche comptent comme un niveau joué."],
    ["2026-12-14", "f", "🃏", "Carcaché : les emojis des cartes ne sautent plus."],
    ["2026-12-15", "c", "🍉", "Fusion à gogo : un seul visage, les fruits arrêtent de tourner sans fin, bouton des contrôles à droite."],
    ["2026-12-15", "f", "🍉", "Fusion à gogo : plus de flash en lançant une partie."],
    ["2026-12-15", "n", "🏒", "Air hockey en ligne plus fluide, avec revanche et un code à partager."],
    ["2026-12-15", "c", "🎱", "Billard et air hockey : nouvel écran « En ligne avec un ami »."],
    ["2026-12-15", "f", "🕹️", "Plus de flash sombre en quittant la salle de jeux."],
    ["2026-12-15", "n", "🗓️", "Chaque samedi, le résumé de ta semaine dans les notifications."],
    ["2026-12-16", "c", "🕹️", "Page des jeux : tes 10 derniers jeux défilent en haut, avec une image du jeu. Touche-en un pour l’ouvrir, ▶ pour jouer tout de suite."],
    ["2026-12-16", "c", "🎨", "Tes derniers jeux ont de nouvelles images : l’illustration du jeu sur son décor."],
    ["2026-12-16", "c", "🔢", "Tes 6 derniers jeux montrent le niveau où tu es rendu."],
    ["2026-12-19", "n", "⚓", "Nouvelle collection de cartes : Le port des amis."],
    ["2026-12-19", "n", "🍲", "Pêche : nouveau monde Cuisine du géant, avec 100 poissons gourmands, les commandes de Zeni et de rares bulles de cuisson."],
    ["2026-12-19", "n", "❄️", "Déco de la semaine : la boule à neige de Zeni, à gagner ensemble au port des amis (350 niveaux)."],
    ["2026-12-19", "f", "🔍", "Regarde bien : chaque différence se voit vraiment, plus besoin d’indice pour finir un niveau."],
    ["2026-12-17", "n", "🔍", "Cherche et trouve devient Regarde bien : 12 mondes à explorer, un mode Différences, et Zeni pour te guider."],
    ["2026-12-26", "n", "🌊", "Nouvelle collection de cartes : Les gardiens de l’océan."],
    ["2026-12-26", "n", "🕛", "Déco de la semaine : l’horloge de minuit."],
    ["2027-01-02", "n", "💎", "Nouvelle collection de cartes : Les trésors des abysses."],
    ["2027-01-02", "n", "🪨", "Déco de la semaine : les galets 2027."],
    ["2027-01-09", "n", "🕹️", "Nouvelle collection de cartes : La salle d’arcade."],
    ["2027-01-09", "n", "⛄", "Déco de la semaine : le bonhomme d’écume."],
    ["2027-01-16", "n", "🐟", "Nouvelle collection de cartes : Les bébés de la Pouponnière."],
    ["2027-02-06", "n", "🐉", "Déco de la semaine : le dragon de corail, pour le Nouvel An chinois."],
  ];
  const TY = { n: "Nouveau", c: "Changé", f: "Corrigé" },
    J = 864e5,
    iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"),
    jl = (t) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / J),
    E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
    nom = (f) => {
      try {
        return cvNm(f);
      } catch (e) {
        return (window.SO && SO.P && SO.P[f] && SO.P[f].name) || "Un ami";
      }
    };
  // samedi le plus récent (aujourd'hui si on est samedi)
  const samedi = (s) => {
    // la semaine change le samedi à 10 h : avant 10 h, le samedi d'aujourd'hui n'est pas encore commencé
    const d = s ? new Date(s + "T12:00:00") : new Date(Date.now() - 36e6);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 1) % 7));
    return d;
  };
  function semaine(s) {
    const sa = samedi(s),
      di = new Date(sa.getTime() - 6 * J),
      a = iso(di),
      b = iso(sa),
      t0 = new Date(sa.getTime() - 7 * J).setHours(10, 0, 0, 0),
      t1 = new Date(sa).setHours(9, 59, 59, 999),
      j0 = jl(t0),
      j1 = jl(t1),
      nv = NV.filter((x) => x[0] >= a && x[0] <= b),
      grp = (m, ok) => {
        const g = {};
        Object.entries(m || {}).forEach(([k, v]) => {
          const i = k.indexOf("|"),
            f = k.slice(0, i);
          i > 0 && ok(k.slice(i + 1), v) && (g[f] = (g[f] || 0) + 1);
        });
        return Object.entries(g).sort((x, y) => y[1] - x[1]);
      };
    let nr = [],
      br = [];
    try {
      nr = grp(st.get("vt:nr", {}), (d) => +d >= j0 && +d <= j1);
      br = grp(st.get("nw:br", {}), (_, v) => v >= t0 && v <= t1);
    } catch (e) {}
    return { sa: b, nv, nr, br };
  }
  const pl = (n, s, p) => n + " " + (n > 1 ? p || s + "s" : s);
  window.semNotif = () => {
    const sa = samedi();
    if (Date.now() - sa.setHours(10, 0, 0, 0) > 3 * J) return null;
    const w = semaine(),
      nb = w.br.reduce((s, x) => s + x[1], 0),
      L = [];
    w.nv.length && L.push(pl(w.nv.length, "nouveauté"));
    w.nr.length && L.push(1 === w.nr.length ? nom(w.nr[0][0]) + " a nourri tes poissons" : w.nr.length + " amis ont nourri tes poissons");
    nb && L.push(pl(nb, "bravo"));
    return L.length ? { id: "sem:" + w.sa, x: L.join(" · "), v: w.sa } : null;
  };
  window.semOpen = (s) => {
    const w = semaine(s),
      o0 = document.getElementById("semo");
    o0 && o0.remove();
    const li = (L) => `<ul class="chgl">${L.join("")}</ul>`,
      gens = (L, f) => li(L.map(([u, n]) => `<li><i>${f}</i><div><b>${E(nom(u))}</b><span>${n > 1 ? n + " fois" : "1 fois"}</span></div></li>`)),
      d = new Date(w.sa + "T12:00:00"),
      dd = new Date(d.getTime() - 6 * J),
      fr = (x, o) => x.toLocaleDateString("fr-CA", o),
      h = [];
    w.nv.length &&
      h.push(
        `<h3 class="semh">Nouveautés et corrections</h3>` +
          li(w.nv.map(([, t, i, x]) => `<li><i>${i}</i><div><b class="semt ${t}">${TY[t]}</b><span>${E(x)}</span></div></li>`)),
      );
    w.nr.length && h.push(`<h3 class="semh">Ils ont nourri tes poissons</h3>` + gens(w.nr, "🐟"));
    w.br.length && h.push(`<h3 class="semh">Bravos reçus</h3>` + gens(w.br, "👏"));
    h.length || h.push(`<p class="note" style="margin:6px 0 14px">Une semaine tranquille. Rien de nouveau ici.</p>`);
    const o = document.createElement("div");
    o.className = "sfr";
    o.id = "semo";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.innerHTML = `<div class="glass sfc chgc"><h2>Ta semaine</h2><p class="chgd">du ${fr(dd, { day: "numeric", month: "long" })} au ${fr(d, { day: "numeric", month: "long" })}</p>${h.join("")}<button class="btn" data-a="semx">Merci !</button></div>`;
    o.addEventListener("click", (e) => {
      (e.target === o || e.target.closest("[data-a=semx]")) && o.remove();
    });
    document.body.appendChild(o);
  };
  const s = document.createElement("style");
  s.textContent = `.semh{margin:4px 0 8px;font-size:14px;opacity:.85}.chgc .semt{display:inline-block;font-size:11px;padding:1px 7px;border-radius:9px;margin-bottom:4px;background:rgba(127,224,176,.22)}.chgc .semt.c{background:rgba(120,180,255,.22)}.chgc .semt.f{background:rgba(255,200,120,.22)}`;
  document.head.appendChild(s);
  setTimeout(() => {
    act.semx = () => {
      const o = document.getElementById("semo");
      o && o.remove();
    };
  }, 500);
  /* Sur le téléphone (APK avec @capacitor/local-notifications) : notification locale le samedi à 10 h, nouveautés seulement (replanifiée à chaque ouverture ; aucune si la semaine n'en a pas)
     (réglage « Résumé du samedi » dans Notifications, clé sem de nt:p), qui ouvre semOpen quand on la touche. */
  const LN = () => {
    const C = window.Capacitor;
    return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.LocalNotifications;
  };
  async function tel() {
    const L = LN();
    if (!L) return;
    try {
      const p = Object.assign({ on: 1, sem: 1 }, st.get("nt:p", {}) || {}),
        on = !!(p.on && p.sem),
        q = await L.getPending(),
        la = (q.notifications || []).some((n) => 7001 === n.id);
      if (!on) return void (la && (await L.cancel({ notifications: [{ id: 7001 }] })));
      const pr = new Date();
      pr.setHours(10, 0, 0, 0);
      pr.setDate(pr.getDate() + ((6 - pr.getDay() + 7) % 7));
      pr.getTime() <= Date.now() && pr.setDate(pr.getDate() + 7);
      const n = semaine(iso(pr)).nv.length,
        cle = iso(pr) + ":" + n;
      if (!n) return void (la && (await L.cancel({ notifications: [{ id: 7001 }] })));
      if (la && cle === st.get("sem:pl", "")) return;
      let r = await L.checkPermissions();
      if ("granted" !== r.display && !st.get("sem:ask", 0)) {
        st.set("sem:ask", 1);
        r = await L.requestPermissions();
      }
      if ("granted" !== r.display) return;
      la && (await L.cancel({ notifications: [{ id: 7001 }] }));
      await L.schedule({
        notifications: [
          {
            id: 7001,
            title: "Les nouveautés de la semaine",
            body: pl(n, "nouveauté") + " dans Calmos cette semaine. Touche pour voir le résumé.",
            schedule: { at: pr, allowWhileIdle: !0 },
            extra: { k: "sem" },
          },
        ],
      });
      st.set("sem:pl", cle);
    } catch (e) {}
  }
  window.semTel = tel;
  setTimeout(() => {
    const L = LN();
    if (!L) return;
    try {
      L.addListener("localNotificationActionPerformed", (e) => {
        const x = e && e.notification && e.notification.extra;
        x && "sem" === x.k && setTimeout(() => window.semOpen && semOpen(), 600);
      });
    } catch (e) {}
    tel();
  }, 9000);
  window.SEM = { NV, semaine };
})();
