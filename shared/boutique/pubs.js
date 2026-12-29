const ADS = { off: 1, client: "", reward: 50, limit: 6, window: 6 * 60 * 60 * 1e3 };
let ADSL = 0;
function adsWindow() {
  const now = Date.now(),
    raw = st.get("ads:w", []),
    list = Array.isArray(raw)
      ? raw.filter((t) => Number.isFinite(t) && t > now - ADS.window && t < now + 6e4).sort((a, b) => a - b)
      : [];
  list.length === (Array.isArray(raw) ? raw.length : 0) || st.set("ads:w", list);
  return list;
}
function adsLeft() {
  return Math.max(0, ADS.limit - adsWindow().length);
}
function adsWait() {
  const t = adsWindow();
  if (t.length < ADS.limit) return "";
  const n = Math.max(1, Math.ceil((t[0] + ADS.window - Date.now()) / 6e4)),
    h = Math.floor(n / 60),
    m = n % 60;
  return h ? h + " h" + (m ? " " + m + " min" : "") : m + " min";
}
function adsMode() {
  if (ADS.off) return "";
  if (window.CalmosAds && typeof window.CalmosAds.showRewarded === "function") return "native";
  if (inStore()) return "";
  return ADS.client ? "web" : "";
}
function adsLoad() {
  if (ADSL || adsMode() !== "web") return;
  ADSL = 1;
  window.adsbygoogle = window.adsbygoogle || [];
  window.adBreak = window.adConfig = function (o) {
    window.adsbygoogle.push(o);
  };
  const s = document.createElement("script");
  s.async = !0;
  s.crossOrigin = "anonymous";
  s.src =
    "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(ADS.client);
  s.dataset.adFrequencyHint = "30s";
  s.onerror = () => {
    ADSL = -1;
  };
  document.head.appendChild(s);
  adConfig({ preloadAdBreaks: "on", sound: "on" });
}
function adsMute(m) {
  try {
    AC && [AC, AM].forEach((c) => (m ? c.suspend() : c.resume()));
  } catch (e) {}
}
function adsGrant() {
  const d = adsWindow();
  if (d.length >= ADS.limit) return adsCard();
  (d.push(Date.now()), st.set("ads:w", d), (fl = Math.min(1e8, fl + ADS.reward)), st.set("fl", fl));
  try {
    chip();
  } catch (e) {}
  shToast("+" + ADS.reward + " 🫧 — merci d’avoir regardé !");
  try {
    schedulePush();
  } catch (e) {}
  adsCard();
}
function adsCard() {
  const e = document.getElementById("shad");
  if (!e) return;
  if (ADS.off) return void (e.style.display = "none");
  const m = adsMode(),
    l = adsLeft();
  e.innerHTML = `<span class="shai">🎬</span><span class="shat"><b>Regarder une pub</b><small>${m ? (l ? "+" + ADS.reward + " 🫧 · " + l + " pub" + (l > 1 ? "s" : "") + " disponible" + (l > 1 ? "s" : "") + " sur 6 h" : "Limite atteinte · de nouveau dans " + adsWait()) : "Bientôt disponible"}</small></span><button class="shab" data-a="adWatch" data-net${m && l ? "" : " disabled"}>${m ? (l ? "+" + ADS.reward + " 🫧" : "Reviens plus tard") : "Bientôt"}</button>`;
}
act.adWatch = async () => {
  const m = adsMode();
  if (!m || !adsLeft() || window.__adBusy) return;
  if (!0 !== st.get("ads:c", !1)) {
    if (document.getElementById("adc")) return;
    const e = document.createElement("div");
    ((e.className = "sfr"),
      (e.id = "adc"),
      e.setAttribute("role", "dialog"),
      e.setAttribute("aria-modal", "true"),
      (e.innerHTML =
        '<div class="glass sfc apmc"><h2>Regarder une pub ?</h2><p class="apd2">Les pubs sont fournies par Google. Pour les afficher, Google peut utiliser un identifiant publicitaire de ton appareil, selon ses propres règles. Tu peux refuser : le jeu reste complet, tu ne gagnes simplement pas de bulles avec les pubs. Tu peux retirer ton consentement à tout moment dans Réglages › À propos.</p><button class="btn" data-a="adYes">J’accepte, voir la pub</button><button class="btn alt" data-a="adNo">Non merci</button></div>'),
      document.body.appendChild(e));
    return;
  }
  window.__adBusy = 1;
  const b = document.querySelector('[data-a="adWatch"]');
  b && ((b.disabled = !0), (b.textContent = "…"));
  const done = () => {
    window.__adBusy = 0;
    adsCard();
  };
  if (m === "native") {
    adsMute(1);
    try {
      const ok = await window.CalmosAds.showRewarded();
      ok ? adsGrant() : shToast("Pub interrompue : pas de bulles cette fois.");
    } catch (e) {
      shToast("Aucune pub disponible pour l’instant. Réessaie plus tard.");
    }
    adsMute(0);
    return done();
  }
  adsLoad();
  if (ADSL < 0) {
    shToast("Les pubs sont bloquées sur cet appareil.");
    return done();
  }
  let got = 0;
  adBreak({
    type: "reward",
    name: "boutique-bulles",
    beforeAd: () => adsMute(1),
    afterAd: () => adsMute(0),
    beforeReward: (s) => s(),
    adViewed: () => {
      got = 1;
      adsGrant();
    },
    adDismissed: () => shToast("Pub interrompue : pas de bulles cette fois."),
    adBreakDone: (i) => {
      !got &&
        i &&
        i.breakStatus &&
        !/viewed|dismissed/.test(i.breakStatus) &&
        shToast("Aucune pub disponible pour l’instant. Réessaie plus tard.");
      done();
    },
  });
};
