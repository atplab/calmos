/* Jardin, étape 3 (déc. 2026) : plancton, entretien et surprises, à sa demande (« des raisons de revenir, sans punition »).
   - Plancton (jd.pk) : +1 par niveau gagné dans les jeux, +3 en taillant ; 1 plancton = 2 h de pousse en moins.
   - Tailler : une plante fleurie depuis 24 h devient « trop grande » (ciseaux) ; tailler donne du plancton
     et parfois (1 fois sur 6) une bouture d'une couleur rare, rangée dans la réserve.
   - Nettoyer : des algues brunes poussent sur le sable (une toutes les 6 h, 4 au plus) ; tout enlever attire un visiteur.
   - Petites envies : parfois une plante veut plus de lumière ou du courant ; l'aider lui donne une couleur rare.
   - Pousses rares : deux plantes voisines en fleur font parfois naître une pousse rare (dans la réserve).
   - Nouveautés du jour : graine du jour (−30 %), visiteur du jour (vient plus souvent) ; en décembre, le poisson de Noël.
   - Freins : places limitées (jardin.js), boutures rares, une graine en trop se change en plancton.
   Rien ne meurt : si on s'absente, le jardin devient juste un peu plus sauvage (algues, plantes à tailler). */
(() => {
  if (!window.JD) return;
  const J = JD, F = (n) => (+n).toFixed(1), H = 36e5;
  const hash = (a, b) => {
    let h = 2166136261;
    for (const c of a + "|" + b) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    return (h % 10000) / 10000;
  };
  const unl = () => typeof UNL === "function" && UNL();
  const jour = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const RARES = ["nacre", "dore", "lumi"];
  const rare = (cle) => RARES[Math.floor(hash("r", cle) * 3)];
  const noteRare = (s, x) => {
    s.c = s.c || {};
    s.c.r = s.c.r || {};
    s.c.r[x.e + ":" + x.c] = 1;
  };
  /* ---------- plancton ---------- */
  const pk = (s) => +s.pk || 0;
  if (typeof win === "function") {
    const _w = win;
    win = function () {
      const r = _w.apply(this, arguments);
      try {
        const s = J.lire();
        s.pk = Math.min(99, pk(s) + 1);
        J.ecrire(s);
      } catch (e) {}
      return r;
    };
  }
  function donner(i) {
    const s = J.lire(), x = J.G(s).p[+i];
    if (!x) return;
    if (J.etape(x) >= 4) return msg("Elle est déjà en fleur.");
    if (!pk(s) && !unl()) return msg("Plus de plancton : gagne des niveaux dans les jeux ou taille une plante.");
    unl() || (s.pk = pk(s) - 1);
    x.d = (x.d || 0) + 2 * H;
    J.ecrire(s);
    try {
      sfx(700, 0.1);
    } catch (e) {}
    J.fermer();
    J.redessiner();
    msg("Plancton donné : 2 h de pousse en moins.");
    act.jdp(String(i));
  }
  /* ---------- tailler ---------- */
  const aTailler = (x, t = Date.now()) => {
    if (J.etape(x, t) < 4) return !1;
    const fleur = x.t - (x.d || 0) + J.ES[x.e].h * H;
    return t - Math.max(fleur, x.tl || 0) > 24 * H;
  };
  function tailler(i) {
    const s = J.lire(), x = J.G(s).p[+i], t = Date.now();
    if (!x || !aTailler(x, t)) return;
    x.tl = t;
    s.pk = Math.min(99, pk(s) + 3);
    s.xp += 3;
    let bouture = "";
    if (hash("bt" + x.e + x.k, Math.floor(t / H)) < 1 / 6) {
      const b = { e: x.e, t, c: rare(x.e + t) };
      s.r.push(b);
      noteRare(s, b);
      bouture = " Une bouture " + J.VAR[b.c].n + " est dans ta réserve !";
    }
    J.ecrire(s);
    try {
      sfx(420, 0.08);
      setTimeout(() => sfx(520, 0.08), 90);
    } catch (e) {}
    J.fermer();
    J.redessiner();
    msg("Taillée : +3 plancton." + bouture);
  }
  /* ---------- nettoyer ---------- */
  const IVA = 6 * H;
  const algues = (s, t = Date.now()) => {
    if (!J.G(s).p.length) return [];
    const t0 = J.G(s).nt || J.G(s).p.reduce((a, x) => Math.min(a, x.t), t);
    const n = Math.min(4, Math.floor((t - t0) / IVA)), L = [], pris = J.G(s).nx || [];
    for (let k = 0; k < n; k++) {
      const id = Math.floor(t0 / IVA) + k;
      if (pris.includes(id)) continue;
      const r = Math.floor(hash("al", id) * 3), c = Math.floor(hash("ac", id) * 4);
      L.push({ id, x: 30 + c * 95 + hash("ax", id) * 50, y: [178, 280, 376][r] });
    }
    return L;
  };
  function nettoyer(id) {
    id = +id;
    const s = J.lire(), L = algues(s);
    if (!L.some((a) => a.id === id)) return;
    J.G(s).nx = (J.G(s).nx || []).concat(id);
    s.pk = Math.min(99, pk(s) + 1);
    let txt = "Algue enlevée : +1 plancton.";
    if (L.length === 1) {
      J.G(s).nt = Date.now();
      J.G(s).nx = [];
      s.xp += 4;
      /* un visiteur arrive : le premier qui aime le jardin et n'est pas déjà là */
      if (J.VIS && J.presents) {
        const cr = Math.floor(Date.now() / (2 * H)), deja = J.presents(s).L.map((o) => o.v.id);
        const n = J.nuit();
        const v = J.VIS.find((v) => !deja.includes(v.id) && !(v.nuit === 1 && !n) && !(v.nuit === -1 && n) && v.aime.some((e) => J.G(s).p.some((x) => x.e === e && J.etape(x) >= (v.fl ? 4 : 3))));
        if (v) (s.ap = { id: v.id, cr }), (txt = "Ton jardin est tout propre. Visiteur en route : " + v.n + " !");
        else txt = "Ton jardin est tout propre !";
      }
    }
    J.ecrire(s);
    try {
      sfx(600, 0.07);
    } catch (e) {}
    J.redessiner();
    msg(txt);
  }
  /* ---------- petites envies ---------- */
  const IVE = 8 * H;
  const envie = (s, x, t = Date.now()) => {
    if (x.c || J.etape(x, t) < 3) return null;
    const w = Math.floor(t / IVE);
    if ((x.ev || -1) === w || hash("ev" + x.e + x.k, w) > 0.18) return null;
    return hash("et" + x.k, w) < 0.5 ? "lumiere" : "courant";
  };
  const ENV = { lumiere: ["plus de lumière", "Lui donner de la lumière"], courant: ["un peu de courant", "Faire un petit courant"] };
  function aider(i) {
    const s = J.lire(), x = J.G(s).p[+i], t = Date.now();
    if (!x) return;
    const e = envie(s, x, t);
    if (!e) return;
    x.ev = Math.floor(t / IVE);
    x.c = rare(x.e + x.k + x.ev);
    noteRare(s, x);
    s.xp += 6;
    J.ecrire(s);
    try {
      [660, 880, 1100].forEach((f, k) => setTimeout(() => sfx(f, 0.1), k * 90));
    } catch (e2) {}
    J.fermer();
    J.redessiner();
    msg("Merci ! " + J.ES[x.e].n + " devient " + J.VAR[x.c].n + ".");
  }
  /* ---------- pousses rares entre voisines ---------- */
  const IVP = 12 * H;
  function pousseRare(s, t = Date.now()) {
    const w = Math.floor(t / IVP);
    if (s.pw === w) return null;
    const P = J.G(s).p.filter((x) => J.etape(x, t) >= 4);
    for (const a of P)
      for (const b of P) {
        if (a.k >= b.k || a.e === b.e || Math.floor(a.k / 5) !== Math.floor(b.k / 5) || Math.abs(a.k - b.k) !== 1) continue;
        if (hash("pr" + a.k + b.k, w) < 0.15) {
          const x = { e: hash("pe" + a.k, w) < 0.5 ? a.e : b.e, t, c: rare(a.e + b.e + w) };
          s.pw = w;
          s.r.push(x);
          noteRare(s, x);
          return { x, a, b };
        }
      }
    s.pw = w;
    return null;
  }
  /* ---------- nouveautés du jour ---------- */
  const duJour = () => {
    const s = J.lire(), n = J.niv(s.xp), L = J.ESP.filter((e) => e.nv <= n && !e.g);
    return L[Math.floor(hash("gj", jour()) * L.length)] || J.ESP[0];
  };
  /* v2018 (demandé) : graine du jour et visiteur du jour retirés pour l'instant ; remettre JOUR = 1 pour les rallumer */
  const JOUR = 0;
  J.prix = (sp) => (JOUR && sp.e === duJour().e ? Math.round(sp.p * 0.7) : sp.p);
  /* visiteur du jour : plus de chances de venir ; poisson de Noël en décembre */
  if (J.VIS) {
    if (new Date().getMonth() === 11 && !J.VIS.some((v) => v.id === "noel"))
      J.VIS.push({ id: "noel", n: "Poisson de Noël", sh: "zv_noel", aime: ["kelp", "laitue", "posidonie", "lilas"], w: 52, p: 0.55, c: 15, h: "Ne vient qu’en décembre" });
    const vj = J.VIS[Math.floor(hash("vj", jour()) * J.VIS.length)];
    if (JOUR && vj && !vj.duJour) (vj.p0 = vj.p), (vj.p = Math.min(0.95, vj.p * 1.6)), (vj.duJour = 1);
    J.visDuJour = JOUR ? vj : null;
  }
  J.HK.boutique.push(() => {
    if (!JOUR) return "";
    const g = duJour(), v = J.visDuJour;
    return `<div class="jdjr"><div><b>Graine du jour</b><small>${g.n} à −30 %</small></div>${v ? `<div><b>Visiteur du jour</b><small>${v.n} : ${v.h.charAt(0).toLowerCase() + v.h.slice(1)}</small></div>` : ""}</div>`;
  });
  /* ---------- dessin : algues, ciseaux, envies ---------- */
  J.HK.scene.push((s, t) => {
    let h = "";
    algues(s, t).forEach((a) => {
      let b = "";
      for (let q = 0; q < 5; q++) b += `<path d="M${F(a.x - 8 + q * 4)} ${a.y}q${F(-3 + q * 1.5)} -9 ${F(-1 + q)} -${F(12 + (q % 3) * 4)}" stroke="${q % 2 ? "#7a6a2a" : "#5a4a1e"}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
      h += `<g class="jdal" data-a="jdnet" data-v="${a.id}"><ellipse cx="${F(a.x)}" cy="${a.y - 8}" rx="22" ry="18" fill="#000" fill-opacity="0"/><ellipse cx="${F(a.x)}" cy="${a.y}" rx="13" ry="4" fill="#3a3010" opacity=".35"/>${b}</g>`;
    });
    J.G(s).p.forEach((x, i) => {
      const P = J.PL(x.k), sp = J.ES[x.e], top = P.y - J.HT[sp.tp] * P.sc * 0.6;
      const e = envie(s, x, t), tl = aTailler(x, t);
      if (!e && !tl) return;
      const cx = P.x - 22 * P.sc, cy = top;
      const ic = e === "lumiere"
        ? `<circle cx="${F(cx)}" cy="${F(cy)}" r="4" fill="#ffd84a"/>${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${F(cx + Math.cos(k * 1.047) * 6.5)} ${F(cy + Math.sin(k * 1.047) * 6.5)}l${F(Math.cos(k * 1.047) * 3)} ${F(Math.sin(k * 1.047) * 3)}" stroke="#ffd84a" stroke-width="1.8" stroke-linecap="round"/>`).join("")}`
        : e === "courant"
          ? `<path d="M${F(cx - 7)} ${F(cy - 3)}q3.5 -4 7 0t7 0M${F(cx - 7)} ${F(cy + 3)}q3.5 -4 7 0t7 0" stroke="#9fe8ff" stroke-width="2" fill="none" stroke-linecap="round"/>`
          : `<circle cx="${F(cx - 3)}" cy="${F(cy + 4)}" r="2.6" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="${F(cx + 3)}" cy="${F(cy + 4)}" r="2.6" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M${F(cx - 1.5)} ${F(cy + 2)}L${F(cx + 4)} ${F(cy - 7)}M${F(cx + 1.5)} ${F(cy + 2)}L${F(cx - 4)} ${F(cy - 7)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
      h += `<g class="jdbadge" data-a="jdp" data-v="${i}"><circle cx="${F(cx)}" cy="${F(cy)}" r="12" fill="${e ? "rgba(20,40,70,.55)" : "rgba(47,158,122,.8)"}" stroke="#fff" stroke-opacity=".7"/>${ic}</g>`;
    });
    return h;
  });
  /* ---------- fiche d'une plante : plancton, tailler, envie ---------- */
  J.HK.fiche.push((s, x, i, t) => {
    let info = "", bt = "";
    const e = envie(s, x, t);
    if (e) {
      info += `<p class="jdinfo jden">Elle aimerait ${ENV[e][0]}. Si tu l’aides, elle prendra une couleur rare.</p>`;
      bt += `<button class="jdbtn jdor" data-a="jdaid" data-v="${i}">${ENV[e][1]}</button>`;
    }
    if (aTailler(x, t)) {
      info += `<p class="jdinfo">Elle est devenue trop grande. Taille-la pour du plancton, et peut-être une bouture rare.</p>`;
      bt += `<button class="jdbtn" data-a="jdtl" data-v="${i}">Tailler</button>`;
    }
    if (J.etape(x, t) < 4) bt += `<button class="jdbtn" data-a="jdpk" data-v="${i}">Plancton · 2 h plus vite (${unl() ? "∞" : pk(s)})</button>`;
    return { info, bt };
  });
  /* une graine de la réserve se change en plancton */
  J.HK.reserve.push((x, i) => `<button class="jdcomp" data-a="jdcomp" data-v="${i}" aria-label="Changer en ${2 + Math.floor(J.ES[x.e].p / 60)} plancton">+${2 + Math.floor(J.ES[x.e].p / 60)} plancton</button>`);
  function composter(i) {
    const s = J.lire(), x = s.r[+i];
    if (!x) return;
    s.r.splice(+i, 1);
    const g = 2 + Math.floor(J.ES[x.e].p / 60);
    s.pk = Math.min(99, pk(s) + g);
    J.ecrire(s);
    act.jdpl();
    msg(J.nomP(x) + " changée en " + g + " plancton.");
  }
  /* ---------- barre : plancton ---------- */
  J.HK.dock.unshift(() => J.rond("jdpkinfo", "jdrp", '<circle cx="9" cy="14.5" r="4.5"/><circle cx="16.5" cy="8" r="3"/><circle cx="17.5" cy="16.5" r="1.7"/><path d="M7.4 12.6a2 2 0 0 1 1.6-.9"/>', "Plancton", `<em class="jdpkn">${unl() ? "∞" : pk(J.lire())}</em>`));
  function infoPk() {
    const s = J.lire(), jeunes = J.G(s).p.map((x, i) => [x, i]).filter(([x]) => J.etape(x) < 4);
    J.feuille(`<div class="jdft"><h2>Plancton</h2><small>Tu en as ${unl() ? "∞" : pk(s)}</small></div><p class="jdinfo">Chaque plancton fait pousser une plante 2 h plus vite. Tu en gagnes à chaque niveau gagné dans les jeux, en taillant les plantes trop grandes et en nettoyant les algues.</p>${jeunes.length ? `<div class="jdbt"><button class="jdbtn" data-a="jdpkall">Donner 1 plancton aux ${jeunes.length} plante${jeunes.length > 1 ? "s" : ""} qui poussent</button></div>` : `<p class="jdnote">Toutes tes plantes sont en fleur.</p>`}<div class="jdbt"><button class="jdbtn sec" data-a="jdx">Fermer</button></div>`);
  }
  function donnerTout() {
    const s = J.lire();
    let n = 0;
    J.G(s).p.forEach((x) => {
      if (J.etape(x) >= 4 || (!unl() && pk(s) <= 0)) return;
      unl() || (s.pk = pk(s) - 1);
      x.d = (x.d || 0) + 2 * H;
      n++;
    });
    if (!n) return msg("Il te faut du plancton.");
    J.ecrire(s);
    J.fermer();
    J.redessiner();
    const b = document.querySelector(".jdpkn");
    b && (b.textContent = unl() ? "∞" : pk(s));
    msg(n + " plante" + (n > 1 ? "s poussent" : " pousse") + " 2 h plus vite.");
  }
  /* compteur de plancton tenu à jour */
  const _r = J.redessiner;
  J.redessiner = function () {
    _r.apply(this, arguments);
    const b = document.querySelector(".jdpkn");
    b && (b.textContent = unl() ? "∞" : pk(J.lire()));
  };
  /* ---------- carnet : onglet des raretés ---------- */
  J.raresTrouvees = (s) => Object.keys((s.c && s.c.r) || {});
  /* ---------- à l'ouverture : pousse rare ---------- */
  J.HK.ouvert.unshift((s) => {
    const r = pousseRare(s);
    J.ecrire(s);
    if (!r) return;
    setTimeout(() => {
      if (!document.querySelector(".jdfs") || document.querySelector(".jdsh.open")) return;
      J.feuille(`<span class="jdnew">Très rare !</span><div class="jdvf">${J.mini(r.x.e, 2, r.x.c).replace("<svg ", '<svg style="width:140px;height:140px" ')}</div><p class="jdinfo">Elle est née entre ton ${J.ES[r.a.e].n} et ton ${J.ES[r.b.e].n}. Elle t’attend dans ta réserve.</p><div class="jdbt"><button class="jdbtn" data-a="jdgt" data-v="r">La planter</button><button class="jdbtn sec" data-a="jdx">Plus tard</button></div>`, { t: "Une pousse " + J.VAR[r.x.c].n + " !" });
    }, 700);
  });
  setTimeout(() => Object.assign(act, { jdpk: donner, jdpkall: donnerTout, jdpkinfo: infoPk, jdtl: tailler, jdnet: nettoyer, jdaid: aider, jdcomp: composter }), 0);
  J.algues = algues;
  J.envie = envie;
  J.aTailler = aTailler;
})();
