/* « 100 Zeni ont dit » (jeu de sondage, 4e jeu du Quiz ; maquette validée le 30 déc. 2026, tableau A).
   En solo : 3 manches (points × 1, × 2, × 3), 3 bulles d'air par manche, puis la finale (5 questions, 150 points).
   Duel de clans : deux clans de 1 à 4 (vraies personnes et Zeni de zeni-ia.js) ; chacun répond à son tour ; à la 3e erreur,
   l'autre clan a une réponse pour voler les points. Aucun chrono.
   Une partie = un état S, en JSON. Seul ou contre des Zeni, il reste dans le téléphone. Avec des amis, tout passe par le salon
   commun (rm/<CODE>, jeu « cz ») : l'état passe par des liens directs entre les téléphones, et par cc/<CODE> (même document que
   Carcaché, mêmes règles) au début et pour qui n'a pas de lien : voir « Liens directs » plus bas. Les Zeni sont joués par l'hôte ; s'il ne dit
   plus rien, la personne suivante prend le relais. Quelqu'un qui quitte est remplacé par un Zeni ; s'il ferme l'app sans prévenir,
   les autres peuvent passer son tour après 40 s.
   Français seulement pour l'instant (dispo) : les questions n'existent pas en anglais. */
const CZ = (() => {
  const BUT = 150,
    AIR = 3,
    q1 = (s) => document.querySelector(s),
    CLANS = ["Lagon", "Corail"],
    dispo = () => Langue.code === "fr",
    copie = (x) => JSON.parse(JSON.stringify(x)),
    son = (f, d) => {
      try {
        sfx(f, d);
      } catch (e) {}
    };
  let G = null; // partie à l'écran : { S, uid, on: { ref, un, code } | null, note, dire, t, iv }

  /* ---------- questions ---------- */
  const tire = (cle, nb, total) => {
    const vus = st.get(cle, []),
      tous = sh([...Array(total).keys()]),
      L = tous.filter((i) => !vus.includes(i)).concat(vus.filter((i) => i < total).reverse()).slice(0, nb);
    st.set(cle, [...L, ...vus.filter((i) => !L.includes(i))].slice(0, Math.floor(total * 0.8)));
    return L;
  };
  const Q = (S) => CZD.m[S.qs[S.m]] || CZD.m[0];
  const QF = (S) => CZD.f[S.f.ids[S.f.i]];

  /* ---------- règles (sans écran) ---------- */
  const neuve = (o) =>
    Object.assign({ k: "cz", v: 1, id: Math.random().toString(36).slice(2, 10), n: 0, ph: "m", qs: tire("cz:vu", 3, CZD.m.length), m: 0, vu: [], ga: 0, ra: 0, fin: 0, der: null, dits: [], tr: {} }, o);
  const auTableau = (S) => S.m % 2;
  const clanActif = (S) => (S.vol ? 1 - auTableau(S) : auTableau(S));
  const parleur = (S) => {
    const c = S.c[clanActif(S)],
      h = c.filter((p) => !p.b);
    return S.vol ? (h.length ? h[S.m % h.length] : c[0]) : c[S.j[clanActif(S)] % c.length];
  };
  const clore = (S, clan) => {
    S.fin = 1;
    S.gain = S.ga * (S.m + 1);
    if (S.c) {
      S.gagne = clan;
      S.sc[clan] += S.gain;
    } else S.pts += S.gain;
  };
  /* la réponse k (ou -1) de p, écrite txt */
  const avance = (S0, k, txt, p) => {
    const S = copie(S0),
      R = Q(S).r,
      ok = k >= 0,
      a = S.c ? clanActif(S) : 0;
    S.der = { n: p.n, u: p.u, t: ok ? R[k][0] : String(txt).trim().slice(0, 40), ok: ok ? 1 : 0, p: ok ? R[k][1] : 0, k, vol: S.vol ? 1 : 0 };
    if (ok) {
      S.vu.push(k);
      S.ga += R[k][1];
      const cle = p.u || p.n;
      S.tr[cle] = (S.tr[cle] || 0) + 1;
    } else S.dits.push(S.der.t);
    if (S.vol) return (clore(S, ok ? a : 1 - a), S);
    S.c && S.j[a]++;
    if (ok) S.vu.length >= R.length && clore(S, a);
    else if (++S.ra >= AIR) S.c ? ((S.vol = 1), (S.volP = S.ga)) : clore(S);
    return S;
  };
  const passe = (S0) => {
    const S = copie(S0),
      a = clanActif(S);
    S.der = { n: parleur(S).n, passe: 1 };
    S.vol ? clore(S, 1 - a) : S.j[a]++;
    return S;
  };
  const suite = (S0) => {
    const S = copie(S0);
    Object.assign(S, { der: null, dits: [], vu: [], ga: 0, ra: 0, fin: 0, vol: 0 });
    if (S.m < 2) S.m++;
    else if (S.c) S.ph = "podium";
    else ((S.ph = "f"), (S.f = { ids: tire("cz:vf", 5, CZD.f.length), i: 0, rep: [], mo: 0 }));
    return S;
  };
  /* ce que dit un Zeni, selon son intelligence */
  const imagine = (S, p) => {
    const X = Q(S),
      reste = X.r.map((_, i) => i).filter((i) => !S.vu.includes(i)),
      hasard = (a) => a[Math.floor(Math.random() * a.length)],
      neuf = (a) => a.filter((x) => !S.dits.includes(x));
    if (Math.random() < [0.15, 0.55, 0.88][p.q]) return X.r[p.q === 2 ? reste[0] : hasard(reste)][0];
    const a = neuf(p.q ? X.p : X.l),
      b = neuf(p.q ? X.l : X.p);
    return hasard(a.length ? a : b.length ? b : X.l);
  };

  /* ---------- clans (préparation, seul ou dans un salon) ---------- */
  const clansDe = (r) => {
    const k = (r.o && r.o.k) || {},
      zs = AVB.zenisDe(r.p),
      tous = r.p.map((p, i) => ({ cle: p.u, u: p.u, n: String(p.n || "").slice(0, 16), z: zs[i], b: 0 })).concat(ZIA.duSalon(r).map((z) => Object.assign({ cle: "z" + z.i }, z))),
      c = [[], []],
      libres = [];
    tous.forEach((p) => {
      const x = k[p.cle];
      (x === 0 || x === 1) && c[x].length < 4 ? c[x].push(p) : libres.push(p);
    });
    libres.forEach((p) => c[c[1].length < c[0].length ? 1 : 0].push(p));
    [0, 1].forEach((x) => !c[x].length && c[1 - x].length > 1 && c[x].push(c[1 - x].pop()));
    return c;
  };
  /* change de clan, en prenant la place d'un Zeni (ou de quelqu'un, si ce clan est plein) */
  const changer = (r, cle) => {
    const c = clansDe(r),
      a = c[0].some((p) => p.cle === cle) ? 0 : 1,
      i = c[a].findIndex((p) => p.cle === cle),
      B = c[1 - a];
    if (i < 0) return;
    let j = B.findIndex((p) => p.b);
    if (j < 0 && (B.length > 3 || c[a].length < 2)) j = 0;
    if (j < 0) B.push(c[a].splice(i, 1)[0]);
    else [c[a][i], B[j]] = [B[j], c[a][i]];
    r.o.k = {};
    c.forEach((l, x) => l.forEach((p) => (r.o.k[p.cle] = x)));
  };
  /* les deux cartes de clan ; pre = « cz » (seul) ou « rm » (salon), hote = peut ajouter des Zeni et déplacer tout le monde */
  const cartes = (r, moi, hote, pre) => {
    const c = clansDe(r),
      place = r.p.length + ZIA.duSalon(r).length < ZIA.JEUX.cz;
    return `<div class="cz-cartes">${[0, 1]
      .map(
        (k) =>
          `<section class="cz-carte c${k}"><h2>${T("Clan " + CLANS[k])}</h2><ul>${c[k]
            .map((p) => {
              const nom = `<b translate="no">${esc(p.u === moi ? T("Toi") : p.n)}${p.u && p.u === r.h && pre === "rm" ? " 👑" : ""}</b>`;
              if (p.b) return `<li>${AVB.zeni(p.z)}${ZIA.insigne(p.q)}${nom}${hote ? `<button class="ote" data-a="${pre}Zm" data-v="${p.i}" aria-label="${T("Retirer {n}", { n: p.n })}">✕</button>` : ""}</li>`;
              return p.u === moi || hote ? `<li><button class="qui" data-a="${pre}Kl" data-v="${esc(p.cle)}" aria-label="${esc(p.n)} : ${T("changer de clan")}">${AVB.zeni(p.z)}${nom}</button></li>` : `<li>${AVB.zeni(p.z)}${nom}</li>`;
            })
            .join("")}${hote && place && c[k].length < 4 ? `<li><button class="plus" data-a="${pre}Zp" data-v="${k}"><i aria-hidden="true">+</i>Zeni</button></li>` : ""}</ul></section>`,
      )
      .join("")}</div>`;
  };
  /* préparation gardée dans le téléphone */
  const prep = () => {
    const o = st.get("cz:duo", null) || { b: [0, 1, 2], q: 1, k: { moi: 0, z0: 0, z1: 1, z2: 1 } };
    return { g: "cz", h: "moi", p: [{ u: "moi", n: T("Toi"), z: ZJ.pid() }], o: { b: o.b || [], q: o.q, k: o.k || {} } };
  };
  /* mêmes clans dans un salon qu'on vient d'ouvrir depuis cet écran */
  let transfert = 0;
  const pourSalon = (uid) => {
    if (!transfert) return { b: [], k: {}, q: 1 };
    transfert = 0;
    const o = prep().o,
      k = Object.assign({}, o.k);
    if ("moi" in k) ((k[uid] = k.moi), delete k.moi);
    return { b: o.b, q: o.q, k };
  };

  /* ---------- écran ---------- */
  const TITRE = () => "100 Zeni ont dit";
  function ecran(html, o) {
    const nb = $("#nav");
    ((cur = o.cur || "cz"), (playing = !1), (snap = null), nv("games"));
    nb && (nb.hidden = !0);
    try {
      theme("quiz");
    } catch (e) {}
    app.innerHTML = `<div class="top stk">${o.retour || `<button class="back" data-a="czQuit">‹ ${T("Quitter")}</button>`}<span class="tl">${o.titre}</span><div class="chip">${o.puce}</div></div><section class="glass play pg-quiz" aria-label="${TITRE()}"></section>`;
    const p = QZP.monte(q1(".play.pg-quiz"), null, html);
    p.classList.add("cz");
    o.cl && p.classList.add(o.cl);
    window.scrollTo(0, 0);
    return p;
  }
  const BU = () => "🫧 " + FLX();
  const mini = (e) => QZP.bulle(e, "", !(G && G.on));
  let reac = 0;
  const foule = (ok) => {
    clearTimeout(reac);
    QZP.suivant();
    void (q1(".qzp .foule") || document.body).offsetWidth;
    QZP.reponse(ok);
    reac = setTimeout(() => q1(".qzp.cz") && QZP.suivant(), 3400);
    const mu = "object" == typeof qzMu && qzMu.rep(ok);
    if (ok) (mu || [523, 659, 784].forEach((e, t) => setTimeout(() => sfx(e, 0.5), 130 * t)), vib([20, 40, 20]));
    else (mu || son(262, 0.35), vib(40));
  };

  /* accueil du jeu, dans le Quiz */
  function onglet() {
    arreter();
    st.set("qz:mode", "");
    const P = st.get("cz:p", null),
      best = st.get("cz:best", 0);
    ecran(
      `${qzModes("z")}<div class="cz-pose"><div class="qzl-mini cz-tete">${mini("ask")}</div><div class="cz-dit"><b>J’ai posé la question à 100 Zeni. Devine ce qu’ils ont dit !</b></div></div>
<section class="cz-demo" aria-label="Exemple"><h1>100 Zeni ont dit</h1><p>« Nomme quelque chose de froid. »</p><ol><li>La glace <b>29</b></li><li class="va">La neige <b>24</b><i>2</i></li><li><i>3</i></li></ol></section>
<div class="cz-choix"><button data-a="czSolo"><div>${AVB.zeni(ZJ.pid())}</div>${P ? "Reprendre" : "En solo"}<small>${P ? (P.ph === "f" ? "Tu es à la finale" : `Manche ${P.m + 1} sur 3`) : best ? `Ton record : ${best} points` : "3 manches, puis la finale"}</small></button><button data-a="czDuel"><div>${ZIA.L.slice(0, 4).map((z) => AVB.zeni(z[1])).join("")}</div>Duel de clans<small>Avec des amis ou des Zeni</small></button></div>`,
      { cur: "quiz", retour: bk("home"), titre: T("Quiz"), puce: BU(), cl: "cz-acc" },
    );
  }
  function duel() {
    arreter();
    const r = prep(),
      n = ZIA.duSalon(r).length;
    ecran(
      `${cartes(r, "moi", 1, "cz")}<p class="cz-aide">${n ? `Toi et ${n} Zeni. Touche-toi pour changer de clan.` : "Ajoute un Zeni, ou invite des amis."}</p>${n ? ZIA.reglage(r.o, "czIq", 1) : ""}<div class="cz-bts"><button class="qzl-b2" data-a="czInv">Inviter des amis</button><button class="re x-sv x-sv0 qzl-go" data-a="czGo"${n ? "" : " disabled"}><span>Jouer</span>${QZP.chev}</button></div><button class="cz-lien" data-a="rmCode">J’ai le code d’un ami</button>`,
      { retour: `<button class="back" data-a="czAcc">‹ ${T("Retour")}</button>`, titre: "Duel de clans", puce: BU(), cl: "cz-prep" },
    );
  }

  const moi = () => ({ u: G.uid, n: G.on ? (G.S.c.flat().find((p) => p.u === G.uid) || {}).n || "" : T("Toi") });
  const aMoi = (S) => !S.c || parleur(S).u === G.uid;
  const nomDe = (p) => (p.u && p.u === G.uid ? "Toi" : p.n);
  /* ce que Zeni annonce : [phrase, "bon" | "non" | "", tête] */
  const annonce = (S) => {
    const d = S.der,
      q = d && S.c ? (d.u && d.u === G.uid ? "Toi" : d.n) + " : " : "";
    if (G.note) return G.note;
    if (!d) return [S.c ? `Manche ${S.m + 1} sur 3${S.m ? `, points × ${S.m + 1}` : ""}. Le clan ${CLANS[auTableau(S)]} commence.` : "100 Zeni ont répondu. Devine leurs réponses !", "", "ask"];
    if (d.passe) return [`Le tour de ${d.n} est passé.`, "", "ask"];
    if (d.vol) return d.ok ? [`${q}« ${d.t} ». Points volés par le clan ${CLANS[S.gagne]} !`, "bon", "ok"] : [`${q}« ${d.t} ». Vol raté !`, "non", "no"];
    if (S.vol) return [`${q}« ${d.t} », non. Plus d’air ! Le clan ${CLANS[clanActif(S)]} peut voler ${S.ga} points.`, "non", "no"];
    if (S.fin) return d.ok ? ["Tableau complet !", "bon", "ok"] : [`« ${d.t} », non. Plus d’air ! Voici les autres réponses.`, "non", "no"];
    return d.ok ? [!S.c && d.k === 0 ? "La réponse numéro 1 !" : `${q || "Oui ! "}« ${d.t} », ${d.p} Zeni l’ont dit.`, "bon", "ok"] : [`${q}« ${d.t} » n’est pas au tableau.`, "non", "no"];
  };
  const saisie = () =>
    `<form class="cz-form" data-cz="1"><input id="czrep" aria-label="Ta réponse" placeholder="Ta réponse" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" maxlength="40"><button class="re x-sv x-sv0">OK</button></form>`;
  const tete = (A) => {
    q1(".cz-tete").innerHTML = mini(A[2]);
    const m = q1(".cz-dit span");
    m.textContent = A[0];
    m.className = A[1];
  };
  function dessinerManche(neuf) {
    const S = G.S,
      cle = S.id + S.m;
    if (G.vue !== cle || !q1(".qzp.cz .cz-tab")) {
      G.vue = cle;
      ecran(`${S.c ? '<div class="cz-clans"></div>' : ""}<div class="cz-pose"><div class="qzl-mini cz-tete"></div><div class="cz-dit"><b>${Q(S).q}</b><span role="status"></span></div></div><div class="cz-tab"></div><div class="cz-bas"></div>`, {
        titre: `Manche ${S.m + 1} / 3${S.m ? ` · × ${S.m + 1}` : ""}`,
        puce: "",
      });
    }
    tete(annonce(S));
    const chip = q1("#app .top .chip");
    chip && (chip.innerHTML = S.c ? BU() : `<span class="avb-et" aria-hidden="true">★</span> ${S.pts}`);
    if (S.c)
      q1(".cz-clans").innerHTML = [0, 1]
        .map((k) => {
          const a = !S.fin && clanActif(S) === k;
          return `<div class="c${k}${a ? " joue" : ""}">${S.c[k].map((p) => `<span class="${a && parleur(S) === p ? "parle" : ""}">${AVB.zeni(p.z)}</span>`).join("")}<strong aria-label="Clan ${CLANS[k]}, points">${S.sc[k]}</strong></div>`;
        })
        .join("");
    q1(".cz-tab").innerHTML = Q(S)
      .r.map((r, i) => {
        const v = S.vu.includes(i),
          m = !v && S.fin;
        return `<div class="cz-t${v || m ? " vu" : ""}${m ? " rate" : ""}${i === neuf || (m && neuf != null) ? " neuf" : ""}"${m ? ` style="animation-delay:${i * 0.12}s"` : ""}>${v || m ? `<span>${r[0]}</span><b>${r[1]}</b>` : `<i aria-label="Réponse ${i + 1}, cachée">${i + 1}</i>`}</div>`;
      })
      .join("");
    const bas = q1(".cz-bas"),
      p = S.c && parleur(S),
      air = S.vol ? "Une seule réponse pour voler !" : [0, 1, 2].map((i) => `<u class="${i < S.ra ? "x" : ""}"></u>`).join("") + `<span>${AIR - S.ra} essai${AIR - S.ra > 1 ? "s" : ""}</span>`;
    if (S.fin) {
      const t = S.c ? `Clan ${CLANS[S.gagne]} : +${S.gain}` : `+${S.gain} points`,
        d = S.m ? `${S.ga} × ${S.m + 1}` : `${S.vu.length} réponse${S.vu.length > 1 ? "s" : ""} sur 6`;
      bas.innerHTML = `<div class="cz-bilan"><b>${t}<small>${d}</small></b><button class="re x-sv x-sv0" data-a="czSuite"><span>${S.m < 2 ? "Manche suivante" : S.c ? "Résultat" : "La finale"}</span>${QZP.chev}</button></div>`;
    } else if (!S.c || aMoi(S)) {
      /* on ne redessine pas le champ pendant une manche : le clavier du téléphone reste ouvert */
      if (!q1("#czrep")) bas.innerHTML = `<div class="cz-infos"><span class="cz-air"></span></div>${saisie()}`;
      q1(".cz-air").innerHTML = air;
      if (S.c) q1("#czrep").placeholder = S.vol ? "À toi de voler !" : "À toi ! Ta réponse";
    } else {
      const a = document.activeElement;
      a && a.id === "czrep" && a.blur();
      bas.innerHTML = `<div class="cz-infos"><span class="cz-air">${air}</span><span>Clan ${CLANS[clanActif(S)]}</span></div><div class="cz-attend">${AVB.zeni(p.z)}${G.dire ? `<em>${esc(G.dire)} !</em>` : `<span translate="no">${esc(p.n)}</span> ${S.vol ? "veut voler…" : p.b ? "réfléchit…" : "écrit sa réponse…"}`}</div>${G.lent ? `<button class="cz-lien" data-a="czPasse">Passer le tour de ${esc(p.n)}</button>` : ""}`;
    }
  }
  const totalF = (S) => S.f.rep.reduce((s, r) => s + r[1], 0);
  function dessinerFinale() {
    const S = G.S,
      f = S.f,
      fini = f.i >= 5;
    if (G.vue !== S.id + "f" || !q1(".qzp.cz .cz-f5")) {
      G.vue = S.id + "f";
      ecran(`<div class="cz-pose"><div class="qzl-mini cz-tete"></div><div class="cz-dit"><b></b><span role="status"></span></div></div><div class="cz-f5"></div><div class="cz-bas"></div>`, { titre: "Finale", puce: "" });
    }
    q1("#app .top .chip").innerHTML = `<span class="avb-et" aria-hidden="true">★</span> ${S.pts + (f.mo >= 5 ? totalF(S) : 0)}`;
    q1(".cz-dit b").textContent = fini ? "Voyons ce que les 100 Zeni ont dit…" : QF(S).q;
    const d = f.mo && f.rep[f.mo - 1];
    tete(fini ? (d ? [d[1] ? `« ${d[0]} » : ${d[1]} Zeni sur 100.` : `« ${d[0]} » : aucun Zeni.`, d[1] ? "bon" : "non", f.mo >= 5 || d[1] ? "ok" : "no"] : ["", "", "ask"]) : [`Question ${f.i + 1} sur 5. Une seule réponse, vise ${BUT} points.`, "", "ask"]);
    q1(".cz-f5").innerHTML = [0, 1, 2, 3, 4].map((i) => `<div class="${i === f.i ? "ici" : ""}"><span>${f.rep[i] ? esc(f.rep[i][0]) : ""}</span><em>${f.rep[i] && i < f.mo ? f.rep[i][1] : ""}</em></div>`).join("") + `<div class="t">Total <em>${f.rep.slice(0, f.mo).reduce((s, r) => s + r[1], 0)}</em></div>`;
    const bas = q1(".cz-bas");
    if (!fini) q1("#czrep") || (bas.innerHTML = saisie());
    else bas.innerHTML = f.mo >= 5 ? `<div class="cz-bilan"><b>${totalF(S)} / ${BUT}<small>${totalF(S) >= BUT ? "Finale réussie !" : "Belle finale !"}</small></b><button class="re x-sv x-sv0" data-a="czSuite"><span>Terminer</span>${QZP.chev}</button></div>` : "";
  }
  const grande = (html, arc, o) => ecran(`${QZP.bulle("ok", arc, !(G && G.on)).replace("x-bulle", "x-bulle cz-gb")}${html}`, o);
  function dessinerFin() {
    const S = G.S,
      t = totalF(S),
      ok = t >= BUT,
      tr = S.tr[G.uid] || 0,
      b = tr + (ok ? 10 : 0);
    G.vue = S.id + "fin";
    grande(
      `<section class="cz-pan"><span class="gros">${S.pts} points</span>${G.record ? "<b>Nouveau record !</b>" : ""}<p>${ok ? `Finale réussie : ${t} points sur ${BUT}.` : `Finale : ${t} points sur ${BUT}.`}<br>${tr} réponse${tr > 1 ? "s" : ""} trouvée${tr > 1 ? "s" : ""} · +${b} 🫧</p></section><div class="cz-bts"><button class="qzl-b2" data-a="czAcc">Retour</button><button class="re x-sv x-sv0 qzl-go" data-a="czSolo"><span>Rejouer</span>${QZP.chev}</button></div>`,
      ok ? "BULLE D’OR !" : "BIEN JOUÉ !",
      { titre: "Partie finie", puce: BU() },
    );
  }
  function dessinerPodium() {
    const S = G.S,
      g = S.sc[0] === S.sc[1] ? -1 : S.sc[0] > S.sc[1] ? 0 : 1,
      mien = S.c[0].some((p) => p.u === G.uid) ? 0 : 1,
      tr = S.tr[G.uid] || 0;
    G.vue = S.id + "podium";
    grande(
      `<div class="cz-cartes fin">${[0, 1].map((k) => `<section class="cz-carte c${k}"><h2>Clan ${CLANS[k]}</h2><ul>${S.c[k].map((p) => `<li>${AVB.zeni(p.z, k === g ? "jo" : "")}<b translate="no">${esc(nomDe(p))}</b></li>`).join("")}</ul><span class="gros">${S.sc[k]}</span></section>`).join("")}</div><p class="cz-aide">${g < 0 ? "Égalité !" : g === mien ? "Ton clan gagne !" : "Belle partie !"} +${tr + (G.prime || 0)} 🫧</p><div class="cz-bts">${
        G.on
          ? `<button class="qzl-b2" data-a="czSort">Quitter le salon</button>${G.on.hote ? `<button class="re x-sv x-sv0 qzl-go" data-a="rmBack"><span>Au salon</span>${QZP.chev}</button>` : ""}`
          : `<button class="qzl-b2" data-a="czDuel">Les clans</button><button class="re x-sv x-sv0 qzl-go" data-a="czGo"><span>Revanche</span>${QZP.chev}</button>`
      }</div>${G.on && !G.on.hote ? '<p class="cz-aide">L’hôte peut relancer une partie ou changer de jeu. Reste ici !</p>' : ""}`,
      g < 0 ? "ÉGALITÉ !" : `CLAN ${CLANS[g].toUpperCase()} !`,
      { titre: "Duel de clans", puce: BU() },
    );
  }
  function dessiner(neuf) {
    if (!G || !G.S) return;
    ({ m: dessinerManche, f: dessinerFinale, fin: dessinerFin, podium: dessinerPodium })[G.S.ph](neuf);
    caler();
  }

  /* Clavier ouvert : la question, le tableau, le champ et OK tiennent toujours au-dessus (CLAV, shared/ui/clavier-ecran.js).
     La scène prend exactement la hauteur visible ; le tableau rapetisse, puis Zeni (clv2) ; sur un très petit écran, Zeni et la
     barre du haut se cachent (clv3). */
  function caler() {
    const p = q1(".qzp.cz"),
      f = p && p.querySelector(".cz-form"),
      d = p && p.querySelector(".qzp-dyn");
    if (!d) return;
    const C = p.classList,
      haut = q1("#app .top"),
      cache = (o) => haut && haut.classList.toggle("cz-cache", o),
      place = () => Math.max(150, Math.round(CLAV.bas() - d.getBoundingClientRect().top - 8)) + "px";
    if (!f || !CLAV.ouvert() || !f.contains(document.activeElement)) {
      if (C.contains("clv")) (C.remove("clv", "clv2", "clv3"), cache(!1), (d.style.height = ""));
      return;
    }
    C.contains("clv") || (C.add("clv"), window.scrollTo(0, 0));
    if (d.style.height === place() && d.dataset.v === G.vue + f.offsetTop) return;
    C.remove("clv2", "clv3");
    cache(!1);
    d.style.height = place();
    const T = p.querySelector(".cz-tab, .cz-f5"),
      serre = () => T.clientHeight / (T.matches(".cz-tab") ? 3 : 5) < (T.matches(".cz-tab") ? 46 : 30);
    serre() && (C.add("clv2"), T.clientHeight / (T.matches(".cz-tab") ? 3 : 5) < 36 && (C.add("clv3"), cache(!0), (d.style.height = place())));
    d.dataset.v = G.vue + f.offsetTop;
  }
  ["resize", "scroll"].forEach((k) => window.visualViewport && visualViewport.addEventListener(k, caler));
  addEventListener("resize", caler);
  document.addEventListener("focusin", (e) => e.target.id === "czrep" && caler());
  document.addEventListener("focusout", (e) => e.target.id === "czrep" && setTimeout(caler, 60));
  /* toucher OK ne ferme pas le clavier : le champ garde la main */
  document.addEventListener("mousedown", (e) => e.target.closest && e.target.closest(".cz-form button") && e.preventDefault());

  /* ---------- déroulement ---------- */
  const verse = (n) => n > 0 && ((fl += n), st.set("fl", fl), styGain(n));
  const paye = (id) => {
    const L = st.get("cz:paye", []);
    if (L.includes(id)) return !1;
    st.set("cz:paye", [...L, id].slice(-30));
    return !0;
  };
  /* nouvel état, d'ici ou d'un autre téléphone : bulles, sons, écran */
  function recevoir(S, silence) {
    const A = G.S,
      meme = A && A.id === S.id;
    G.S = S;
    G.t = Date.now();
    ((G.note = null), (G.dire = ""), (G.lent = 0));
    const d = S.der,
      bouge = meme && d && (S.ph !== A.ph || S.n !== A.n) && S.ph === "m" && !silence;
    if (bouge && !d.passe) {
      d.ok && (!S.c || d.u === G.uid) && verse(1);
      foule(!!d.ok);
    } else if (meme && (S.m !== A.m || S.ph !== A.ph)) QZP.suivant();
    if (S.ph === "podium" && !(meme && A.ph === "podium")) {
      const mien = S.c[0].some((p) => p.u === G.uid) ? 0 : 1,
        gens = S.c.flat().filter((p) => !p.b).length;
      G.prime = S.sc[mien] > S.sc[1 - mien] ? (gens > 1 ? 10 : 3) : 0;
      paye(S.id) ? verse(G.prime) : (G.prime = 0);
    }
    dessiner(bouge && d.ok ? d.k : bouge && S.fin ? -1 : null);
    if (S.ph === "podium" || S.ph === "fin") foule(!0);
  }
  /* joue un coup : écrit l'état (salon) ou le garde (solo) */
  function commettre(S) {
    S.n = G.S.n + 1;
    if (G.on) {
      S.at = Date.now();
      G.on.mien = S.n;
      diffuser(S);
    } else if (!S.c) st.set("cz:p", S.ph === "fin" ? null : S);
    recevoir(S);
  }
  function repondre(txt) {
    const S = G && G.S;
    if (!S || !String(txt).trim()) return;
    if (S.ph === "f") {
      if (S.f.i >= 5) return;
      const N = copie(S),
        R = QF(S).r,
        k = CZM.cherche(txt, R);
      N.f.rep.push(k >= 0 ? [R[k][0], R[k][1]] : [txt.trim().slice(0, 40), 0]);
      if (++N.f.i >= 5) document.activeElement && document.activeElement.blur();
      G.t = Date.now();
      return commettre(N);
    }
    if (S.ph !== "m" || S.fin || !aMoi(S)) return;
    const X = Q(S),
      k = CZM.cherche(txt, X.r, X.p.concat(X.l));
    if (k === -2) return;
    if (S.vu.includes(k)) {
      G.note = [`« ${X.r[k][0]} », c’est déjà trouvé. Ça ne coûte rien.`, "", "ask"];
      return dessiner(null);
    }
    const N = avance(S, k, txt, moi());
    N.fin && document.activeElement && document.activeElement.blur();
    commettre(N);
  }
  /* qui fait parler les Zeni : la première vraie personne ; les suivantes prennent le relais si rien ne bouge */
  const conduit = (S, dt) => {
    if (!G.on) return !0;
    const L = S.c.flat().filter((p) => !p.b).map((p) => p.u).sort((a, b) => (b === G.on.hu) - (a === G.on.hu)), // l'hôte d'abord : ses coups vont droit à tous
      i = L.indexOf(G.uid);
    return i >= 0 && dt > i * 7000;
  };
  function tic() {
    if (!G || !G.S) return;
    if (!q1(".qzp.cz")) return arreter(); // un autre écran a pris la place
    caler();
    G.on && veiller();
    const S = G.S,
      dt = Date.now() - G.t;
    if (S.ph === "f" && S.f.i >= 5 && S.f.mo < 5 && dt > 1100) {
      const N = copie(S);
      N.f.mo++;
      commettre(N);
      return void (N.f.mo >= 5 && totalF(N) >= BUT && foule(!0));
    }
    if (S.ph !== "m" || S.fin || !S.c) return;
    const p = parleur(S);
    if (p.b && conduit(S, dt)) {
      const e = S.der ? 1900 : 3200; // le temps de lire la question, ou la réponse d'avant
      if (!G.dire && dt > e) ((G.dire = imagine(S, p)), dessiner(null));
      else if (G.dire && dt > e + 1500) {
        const X = Q(S);
        commettre(avance(S, CZM.cherche(G.dire, X.r, X.p.concat(X.l)), G.dire, p));
      }
    } else if (!p.b && p.u !== G.uid && dt > 40000 && !G.lent) ((G.lent = 1), dessiner(null));
  }
  function arreter() {
    if (!G) return;
    clearInterval(G.iv);
    const o = G.on;
    G = null;
    o && fermerLiens(o);
  }
  const lancer = (S, uid) => {
    arreter();
    G = { S: null, uid, on: null, t: Date.now(), iv: setInterval(tic, 250) };
    "object" == typeof qzMu && (qzMu.lv = 0);
    recevoir(S);
  };

  /* ---------- avec des amis (salon commun) ---------- */
  /* l'hôte prépare la partie avant de lancer (rmStart, games/carcache/jeu.js) */
  const pourAmis = (r) => ({ j: JSON.stringify(neuve({ id: r.o.id, c: clansDe(r).map((l) => l.map(({ u, n, z, b, q }) => (b ? { u: "", n, z, b: 1, q } : { u, n, z, b: 0 }))), sc: [0, 0], j: [0, 0], vol: 0, at: Date.now() })) });
  /* Liens directs (AHNET, games/air-hockey/reseau.js, comme « À vos bulles ! »), pour épargner Firestore. La partie commence
     tout de suite par cc/<CODE> ; pendant ce temps l'hôte se relie à chaque invité, et chacun quitte le document dès que son
     lien s'ouvre. L'hôte fait suivre les coups. Un invité sans lien direct (réseau fermé, version plus vieille) garde le
     document, et l'hôte l'écrit pour lui. Hôte muet plus de 10 s (téléphone verrouillé) : les invités reviennent au document. */
  const gens = (S) => S.c.flat().filter((p) => !p.b && p.u !== G.uid).map((p) => p.u);
  const lie = (u) => !!(G.on.L[u] && G.on.L[u].st);
  /* un état reçu : bonne partie, et rien que des nombres là où l'écran attend des nombres */
  const lire = (S) => {
    try {
      if (!S || S.k !== "cz" || S.id !== G.on.id || !S.c.flat().some((p) => p.u === G.uid)) return null;
      ["n", "m", "ga", "ra", "fin", "vol", "gain", "gagne", "at", "volP"].forEach((k) => k in S && (S[k] = +S[k] || 0));
      ["sc", "j", "qs", "vu"].forEach((k) => (S[k] = S[k].map((x) => +x || 0)));
      if (S.der) ((S.der.p = +S.der.p || 0), (S.der.k = +S.der.k));
      return CZD.m[S.qs[S.m]] ? S : null;
    } catch (e) {
      return null;
    }
  };
  const ecrire = (S) => G.on.ref.set({ j: JSON.stringify(S) }).catch(() => gToast("Connexion perdue"));
  function ecouter() {
    const o = G.on,
      g = G;
    if (o.un) return;
    o.un = o.ref.onSnapshot(
      (d) => {
        if (g !== G || (d.metadata || {}).fromCache) return;
        let S = null;
        try {
          S = lire(JSON.parse(d.data().j));
        } catch (e) {}
        if (!S) return;
        if (!g.S || S.n > g.S.n) {
          recevoir(S);
          o.hote && envoyer(S); // vers les invités reliés
        } else if (S.n < g.S.n && g.S.n === o.mien) ecrire(g.S); // mon dernier coup s'est perdu avec le lien
      },
      () => g === G && gToast("Connexion perdue"),
    );
  }
  const cesser = () => {
    const o = G.on;
    o.un && o.un();
    o.un = null;
  };
  /* aux invités reliés, sauf celui de qui ça vient */
  const envoyer = (S, sauf) => gens(S).forEach((u) => u !== sauf && lie(u) && G.on.L[u].n.envoyerCtl({ t: "S", S }));
  function diffuser(S) {
    const o = G.on;
    if (o.hote) {
      envoyer(S);
      gens(S).some((u) => !lie(u)) && ecrire(S);
    } else {
      o.st && o.n1 && o.n1.envoyerCtl({ t: "S", S });
      (!o.st || o.sourd) && ecrire(S);
    }
  }
  /* message d'un lien ; u = l'invité (chez l'hôte) */
  function entendre(m, u) {
    const o = G.on;
    if (!u) {
      o.vuH = Date.now();
      if (o.sourd) ((o.sourd = 0), cesser());
    }
    const S = m && m.t === "S" && lire(m.S);
    if (!S || !G.S) return;
    if (S.n > G.S.n || (m.f && (S.n !== G.S.n || S.at !== G.S.at))) {
      recevoir(S);
      if (u) (envoyer(S, u), gens(S).some((x) => !lie(x)) && ecrire(S));
    } else if (u && (S.n < G.S.n || S.at !== G.S.at)) G.on.L[u].n.envoyerCtl({ t: "S", S: G.S, f: 1 }); // deux coups en même temps : celui de l'hôte compte
  }
  /* hôte : un lien par invité */
  function relier(u, i, essai) {
    const g = G,
      o = G.on,
      l = (o.L[u] = o.L[u] || { st: 0, n: null });
    AHNET.creer({
      code: o.base + i,
      moi: g.uid,
      ami: u,
      db: o.db,
      libre: 1,
      onOuvert: () => {
        if (g !== G) return;
        l.st = 1;
        G.S && l.n.envoyerCtl({ t: "S", S: G.S });
        G.S && gens(G.S).every(lie) && cesser();
      },
      onCtl: (m) => g === G && l.n && entendre(m, u),
      onFermer: (r) => {
        if (g !== G) return;
        ((l.st = 0), (l.n = null));
        if (!G.S || !gens(G.S).includes(u)) return; // parti : un Zeni a pris sa place
        ecouter();
        r === "perdu" && ecrire(G.S);
        r === "perdu" && essai < 3 && G.S.ph === "m" && setTimeout(() => g === G && !l.n && relier(u, i, essai + 1), 600);
      },
    })
      .then((n) => (g === G ? (l.n = n) : n.fermer()))
      .catch(() => {});
  }
  /* invité : le lien vers l'hôte */
  function rejoindre(i, essai) {
    const g = G,
      o = G.on;
    let ouvert = 0;
    AHNET.rejoindre({
      code: o.base + i,
      moi: g.uid,
      ami: o.hu,
      db: o.db,
      libre: 1,
      attente: essai ? 18000 : 25000,
      onOuvert: () => {
        if (g !== G) return;
        ((ouvert = o.st = 1), (o.vuH = Date.now()), (o.sourd = 0));
        cesser();
        G.S && o.n1.envoyerCtl({ t: "S", S: G.S });
      },
      onCtl: (m) => g === G && entendre(m),
      onFermer: () => {
        if (g !== G) return;
        ((o.st = 0), (o.n1 = null), (o.sourd = 0));
        ecouter();
        ouvert && essai < 3 && G.S && G.S.ph === "m" && gens(G.S).includes(o.hu) && setTimeout(() => g === G && rejoindre(i, essai + 1), 800);
      },
    })
      .then((n) => (g === G ? (o.n1 = n) : n.fermer()))
      .catch(() => {});
  }
  /* battement, 4 fois par seconde (tic) : l'hôte dit qu'il est là, l'invité s'en assure */
  function veiller() {
    const o = G.on,
      t = Date.now();
    if (o.hote) {
      if (t - (o.hb || 0) > 4000) {
        o.hb = t;
        for (const u in o.L) o.L[u].st && o.L[u].n.envoyerCtl({ t: "h" });
      }
    } else if (o.st && !o.sourd && t - o.vuH > 10000 && G.S.ph === "m") {
      o.sourd = 1;
      G.S.n === o.mien && ecrire(G.S);
      ecouter();
    }
  }
  function depart(r, env, code) {
    arreter();
    G = {
      S: null,
      uid: env.uid,
      on: { ref: env.db.collection("cc").doc(code), db: env.db, code, id: r.o.id, hote: r.h === env.uid, hu: r.h, L: {}, st: 0, base: ("cz" + code + ((r.at || 0) % 1e6).toString(36) + "k").toLowerCase() },
      t: Date.now(),
      iv: setInterval(tic, 250),
    };
    "object" == typeof qzMu && (qzMu.lv = 0);
    ecran(`<div class="cz-pose"><div class="qzl-mini cz-tete">${mini("ask")}</div><div class="cz-dit"><b>Duel de clans</b><span role="status">On installe tout le monde…</span></div></div>`, { titre: "Duel de clans", puce: BU() });
    ecouter();
    if (!AHNET.dispo()) return;
    const i = r.p.findIndex((p) => p.u === env.uid);
    if (G.on.hote) r.p.forEach((p, k) => p.u !== env.uid && relier(p.u, k, 0));
    else i >= 0 && rejoindre(i, 0);
  }
  function fermerLiens(o) {
    try {
      o.un && o.un();
      o.n1 && o.n1.fermer();
      for (const u in o.L) o.L[u].n && o.L[u].n.fermer();
    } catch (e) {}
  }
  /* quitter une partie entre amis : un Zeni prend la place */
  function partir() {
    const S = G && G.on && G.S,
      o = G && G.on;
    let N = null;
    if (S && S.ph === "m") {
      N = copie(S);
      N.c.forEach((l) => l.forEach((p) => p.u === G.uid && Object.assign(p, { u: "", b: 1, q: 1 })));
      if (N.c.flat().some((p) => !p.b)) {
        ((N.n = S.n + 1), (N.at = Date.now()));
        diffuser(N);
        o.hote && gens(N).every(lie) && ecrire(N); // sans l'hôte, les autres continuent par le document
      }
    }
    if (!G) return;
    clearInterval(G.iv);
    G = null;
    o && setTimeout(() => fermerLiens(o), 500); // le temps que le dernier message parte
  }

  /* le formulaire : bouton OK ou touche Envoyer du clavier */
  document.addEventListener("submit", (e) => {
    if (!e.target.matches || !e.target.matches("form[data-cz]")) return;
    e.preventDefault();
    const i = e.target.querySelector("input"),
      v = i.value;
    i.value = "";
    repondre(v);
  });
  const garder = (f) => (v) => {
    const r = prep();
    f(r, v);
    st.set("cz:duo", r.o);
    duel();
  };
  Object.assign(act, {
    czAcc: () => onglet(),
    czSolo: () => {
      const P = st.get("cz:p", null);
      lancer(P && P.k === "cz" && !P.c && P.ph !== "fin" && P.qs.every((i) => CZD.m[i]) ? P : neuve({ pts: 0 }), "moi");
    },
    czDuel: () => duel(),
    czGo: () => {
      const r = prep();
      if (!ZIA.duSalon(r).length) return;
      lancer(neuve({ c: clansDe(r).map((l) => l.map(({ u, n, z, b, q }) => ({ u, n, z, b, q }))), sc: [0, 0], j: [0, 0], vol: 0 }), "moi");
    },
    czZp: garder((r, v) => ZIA.ajouter(r, +v)),
    czZm: garder((r, v) => ZIA.retirer(r, v)),
    czKl: garder((r, v) => changer(r, v)),
    czIq: garder((r, v) => (r.o.q = +v)),
    czInv: () => {
      transfert = 1;
      act.rmNew("cz");
    },
    czSuite: () => {
      if (!G || !G.S) return;
      if (G.S.ph === "f") {
        const S = copie(G.S),
          t = totalF(S);
        S.ph = "fin";
        S.pts += t;
        if (paye(S.id)) t >= BUT && verse(10);
        G.record = S.pts > st.get("cz:best", 0);
        G.record && st.set("cz:best", S.pts);
        return commettre(S);
      }
      G.S.fin && commettre(suite(G.S));
    },
    czPasse: () => G && G.S && G.lent && commettre(passe(G.S)),
    czQuit: () => {
      if (!G || !G.on) return G && G.S && G.S.c ? duel() : onglet();
      if (!G.S || G.S.ph === "podium") return act.czSort();
      const d = document.createElement("div");
      d.id = "avbq";
      d.className = "ccov";
      d.innerHTML = `<div class="glass ccbox" role="dialog" aria-modal="true"><h2>${T("Quitter la partie ?")}</h2><p class="note">Un Zeni prendra ta place, et les autres continuent.</p><button class="btn" data-a="avbReste">${T("Continuer à jouer")}</button><button class="btn alt" data-a="czSort">${T("Oui, quitter")}</button></div>`;
      document.body.appendChild(d);
    },
    czSort: () => {
      partir();
      act.rmHome();
      onglet();
    },
  });
  // tutoriel (games/quiz/cent-zeni-tuto.js)
  window.CZTU = () => (G && G.S ? { S: G.S, moi: G.S.ph === "m" && !G.S.fin && aMoi(G.S), exemple: Q(G.S).r[0][0] } : null);
  return { dispo, onglet, depart, arreter, pourAmis, pourSalon, clansDe, changer, cartes, test: () => G, regles: { neuve, avance, passe, suite, parleur, imagine } };
})();
window.CZ = CZ;
