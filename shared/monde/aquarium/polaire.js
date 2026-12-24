/* Aquarium : nouveaux poissons et animaux marins, Pack Polaire (achat réel 3,50 $), section Polaire de l'inventaire,
   fond nordique, décorations polaires interactives et grotte de glace où les animaux vont se cacher. */
(() => {
  /* ---------- Données ---------- */
  FISH.push(
    {
      id: "devil",
      n: "Diable bleu du Sud",
      p: 290,
      sh: "zv_devil",
      b: "#1b3ea6",
      f: "#4f9cff",
      sz: 1,
      sw: { y: [42, 74], v: 0.75 },
      hide: 1,
    },
    {
      id: "mandarin",
      n: "Mandarin",
      p: 340,
      sh: "zv_mandarin",
      b: "#1f6fe6",
      f: "#ff8a1c",
      sz: 0.86,
      sw: { y: [56, 77], v: 0.5, rest: 0.3 },
      hide: 1,
    },
    {
      id: "lanterne",
      n: "Poisson-lanterne",
      p: 260,
      sh: "zv_lanterne",
      b: "#7a3e30",
      f: "#d8fff4",
      sz: 0.95,
      sw: { y: [44, 76], v: 0.55, rest: 0.25 },
      hide: 1,
    },
    {
      id: "axolotl",
      n: "Axolotl",
      p: 450,
      mar: 1,
      sh: "zv_axolotl",
      b: "#ffb3c8",
      f: "#e8467a",
      sz: 1.12,
      sw: { y: [71, 77], v: 0.38, z: 0.12, rest: 0.45 },
      hide: 1,
    },
    {
      id: "loutre",
      n: "Loutre de mer",
      p: 720,
      mar: 1,
      sh: "zv_loutre",
      b: "#6a4a32",
      f: "#efe2cc",
      sz: 1.4,
      sw: { y: [6, 46], v: 0.9 },
    },
    {
      id: "manchot",
      n: "Manchot empereur",
      p: 980,
      mar: 1,
      sh: "zv_manchot",
      b: "#1e2840",
      f: "#ffd84a",
      sz: 1.55,
      sw: { y: [6, 72], v: 1.7 },
    },
    {
      id: "phoque",
      n: "Bébé phoque blanc",
      p: 0,
      pv: 450,
      pk: "polaire",
      sh: "zv_phoque",
      b: "#f2f6fb",
      f: "#c8d6e6",
      sz: 1.25,
      sw: { y: [10, 66], v: 0.95 },
      hide: 1,
    },
    {
      id: "bebeping",
      n: "Bébé pingouin",
      p: 0,
      pv: 400,
      pk: "polaire",
      sh: "zv_bebeping",
      b: "#aab4c0",
      f: "#14161e",
      sz: 0.95,
      sw: { y: [8, 50], v: 0.6, rest: 0.25 },
      hide: 1,
    },
    {
      id: "beluga",
      n: "Béluga",
      p: 0,
      pv: 650,
      pk: "polaire",
      sh: "zv_beluga",
      b: "#eef4f8",
      f: "#cbd8e4",
      sz: 2.1,
      sw: { y: [14, 58], v: 0.55, z: 0.25 },
    },
    {
      id: "narval",
      n: "Bébé narval",
      p: 0,
      pv: 550,
      pk: "polaire",
      sh: "zv_narval",
      b: "#8fa2b4",
      f: "#e8dcc0",
      sz: 1.5,
      sw: { y: [12, 60], v: 0.7 },
      hide: 1,
    },
  );
  {
    const ix = new Map(FISH.map((f, i) => [f, i]));
    FISH.sort(
      (a, b) => (a.pk ? 1 : 0) - (b.pk ? 1 : 0) || (+a.p || 0) - (+b.p || 0) || ix.get(a) - ix.get(b),
    );
  }
  AQFG.some((g) => g[0] === "pol") || AQFG.splice(2, 0, ["pol", "Pack Polaire"]);
  DECO_G.push(["pol", "Pack Polaire"]);
  DECO.push(
    {
      id: "pglace",
      g: "pol",
      pk: "polaire",
      n: "Bloc de glace",
      p: 0,
      pb: 120,
      x: 4,
      w: 25,
      ar: 1.25,
      vb: "0 0 100 80",
      svg: `<defs><linearGradient id="DpgA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4fcff" stop-opacity=".95"/><stop offset=".55" stop-color="#bfe6fa" stop-opacity=".7"/><stop offset="1" stop-color="#6fb6e0" stop-opacity=".62"/></linearGradient><linearGradient id="DpgB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset="1" stop-color="#9fd4f2" stop-opacity=".3"/></linearGradient><linearGradient id="DpgS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="DpgK"><path d="M8 78L14 44L30 30L40 8L58 4L70 22L84 26L94 52L96 78Z"/></clipPath></defs><ellipse cx="52" cy="78" rx="46" ry="3" fill="#06203a" opacity=".22"/><path d="M8 78L14 44L30 30L40 8L58 4L70 22L84 26L94 52L96 78Z" fill="url(#DpgA)" stroke="#e8f8ff" stroke-width="1" stroke-linejoin="round"/><g clip-path="url(#DpgK)"><path d="M40 8L50 34L30 30Z" fill="url(#DpgB)"/><path d="M58 4L50 34L70 22Z" fill="#ffffff" opacity=".35"/><path d="M14 44L30 30L50 34L36 58Z" fill="#a8dcf6" opacity=".45"/><path d="M50 34L70 22L84 26L66 50Z" fill="#7cc4ec" opacity=".35"/><path d="M36 58L50 34L66 50L58 78L24 78Z" fill="#d8f2ff" opacity=".35"/><path d="M66 50L84 26L94 52L80 78L58 78Z" fill="#5aa6d6" opacity=".3"/><g class="dqIceSh"><rect x="-30" y="0" width="16" height="80" fill="url(#DpgS)" transform="skewX(-18)"/></g><g class="dqIceCr" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"><path d="M48 36L44 46L47 52L42 62"/><path d="M44 46L36 48"/><path d="M47 52L55 56"/></g><g fill="#fff" opacity=".7"><circle cx="30" cy="62" r="1.4"/><circle cx="34" cy="68" r=".9"/><circle cx="70" cy="60" r="1.2"/><circle cx="62" cy="40" r=".8"/><circle cx="76" cy="66" r=".8"/></g></g><path d="M40 8L58 4L70 22" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/><path d="M30 30L40 8" stroke="#fff" stroke-width="1" opacity=".7"/>`,
    },
    {
      id: "psapin",
      g: "pol",
      pk: "polaire",
      n: "Sapin enneigé",
      p: 0,
      pb: 120,
      x: 80,
      w: 16,
      ar: 0.8,
      vb: "0 0 100 125",
      svg: `<defs><linearGradient id="DpsA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0e4a34"/><stop offset=".5" stop-color="#1f6e4c"/><stop offset="1" stop-color="#0c3a28"/></linearGradient><linearGradient id="DpsS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d4e8f6"/></linearGradient></defs><ellipse cx="50" cy="121" rx="40" ry="4" fill="#06203a" opacity=".2"/><g class="dqSnSh" style="transform-origin:50px 122px;transform-box:view-box"><rect x="45" y="100" width="10" height="16" rx="2" fill="#5a3a24"/><path d="M50 62L14 104H86Z" fill="url(#DpsA)"/><path d="M14 104Q22 96 30 101Q38 95 46 100Q54 94 62 100Q70 95 78 100Q83 98 86 104L82 106Q68 102 50 106Q32 102 18 106Z" fill="url(#DpsS)"/><path d="M50 38L20 78H80Z" fill="url(#DpsA)"/><path d="M20 78Q27 71 34 75Q42 69 50 74Q58 69 66 75Q73 71 80 78L76 80Q62 76 50 80Q38 76 24 80Z" fill="url(#DpsS)"/><path d="M50 14L27 52H73Z" fill="url(#DpsA)"/><path d="M27 52Q33 46 39 50Q45 44 50 49Q56 44 61 50Q67 46 73 52L69 54Q58 51 50 54Q42 51 31 54Z" fill="url(#DpsS)"/><path d="M50 6L40 24Q45 21 50 24Q55 21 60 24Z" fill="url(#DpsS)"/><path d="M50 6L36 30H64Z" fill="url(#DpsA)" opacity=".001"/><g fill="#fff" opacity=".9"><circle cx="36" cy="90" r="1.6"/><circle cx="62" cy="88" r="1.3"/><circle cx="44" cy="64" r="1.2"/><circle cx="58" cy="66" r="1.4"/><circle cx="48" cy="38" r="1"/></g></g><path d="M6 122Q20 112 34 117Q50 110 66 117Q80 112 94 122Z" fill="url(#DpsS)"/>`,
    },
    {
      id: "pgrotte",
      g: "pol",
      pk: "polaire",
      n: "Grotte de glace",
      p: 0,
      pb: 120,
      x: 36,
      w: 32,
      ar: 1.45,
      vb: "0 0 100 69",
      svg: `<defs><linearGradient id="DpcA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6fdff"/><stop offset=".5" stop-color="#cdeaf8"/><stop offset="1" stop-color="#8ec6e6"/></linearGradient><radialGradient id="DpcI" cx=".5" cy=".85" r=".8"><stop offset="0" stop-color="#0b2a4a"/><stop offset=".7" stop-color="#16466e"/><stop offset="1" stop-color="#2d6c98"/></radialGradient><linearGradient id="DpcG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfefff" stop-opacity=".0"/><stop offset="1" stop-color="#bfefff" stop-opacity=".35"/></linearGradient></defs><ellipse cx="50" cy="67" rx="48" ry="2.6" fill="#06203a" opacity=".22"/><path d="M2 67C2 40 12 20 30 10C40 4 60 4 70 10C88 20 98 40 98 67Z" fill="url(#DpcA)" stroke="#eefaff" stroke-width="1"/><path d="M14 40C20 26 32 16 46 13M60 13C72 16 84 26 88 38" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/><path d="M8 52L20 46L30 52M70 50L82 44L92 52M36 22L48 26L58 20" stroke="#9fd2ee" stroke-width=".9" fill="none" opacity=".8"/><path d="M26 67C26 48 36 36 50 36C64 36 74 48 74 67Z" fill="url(#DpcI)"/><path d="M26 67C26 48 36 36 50 36C64 36 74 48 74 67Z" fill="url(#DpcG)"/><g class="dqCvE"><g class="dqCvB"><ellipse cx="45" cy="56" rx="2.2" ry="2.6" fill="#fff"/><ellipse cx="55" cy="56" rx="2.2" ry="2.6" fill="#fff"/><circle cx="45.4" cy="56.4" r="1.3" fill="#0a0f1c"/><circle cx="55.4" cy="56.4" r="1.3" fill="#0a0f1c"/></g></g><path d="M30 46l2 6 1.6-6.4M38 38.6l1.8 6 1.6-6.6M47 36l1.6 7 1.6-7M56 36.4l1.6 6 1.4-6.2M65 40l1.6 5.4 1.2-5.8" fill="#e8f8ff" stroke="#bfe6f8" stroke-width=".4"/><path d="M0 67Q10 61 22 64Q34 60 46 65Q60 60 74 64Q88 61 100 67Z" fill="#ffffff"/>`,
    },
  );
  WATER.push({ id: "polaire", n: "Fond nordique", p: 0, c1: "#e6f4fc", c2: "#7aa9cc", pk: "polaire", sd: "Neige", th: 1 });

  /* ---------- Identifiants uniques par dessin (sinon un dessin caché, ex. jardin, casse les dégradés des autres) ---------- */
  {
    const _fs = fishSVG;
    let N = 0;
    fishSVG = function () {
      const h = _fs.apply(this, arguments),
        ids = [...h.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
      if (!ids.length) return h;
      const k = "_" + (++N).toString(36),
        S = new Set(ids);
      return h
        .replace(/\bid="([^"]+)"/g, (m, i) => `id="${i}${k}"`)
        .replace(/url\(#([^)]+)\)/g, (m, i) => (S.has(i) ? `url(#${i}${k})` : m))
        .replace(/href="#([^"]+)"/g, (m, i) => (S.has(i) ? `href="#${i}${k}"` : m));
    };
  }
  /* Le Pack Polaire n’apparaît qu’à partir du samedi 26 décembre 2026 à 10 h */
  /* chaque pack a sa date d'ouverture (dt) ; sans argument = Pack Polaire */
  /* demandé (déc. 2026) : les packs restent cachés avant leur date, même en mode illimité */
  const pkOpen = (k) => (typeof UNL === "function" && UNL()) || (ACHATS_OUVERTS && (window.ZJ ? ZJ.maintenant() : Date.now()) >= (((window.PKS || {})[k || "polaire"] || {}).dt ?? new Date(2026, 11, 26, 10).getTime())); /* mode illimité : tous les packs visibles (demandé) */
  window.pkOpen = pkOpen;

  /* ---------- Pack Polaire : possession, injection dans chaque aquarium ---------- */
  const PKS = {
    polaire: {
      n: "Pack Polaire",
      px: "3,50 $",
      fl: 350,
      f: ["phoque", "bebeping", "beluga", "narval"],
      d: ["pglace", "psapin", "pgrotte"],
      w: "polaire",
      dt: new Date(2026, 11, 26, 10).getTime(),
    },
  };
  window.PKS = PKS;
  const has = (k) => !!st.get("pk:" + k, 0);
  window.aqPkHas = has;
  const fill = (e) => {
    if (!e || !e.f) return e;
    Object.keys(PKS).forEach((k) => {
      if (!has(k)) return;
      const P = PKS[k];
      P.f.forEach((id) => e.f[id] || (e.f[id] = { t: Date.now() - HR, on: 0 }));
      P.d.forEach((id) => void 0 === e.d[id] && (e.d[id] = 0));
      P.w && ((e.ws = e.ws || ["nuit"]).includes(P.w) || e.ws.push(P.w));
    });
    return e;
  };
  {
    const _rd = aqRead;
    aqRead = function () {
      const e = _rd.apply(this, arguments);
      try {
        fill(e);
      } catch (x) {}
      return e;
    };
  }
  window.aqPkGrant = (k, quiet) => {
    const P = PKS[k];
    if (!P || has(k)) return;
    st.set("pk:" + k, 1);
    ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aq7", "aqpo"].forEach((K) => {
      const e = st.get(K, null);
      e && e.f && (fill(e), st.set(K, e));
    });
    try {
      $("#tank") && (aqTab === "pack" ? aqTabTo("inv") : aquaRefresh());
    } catch (x) {}
    try {
      $("#pkcard") && ($("#pkcard").outerHTML = pkCard(k, 1));
    } catch (x) {}
    if (!quiet) {
      const t = "❄ " + P.n + " débloqué ! Retrouve-le dans l’Inventaire.";
      ((mt = "m-aq"), "function" == typeof gToast ? gToast(t) : msg(t));
      try {
        (sfx(880, 0.3), setTimeout(() => sfx(1320, 0.4), 160));
      } catch (x) {}
    }
  };

  /* ---------- Aperçu et carte du pack (boutique de l'aquarium + boutique de bulles) ---------- */
  const flakes = (n, cls) =>
    Array.from({ length: n }, (_, i) => {
      const r = ((i * 37) % 100) / 100;
      return `<i style="left:${((i * 61) % 97) + 1}%;--dl:${(-i * 1.37).toFixed(2)}s;--du:${(7 + (i % 5) * 1.6).toFixed(1)}s;--s:${(0.6 + r * 0.9).toFixed(2)}"></i>`;
    }).join("");
  window.aqSnowHTML = (n) => `<div class="aqsnw" aria-hidden="true">${flakes(n || 18)}</div>`;
  const decoSVG = (id) => {
    const D = DECO.find((d) => d.id === id);
    return D ? `<svg viewBox="${D.vb || "0 0 100 100"}" aria-hidden="true">${D.svg}</svg>` : "";
  };
  const fishOf = (id) => {
    const F = FISH.find((f) => f.id === id);
    return F ? fishSVG(F) : "";
  };
  const pkScene = () =>
    `<div class="pqpv" aria-hidden="true">${flakes(14)}<div class="pqgnd"></div><div class="pqd pqd1">${decoSVG("pglace")}</div><div class="pqd pqd2">${decoSVG("pgrotte")}</div><div class="pqd pqd3">${decoSVG("psapin")}</div><div class="pqa pqa1">${fishOf("beluga")}</div><div class="pqa pqa2">${fishOf("narval")}</div><div class="pqa pqa3">${fishOf("phoque")}</div><div class="pqa pqa4">${fishOf("bebeping")}</div></div>`;
  const BUB =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="rgba(160,220,255,.25)" stroke="#bfe8ff" stroke-width="1.4"/><ellipse cx="9" cy="8.6" rx="2.6" ry="1.6" fill="#fff" opacity=".85" transform="rotate(-30 9 8.6)"/></svg>';
  window.pkCard = (k, small) => {
    const P = PKS[k];
    if (!P || (!pkOpen(k) && !has(k))) return "";
    const own = has(k),
      tile = (svg, n, c = "") => `<li class="${c}"><span class="pqi">${svg}</span><em>${n}</em></li>`,
      an = P.f
        .map((id) =>
          tile(
            fishOf(id),
            FISH.find((f) => f.id === id).n.replace(/^Bébé (.)/, (m, x) => x.toUpperCase()),
          ),
        )
        .join(""),
      dc =
        tile('<span class="pqsw"></span>', "Fond", "pqw") +
        P.d
          .map((id) => tile(decoSVG(id), DECO.find((d) => d.id === id).n.replace(/ de glace| enneigé/, "")))
          .join("");
    return `<div class="pqc${small ? " pqs" : ""}${own ? " own" : ""}" id="${small ? "pkcard" : "pkcard2"}"><div class="pqrib">${own ? "Acheté ✓" : "Offre"}</div><div class="pqbon"><span class="pqbb">🫧</span><b>+${P.fl}</b><small>bulles offertes</small></div>${pkScene()}<div class="pqb"><div class="pqh"><h3>❄ ${P.n}</h3><span class="pqpr">${P.px}</span></div><p class="pqk">4 bébés animaux</p><ul class="pql">${an}</ul><p class="pqk">Fond nordique + 3 décors</p><ul class="pql">${dc}</ul>${own ? `<button class="btn pqgo pqin" data-a="pkinv">Voir dans l’inventaire</button>` : `<button class="btn pqgo" data-a="pkbuy" data-v="${k}"><span>${LIV.attente(k) ? "Vérifier mon achat" : "Acheter · " + P.px}</span></button>`}<small class="pqnt">Achat unique, pour tous tes aquariums${shopOn() ? (inStore() ? " · Google Play" : " · Stripe") : ""} · CAD, taxes en sus<br>En achetant, tu acceptes les <button class="bqtrm" data-a="shopTerms">conditions d’achat</button></small></div></div>`;
  };
  Object.assign(act, {
    pkbuy: async (k) => {
      const P = PKS[k];
      if (!P) return;
      if (has(k)) return shToast("Tu as déjà le " + P.n + ".");
      if (!ACHATS_OUVERTS && !UNL()) return void LIV.fiche(k);
      if (!pkOpen(k)) return shToast("Les packs arriveront prochainement !");
      if (UNL() || true === window.__artf) {
        /* mode illimité et copie d'essai : pas de paiement */
        ((fl += P.fl), st.set("fl", fl));
        try {
          chip();
        } catch (x) {}
        return aqPkGrant(k);
      }
      if (!shopOn()) return shToast("Les achats arrivent bientôt ✦");
      const b = document.querySelector('[data-a="pkbuy"][data-v="' + k + '"]');
      if (b) {
        if (b.dataset.busy) return;
        ((b.dataset.busy = 1), (b.style.opacity = 0.6));
      }
      const r = await (inStore() && window.CalmosBilling
        ? window.CalmosBilling.buy(k)
        : window.fbShop.buy(k));
      (b && (delete b.dataset.busy, (b.style.opacity = "")),
        r && "login" === r.err
          ? shToast("Connecte-toi à ton compte (Réglages) pour acheter le " + P.n + ".")
          : r && "att" === r.err
            ? LIV.fiche(k)
            : r && r.err && shToast("Le paiement n’a pas pu démarrer. Réessaie dans un instant."));
    },
    pkinv: () => {
      const o = document.getElementById("shpo");
      o && o.remove();
      $("#tank") ? aqTabTo("inv") : (aquaScreen(), setTimeout(() => aqTabTo("inv"), 60));
    },
  });

  /* ---------- Boutique de l'aquarium : onglet Packs, articles du pack ---------- */
  const isPk = (x) => !!(x && x.pk);
  {
    const _pn = aqPanel;
    aqPanel = function () {
      if (aqTab === "pack") {
        const t = $("#aql"),
          c = $(".aqtc");
        c && (c.textContent = "Packs");
        t &&
          (t.innerHTML =
            pkOpen() || has("polaire")
              ? `<p class="aqc">Des packs à thème, achetés une seule fois.</p>${pkCard("polaire")}`
              : '<p class="aqc pqsoon">❄ Les packs arriveront prochainement !</p>');
        return;
      }
      const r = _pn.apply(this, arguments);
      const t = $("#aql");
      t &&
        ("fish" === aqTab || "deco" === aqTab) &&
        t.querySelectorAll("[data-a=aqbuy]").forEach((b) => {
          const [k, id] = b.dataset.v.split(":"),
            o = ("f" === k ? FISH : "d" === k ? DECO : WATER).find((x) => x.id === id);
          if (!isPk(o) || has(o.pk)) return;
          const row = b.closest(".ai");
          if (!pkOpen(o.pk)) return void (row && row.remove());
          const sm = row && row.querySelector("small");
          (sm && (sm.textContent = "Inclus dans le " + PKS[o.pk].n),
            row && row.classList.add("pqrow"),
            (b.outerHTML = '<button class="sb pqv" data-a="aqtab" data-v="pack">❄ Voir le pack</button>'));
        });
      t &&
        t.querySelectorAll("h3.aqh").forEach((h) => {
          const n = h.nextElementSibling;
          n && n.classList.contains("aqcar") && !n.querySelector(".ai") && (n.remove(), h.remove());
        });
      return r;
    };
  }
  {
    const _by = aqBuy;
    aqBuy = function (e) {
      const [k, id] = String(e).split(":"),
        o = ("f" === k ? FISH : "d" === k ? DECO : WATER).find((x) => x.id === id);
      if (isPk(o) && !has(o.pk)) return pkOpen(o.pk) ? aqTabTo("pack") : void 0;
      return _by.apply(this, arguments);
    };
  }

  /* ---------- Inventaire : Poissons, Décors, Fonds, Polaire ---------- */
  aqInv = function () {
    const e = aqRead(),
      t = $("#aql");
    if (!t) return;
    const a = aqNames(e),
      fRow = (x) => {
        const s = e.f[x.id].on;
        return `<div class="ai"><div class="ap">${fishSVG(x)}</div><div class="atx"><b>${esc(a[x.id])}</b><small>${esc(x.n)} · ${s ? "Dans l’aquarium" : "Rangé"}</small></div><button class="sb" data-a="aqtg" data-v="${x.id}">${s ? "Ranger" : "Sortir"}</button></div>`;
      },
      dRow = (x) => {
        const s = e.d[x.id];
        return `<div class="ai"><div class="ap sq"><svg viewBox="${x.vb || "0 0 100 100"}" aria-hidden="true">${x.svg}</svg></div><div class="atx"><b>${x.n}</b><small>${s ? "Dans l’aquarium" : "Rangé"}</small></div><button class="sb" data-a="aqdt" data-v="${x.id}">${s ? "Ranger" : "Sortir"}</button></div>`;
      },
      wRow = (w) => {
        const s = e.w === w.id;
        return `<div class="ai"><div class="ap sw${w.id === "polaire" ? " pqsw2 sdw" : ""}" data-w="${w.id}" style="--w1:${w.c1};--w2:${w.c2}"></div><div class="atx"><b>${w.n}</b><small>${s ? "Fond actuel" : "Débloqué"}${w.id === "polaire" ? " · sable en neige" : ""}</small></div><button class="sb" data-a="aqws" data-v="${w.id}"${s ? " disabled" : ""}>${s ? "Choisi" : "Choisir"}</button></div>`;
      },
      F = FISH.filter((x) => e.f[x.id] && !isPk(x)),
      D = DECO.filter((x) => void 0 !== e.d[x.id] && !isPk(x)),
      W = [],
      pf = FISH.filter((x) => isPk(x) && e.f[x.id]),
      pd = DECO.filter((x) => isPk(x) && void 0 !== e.d[x.id]),
      pw = [],
      nd = DECO.filter((x) => void 0 !== e.d[x.id]);
    ((t.innerHTML =
      `<p class="aqc">Poissons dans l’aquarium : <b>${aqOn(e).length} / ${aqMaxF()}</b> · décors : <b>${nd.filter((x) => e.d[x.id]).length} / ${nd.length}</b><br>Bonus de bulles des décors : <b>×${frN(aqM(e) / 1e3)}</b></p><div class="aqf aqed"><div><b>Placer les décors</b><small>Déplace tes décors où tu veux dans l’aquarium.</small></div><button class="btn" data-a="aqed">Déplacer</button></div>` +
      (Object.keys(e.p).length
        ? '<button class="lnk" data-a="aqpr">Remettre les décors à leur place</button>'
        : "") +
      '<h3 class="aqh">Poissons</h3>' +
      (F.map(fRow).join("") ||
        '<p class="aqc">Aucun poisson pour l’instant : va faire un tour à la boutique.</p>') +
      '<h3 class="aqh">Décors</h3>' +
      (D.map(dRow).join("") ||
        '<p class="aqc">Aucun décor pour l’instant : va faire un tour à la boutique.</p>') +
      (pf.length || pd.length || pw.length
        ? '<h3 class="aqh aqhpol">❄ Polaire</h3><div class="aqpol">' +
          pf.map(fRow).join("") +
          pd.map(dRow).join("") +
          "</div>"
        : "") +
      aqPlInv(e)),
      aqpO(e) && Object.keys(aqpO(e)).length ? (t.dataset.ps = aqpSig(e)) : delete t.dataset.ps);
  };

  /* ---------- Fond nordique : sable → neige, flocons dans l'eau ---------- */
  {
    const _th = tankHTML;
    tankHTML = function (e) {
      let h = _th.apply(this, arguments);
      if (e && e.w) h = h.replace('<div class="tank', '<div data-w="' + e.w + '" class="tank');
      if (e && "polaire" === e.w)
        h = h.replace('<div class="sand"></div>', '<div class="sand"></div>' + aqSnowHTML(20));
      return h;
    };
  }

  /* ---------- Nage propre à chaque espèce (zones, vitesse, pauses) ---------- */
  {
    const _wan = aqWan;
    aqWan = function (e, t, a, s, n) {
      const C = e && e.sw;
      if (!C) return _wan.apply(this, arguments);
      const o = Math.random,
        i = e.id,
        r = AQW[i] || (AQW[i] = { n: 0 });
      if (!n && r.res) return ((r.f = e), (r.q = t), (r.k = s), r.res);
      ((r.f = e), (r.q = t), (r.k = s));
      const l = n ? ++r.n : 0,
        d = 4.6 * C.v * (0.8 + 0.4 * o()),
        f = 96 - 15 * e.sz,
        u = 4 + Math.floor(4 * o()),
        h = [],
        Z = C.z == null ? 1 : C.z,
        zz = () => 0.5 + (o() - 0.5) * Z,
        yy = (b) => C.y[0] + (C.y[1] - C.y[0]) * o() - 16 * (b - 0.5),
        DN = Math.max(30, f),
        XL = -(2 + 15 * e.sz) / DN - 0.03,
        XR = 98 / DN + 0.03;
      let b = n ? n[2] : zz(),
        p = n ? n[0] : -0.06 + 1.12 * o(),
        m = n ? n[1] : yy(b);
      h.push([p, m, b]);
      for (let k = 1; k < u; k++) {
        if (C.rest && o() < C.rest) {
          h.push([p, m, b]);
          continue;
        }
        let x = -0.06 + 1.12 * o();
        (Math.abs(x - p) < 0.12 && (x += x < 0.5 ? 0.16 : -0.16), (p = Math.min(1.06, Math.max(-0.06, x))));
        !C.edge && o() < 0.12 && (p = o() < 0.5 ? XL : XR);
        ((b = zz()),
          (m = C.vert && o() < 0.5 ? (o() < 0.5 ? C.y[0] : C.y[1]) - 16 * (b - 0.5) : yy(b)),
          h.push([p, m, b]));
      }
      const g = [0];
      for (let k = 1; k < h.length; k++) {
        const X = (h[k][0] - h[k - 1][0]) * f,
          Y = 0.8 * (h[k][1] - h[k - 1][1]);
        g.push(
          g[k - 1] +
            Math.max(C.rest ? 3.2 + 3 * o() : 3.5, Math.hypot(X, Y, 22 * (h[k][2] - h[k - 1][2])) / d),
        );
      }
      const E = g[g.length - 1];
      let y = r.dir || 1,
        v = "",
        A = "";
      for (let k = 0; k < h.length; k++) {
        const T = ((g[k] / E) * 100).toFixed(2);
        A += `${T}%{translate:calc(var(--tx)*${h[k][0].toFixed(3)}) 0;top:${(h[k][1] + 16 * (h[k][2] - 0.5)).toFixed(1)}%;scale:${(0.78 + 0.9 * h[k][2]).toFixed(2)};--aqz:${h[k][2].toFixed(2)};animation-timing-function:ease-in-out}`;
        if (k < h.length - 1) {
          const X = (h[k + 1][0] - h[k][0]) * f;
          (Math.abs(X) > 1.5 && (y = X > 0 ? 1 : -1),
            (v += 0 === k ? `0%{transform:scaleX(${y})}` : `${T}%{transform:scaleX(${y})}`));
        }
      }
      ((v += `100%{transform:scaleX(${y})}`), (r.dir = y), (r.end = h[h.length - 1]));
      const S = `.tank .fx[data-id="${i}"]`,
        x = l ? "-" + l : "",
        M = n ? "0s" : -(o() * E * 0.9).toFixed(2) + "s";
      return (r.res = {
        D: +E.toFixed(2),
        dl: M,
        css: `@keyframes swx-${i}${x}{${A}}@keyframes flp-${i}${x}{${v}}${S}{animation:swx-${i}${x} ${E.toFixed(2)}s linear ${M} infinite}${S} .fi{animation:flp-${i}${x} ${E.toFixed(2)}s steps(1,end) ${M} infinite}@media(prefers-reduced-motion:reduce){${S},${S} .fi{animation:none}}`,
      });
    };
  }

  /* ---------- Outils d'animation au toucher ---------- */
  const tk = () => document.querySelector("#tank");
  const swimsAll = (fx) =>
    fx.getAnimations({ subtree: !0 }).filter((a) => /^(swx|flp)/.test(a.animationName || ""));
  const dirOf = (fx) => {
    const fi = fx.querySelector(".fi"),
      fr = fx.querySelector(".fr"),
      s = fi ? getComputedStyle(fi).transform : "";
    return (
      ((s && "none" !== s && Math.sign(parseFloat(s.slice(s.indexOf("(") + 1)))) || 1) *
      (fr && fr.classList.contains("x") ? -1 : 1)
    );
  };
  const scl = (fx) => parseFloat(getComputedStyle(fx).scale) || 1;
  const box = (fx) => {
    const t = tk(),
      fi = fx.querySelector(".fi");
    if (!t || !fi) return null;
    const r = fi.getBoundingClientRect(),
      q = t.getBoundingClientRect();
    return {
      x: r.left - q.left + r.width / 2,
      y: r.top - q.top + r.height / 2,
      w: r.width,
      h: r.height,
      top: r.top - q.top,
    };
  };
  const T = (x = 0, y = 0, r = 0, sx = 1, sy = sx) =>
    `translate(${x}px,${y}px) rotate(${r}deg) scale(${sx},${sy})`;
  const part = (k, x, y, du = 1600, v = {}) => {
    const t = tk();
    if (!t) return;
    const i = document.createElement("i");
    ((i.className = "aqp aqp-" + k),
      (i.style.left = x.toFixed(1) + "px"),
      (i.style.top = y.toFixed(1) + "px"),
      i.style.setProperty("--du", du + "ms"));
    (Object.entries(v).forEach(([a, b]) => i.style.setProperty(a, b)),
      t.appendChild(i),
      setTimeout(() => i.remove(), du + 400));
  };
  const R = (a, b) => a + (b - a) * Math.random();
  const bubbles = (x, y, n = 4, sp = 10) => {
    for (let i = 0; i < n; i++)
      part("bub", x + R(-sp, sp), y + R(-4, 4), 1500 + 120 * i, {
        "--dx": R(-14, 14).toFixed(0) + "px",
        "--dl": 110 * i + "ms",
        "--s": R(0.5, 1.2).toFixed(2),
      });
  };
  const spark = (x, y, n = 6, c = "#fff7c2", sp = 26) => {
    for (let i = 0; i < n; i++)
      part("spk", x + R(-sp, sp), y + R(-sp * 0.7, sp * 0.7), 1100, {
        "--c": c,
        "--dl": 70 * i + "ms",
        "--s": R(0.6, 1.3).toFixed(2),
      });
  };
  const glow = (x, y, c, s = 1, du = 1200) => part("glw", x, y, du, { "--c": c, "--s": s });
  const ring = (x, y) => part("ring", x, y, 2600);
  const snow = (x, y, n = 8, sp = 20) => {
    for (let i = 0; i < n; i++)
      part("snw", x + R(-sp, sp), y + R(-6, 6), 2600 + 200 * i, {
        "--dx": R(-24, 24).toFixed(0) + "px",
        "--dy": R(-50, -16).toFixed(0) + "px",
        "--dl": 60 * i + "ms",
        "--s": R(0.5, 1.1).toFixed(2),
      });
  };
  const loop = (rad, d, n = 10, rot = 360) => {
    const f = [];
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * Math.PI * 2;
      f.push(T(d * rad * Math.sin(a), -rad * (1 - Math.cos(a)), -d * (k / n) * rot));
    }
    return f;
  };

  /* Animation propre à chaque animal quand on le touche : [images clés, durée (ms), options] */
  const CK = {
    rouge: (d, c) => [loop(12, d, 10), 1300, { fx: () => bubbles(c.x + d * c.w * 0.4, c.y, 3) }],
    neon: (d, c) => [
      [
        T(),
        { transform: T(d * 70, -4), offset: 0.35, easing: "ease-out" },
        { transform: T(d * 70, -4), offset: 0.55 },
        T(),
      ],
      1200,
      { fx: () => glow(c.x, c.y, "#59d8ff", 0.9) },
    ],
    danio: (d) => [
      [T(), T(16 * d, -10, -10 * d), T(32 * d, 8, 10 * d), T(48 * d, -8, -10 * d), T(60 * d, 0), T()],
      1150,
    ],
    cardinal: (d) => [
      [
        T(),
        { transform: T(18 * d, 0), offset: 0.15 },
        { transform: T(18 * d, 0), offset: 0.3 },
        { transform: T(36 * d, -4), offset: 0.45 },
        { transform: T(36 * d, -4), offset: 0.6 },
        { transform: T(54 * d, 0), offset: 0.75 },
        T(),
      ],
      1500,
    ],
    platy: () => [[T(), T(0, 0, 14), T(0, 0, -14), T(0, 0, 12), T(0, 0, -12), T(0, 0, 8), T()], 900],
    molly: (d, c) => [
      [
        T(),
        T(6 * d, 8, 28 * d),
        T(9 * d, 10, 32 * d),
        T(6 * d, 8, 28 * d),
        T(9 * d, 10, 32 * d),
        T(6 * d, 8, 28 * d),
        T(),
      ],
      1800,
      { pause: 1, fx: () => spark(c.x + d * c.w * 0.5, c.y + c.h * 0.4, 4, "#9fe08a", 8) },
    ],
    betta: () => [
      [
        T(),
        { transform: T(0, -2, -4, 1.3, 1.36), offset: 0.25 },
        { transform: T(0, -2, 4, 1.3, 1.36), offset: 0.7 },
        T(),
      ],
      1600,
      { pause: 1 },
    ],
    gourami: (d, c, s) => {
      const dy = -(c.top - 6) / s;
      return [
        [
          T(),
          { transform: T(4 * d, dy * 0.6, -30 * d), offset: 0.35 },
          { transform: T(6 * d, dy, -8 * d), offset: 0.5 },
          { transform: T(6 * d, dy, -8 * d), offset: 0.62 },
          T(),
        ],
        2800,
        { pause: 1, at: 1350, fx: () => bubbles(c.x + d * c.w * 0.4, 10, 3, 4) },
      ];
    },
    globe: (d, c) => [
      [
        T(),
        { transform: T(0, -4, 0, 1.65), offset: 0.22, easing: "cubic-bezier(.2,1.6,.4,1)" },
        { transform: T(0, -4, 0, 1.6), offset: 0.75 },
        T(),
      ],
      2400,
      { pause: 1, at: 1800, fx: () => bubbles(c.x, c.y, 3) },
    ],
    ange: (d) => [[T(), T(10 * d, -6, -18 * d), T(20 * d, -2, -6 * d), T()], 2200],
    clown: () => [
      [T(), T(-3, 0, 16), T(3, 0, -16), T(-3, 0, 16), T(3, 0, -16), T(-2, 0, 12), T(2, 0, -12), T()],
      1300,
    ],
    hippo: (d, c) => [
      [T(), T(0, -16, 12 * d), T(0, -16, -8 * d), T(0, -2, 6 * d), T(0, -14, 10 * d), T()],
      2200,
      { pause: 1, fx: () => bubbles(c.x, c.y - c.h * 0.3, 2) },
    ],
    discus: () => [[T(), T(0, 0, 0, 0.22, 1), T(), T(0, 0, 0, 0.22, 1), T()], 1100],
    raie: (d) => [loop(26, d, 14), 2600, { pause: 1 }],
    lune: (d) => [
      [T(), { transform: T(0, -8, 72 * d), offset: 0.3 }, { transform: T(0, -8, 72 * d), offset: 0.75 }, T()],
      3200,
      { pause: 1 },
    ],
    tortue: (d, c) => [
      [
        T(),
        { transform: T(-4 * d, 2, 4 * d), offset: 0.2 },
        { transform: T(44 * d, -6, -4 * d), offset: 0.6 },
        T(),
      ],
      2600,
      { fx: () => bubbles(c.x - d * c.w * 0.3, c.y, 3) },
    ],
    hockey: (d, c) => [
      [T(), T(0, -14, 180 * d), T(0, 0, 360 * d)],
      1300,
      { pause: 1, fx: () => spark(c.x, c.y, 7, "#bfe8ff") },
    ],
    gardien: () => [
      [
        T(),
        { transform: T(0, 10, 0, 1.25, 0.7), offset: 0.3 },
        { transform: T(0, 10, 0, 1.25, 0.7), offset: 0.55 },
        { transform: T(0, -6, 0, 0.95, 1.08), offset: 0.75 },
        T(),
      ],
      1200,
    ],
    meduse: () => [
      [
        T(),
        T(0, 2, 0, 1.15, 0.82),
        T(0, -14, 0, 0.9, 1.12),
        T(0, -12, 0, 1.15, 0.82),
        T(0, -28, 0, 0.9, 1.12),
        T(0, -26, 0, 1.12, 0.85),
        T(0, -40, 0, 0.92, 1.1),
        T(),
      ],
      3400,
      { pause: 1 },
    ],
    royal: (d, c) => [
      [
        T(),
        { transform: T(0, -2, 0, 1.3), offset: 0.25 },
        { transform: T(0, -6, 360 * d, 1.3), offset: 0.75 },
        T(0, 0, 360 * d),
      ],
      1800,
      { pause: 1, fx: () => spark(c.x, c.y, 8, "#ffd2f4") },
    ],
    lumignon: (d, c) => [[T(), T(0, -6, 0, 1.15), T()], 1300, { fx: () => glow(c.x, c.y, "#ffe27a", 1.4) }],
    noel: (d, c) => [
      [T(), T(0, -12), T(), T(0, -12), T(), T(0, -12), T()],
      1300,
      { fx: () => snow(c.x, c.y - c.h * 0.4, 6) },
    ],
    etoile: (d, c) => [
      [T(), T(0, 0, 360 * d, 0.7), T(0, -6, 600 * d, 1.2), T(0, 0, 720 * d)],
      1500,
      { pause: 1, fx: () => spark(c.x, c.y, 9, "#e8fbff") },
    ],
    etoile2d: (d) => [
      [T(), T(6, 0), T(-6, 2), T(4, -3), T(-5, 0), T(6, 3), T(-3, -2), T()].map((t) => ({
        transform: t,
        easing: "steps(1,end)",
      })),
      900,
    ],
    sapin: (d, c) => [
      [T(), T(0, 0, 9), T(0, 0, -9), T(0, 0, 7), T(0, 0, -7), T(0, 0, 4), T()],
      1200,
      { fx: () => spark(c.x, c.y, 8, "#ffd66b") },
    ],
    cristalf: (d, c) => [
      [T(), T(0, -4, 0, 1.12), T()],
      1500,
      {
        fi: [{ filter: "none" }, { filter: "brightness(1.6) hue-rotate(50deg)" }, { filter: "none" }],
        fx: () => spark(c.x, c.y, 8, "#ffffff"),
      },
    ],
    boule: (d, c) => [
      [T(), T(18 * d, 0, 180 * d), T(32 * d, 0, 360 * d), T(0, 0, 360 * d)],
      1500,
      { fx: () => snow(c.x, c.y, 6) },
    ],
    koiciel: (d, c) => [
      [
        T(),
        { transform: T(10 * d, -46, -35 * d), offset: 0.4, easing: "ease-out" },
        { transform: T(18 * d, -40, 25 * d), offset: 0.6 },
        T(),
      ],
      2000,
      { pause: 1, fx: () => spark(c.x, c.y - 40, 8, "#ffd2a8") },
    ],
    raieaur: () => [
      [T(), T(0, -8, 0, 1, 0.75), T(0, 4, 0, 1, 1.1), T(0, -8, 0, 1, 0.75), T(0, 4, 0, 1, 1.1), T()],
      2000,
      { fi: [{ filter: "none" }, { filter: "hue-rotate(90deg) brightness(1.2)" }, { filter: "none" }] },
    ],
    /* nouveaux */
    devil: (d) => [
      [
        T(),
        { transform: T(-26 * d, 0), offset: 0.22, easing: "ease-out" },
        { transform: T(-26 * d, 0, 0, 1.12), offset: 0.55 },
        T(),
      ],
      1900,
    ],
    mandarin: () => [
      [T(), T(6, -10, -14), T(-6, -20, 14), T(6, -30, -14), { transform: T(0, -36), offset: 0.7 }, T()],
      2800,
      { pause: 1 },
    ],
    lanterne: (d, c) => [
      [
        T(),
        { transform: T(-4 * d, 2), offset: 0.45 },
        { transform: T(16 * d, -2, 0, 1.08), offset: 0.58, easing: "ease-out" },
        { transform: T(16 * d, -2), offset: 0.7 },
        T(),
      ],
      2200,
      {
        fx: () => (
          glow(c.x + d * c.w * 0.3, c.y - c.h * 0.62, "#7ff0d8", 1, 1700),
          spark(c.x + d * c.w * 0.3, c.y - c.h * 0.62, 5, "#d8fff4", 10)
        ),
      },
    ],
    axolotl: (d, c) => [
      [
        T(),
        { transform: T(-3 * d, 1), offset: 0.2 },
        { transform: T(14 * d, -2, 0, 1.08, 0.95), offset: 0.32, easing: "ease-out" },
        { transform: T(14 * d, -2), offset: 0.5 },
        T(),
      ],
      1600,
      { at: 520, fx: () => bubbles(c.x + d * (c.w * 0.5 + 14), c.y, 2, 3) },
    ],
    loutre: (d, c) => [
      [T(), T(0, 4, 180 * d), T(0, 0, 360 * d), { transform: T(0, 0, 360 * d), offset: 1 }],
      1700,
      { pause: 1, fx: () => bubbles(c.x, c.y, 5, 18) },
    ],
    manchot: (d, c) => [
      [
        T(),
        { transform: T(-4 * d, 0), offset: 0.1 },
        { transform: T(92 * d, -6, -4 * d), offset: 0.45, easing: "ease-out" },
        { transform: T(92 * d, -6), offset: 0.55 },
        T(),
      ],
      1900,
      { trail: 1 },
    ],
    bebeping: (d) => [
      [T(), T(0, -10, -8), T(0, 0, 6), T(0, -10, -8), T(0, 0, 6), T(2 * d, -4, -22 * d), T()],
      1800,
    ],
    /* bébé phoque : petits sauts de marsouin en vagues, nageoire avant qui salue */
    phoque: (d, c) => {
      const f = [];
      for (let k = 0; k <= 12; k++) {
        const a = (k / 12) * Math.PI * 3;
        f.push(T(d * k * 5.5 * (k < 12 ? 1 : 0), -Math.abs(Math.sin(a)) * 16, -d * Math.cos(a) * 22));
      }
      return [f, 2100, { fx: () => bubbles(c.x, c.y + c.h * 0.2, 4, 18) }];
    },
    /* béluga : hoche son melon et chante (notes) puis souffle un anneau de bulles */
    beluga: (d, c) => [
      [T(), { transform: T(0, -3, -4 * d), offset: 0.3 }, { transform: T(0, -3, -4 * d), offset: 0.6 }, T()],
      2800,
      {
        fx: () => {
          for (let i = 0; i < 4; i++)
            part("note", c.x + d * c.w * 0.4, c.y - c.h * 0.2, 1700, {
              "--dl": 220 * i + "ms",
              "--dx": d * (12 + 10 * i) + "px",
              "--n": i % 2 ? '"♫"' : '"♪"',
            });
          setTimeout(() => ring(c.x + d * c.w * 0.46, c.y - c.h * 0.05), 1300);
        },
      },
    ],
    /* bébé narval : lève sa défense vers la surface et la secoue, comme les narvals qui « croisent le fer » */
    narval: (d, c) => [
      [
        T(),
        { transform: T(10 * d, -8, -6 * d), offset: 0.35 },
        { transform: T(18 * d, -10, -6 * d), offset: 0.6 },
        T(),
      ],
      2600,
      { at: 700, fx: () => spark(c.x + d * c.w * 0.48, c.y - c.h * 0.2, 6, "#fffaf0", 10) },
    ],
  };
  const fall = [
    (d) => [loop(10, d, 8), 1200],
    () => [[T(), T(0, 0, 14), T(0, 0, -14), T(0, 0, 10), T()], 1000],
    (d) => [[T(), T(40 * d, -4), T()], 1100],
  ];
  /* Animation propre à chaque nouvel animal quand il vient de manger */
  const FD = {
    devil: (d, c) => [
      [
        T(),
        { transform: T(0, 18, 0), offset: 0.35 },
        { transform: T(0, 18, -4 * d, 1.08), offset: 0.75 },
        T(),
      ],
      3200,
      { pause: 1, at: 1200, fx: () => bubbles(c.x, c.y + 18, 2, 6) },
    ],
    mandarin: (d, c) => [
      [T(), T(-5, -4, -8), T(5, -8, 8), T(-5, -4, -8), T(5, -8, 8), T()],
      2200,
      { pause: 1, fx: () => spark(c.x, c.y, 8, "#ffb347", 16) },
    ],
    lanterne: (d, c) => [
      [T(), T(0, -3, 0, 1.06), T(), T(0, -3, 0, 1.06), T()],
      2000,
      {
        fx: () => {
          for (let i = 0; i < 3; i++)
            setTimeout(() => glow(c.x + d * c.w * 0.3, c.y - c.h * 0.62, "#7ff0d8", 0.8, 600), 500 * i);
          setTimeout(() => bubbles(c.x + d * c.w * 0.4, c.y, 1, 2), 1500);
        },
      },
    ],
    axolotl: (d, c) => [
      [T(), T(0, 0, 6), T(0, 0, -6), T(0, 0, 6), T(0, 0, -6), T()],
      1800,
      { pause: 1, at: 1300, fx: () => bubbles(c.x + d * c.w * 0.5, c.y, 1, 2) },
    ],
    loutre: (d, c) => [
      [
        T(),
        { transform: T(0, -6, 180 * d), offset: 0.3 },
        { transform: T(0, -9, 180 * d), offset: 0.5 },
        { transform: T(0, -6, 180 * d), offset: 0.7 },
        T(0, 0, 360 * d),
      ],
      3000,
      { pause: 1, fx: () => setTimeout(() => bubbles(c.x, c.y - 10, 3, 10), 900) },
    ],
    manchot: (d, c, s) => {
      const dy = -(c.top - 4) / s;
      return [
        [
          T(),
          { transform: T(30 * d, dy, -40 * d), offset: 0.4, easing: "ease-out" },
          { transform: T(44 * d, dy + 6, 30 * d), offset: 0.55 },
          T(),
        ],
        2400,
        {
          pause: 1,
          at: 950,
          fx: () => (bubbles(c.x + 30 * d, 12, 6, 16), spark(c.x + 30 * d, 10, 4, "#ffffff", 14)),
        },
      ];
    },
    phoque: (d, c) => [
      [T(), T(8 * d, -6, 180 * d), T(16 * d, 0, 360 * d), T(0, 0, 360 * d)],
      1800,
      { pause: 1, fx: () => bubbles(c.x, c.y, 5, 16) },
    ],
    bebeping: (d, c) => [
      [T(), T(-4, -8, -10), T(4, 0, 10), T(-4, -8, -10), T(4, 0, 10), T()],
      1900,
      { tap: 1, fx: () => spark(c.x, c.y - c.h * 0.5, 5, "#ffd6e2", 12) },
    ],
    beluga: (d, c) => [
      [T(), { transform: T(0, -6, -6 * d), offset: 0.3 }, { transform: T(0, -6, -6 * d), offset: 0.7 }, T()],
      3000,
      {
        pause: 1,
        at: 500,
        fx: () => {
          for (let i = 0; i < 12; i++)
            setTimeout(
              () =>
                part("bub", c.x + d * c.w * 0.18 + R(-4, 4), c.y - c.h * 0.42, 1600, {
                  "--dx": R(-10, 10).toFixed(0) + "px",
                  "--s": R(0.5, 1.1).toFixed(2),
                }),
              90 * i,
            );
        },
      },
    ],
    narval: (d, c) => [
      loop(20, d, 12),
      3000,
      { pause: 1, fx: () => spark(c.x + d * c.w * 0.48, c.y, 6, "#fffaf0", 12) },
    ],
  };
  window.aqFedAnim = (id) => FD[id] && aqClickAnim(id, FD);
  {
    const _fd = aqFeed;
    aqFeed = function () {
      const t = Date.now(),
        r = _fd.apply(this, arguments);
      if (r)
        aqOn(aqRead()).forEach((F) => {
          if (!FD[F.id]) return;
          const go = () => {
            if (Date.now() - t > 2e4) return;
            if (AQS && AQS.F[F.id] && "done" !== AQS.F[F.id].mode) return setTimeout(go, 300);
            setTimeout(() => aqFedAnim(F.id), 200 + 400 * Math.random());
          };
          setTimeout(go, 1200);
        });
      return r;
    };
  }
  window.aqClickAnim = (id, G) => {
    const fx = document.querySelector('.tank .fx[data-id="' + id + '"]');
    if (!fx || fx._ck || fx._hd || wRM) return;
    if (AQS && AQS.F[id] && "done" !== AQS.F[id].mode) return;
    if (!G && "devil" === id && Math.random() < 0.6 && aqCaveHide(fx, 1)) return;
    const c = box(fx);
    if (!c) return;
    const d = dirOf(fx),
      s = scl(fx),
      g = (G || CK)[id] || fall[hs(id) % fall.length],
      [fr, du, o = {}] = g(d, c, s),
      fy = fx.querySelector(".fy");
    if (!fy) return;
    fx._ck = 1;
    if (o.tap || G) (fx.classList.add("tap"), setTimeout(() => fx.classList.remove("tap"), du));
    const an = o.pause ? swimsAll(fx) : [];
    an.forEach((a) => a.pause());
    const kf = fr.map((x) => ("string" == typeof x ? { transform: x } : x));
    const A = fy.animate(kf, { duration: du, easing: "ease-in-out", composite: "add" });
    o.fi && fx.querySelector(".fi") && fx.querySelector(".fi").animate(o.fi, { duration: du });
    o.fx && setTimeout(o.fx, o.at || 0);
    if (o.trail) {
      let k = 0;
      const tm = setInterval(() => {
        const b = box(fx);
        b &&
          part("bub", b.x - d * b.w * 0.45, b.y + R(-4, 4), 1300, {
            "--dx": R(-8, 8).toFixed(0) + "px",
            "--s": R(0.4, 0.9).toFixed(2),
          });
        ++k > 9 && clearInterval(tm);
      }, 90);
    }
    const end = () => {
      fx._ck = 0;
      an.forEach((a) => {
        try {
          a.play();
        } catch (x) {}
      });
    };
    ((A.onfinish = end), (A.oncancel = end));
    try {
      sfx(560 + (hs(id) % 9) * 70, 0.18);
      vib(10);
    } catch (x) {}
  };
  act.aqfish = (e) => {
    const t = document.querySelector('.tank .fx[data-id="' + e + '"]');
    (t &&
      (t.classList.remove("tap"),
      t.offsetWidth,
      t.classList.add("tap"),
      clearTimeout(t._tp),
      (t._tp = setTimeout(() => t.classList.remove("tap"), 1600))),
      aqClickAnim(e));
  };

  /* ---------- Grotte de glace : cachette ---------- */
  let CV = null;
  const cave = () => document.querySelector('#tank .dc[data-id="pgrotte"]:not(.lgo)');
  window.aqCaveHide = (fx, now) => {
    const c = cave();
    if (!c || !fx || fx._ck || fx._hd || wRM || (CV && CV.fx && CV.fx.isConnected) || $("#tank.ed"))
      return !1;
    if (AQS && Object.values(AQS.F).some((f) => "done" !== f.mode)) return !1;
    const fy = fx.querySelector(".fy"),
      fi = fx.querySelector(".fi");
    if (!fy || !fi) return !1;
    const cr = c.getBoundingClientRect(),
      r = fi.getBoundingClientRect(),
      s = scl(fx),
      dx = (cr.left + cr.width * 0.5 - (r.left + r.width / 2)) / s,
      dy = (cr.top + cr.height * 0.78 - (r.top + r.height / 2)) / s,
      fz = (cr.height * 0.32) / s,
      fr = fx.querySelector(".fr"),
      tw = (dx >= 0 ? 1 : -1) !== dirOf(fx);
    tw && fr && fr.classList.toggle("x");
    const an = swimsAll(fx);
    an.forEach((a) => a.pause());
    fx._hd = 1;
    const A = fy.animate(
      [
        { transform: T() },
        { transform: T(dx, dy + fz, 0, 1.08), offset: 0.6 },
        { transform: T(dx, dy + fz * 0.3, 0, 0.55), offset: 0.82 },
        { transform: T(dx, dy, 0, 0.06) },
      ],
      { duration: now ? 1900 : 3400, easing: "ease-in-out", fill: "forwards", composite: "add" },
    );
    CV = { fx, fy, c, A, an, tw, dx, dy, fz, tm: 0 };
    A.oncancel = () => {
      if (!CV || CV.fx !== fx || fx.classList.contains("aqhd")) return;
      (clearTimeout(CV.tm), (CV = null), (fx._hd = 0));
      tw && fr && fr.classList.toggle("x");
      an.forEach((a) => {
        try {
          a.play();
        } catch (x) {}
      });
    };
    A.onfinish = () => {
      if (!CV || CV.fx !== fx) return;
      (fx.classList.add("aqhd"),
        c.classList.add("occ"),
        (CV.tm = setTimeout(aqCaveOut, 16e3 + 2e4 * Math.random())));
    };
    return !0;
  };
  window.aqCaveOut = () => {
    if (!CV) return;
    const { fx, fy, c, A, an, tw, dx, dy, fz } = CV;
    (clearTimeout(CV.tm), (CV = null));
    if (!fx.isConnected) return;
    (c.classList.remove("occ"), fx.classList.remove("aqhd"));
    const B = fy.animate(
      [
        { transform: T(dx, dy, 0, 0.06) },
        { transform: T(dx, dy + fz * 0.3, 0, 0.55), offset: 0.2 },
        { transform: T(dx, dy + fz, 0, 1.08), offset: 0.42 },
        { transform: T() },
      ],
      {
        duration: 3000,
        easing: "ease-out",
        composite: "add",
      },
    );
    A.cancel();
    const end = () => {
      fx._hd = 0;
      tw && fx.querySelector(".fr") && fx.querySelector(".fr").classList.toggle("x");
      an.forEach((a) => {
        try {
          a.play();
        } catch (x) {}
      });
    };
    ((B.onfinish = end), (B.oncancel = end));
    const b = c.getBoundingClientRect(),
      q = tk() && tk().getBoundingClientRect();
    q && bubbles(b.left - q.left + b.width / 2, b.top - q.top + b.height * 0.7, 4, 10);
  };
  setInterval(() => {
    try {
      if (CV && !CV.fx.isConnected) (clearTimeout(CV.tm), (CV = null));
      const t = tk();
      if (!t || document.hidden || CV || t.classList.contains("ed") || !cave() || Math.random() > 0.3) return;
      const L = [...t.querySelectorAll(".fx")].filter((x) => {
        const F = FISH.find((f) => f.id === x.dataset.id);
        return F && F.hide && !x._ck && !x._hd;
      });
      L.length && aqCaveHide(L[Math.floor(Math.random() * L.length)]);
    } catch (x) {}
  }, 15e3);

  /* ---------- Décorations polaires au toucher ---------- */
  {
    const _dc = act.aqdc;
    act.aqdc = (e) => {
      const el = document.querySelector('.tank .dc[data-id="' + e + '"]:not(.lgo)'),
        t = tk();
      if (!el || !t || !["pglace", "psapin", "pgrotte"].includes(e)) return _dc(e);
      /* décors peints (decors-peints.js) : leur réaction au toucher est dans le dessin (.dtap) ;
         la grotte libère en plus le poisson caché */
      if (window.AQPEINT && AQPEINT.fait[e]) {
        "pgrotte" === e && CV && CV.c === el && aqCaveOut();
        return _dc(e);
      }
      const r = el.getBoundingClientRect(),
        q = t.getBoundingClientRect(),
        x = r.left - q.left,
        y = r.top - q.top;
      if ("pgrotte" === e) {
        if (CV && CV.c === el) return (aqCaveOut(), sfx(700, 0.2), vib(10));
        return;
      }
      el.classList.remove("ptap");
      (el.getBoundingClientRect(),
        el.classList.add("ptap"),
        clearTimeout(el._pt),
        (el._pt = setTimeout(() => el.classList.remove("ptap"), 2200)));
      if ("pglace" === e) {
        for (let i = 0; i < 6; i++)
          part("shd", x + r.width * R(0.3, 0.7), y + r.height * R(0.15, 0.5), 2400, {
            "--dx": R(-40, 40).toFixed(0) + "px",
            "--dy": R(-90, -40).toFixed(0) + "px",
            "--rt": R(-200, 200).toFixed(0) + "deg",
            "--dl": 60 * i + "ms",
            "--s": R(0.6, 1.2).toFixed(2),
          });
        spark(x + r.width * 0.5, y + r.height * 0.35, 6, "#e8fbff", r.width * 0.3);
        (sfx(1568, 0.16), setTimeout(() => sfx(2093, 0.2), 120));
      } else {
        snow(x + r.width * 0.5, y + r.height * 0.4, 14, r.width * 0.35);
        sfx(440, 0.2);
      }
      vib(10);
    };
  }
})();
