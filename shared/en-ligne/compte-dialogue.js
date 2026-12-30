(() => {
  const sha = async (t) =>
    [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
  const gF = (g) => (g && g.f && typeof FISH !== "undefined" && FISH.find((x) => x.id === g.f)) || null;
  const show = (g) => {
    const o = document.createElement("div");
    o.className = "sfr";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.innerHTML =
      '<div class="glass sfc"><h2 style="margin:0">🎁 Cadeau</h2><p class="note" style="margin:14px 0">' +
      esc(g.m || "") +
      "</p>" +
      (+g.n ? '<p style="font-weight:800;font-size:22px;margin:0 0 14px">+' + (+g.n || 0) + " 🫧</p>" : "") +
      (gF(g)
        ? '<div style="width:140px;margin:0 auto 6px">' +
          fishSVG(gF(g)) +
          '</div><p style="font-weight:800;margin:0 0 14px">' +
          esc(gF(g).n) +
          "</p>"
        : "") +
      '<button class="btn">Merci !</button></div>';
    o.querySelector("button").onclick = () => o.remove();
    document.body.appendChild(o);
    try {
      sfx(880, 0.2);
    } catch (e) {}
  };
  let att = 0;
  const chk = async () => {
    try {
      // un cadeau ne s'ouvre pas par-dessus une partie : il attend l'accueil (v2086, demandé)
      if (!surAccueil()) return void (att || (att = setTimeout(() => ((att = 0), chk()), 3000)));
      const u = window.__fb && window.__fb.u;
      /* cadeaux ciblés par uid (« u », v1882 : rien de devinable dans le dépôt public) ou, avant, par l'empreinte du courriel (« h ») */
      const id = (window.__fb && window.__fb.id) || "";
      if (!u || (u === "compte" && !id)) return;
      const r = await fetch(
        "https://raw.githubusercontent.com/atplab/calmos/main/gifts.json?" + Date.now().toString(36),
        { cache: "no-store" },
      );
      if (!r.ok) return;
      const j = await r.json();
      if (!j || !Array.isArray(j.gifts)) return;
      const h = u === "compte" ? "-" : await sha(String(u).trim().toLowerCase()),
        moi = (g) => !!g && ((!!id && g.u === id) || (!!g.h && g.h === h)),
        d = st.get("gift:done", []);
      /* Packs offerts à un compte (déc. 2026) : liste à part « packs » [{id, h, pk, m}], que les anciennes versions
         ignorent (sinon elles marqueraient le cadeau comme reçu sans savoir le donner). Pouponnière = sa carte de
         cadeau, montrée même si le pack est déjà possédé ; autre pack = aqPkGrant + carte générique. */
      for (const g of Array.isArray(j.packs) ? j.packs : []) {
        if (!moi(g) || !g.pk || d.includes(g.id)) continue;
        d.push(g.id);
        st.set("gift:done", d.slice(-50));
        /* pack offert : noté dans pk:don pour que la vérification des packs par le serveur (achats.js) le garde */
        st.set("pk:don", [...new Set([].concat(st.get("pk:don", []) || [], g.pk))].slice(-20));
        if ("pouponniere" === g.pk && window.AQPOU && AQPOU.redonner) AQPOU.redonner();
        else {
          try {
            window.aqPkGrant && aqPkGrant(g.pk, 1);
          } catch (e) {}
          show(g);
        }
        return;
      }
      /* Bulles retirées d'un compte (v2223, demandé) : liste à part « retraits » [{id, h, n}], ignorée par les anciennes
         versions. rtr:done voyage avec le compte (synchro-cles.js) : on attend la synchro, donc une seule fois en tout. */
      if (!(st.get("sync:acc", !1) && !Sy.synced))
        for (const g of Array.isArray(j.retraits) ? j.retraits : []) {
          const f = [].concat(st.get("rtr:done", []) || []);
          if (!moi(g) || !(+g.n > 0) || f.includes(g.id)) continue;
          st.set("rtr:done", f.concat(g.id));
          fl = Math.max(0, fl - +g.n);
          st.set("fl", fl);
          try {
            chip();
          } catch (e) {}
          shToast((+g.n).toLocaleString("fr-FR") + " bulles retirées de ton compte.");
          return;
        }
      for (const g of j.gifts) {
        if (!moi(g) || d.includes(g.id)) continue;
        d.push(g.id);
        st.set("gift:done", d.slice(-50));
        fl += Math.max(0, Math.min(5e3, +g.n || 0));
        st.set("fl", fl);
        if (gF(g)) {
          const a = st.get("aq", null) || {
            f: {},
            d: {},
            p: {},
            ws: ["nuit"],
            w: "nuit",
            at: 0,
            fc: Date.now(),
            wc: Date.now(),
          };
          a.f = a.f || {};
          a.f[g.f] ||
            (a.f[g.f] = {
              t: Date.now() - 576e5,
              on: Object.values(a.f).filter((x) => x && x.on).length < 20 ? 1 : 0,
              n: gF(g).n,
            });
          st.set("aq", a);
          try {
            $("#tank") && aquaRefresh();
          } catch (e) {}
        }
        try {
          chip();
        } catch (e) {}
        show(g);
        break;
      }
    } catch (e) {}
  };
  setTimeout(chk, 6000);
  setInterval(chk, 9e4);
})();
