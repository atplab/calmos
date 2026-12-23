/* Bouquets du jardin (v2092) : 3 à 5 fleurs cueillies dans un vase en coquillage.
   - Dans l'aquarium : un vrai décor (« jdbouquet », jamais en vente), qu'on déplace, agrandit ou range comme les autres ; un seul bouquet
     à la fois, il ne fane pas et le suivant le remplace. Sa composition est dans jd.bq = { L: [{ e, c }], t, de }.
   - À un ami : un message de conversation { k: "bqt", b: code, x: texte } ; les versions d'avant montrent le texte. Rien à changer
     dans firestore.rules (cv/<id> ne regarde que la taille et l'auteur). L'ami peut le poser dans son aquarium.
   code : espèces séparées par des points, couleur rare après un tiret (« rubis.laitue-dore.anemone »). */
window.BQJ = (() => {
  if (!window.JD || !window.JDD || typeof DECO === "undefined") return null;
  const J = JD, D = JDD, F = D.F, ID = "jdbouquet";
  const lireCode = (b) =>
    String(b || "").split(".").slice(0, 5).map((o) => o.split("-")).filter(([e]) => J.ES[e]).map(([e, c]) => (c && J.VAR[c] ? { e, c } : { e }));
  const code = (L) => L.map((x) => x.e + (x.c ? "-" + x.c : "")).join(".");
  /* repère 100 × 100, le vase posé en bas ; les tiges partent du col, la plus haute au milieu */
  /* petite étoile de mer qui tient le lien */
  const ETO = "M" + Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 2.3 : 5.4, a = -Math.PI / 2 + (i * Math.PI) / 5; return F(r * Math.cos(a)) + " " + F(r * Math.sin(a)); }).join("L") + "Z";
  const VASE = (g) =>
    `<ellipse cx="50" cy="97" rx="20" ry="2.600" fill="#04202e" opacity=".22"/><path d="M37 68C28 76 27 90 36 96h28c9-6 8-20-1-28Z" fill="url(#${g})"/><path d="M63 68c9 8 10 22 1 28H52c10-6 13-18 11-28Z" fill="#d98f86" opacity=".4"/>${[-9, -4.5, 0, 4.5, 9].map((x) => `<path d="M${F(50 + x)} 69Q${F(50 + x * 2)} 82 ${F(50 + x * 1.15)} 95" stroke="#d99a8c" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/>`).join("")}<path d="M33.500 78c-1 6 .5 11 3.500 14.500" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/><path d="M34 69.500c2.500-3.500 5-1 8-2.700 2.500 2 5.500 2 8 0 2.500 2 5.500 2 8 0 3 1.700 5.500-.8 8 2.700-3 3.500-29 3.500-32 0Z" fill="#fff3ea"/><path d="M34 69.500c3 3.500 29 3.500 32 0-1 3.800-30 4-32 0Z" fill="#d99a8c" opacity=".55"/><path d="M35 81.500c9.500 3.600 20.500 3.600 30 0" stroke="#2f7a72" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M35 81c9.500 3.600 20.500 3.600 30 0" stroke="#55b3a4" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="${ETO}" fill="#c9523c" transform="translate(50.500 85.200)" stroke="#c9523c" stroke-width="1.600" stroke-linejoin="round"/><path d="${ETO}" fill="#ff9c6e" transform="translate(50 84.500)" stroke="#ff9c6e" stroke-width="1.200" stroke-linejoin="round"/><path d="M50 84.500v-3.600M50 84.500l3.400-1.100M50 84.500l2.100 2.900M50 84.500l-2.100 2.900M50 84.500l-3.400-1.100" stroke="#ffe0c4" stroke-width=".9" stroke-linecap="round"/>`;
  let nb = 0;
  function dessin(L) {
    const n = L.length, g = "bqv" + ++nb, m = (n - 1) / 2;
    const tige = L.map((x, i) => {
      const sp = J.ES[x.e], u = m ? (i - m) / m : 0, h = 58 - 13 * Math.abs(u), z = h / (J.HT[sp.tp] * 1.02);
      return [Math.abs(u), `<g transform="translate(${F(50 + u * 7)} 71) rotate(${F(u * 40)})">${D.plant(sp.tp, 0, 0, Math.min(z, 0.62), J.palette(x), 4, { seed: 41 + i * 13 })}</g>`];
    });
    /* le milieu derrière, les côtés devant */
    return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff0e6"/><stop offset=".55" stop-color="#f8cdbf"/><stop offset="1" stop-color="#e0a196"/></linearGradient></defs>${tige.sort((a, b) => a[0] - b[0]).map((o) => o[1]).join("")}${VASE(g)}`;
  }
  const svg = (L) => `<svg class="bqsv" viewBox="${L.length ? "-4 4 108 98" : "18 48 64 52"}" aria-hidden="true">${dessin(L)}</svg>`;

  /* ---------- le décor de l'aquarium ---------- */
  let cache = ["", ""];
  const pose = () => {
    const b = J.lire().bq, L = b && Array.isArray(b.L) ? b.L.filter((x) => x && J.ES[x.e]) : [];
    return L.length ? L : lireCode("rubis.laitue.anemone");
  };
  DECO.push({
    id: ID,
    n: "Ton bouquet",
    g: "jd",
    p: 0,
    p0: 0,
    pb: 0,
    x: 36,
    b: 15,
    w: 20,
    cache: 1 /* ni en boutique ni dans la vitrine des amis */,
    get svg() {
      const L = pose(), k = code(L);
      if (cache[0] !== k) cache = [k, dessin(L)];
      return cache[1];
    },
  });
  const CLES = ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aqpo"];
  function poser(L, de) {
    const s = J.lire();
    s.bq = Object.assign({ L: L.map((x) => (x.c ? { e: x.e, c: x.c } : { e: x.e })), t: Date.now() }, de && { de });
    s.xp++;
    J.ecrire(s);
    document.querySelector(".aqfs") || act.tab("aqua");
    const e = aqRead(), plein = 1 !== e.d[ID] && aqDecN(e) >= aqMaxD();
    /* un seul bouquet : s'il était dans un autre aquarium, il quitte cet aquarium-là */
    const ici = window.AQMD ? { b: "aq2", c: "aq3", d: "aq4", e: "aq5", f: "aq6", po: "aqpo" }[AQMD()] || "aq" : "aq";
    CLES.forEach((k) => {
      const o = k !== ici && st.get(k, null);
      o && o.d && void 0 !== o.d[ID] && (delete o.d[ID], st.set(k, o));
    });
    e.d[ID] = plein ? 0 : 1;
    aqSave(e);
    aquaRefresh();
    AQVUE.allerJ(0);
    try {
      [659, 784, 988].forEach((f, i) => setTimeout(() => sfx(f, 0.12), i * 90));
    } catch (x) {}
    setTimeout(() => msg(plein ? T("Ton aquarium est plein : le bouquet est dans l’inventaire.") : T("Ton bouquet est dans l’aquarium. Garde le doigt dessus pour le déplacer.")), 900);
  }

  /* ---------- offrir à un ami ---------- */
  let apres = null, bq = "";
  const amis = () => {
    try {
      const me = st.get("soc:me", null);
      return SO.uid && me ? Object.keys(me.fr || {}).filter((f) => me.fr[f] > 0 && SO.P[f] && !cvBk(f)) : [];
    } catch (e) {
      return [];
    }
  };
  function offrir(c, fini) {
    const L = amis();
    bq = c;
    apres = fini;
    if (!L.length) return msg(T("Pour offrir un bouquet, il te faut un ami dans Social. Tu peux le garder pour ton aquarium."));
    const nom = (f) => esc(cvNm(f));
    J.feuille(`<div class="bqam"><div class="bqap">${svg(lireCode(c))}</div>${L.sort((a, b) => cvNm(a).localeCompare(cvNm(b))).map((f) => `<button data-a="bqam" data-v="${esc(f)}"><span>${window.PORT && PORT.avatar ? PORT.avatar(f, SO.P[f]) : ""}</span><b>${nom(f)}</b></button>`).join("")}</div>`, { t: T("Offrir le bouquet à") });
  }
  async function envoyer(f) {
    if (!bq || !amis().includes(f)) return;
    const c = bq, n = cvNm(f), L = lireCode(c);
    bq = "";
    J.fermer();
    msg(T("Le bouquet part…"));
    const ok = await cvSend(f, { t: Date.now(), k: "bqt", b: c, x: "💐 " + L.map((x) => J.nomP(x)).join(", ") });
    if (!ok) return msg(T("Le bouquet n’est pas parti. Réessaie quand tu as du réseau."));
    apres && apres();
    apres = null;
    try {
      [784, 988, 1318].forEach((q, i) => setTimeout(() => sfx(q, 0.12), i * 90));
    } catch (e) {}
    msg(T("Bouquet offert à {n} !", { n }));
  }
  /* dans la conversation (conversations.js et port.js) */
  function message(x, cls, heure) {
    const L = lireCode(x.b);
    if (!L.length) return "";
    return `<div class="cvs cvbq${x.me ? " me" : ""}${cls}">${svg(L)}<b>${T(x.me ? "Ton bouquet" : "Un bouquet pour toi")}</b>${x.me ? "" : `<button class="pt-wh" data-a="bqrec" data-v="${code(L)}">${T("Mettre dans mon aquarium")}</button>`}<small>${heure}</small></div>`;
  }
  setTimeout(
    () =>
      Object.assign(act, {
        bqam: envoyer,
        bqrec(c) {
          const L = lireCode(c);
          if (!L.length) return;
          act.tab("aqua");
          setTimeout(() => poser(L, 1), 60);
        },
      }),
    0,
  );
  return { svg, code, lire: lireCode, poser, offrir, message, ID };
})();
