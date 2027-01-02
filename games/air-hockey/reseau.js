/* Air hockey en ligne : transport WebRTC (v1872).
   Partie = deux canaux de données directs entre les téléphones : « etat » (non fiable, 30 i/s) et « ctl »
   (fiable : revanche). Firestore = signalisation seulement : ahr/<code>/p/h (offre de l'hôte) et
   ahr/<code>/p/g (réponse de l'invité), écrits UNE fois chacun après le ramassage ICE (3 s au plus, candidats
   dans le SDP), lus par un seul onSnapshot de document, supprimés dès que les canaux sont ouverts.
   ≈ 6 opérations par partie (2 écritures, 2 à 4 lectures, 2 suppressions), 0 pendant le jeu : AHNET.etat().ops.
   Revanche : passe par « ctl », aucune opération Firestore.
   Aussi utilisé par le billard en ligne en direct (v1977, games/billard/en-ligne-direct.js) avec o.libre. */
window.AHNET = (function () {
  const V = 2,
    ALPHA = "abcdefghjkmnpqrstuvwxyz23456789",
    STUN = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }],
    FN = "https://us-central1-calmonus.cloudfunctions.net/turnIce";
  /* Relais TURN (v2050) : identifiants éphémères de la fonction Firebase turnIce (Cloudflare Realtime, clé dans les
     secrets de la fonction, jamais dans l'app). Gardés en mémoire jusqu'à 10 min avant leur fin : un appel par heure de
     jeu au plus, aucune opération Firestore. Fonction absente ou en erreur : STUN seul, sans attendre plus de 2,5 s. */
  let tc = null,
    tOff = 0;
  let turn = async () => {
    if (tc && tc.fin > Date.now()) return tc.s;
    if (tOff > Date.now() || !window.fbShop || !fbShop.jeton) return null;
    const j = await fbShop.jeton();
    if (!j) return null;
    const ac = typeof AbortController === "function" ? new AbortController() : null,
      t = setTimeout(() => ac && ac.abort(), 2500);
    try {
      const r = await fetch(FN, { headers: { Authorization: "Bearer " + j }, signal: ac ? ac.signal : void 0 });
      // 404 : fonction absente ; 429 : plafond du relais atteint (v2064) → lien direct seulement, on ne redemande pas avant 1 h
      if (!r.ok) return ((tOff = Date.now() + (r.status === 404 || r.status === 429 ? 36e5 : 6e4)), null);
      const d = await r.json(),
        l = (Array.isArray(d.iceServers) ? d.iceServers : [d.iceServers]).filter((x) => x && x.urls);
      if (!l.length) return null;
      tc = { s: l, fin: Date.now() + Math.max(60, (+d.ttl || 3600) - 600) * 1e3 };
      return l;
    } catch (e) {
      return ((tOff = Date.now() + 6e4), null);
    } finally {
      clearTimeout(t);
    }
  };
  /* Types de candidats d'une offre ou d'une réponse (diagnostic) : host, mdns (adresse locale masquée .local),
     srflx (adresse publique vue par STUN), relay (TURN). */
  const sortes = (sdp) => {
    const o = new Set();
    for (const m of String(sdp || "").matchAll(/a=candidate:\S+ \d+ \S+ \d+ (\S+) \d+ typ (\w+)/g))
      o.add(m[2] === "host" && /\.local$/.test(m[1]) ? "mdns" : m[2]);
    return [...o].sort().join("+") || "aucun";
  };
  let N = null,
    D = null; // dernier lien (diagnostic)
  const code8 = () => {
    let s = "";
    for (let i = 0; i < 8; i++) s += ALPHA[(Math.random() * ALPHA.length) | 0];
    return s;
  };
  /* code à donner à un ami (v1986) : 5 caractères sans I, L, O, 0, 1 ; document ahr/ah<code> (la règle veut 6 à 24) */
  const code5 = () => {
    let s = "";
    for (let i = 0; i < 5; i++) s += ALPHA[(Math.random() * ALPHA.length) | 0];
    return s;
  };
  async function base() {
    if (!window.claude || !window.claude.use) throw new Error("no-db");
    const db = await window.claude.use("db");
    if (!db) throw new Error("no-db");
    return db;
  }
  async function glace() {
    let t = null;
    try {
      t = await turn();
    } catch (e) {}
    const l = Array.isArray(t) ? t : t && t.urls ? [t] : [];
    return { iceServers: l.length ? STUN.concat(l) : STUN, turn: l.length > 0 };
  }
  // Attend la fin du ramassage ICE, 3 s au plus.
  const ramasser = (pc) =>
    new Promise((res) => {
      if (pc.iceGatheringState === "complete") return res();
      const f = () => {
          if (pc.iceGatheringState === "complete") fini();
        },
        fini = () => {
          clearTimeout(t);
          pc.removeEventListener("icegatheringstatechange", f);
          res();
        },
        t = setTimeout(fini, 3000);
      pc.addEventListener("icegatheringstatechange", f);
    });
  function minuter(n, ms, r) {
    clearTimeout(n.tm);
    n.tm = setTimeout(() => fin(n, r), ms);
  }
  function effacer(n) {
    if (!n.ecrit) return;
    n.ecrit = 0;
    n.ops.d++;
    n.refMoi.delete().catch(() => {});
  }
  function nettoyer(n) {
    if (!n || n.ferme) return;
    n.ferme = 1;
    D = n;
    clearTimeout(n.tm);
    try {
      n.unsub && n.unsub();
    } catch (e) {}
    n.unsub = null;
    for (const d of [n.etat, n.ctl]) if (d) try { d.onclose = d.onmessage = null; d.close(); } catch (e) {}
    try {
      n.pc.close();
    } catch (e) {}
    effacer(n);
    N === n && (N = null);
  }
  function fin(n, r) {
    if (n.ferme) return;
    nettoyer(n);
    try {
      n.cb.onFermer && n.cb.onFermer(r, diag(n), n);
    } catch (e) {}
  }
  const diag = (n) => ({
    moi: sortes(n.pc.localDescription && n.pc.localDescription.sdp),
    ami: n.sdpAmi ? sortes(n.sdpAmi) : "-",
    ice: n.ices.join(">"),
    turn: !!n.turn,
  });
  async function ecrire(n, k) {
    if (n.ferme) return;
    await n.refMoi.set({ v: V, k, s: n.s, u: n.moi, sdp: n.pc.localDescription.sdp, t: Date.now() });
    n.ops.w++;
    n.ecrit = 1;
    n.ferme && effacer(n); // fermé pendant l'écriture
  }
  function envoi(n, d, m, vite) {
    if (n.ferme || !d || d.readyState !== "open" || (vite && d.bufferedAmount > 65536)) return;
    try {
      d.send(JSON.stringify(m));
    } catch (e) {}
  }
  function ouvert(n) {
    const o = (d) => d && d.readyState === "open";
    if (n.ouvert || n.ferme || !o(n.etat) || !o(n.ctl)) return;
    n.ouvert = 1;
    clearTimeout(n.tm);
    try {
      n.unsub && n.unsub();
    } catch (e) {}
    n.unsub = null;
    effacer(n);
    n.cb.onOuvert && n.cb.onOuvert();
  }
  function canal(n, d) {
    n[d.label] = d;
    d.onmessage = (e) => {
      let m;
      try {
        m = JSON.parse(e.data);
      } catch (x) {
        return;
      }
      if (n.ferme) return;
      const f = d.label === "ctl" ? n.cb.onCtl : n.cb.onEtat;
      f && f(m);
    };
    d.onopen = () => ouvert(n);
    d.onclose = () => fin(n, n.ouvert ? "perdu" : "reseau");
  }
  function ecouter(n) {
    n.unsub = n.refAmi.onSnapshot(
      (d) => {
        if (n.ferme || (d.metadata && d.metadata.fromCache)) return;
        n.ops.r++;
        const ex = typeof d.exists === "function" ? d.exists() : d.exists;
        if (!ex) {
          // Supprimé par le pair : annulation (si on était déjà en train de se connecter, 2 s de grâce :
          // chaque côté efface son document dès que ses canaux s'ouvrent).
          n.vu && (n.distant ? setTimeout(() => n.ouvert || fin(n, "annule"), 2000) : fin(n, "annule"));
          return;
        }
        const m = d.data();
        // L'hôte a refait une offre (retour d'arrière-plan, essai raté) : celle à laquelle on répondait est morte.
        if (n.role === "g" && n.distant && !n.ouvert && m && m.v === V && m.k === "offer" && m.s !== n.s) return fin(n, "relance");
        if (n.distant || !m || m.v !== V || typeof m.sdp !== "string") return;
        if (n.role === "g") {
          if (m.k !== "offer" || (n.ami && m.u !== n.ami) || Date.now() - (+m.t || 0) > 12e5) return;
          if (n.cb.sauf && m.s === n.cb.sauf) return; // offre déjà essayée sans succès (billard)
          n.s = String(m.s || "");
        } else if (m.k !== "answer" || m.s !== n.s) return;
        // Seul le document qui nous concerne compte : l'effacement d'une vieille offre ou réponse n'annule rien (v2295)
        n.vu = 1;
        n.distant = 1;
        repondre(n, m).catch(() => fin(n, "erreur"));
      },
      () => fin(n, "erreur"),
      /* Le SDK ne redit rien quand le serveur confirme ce que son cache vient de donner (même offre relue : accepter,
         revenir, accepter encore) : sans « meta », on attendait pour rien jusqu'à l'expiration. */
      { meta: 1 },
    );
  }
  async function repondre(n, m) {
    n.sdpAmi = m.sdp;
    await n.pc.setRemoteDescription({ type: n.role === "g" ? "offer" : "answer", sdp: m.sdp });
    if (n.ferme) return;
    minuter(n, 15000, "reseau"); // STUN seul : certains réseaux (4G, NAT stricts) ne passent pas
    if (n.role !== "g") return;
    await n.pc.setLocalDescription(await n.pc.createAnswer());
    await ramasser(n.pc);
    await ecrire(n, "answer");
  }
  async function demarrer(o, role) {
    if (typeof RTCPeerConnection === "undefined") throw new Error("no-rtc");
    const db = o.db || (await base());
    o.libre || nettoyer(N);
    const col = db.collection("ahr"),
      n = {
        role,
        code: o.code,
        moi: o.moi || "",
        ami: o.ami || "",
        s: role === "h" ? code8() + code8() : "",
        ops: { r: 0, w: 0, d: 0 },
        cb: o,
      };
    n.refMoi = col.doc(o.code + "/p/" + role);
    n.refAmi = col.doc(o.code + "/p/" + (role === "h" ? "g" : "h"));
    const g = await glace();
    n.turn = g.turn;
    n.ices = [];
    n.pc = new RTCPeerConnection({ iceServers: g.iceServers });
    n.pc.oniceconnectionstatechange = () => {
      const s = n.pc.iceConnectionState;
      n.ices[n.ices.length - 1] !== s && n.ices.push(s);
      s === "failed" && fin(n, n.ouvert ? "perdu" : "reseau");
    };
    n.pc.onconnectionstatechange = () => {
      const s = n.pc.connectionState;
      (s === "failed" || s === "closed") && fin(n, n.ouvert ? "perdu" : "reseau");
    };
    n.envoyerEtat = (m) => envoi(n, n.etat, m, 1);
    n.envoyerCtl = (m) => envoi(n, n.ctl, m);
    n.fermer = () => nettoyer(n);
    o.libre || (N = n);
    return n;
  }
  // Hôte : offre écrite après le ramassage ICE, puis attente de la réponse (5 min).
  async function creer(o) {
    const n = await demarrer(o, "h");
    try {
      const pc = n.pc;
      canal(n, pc.createDataChannel("etat", { ordered: false, maxRetransmits: 0 }));
      canal(n, pc.createDataChannel("ctl", { ordered: true }));
      await pc.setLocalDescription(await pc.createOffer());
      await ramasser(pc);
      await ecrire(n, "offer");
      if (!n.ferme) (minuter(n, 3e5, "delai"), ecouter(n));
    } catch (e) {
      nettoyer(n);
      throw e;
    }
    return n;
  }
  // Invité : lit l'offre (20 s pour qu'elle arrive), écrit sa réponse.
  async function rejoindre(o) {
    const n = await demarrer(o, "g");
    n.pc.ondatachannel = (e) => canal(n, e.channel);
    minuter(n, o.attente || 2e4, "delai"); // billard : o.attente plus long (l'hôte peut arriver après)
    ecouter(n);
    return n;
  }
  return {
    dispo: () =>
      typeof RTCPeerConnection !== "undefined" && !!window.claude && !!window.claude.use && typeof SO !== "undefined" && !!SO.uid,
    code8,
    code5,
    creer,
    rejoindre,
    envoyerEtat: (m) => N && N.envoyerEtat(m),
    envoyerCtl: (m) => N && N.envoyerCtl(m),
    fermer: () => nettoyer(N),
    etat: (n) => {
      const x = n || N || D;
      return (
        x && {
          role: x.role,
          code: x.code,
          pc: x.pc.connectionState,
          ice: x.pc.iceConnectionState,
          dc: x.etat && x.etat.readyState,
          ouvert: !!x.ouvert,
          ferme: !!x.ferme,
          ops: Object.assign({}, x.ops),
          diag: diag(x),
        }
      );
    },
    set turn(f) {
      typeof f === "function" && (turn = f);
    },
  };
})();
