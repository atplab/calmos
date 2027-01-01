/* Pont natif Calmos (Capacitor) : marque l'app "en magasin" et expose CalmosAds (AdMob),
   CalmosAuth (connexion Google native) et CalmosBilling (Google Play Billing). */
(function () {
  try { sessionStorage.setItem('twa', '1'); } catch (e) {}
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var PL = C.Plugins || {};

  /* ---- À REMPLACER avant la publication (voir PUBLICATION-PLAY.md) ---- */
  var REWARDED_ID = 'ca-app-pub-7972680590765194/4950753274';
  var WEB_CLIENT_ID = 'REMPLACER.apps.googleusercontent.com'; // client OAuth "Web" du projet Firebase

  /* ---- Pubs récompensées (AdMob) ---- */
  /* ---- Bouton / geste retour Android : revenir en arrière, double appui pour quitter ---- */
  var AP = PL.App;
  if (AP && AP.addListener) {
    AP.addListener('backButton', function () {
      var ok = false;
      try { ok = !!(window.__calmosBack && window.__calmosBack()); } catch (e) {}
      if (!ok && AP.exitApp) setTimeout(() => AP.exitApp(), window.sonFin ? sonFin() : 0);
    });
  }

  var A = PL.AdMob;
  if (A) {
    var privacy = { adsEnabled: true, minor: false }, ready = null;
    var init = function () {
      return ready || (ready = (async function () {
        try {
          var info = await A.requestConsentInfo();
          if (info && info.isConsentFormAvailable && info.status === 'REQUIRED') await A.showConsentForm();
        } catch (e) {}
        await A.initialize({ initializeForTesting: false, tagForChildDirectedTreatment: !!privacy.minor,
          tagForUnderAgeOfConsent: !!privacy.minor, maxAdContentRating: privacy.minor ? 'G' : 'MA' });
      })());
    };
    window.CalmosAds = {
      setPrivacyMode: function (p) { privacy = Object.assign(privacy, p || {}); },
      privacyOptions: async function () {
        try {
          var info = await A.requestConsentInfo();
          if (info && info.privacyOptionsRequirementStatus === 'REQUIRED') { await A.showPrivacyOptionsForm(); return true; }
        } catch (e) {}
        return false;
      },
      privacyRequired: async function () {
        try { var info = await A.requestConsentInfo(); return !!(info && info.privacyOptionsRequirementStatus === 'REQUIRED'); } catch (e) { return false; }
      },
      showRewarded: async function () {
        if (privacy.adsEnabled === false) return false;
        await init();
        var rewarded = false, h = await A.addListener('onRewardedVideoAdReward', function () { rewarded = true; });
        try { await A.prepareRewardVideoAd({ adId: REWARDED_ID, isTesting: false }); await A.showRewardVideoAd(); }
        finally { try { h.remove(); } catch (e) {} }
        return rewarded;
      }
    };
  }

  /* ---- Connexion Google native (la fenêtre popup ne marche pas dans l'app) ---- */
  var S = PL.SocialLogin;
  if (S && WEB_CLIENT_ID.indexOf('REMPLACER') < 0) {
    window.CalmosAuth = {
      google: async function () {
        await S.initialize({ google: { webClientId: WEB_CLIENT_ID } });
        var r = await S.login({ provider: 'google', options: {} }), x = r && r.result;
        if (!x || !x.idToken) throw new Error('no token');
        return x.idToken;
      }
    };
  }

  /* ---- Achats (Google Play Billing) : bulles_p1 … bulles_p5 consommables, pack_* achetés une seule fois ----
     Livraison (refaite en v2124 : une clé payée n'arrivait pas, sans un mot à l'écran). Un achat payé reste dans ATT jusqu'à ce que
     le serveur l'ait livré (fbShop.playVerify) PUIS que Google l'ait confirmé (tr.finish()) : sans cette confirmation, Google le
     rembourse après 3 jours. En cas d'échec, on réessaie tout seul : 4 s, 15 s, 45 s… puis toutes les 10 min, au retour dans l'app,
     au retour du réseau et à la connexion au compte. NOTE garde les achats en attente d'une ouverture à l'autre
     (localStorage « achat:att » : { <paquet>: { t, c } }), pour que l'app ne propose pas de les racheter. Le serveur ne crédite
     qu'une fois par jeton : réessayer ne donne jamais deux fois les bulles.
     L'app suit tout ça par l'événement « calmos-achat » { k, ok | c | parti, n, neuf } et shared/boutique/livraison.js. */
  var packs = ['p1', 'p2', 'p3', 'p4', 'p5'], lifePacks = ['polaire', 'crustaces', 'pouponniere', 'cle_zeni'], storeP = null;
  var pid = function (k) { return (lifePacks.indexOf(k) >= 0 ? 'pack_' : 'bulles_') + k; };
  var pause = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var ATT = {}, LIVRES = {}, RECUS = {}, COMMANDES = {}, DELAIS = [4, 15, 45, 120, 300, 600];
  var NOTE = (function () { try { return JSON.parse(localStorage.getItem('achat:att') || '{}') || {}; } catch (e) { return {}; } })();
  var ecrire = function () { try { Object.keys(NOTE).length ? localStorage.setItem('achat:att', JSON.stringify(NOTE)) : localStorage.removeItem('achat:att'); } catch (e) {} };
  var noter = function (k, c, t) { NOTE[k] = { t: (NOTE[k] && NOTE[k].t) || t || Date.now(), c: c }; ecrire(); };
  var oublier = function (k) { if (NOTE[k]) { delete NOTE[k]; ecrire(); } };
  var dire = function (d) { try { document.dispatchEvent(new CustomEvent('calmos-achat', { detail: d })); } catch (e) {} };
  var jetonDe = function (tr) { return (tr.nativePurchase && tr.nativePurchase.purchaseToken) || tr.purchaseToken || (tr.parentReceipt && tr.parentReceipt.purchaseToken) || ''; };
  /* confirme (packs) ou consomme (bulles) un achat livré chez Google ; vrai quand c'est fait. Le plugin marque « annulés » et
     « consommés » les autres achats en attente dès qu'un nouvel achat arrive : on remet leur état, sinon finish() ne ferait rien. */
  async function confirmer(a) {
    var tr = a.tr, i;
    if (lifePacks.indexOf(a.k) >= 0 && tr.isAcknowledged) return true;
    tr.isConsumed = false; tr.state = 'approved';
    tr.finish();
    for (i = 0; tr.state !== 'finished' && i < 20; i++) await pause(500);
    return tr.state === 'finished';
  }
  /* prend un achat payé en charge ; ancien = déjà confirmé chez Google (packs revus à chaque ouverture) : rien n'est affiché ni réessayé */
  function suivre(tr, voulu) {
    var id = (tr.products && tr.products[0] && tr.products[0].id) || '', k = id.replace(/^(bulles|pack)_/, ''), j = jetonDe(tr), a = ATT[j || id];
    if (!id) return null;
    /* déjà livré pendant cette ouverture : rien à refaire, sauf si le joueur le redemande (l'app l'a perdu depuis, v2266) */
    if (j && LIVRES[j]) { if (!voulu) { if (lifePacks.indexOf(k) >= 0) oublier(k); return null; } delete LIVRES[j]; }
    if (!a) a = ATT[j || id] = { cle: j || id, k: k, j: j, n: 0, c: (NOTE[k] || {}).c || '', ancien: !!tr.isAcknowledged, neuf: !!COMMANDES[k] };
    a.tr = tr;
    if (voulu) a.ancien = a.livre = false;
    if (!a.ancien && !a.livre) noter(k, a.c, +tr.purchaseDate || 0);
    return a;
  }
  function essayer(a) {
    return a.run || (a.run = (async function () {
      clearTimeout(a.tm);
      var c = '', i, r;
      a.essai = Date.now();
      try {
        for (i = 0; !(window.fbShop && window.fbShop.playVerify) && i < 40; i++) await pause(500);
        if (!a.j) c = 'J0';
        else if (!window.fbShop || !window.fbShop.playVerify) c = 'A0';
        else { r = await window.fbShop.playVerify(a.k, a.j, a.tr.nativePurchase /* reçu signé par Google : secours du serveur */); if (r && r.err) c = r.c || (r.err === 'login' ? 'C401' : 'S0'); }
      } catch (e) { c = 'A1'; }
      a.n++; a.c = c;
      if (!c) {
        oublier(a.k);
        if (!a.livre) { a.livre = true; RECUS[a.k] = Date.now(); dire({ k: a.k, ok: 1, neuf: a.neuf }); }
        if (await confirmer(a).catch(function () { return false; })) { LIVRES[a.cle] = 1; delete ATT[a.cle]; a.run = null; return ''; }
      } else if (a.ancien) { delete ATT[a.cle]; a.run = null; return c; }
      else if (!a.livre) { noter(a.k, c); dire({ k: a.k, c: c, n: a.n, neuf: a.neuf }); }
      a.run = null;
      /* achat d'un autre compte Calmos : seul un changement de compte peut aider */
      if (c !== 'S409') a.tm = setTimeout(function () { essayer(a); }, DELAIS[Math.min(a.n, DELAIS.length) - 1] * 1000);
      return c;
    })());
  }
  function getStore() {
    if (storeP) return storeP;
    storeP = new Promise(function (resolve, reject) {
      var tries = 0;
      (function go() {
        var P = window.CdvPurchase;
        if (!P) { if (++tries > 40) { storeP = null; return reject(new Error('plugin')); } return setTimeout(go, 250); }
        var store = P.store, GP = P.Platform.GOOGLE_PLAY;
        store.register(packs.map(function (k) { return { id: 'bulles_' + k, type: P.ProductType.CONSUMABLE, platform: GP }; }).concat(lifePacks.map(function (k) { return { id: 'pack_' + k, type: P.ProductType.NON_CONSUMABLE, platform: GP }; })));
        store.when().approved(function (tr) { var a = suivre(tr); if (a) essayer(a); });
        store.initialize([GP]).then(function () { resolve({ store: store, GP: GP }); }, reject);
      })();
    });
    return storeP;
  }
  /* redemande à Google la liste des achats, reprend ceux qui attendent, et oublie ceux qu'il ne connaît plus (remboursés ou annulés) */
  async function relire(voulu) {
    var o = await Promise.race([getStore(), pause(15000)]);
    if (!o) return false;
    var er = await Promise.race([o.store.restorePurchases(), pause(15000).then(function () { return { isError: true }; })]);
    if (er && er.isError) return false;
    await pause(400);
    var L = o.store.localTransactions || [], vus = {};
    L.forEach(function (tr) {
      var id = (tr.products && tr.products[0] && tr.products[0].id) || '', k = id.replace(/^(bulles|pack)_/, '');
      if (!id || tr.state === 'cancelled') return;
      vus[k] = 1;
      if (tr.isPending) { // paiement différé, pas encore encaissé par Google
        var neuf = (NOTE[k] || {}).c !== 'P0';
        noter(k, 'P0', +tr.purchaseDate || 0);
        if (neuf) dire({ k: k, c: 'P0', n: 2, neuf: !!COMMANDES[k] });
        return;
      }
      /* « finished » aussi : le plugin y laisse un pack confirmé quand un autre achat arrive ; NOTE[k] = resté en attente (v2266) */
      if ((tr.state === 'approved' && (!tr.isAcknowledged || k === voulu || NOTE[k])) || (tr.state === 'finished' && lifePacks.indexOf(k) >= 0 && (k === voulu || NOTE[k]))) suivre(tr, k === voulu);
    });
    Object.keys(NOTE).forEach(function (k) {
      if (vus[k] || Date.now() - (COMMANDES[k] || 0) < 60000) return;
      oublier(k);
      Object.keys(ATT).forEach(function (j) { if (ATT[j].k === k) { clearTimeout(ATT[j].tm); delete ATT[j]; } });
      dire({ k: k, parti: 1 });
    });
    return true;
  }
  var relance = Promise.resolve();
  /* nouvel essai tout de suite pour tout ce qui attend ; k = paquet voulu par le joueur. Rend son état (null = plus rien en attente) */
  function relancer(k) {
    if (!k && !Object.keys(NOTE).length && !Object.keys(ATT).length) return Promise.resolve(null);
    return (relance = relance.then(function () { return relire(k); }).catch(function () { return false; }).then(async function (lu) {
      var L = Object.keys(ATT).map(function (j) { return ATT[j]; });
      if (k && !lu && !L.some(function (a) { return a.k === k; }) && NOTE[k]) noter(k, 'B0'); // Google Play ne répond pas
      await Promise.all(L.map(essayer));
      /* jamais de « Vérification… » sans fin : un achat noté que plus rien ne vérifie reçoit un code (v2266) */
      if (k && NOTE[k] && !NOTE[k].c && !(Date.now() - (COMMANDES[k] || 0) < 60000) && !Object.keys(ATT).some(function (j) { return ATT[j].k === k; })) { noter(k, 'A2'); dire({ k: k, c: 'A2', n: 1 }); }
      return k ? NOTE[k] || null : null;
    }));
  }
  /* au retour dans l'app et au retour du réseau (au plus une fois par 20 s) */
  var dernier = 0, reveil = function () { if (document.hidden || Date.now() - dernier < 20000) return; dernier = Date.now(); relancer(); };
  document.addEventListener('visibilitychange', reveil);
  window.addEventListener('online', reveil);
  /* offres d'un produit, la moins chère d'abord (offre datée de la Play Console avant le prix normal) */
  var offres = function (pr) {
    var m = function (o) { var f = o.pricingPhases && o.pricingPhases[0]; return f && f.priceMicros || 1e15; };
    return ((pr && pr.offers) || []).slice().sort(function (a, b) { return m(a) - m(b); });
  };
  window.CalmosBilling = {
    /* [{ p prix écrit par Google, m micros, d devise }], du moins cher au prix normal */
    prix: async function (pack) {
      var o = await getStore();
      return offres(o.store.get(pid(pack), o.GP)).map(function (x) { var f = x.pricingPhases[0]; return { p: f.price, m: f.priceMicros, d: f.currency }; });
    },
    /* { t, c } si ce paquet est payé mais pas encore livré (c = code du dernier échec, vide = vérification en cours), sinon null */
    attente: function (pack) { return NOTE[pack] || null; },
    relancer: relancer,
    /* pack que l'app a, mais que la fiche du joueur sur le serveur n'a pas (achats.js, v2266). Ne montre rien au joueur.
       true = le serveur confirme l'achat pour ce compte ; false = plus à lui chez Google, annulé, ou acheté par un autre compte ;
       'play' = Google Play le donne au joueur, le serveur ne peut pas répondre ; null = Google Play ne répond pas. */
    possede: async function (k) {
      if (lifePacks.indexOf(k) < 0 || !window.fbShop || !window.fbShop.playVerify) return null;
      try {
        var o = await Promise.race([getStore(), pause(15000)]);
        if (!o) return null;
        var er = await Promise.race([o.store.restorePurchases(), pause(15000).then(function () { return { isError: true }; })]);
        if (er && er.isError) return null;
        await pause(400);
        var tr = (o.store.localTransactions || []).filter(function (x) { return x.state !== 'cancelled' && !x.isPending && x.products && x.products[0] && x.products[0].id === pid(k); })[0];
        if (!tr) return false;
        var r = await window.fbShop.playVerify(k, jetonDe(tr), tr.nativePurchase);
        return !r || !r.err ? true : /^S4(02|09|10)$/.test(r.c) ? false : 'play';
      } catch (e) { return null; }
    },
    /* {} payé ; { annul } fermé par le joueur ; { err } : login, att (déjà payé, en attente de livraison) ou x */
    buy: async function (pack) {
      if (typeof ACHATS_OUVERTS !== 'undefined' && !ACHATS_OUVERTS && !NOTE[pack]) return { err: 'x' }; // interrupteur : shared/boutique/produits.js
      try {
        if (!window.fbShop || !(await window.fbShop.playReady())) return { err: 'login' };
        if (NOTE[pack]) { relancer(pack); return { err: 'att' }; }
        var o = await getStore(), pr = o.store.get(pid(pack), o.GP), offer = offres(pr)[0] || (pr && pr.getOffer && pr.getOffer());
        if (!offer) return { err: 'x' };
        var t0 = Date.now(), r = await o.store.order(offer), m = String((r && r.message) || '');
        if (r && r.isError) {
          if (+r.code === 6777006 || /USER_CANCELED/.test(m)) return { annul: 1 };
          /* déjà acheté chez Google, mais pas livré ici : on le reprend au lieu de dire que le paiement a échoué */
          if (/ITEM_ALREADY_OWNED/.test(m)) { noter(pack, ''); return (await relancer(pack)) ? { err: 'att' } : {}; }
          return { err: 'x' };
        }
        COMMANDES[pack] = Date.now();
        if (!(RECUS[pack] > t0)) noter(pack, '');
        /* l'achat arrive d'habitude dans la seconde ; sinon (paiement différé, message perdu) on le demande à Google */
        setTimeout(function () { if (NOTE[pack] && !NOTE[pack].c && !Object.keys(ATT).some(function (j) { return ATT[j].k === pack; })) relancer(pack); }, 8000);
        return {};
      } catch (e) { return { err: 'x' }; }
    }
  };
  /* démarre tôt, pour reprendre les achats en attente ; ceux notés à la dernière ouverture sont revérifiés chez Google */
  getStore().then(function () { return pause(3000); }).then(function () { relancer(); }).catch(function () {});

  /* ---- Mises à jour du contenu sans passer par le Play Store (Capgo, mode manuel) ----
     Le zip et latest-<versionName>.json sont publiés sur GitHub Pages par `npm run update` (dépôt atplab/calmos-updates). Vérifié et appliqué dès l'ouverture (écran de chargement), avant d'utiliser l'app. */
  var U = PL.CapacitorUpdater;
  if (U) {
    U.notifyAppReady().catch(function () {});
    /* place : garder une seule version téléchargée (celle en cours), et retirer l'ancien cache hors ligne du site (inutile dans l'app) */
    setTimeout(function () {
      try { navigator.serviceWorker && navigator.serviceWorker.getRegistrations().then(function (r) { r.forEach(function (x) { x.unregister(); }); }); } catch (e) {}
      try { window.caches && caches.keys().then(function (k) { k.forEach(function (n) { if (/^nd[sx]-/.test(n)) caches.delete(n); }); }); } catch (e) {}
      if (!/^(à jour|app |fichier|déjà|échec|refusée|annulée)/.test(window.__ota || '')) return; // une mise à jour est en cours : on ne touche à rien
      Promise.all([U.current(), (U.getNextBundle ? U.getNextBundle() : Promise.resolve(null)).catch(function () { return null; })]).then(function (r) {
        var keep = [r[0] && r[0].bundle && r[0].bundle.id, r[1] && r[1].id, 'builtin'];
        return U.list().then(function (l) { (l.bundles || []).forEach(function (b) { if (keep.indexOf(b.id) < 0 && b.status !== 'downloading') U.delete({ id: b.id }).catch(function () {}); }); });
      }).catch(function () {});
    }, 15000);
    var ota = function (t) { window.__ota = t; };
    var ov = null;
    var showOv = function () {
      var go = function () {
        if (ov || !document.body) return;
        var st = document.createElement('style');
        st.textContent = '#cmo{animation:cmin .6s ease-out;position:fixed;inset:0;z-index:2147483647;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:linear-gradient(180deg,#1a2a7a 0%,#0e0f34 70%);color:#fff;font:600 17px system-ui,sans-serif;text-align:center;transition:opacity .5s}'
          + '@keyframes cmin{from{opacity:0}to{opacity:1}}'
          + '#cmo svg.z{width:92px;height:112px;margin-top:10px;animation:cmz 3.6s ease-in-out infinite;filter:drop-shadow(0 0 14px rgba(143,233,255,.55))}'
          + '@keyframes cmz{0%,100%{transform:translateY(7px) rotate(-3deg)}50%{transform:translateY(-9px) rotate(3deg)}}'
          + '#cmo .b{position:absolute;bottom:-30px;border-radius:50%;border:1.5px solid rgba(255,255,255,.55);background:rgba(255,255,255,.1);animation:cmb linear infinite}'
          + '@keyframes cmb{0%{transform:translateY(0) translateX(0);opacity:0}15%{opacity:.8}100%{transform:translateY(-115vh) translateX(18px);opacity:0}}'
          + '#cmo .g{position:absolute;bottom:-80px;border-radius:50%;border:2px solid rgba(255,255,255,.7);background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.75),rgba(255,255,255,.12) 55%,rgba(143,233,255,.18));box-shadow:0 0 12px rgba(143,233,255,.35);animation:cmb linear forwards;touch-action:manipulation}'
          + '#cmo .g.p{animation:cmx .28s ease-out forwards;pointer-events:none}@keyframes cmx{to{transform:scale(1.7);opacity:0}}'
          + '#cmo .k{position:absolute;top:calc(env(safe-area-inset-top,0px) + 18px);left:0;right:0;font-size:15px;opacity:.9}#cmo .k small{display:block;font-weight:400;opacity:.65;font-size:12.5px;margin-top:3px}'
          + '#cmo .x{position:absolute;z-index:2;top:calc(env(safe-area-inset-top,0px) + 10px);right:12px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font:600 18px system-ui,sans-serif;cursor:pointer}'
          + '#cmo .s{position:absolute;width:3px;height:3px;border-radius:50%;background:#ffe9a0;animation:cmt 3s ease-in-out infinite}'
          + '@keyframes cmt{0%,100%{opacity:.15}50%{opacity:.95}}'
          + '#cmo .t{opacity:.85;animation:cmp 2.6s ease-in-out infinite}@keyframes cmp{0%,100%{opacity:.45}50%{opacity:.95}}'
          + '#cmo .w{position:absolute;left:-10%;right:-10%;bottom:-8px;height:70px;border-radius:50% 50% 0 0;background:rgba(143,233,255,.1);animation:cmw 6s ease-in-out infinite alternate}'
          + '@keyframes cmw{from{transform:translateX(-4%)}to{transform:translateX(4%)}}'
          + '#cmo .pb{width:min(240px,70%);height:8px;border-radius:99px;background:rgba(255,255,255,.18);overflow:hidden}#cmo .pb i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#8fe9ff,#c8b6ff);transition:width .25s}#cmo .pb.ind i{width:35%;animation:cmi 1.2s ease-in-out infinite alternate}@keyframes cmi{from{transform:translateX(-10%)}to{transform:translateX(190%)}}'
          + '#cmo .x.hot{width:auto;padding:0 18px;border-radius:22px;background:#ff5a6e;font-size:15px;box-shadow:0 0 0 3px rgba(255,255,255,.65),0 0 18px rgba(255,90,110,.85)}'
          + '@media(prefers-reduced-motion:reduce){#cmo *{animation-duration:12s!important}}';
        document.head.appendChild(st);
        ov = document.createElement('div');
        ov.id = 'cmo';
        var h = '<div class="w"></div>', i;
        for (i = 0; i < 9; i++) h += '<i class="s" style="left:' + ((i * 37 + 8) % 92) + '%;top:' + ((i * 23 + 6) % 45) + '%;animation-delay:-' + (i * 0.7).toFixed(1) + 's"></i>';
        h += '<svg viewBox="-28 -66 56 68" class="z" aria-hidden="true"><defs><radialGradient id="cmzb" cx=".36" cy=".26" r=".98"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f7f7fb"/><stop offset="1" stop-color="#cfd3e2"/></radialGradient><radialGradient id="cmzs" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff6c2"/><stop offset="1" stop-color="#ffc83d"/></radialGradient><radialGradient id="cmzg"><stop offset="0" stop-color="#fff3c0" stop-opacity=".85"/><stop offset="1" stop-color="#fff3c0" stop-opacity="0"/></radialGradient></defs><ellipse cx="0" cy="-1" rx="12" ry="2.2" fill="rgba(0,0,0,.2)"/><path d="M1 -38Q6 -46 4 -52" stroke="#a79bdc" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="4" cy="-55" r="9" fill="url(#cmzg)"/><polygon points="4.0,-60.8 5.6,-57.3 9.5,-56.8 6.7,-54.1 7.4,-50.3 4.0,-52.2 0.6,-50.3 1.3,-54.1 -1.5,-56.8 2.4,-57.3" fill="url(#cmzs)" stroke="#ffc83d" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -39C10 -39 15.5 -29 15.5 -19C15.5 -8 9 -2 0 -2C-9 -2 -15.5 -8 -15.5 -19C-15.5 -29 -10 -39 0 -39Z" fill="url(#cmzb)"/><ellipse cx="-6.4" cy="-30" rx="3.2" ry="5.4" fill="#fff" opacity=".6" transform="rotate(18 -6.4 -30)"/><ellipse cx="-5.8" cy="-23" rx="2.1" ry="2.9" fill="#4a4290"/><ellipse cx="5.8" cy="-23" rx="2.1" ry="2.9" fill="#4a4290"/><circle cx="-5.1" cy="-24.2" r=".85" fill="#fff"/><circle cx="6.5" cy="-24.2" r=".85" fill="#fff"/><path d="M-2.8 -16.4q2.8 2.6 5.6 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/><g fill="#efb63e"><circle cx="-11.8" cy="-18.4" r="1.1"/><circle cx="-9.6" cy="-16" r="1.1"/><circle cx="-12.6" cy="-15.2" r=".9"/><circle cx="11.8" cy="-18.4" r="1.1"/><circle cx="9.6" cy="-16" r="1.1"/><circle cx="12.6" cy="-15.2" r=".9"/></g><circle cx="-14.8" cy="-10" r="4.6" fill="#f6f6fa" stroke="#cbd0e0" stroke-width="1"/><circle cx="14.8" cy="-10" r="4.6" fill="#f6f6fa" stroke="#cbd0e0" stroke-width="1"/></svg>';
        h += '<button type="button" class="x" aria-label="Fermer">✕</button>';
        h += '<div class="k"><span id="cmn">🫧 0</span><small>Éclate les bulles en attendant</small></div>';
        h += '<div class="t">Vérification des mises à jour…</div><div class="pb ind"><i></i></div>';
        ov.innerHTML = h;
        document.body.appendChild(ov);
        var n = 0, live = 0;
        ov.addEventListener('pointerdown', function (e) {
          var t = e.target; if (t.classList && t.classList.contains('x')) { closed = true; hideOv(); cancelFn && cancelFn(); return; }
          if (!t.classList || !t.classList.contains('g') || t.classList.contains('p')) return;
          t.classList.add('p'); live--; n++;
          var c = document.getElementById('cmn'); if (c) c.textContent = '🫧 ' + n;
          setTimeout(function () { try { t.remove(); } catch (x) {} }, 300);
        });
        var spawn = function () {
          if (!ov || live >= 7) return;
          var d = document.createElement('i'), sz = 44 + Math.floor(Math.random() * 26);
          d.className = 'g'; live++;
          d.style.cssText = 'left:' + (4 + Math.random() * 78) + '%;width:' + sz + 'px;height:' + sz + 'px;animation-duration:' + (5.5 + Math.random() * 3) + 's';
          d.addEventListener('animationend', function (e) { if (e.animationName === 'cmb' && !d.classList.contains('p')) { live--; d.remove(); } });
          ov.appendChild(d);
        };
        ov.__gt = setInterval(spawn, 650); spawn(); spawn();
      };
      if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
    };
    var hideOv = function () { try { var o = ov; clearInterval(o && o.__gt); if (o) { o.style.opacity = '0'; setTimeout(function () { try { o.remove(); } catch (e) {} }, 500); } } catch (e) {} ov = null; };
    var hot = function () { try { var x = ov && ov.querySelector('.x'); if (x && !x.classList.contains('hot')) { x.classList.add('hot'); x.textContent = '✕ Annuler'; } } catch (e) {} };
    var prog = function (p, txt) { try { if (!ov) return; hot(); var b = ov.querySelector('.pb'), t = ov.querySelector('.t'); if (!b) return; b.classList.remove('ind'); b.firstChild.style.width = Math.max(0, Math.min(100, p)) + '%'; if (t) t.textContent = txt || ('Téléchargement des données… ' + Math.round(p) + ' %'); } catch (e) {} };
    try { U.addListener('download', function (e) { prog((e && e.percent) || 0); }); } catch (e) {}
    var cell = function () { try { return !!(navigator.connection && navigator.connection.type === 'cellular'); } catch (e) { return false; } };
    var ask = function (sz) {
      return new Promise(function (res) {
        try {
          var t = ov.querySelector('.t'), pb = ov.querySelector('.pb'), old = t.textContent;
          t.textContent = 'Mise à jour de ' + Math.round(sz / 1048576) + ' Mo. Tu utilises tes données mobiles : la télécharger maintenant ?';
          t.style.animation = 'none'; t.style.opacity = '1'; t.style.padding = '0 26px'; t.style.lineHeight = '1.4'; pb.style.display = 'none';
          var d = document.createElement('div'), bs = 'border:0;border-radius:14px;padding:12px 18px;font:600 15px system-ui,sans-serif;color:#fff;';
          d.style.cssText = 'display:flex;gap:10px;position:relative;z-index:3';
          d.innerHTML = '<button type="button" data-k="y" style="' + bs + 'background:#5a6bd8">Télécharger</button><button type="button" data-k="n" style="' + bs + 'background:rgba(255,255,255,.18)">Plus tard</button>';
          ov.appendChild(d); hot(); cancelFn = function () { res(false); };
          d.addEventListener('click', function (e) {
            var b = e.target.closest && e.target.closest('button'); if (!b) return;
            d.remove(); t.textContent = old; t.style.animation = ''; t.style.opacity = ''; t.style.padding = ''; pb.style.display = '';
            res(b.getAttribute('data-k') === 'y');
          });
        } catch (e) { res(true); }
      });
    };
    /* un manifeste par version native (latest-1.0.8.json…) : latest.json reste figé pour les anciennes versions (scripts/build-update.js) */
    var MAN = function (nat) { return 'https://atplab.github.io/calmos-updates/latest-' + encodeURIComponent(nat) + '.json'; };
    var tmo = function (p, ms) { return Promise.race([p, new Promise(function (_, rj) { setTimeout(function () { rj(new Error('délai dépassé')); }, ms); })]); };
    /* Signature des mises à jour (v1882) : scripts/build-update.js signe latest-<version>.json avec la clé privée gardée sur le PC
       (scripts/cle-ota.js) et publie la signature à côté (.sig). Si OTA_PUB est rempli, une mise à jour mal signée est refusée :
       un accès volé au dépôt calmos-updates ne suffit plus pour pousser du code dans l'app. Vide = ancien comportement. */
    var OTA_PUB = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEQ9ckmm0zp/d4icyONC/qG9CDfaLCN+AG9eu8WMfX7vaYc93Enu4M9vTeYXERLiv6g6IK4EsFxmY/asFSUvhlmQ==';
    var b64 = function (t) { var s = atob(String(t).trim()), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
    var lireMan = async function (nat, ms) {
      var r = await tmo(fetch(MAN(nat), { cache: 'no-store' }), ms);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var txt = await r.text();
      if (OTA_PUB) {
        var sr = await tmo(fetch(MAN(nat) + '.sig', { cache: 'no-store' }), ms);
        if (!sr.ok) throw new Error('signature absente');
        var k = await crypto.subtle.importKey('spki', b64(OTA_PUB), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
        var ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, b64(await sr.text()), new TextEncoder().encode(txt));
        if (!ok) throw new Error('signature invalide');
      }
      return JSON.parse(txt);
    };
    /* Mise à jour PAR FICHIER (m.manifest, scripts/build-update.js) : seuls les fichiers changés sont téléchargés
       (les autres viennent de l'APK ou du cache des mises à jour précédentes) ; secours : le zip entier.
       cp = promesse d'annulation (résolue par 'x'). */
    var telecharger = async function (m, ms, cp) {
      var stop = cp || new Promise(function () {});
      if (m.manifest && m.manifest.length) {
        try { return await tmo(Promise.race([U.download({ url: m.url, version: m.version, manifest: m.manifest }), stop]), ms); }
        catch (e) { if (/délai/.test(String(e && e.message))) throw e; ota('par fichier : ' + String(e && (e.message || e)).slice(0, 40)); }
      }
      return tmo(Promise.race([U.download({ url: m.url, version: m.version, checksum: m.checksum }), stop]), ms);
    };
    /* octets vraiment à télécharger (fichiers absents du téléphone) ; sinon taille du zip */
    var aTelecharger = async function (m) {
      if (!m.manifest || !m.tailles || !U.getMissingBundleFiles) return m.size;
      try {
        var r = await tmo(U.getMissingBundleFiles({ manifest: m.manifest, version: m.version }), 8000), n = 0;
        (r.missing || []).forEach(function (e) { n += m.tailles[e.file_hash] || 0; });
        return n;
      } catch (e) { return m.size; }
    };
    /* Vérification manuelle (bouton dans les Réglages) : cb(texte) reçoit l'état ; l'app se recharge si une mise à jour est installée. */
    window.CalmosUpdate = {
      check: async function (cb) {
        var say = function (t) { try { cb && cb(t); } catch (e) {} };
        try {
          say('Vérification…');
          var nat = (await tmo(U.getBuiltinVersion(), 5000)).version, cur = await tmo(U.current(), 5000);
          var m; try { m = await lireMan(nat, 8000); } catch (e) { if (/signature/.test(String(e && e.message))) return say('Mise à jour refusée : signature invalide.'); throw e; }
          if (!m.version) return say('Fichier de mise à jour illisible.');
          if (m.native !== nat) return say('Cette mise à jour demande une nouvelle version de l’application (Play Store).');
          if (cur && cur.bundle && cur.bundle.version === m.version) return say('Tu as déjà la dernière version ✓');
          say('Téléchargement…');
          var b = await telecharger(m, 60000);
          await tmo(U.next({ id: b.id }), 5000);
          say('Installation… l’app va redémarrer.');
          var l = await tmo(U.list(), 5000), keep = [b.id, cur && cur.bundle && cur.bundle.id];
          for (var i = 0; i < l.bundles.length; i++) if (keep.indexOf(l.bundles[i].id) < 0) await U.delete({ id: l.bundles[i].id }).catch(function () {});
          await U.set({ id: b.id });
        } catch (e) { say('Impossible de vérifier pour l’instant. Réessaie avec une meilleure connexion.'); }
      }
    };
    var cancelFn = null, closed = false, ovT = setTimeout(showOv, 600), capT = setTimeout(function () { closed = true; hideOv(); }, (function () { try { return localStorage.getItem('ota:ran') ? 20000 : 60000; } catch (e) { return 20000; } })()); // plafond : 60 s au 1er démarrage, sinon 20 s // l'écran n'apparaît que si la vérification traîne
    var verif = async function (essai) {
      var reloading = false;
      try {
        ota('vérif…');
        var first = false; try { first = !localStorage.getItem('ota:ran'); localStorage.setItem('ota:ran', '1'); } catch (e) {} // 1er démarrage : 8 s, ensuite 4 s
        var nat = (await tmo(U.getBuiltinVersion(), 8000)).version, cur = await tmo(U.current(), 8000);
        /* 1re ouverture après l'installation ou une mise à jour du Play Store : on attend la mise à jour du contenu
           (l'écran de Zeni reste jusqu'à la fin, sauf ✕), au lieu de la garder pour la prochaine ouverture */
        var neuf = first; try { neuf = neuf || localStorage.getItem('ota:nat') !== nat; } catch (e) {}
        if (neuf) { first = true; try { localStorage.removeItem('ota:last'); } catch (e) {} clearTimeout(capT); capT = setTimeout(function () { closed = true; hideOv(); }, 300000); }
        var lire = function () { return lireMan(nat, first ? 10000 : 4000); };
        var m, k;
        for (k = 0; ; k++) { // réseau parfois pas encore prêt au tout premier lancement : on réessaie
          try { m = await lire(); break; } catch (e) { if (!first || k >= 3 || /signature/.test(String(e && e.message))) throw e; await new Promise(function (r) { setTimeout(r, 1500); }); }
        }
        var okNat = function () { try { localStorage.setItem('ota:nat', nat); } catch (e) {} };
        if (!m.version) return ota('fichier illisible');
        if (m.native !== nat) return ota('app ' + nat + ' ≠ ' + m.native);
        if (cur && cur.bundle && cur.bundle.version === m.version) { okNat(); return ota('à jour'); }
        var LK = 'ota:last', lt = null;
        try { lt = JSON.parse(localStorage.getItem(LK) || 'null'); } catch (e) {}
        if (lt && lt.v === m.version && Date.now() - lt.t < 6e5) return ota('déjà installée ou tentée récemment'); // anti-boucle de rechargement
        var sz = cell() ? await aTelecharger(m) : 0;
        if (sz > 13 * 1048576) {
          clearTimeout(ovT); clearTimeout(capT); closed = false; showOv();
          var yes = ov && await ask(sz); cancelFn = null;
          if (!yes) { hideOv(); okNat(); return ota('refusée (données mobiles)'); }
          capT = setTimeout(function () { closed = true; hideOv(); }, first ? 300000 : 60000);
        }
        ota('téléchargement…');
        clearTimeout(ovT); if (!closed) { showOv(); if (ov) prog(0, 'Zeni prépare la nouveauté… 0 %'); }
        var cp = new Promise(function (r) { cancelFn = function () { r('x'); }; });
        var b = await telecharger(m, first ? 280000 : 60000, cp);
        cancelFn = null; if (b === 'x') { okNat(); return ota('annulée par l’utilisateur'); }
        prog(100, 'Installation…');
        await tmo(U.next({ id: b.id }), 5000);
        ota('installation…');
        var l = await tmo(U.list(), 5000), keep = [b.id, cur && cur.bundle && cur.bundle.id];
        for (var i = 0; i < l.bundles.length; i++) if (keep.indexOf(l.bundles[i].id) < 0) await U.delete({ id: l.bundles[i].id }).catch(function () {});
        okNat();
        if (closed && !first) return ota('prête, relance l’app');
        try { localStorage.setItem('ota:last', JSON.stringify({ v: m.version, t: Date.now() })); } catch (e) {}
        reloading = true;
        await U.set({ id: b.id }); // recharge l'app avec la nouvelle version, avant qu'on ne l'utilise
      } catch (e) {
        ota('échec : ' + String(e && (e.message || e)).slice(0, 60));
        /* 1re ouverture (installation ou mise à jour Play Store) : on ne remet pas à la prochaine ouverture, on réessaie pendant la session */
        var nv = false; try { nv = localStorage.getItem('ota:nat') !== (await U.getBuiltinVersion()).version; } catch (x) { nv = true; }
        if (nv && essai < 3 && !cancelFn) setTimeout(function () { closed = false; verif(essai + 1); }, 12000 * (essai + 1));
      }
      finally { clearTimeout(ovT); if (!reloading) hideOv(); else setTimeout(hideOv, 8000); }
    };
    verif(0);
  }
})();

/* ---- Notifications push (FCM) : actives seulement si le plugin @capacitor/push-notifications est dans l'AAB ---- */
(function () {
  var C = window.Capacitor, P = C && C.Plugins && C.Plugins.PushNotifications;
  if (!C || !C.isNativePlatform || !C.isNativePlatform() || !P) return;
  var ready = false;
  function listen() {
    if (ready) return; ready = true;
    P.addListener('registration', function (t) {
      try { localStorage.setItem('nt:tok', JSON.stringify(t.value)); } catch (e) {}
      document.dispatchEvent(new CustomEvent('calmos-push-token'));
    });
    P.addListener('pushNotificationActionPerformed', function (e) {
      try { window.__calmosPushOpen && window.__calmosPushOpen((e && e.notification && e.notification.data) || {}); } catch (x) {}
    });
  }
  window.__calmosPush = {
    ok: true,
    ask: async function () {
      listen();
      var r = await P.checkPermissions();
      if (r.receive === 'prompt' || r.receive === 'prompt-with-rationale') r = await P.requestPermissions();
      if (r.receive !== 'granted') return false;
      await P.register();
      return true;
    }
  };
})();
