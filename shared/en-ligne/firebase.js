try {
  navigator.storage && navigator.storage.persist && navigator.storage.persisted().then((p) => p || navigator.storage.persist()).catch(() => {});
} catch (e) {}
/* Mode illimité réservé aux artifacts claude.ai (déc. 2026, audit sécurité) : window.claude n'existe avant ce script
   que dans un artifact (ailleurs, c'est ce script qui le crée). Noté une fois ici, en lecture seule ; jamais dans l'app
   Android ni sur le site GitHub Pages. Lu par UNL() (shared/core/progression.js). */
try {
  Object.defineProperty(window, "__artf", {
    value:
      !!window.claude &&
      !(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) &&
      !/(^|\.)github\.io$|^localhost$/.test(location.hostname),
    writable: !1,
    configurable: !1,
  });
} catch (e) {}
(() => {
  if (window.claude) return;
  const e = {
      apiKey: "AIzaSyDi7m8lfhpeSHjX-dvIuFkD8oL0PhO-o08",
      authDomain: "calmonus.firebaseapp.com",
      projectId: "calmonus",
      storageBucket: "calmonus.firebasestorage.app",
      messagingSenderId: "219014024976",
      appId: "1:219014024976:web:dcaa4e350cbfaf174c9f95",
    },
    t = "https://www.gstatic.com/firebasejs/10.14.1/",
    a = (window.__fb = { u: null, ready: !1, failed: !1 });
  /* compte connecté ; si les achats s'ouvrent ou se referment avec lui, les écrans suivent (achCompte, boutique/achats.js) */
  const compte = (e) => {
    const av = window.ACHATS_OUVERTS;
    a.u = e ? e.email || "compte" : null;
    a.id = e ? e.uid : null;
    window.ACHATS_OUVERTS !== av && window.achCompte && achCompte();
  };
  /* La connexion ne se perd plus toute seule (31 déc. 2026, signalé : « j'ai été déconnecté de mon compte »). À chaque ouverture, le
     SDK relit le compte sur le serveur et EFFACE la connexion à la moindre réponse d'erreur, même passagère (quota, serveur
     occupé) ; seule une vraie panne de réseau la garde. Et si le téléphone vide IndexedDB, elle part aussi, sans la progression.
     - avant le SDK, on relit la connexion enregistrée (ou sa copie, si le téléphone l'a perdue) ;
     - si le SDK l'efface, on demande au serveur si elle est encore bonne : seul un refus net (mot de passe changé, compte
       supprimé ou désactivé) la laisse partir. Sinon on la remet : le SDK la reprend tout seul (il relit sa base chaque 0,8 s).
     La copie (localStorage « fb:cx », jamais synchronisée) part avec « Me déconnecter » et avec le compte supprimé.
     a.passager = la connexion n'a pas pu être vérifiée : pas de message « Reconnecte-toi » (reconnexion.js).
     « fb:parti » = le joueur est parti lui-même (« Me déconnecter », compte supprimé, âge), jusqu'à sa prochaine connexion : ses packs
     payés sont alors retirés de l'appareil. Une connexion perdue toute seule ne retire rien (pkWatch, boutique/achats.js). */
  const CX = "fb:cx",
    parti = (v) => {
      try {
        v ? localStorage.setItem("fb:parti", "1") : localStorage.removeItem("fb:parti");
      } catch (x) {}
    },
    estParti = () => {
      try {
        return !!localStorage.getItem("fb:parti");
      } catch (x) {
        return !1;
      }
    },
    CXK = "firebase:authUser:" + e.apiKey + ":[DEFAULT]",
    cxBase = (mode, f) =>
      new Promise((ok) => {
        setTimeout(ok, 3e3);
        try {
          const q = indexedDB.open("firebaseLocalStorageDb", 1);
          q.onupgradeneeded = () => q.result.createObjectStore("firebaseLocalStorage", { keyPath: "fbase_key" });
          q.onerror = () => ok();
          q.onsuccess = () => {
            const d = q.result;
            try {
              const t = d.transaction("firebaseLocalStorage", mode),
                r = f(t.objectStore("firebaseLocalStorage"));
              t.oncomplete = () => (d.close(), ok(r.result));
              t.onerror = t.onabort = () => (d.close(), ok());
            } catch (x) {
              (d.close(), ok());
            }
          };
        } catch (x) {
          ok();
        }
      }),
    cxBon = (v) => (v && v.uid && v.stsTokenManager && v.stsTokenManager.refreshToken ? v : null),
    cxOublie = () => {
      try {
        localStorage.removeItem(CX);
      } catch (x) {}
    },
    cxMet = (v) => cxBase("readwrite", (b) => b.put({ fbase_key: CXK, value: v })),
    cxLit = async () => {
      const v = await cxBase("readonly", (b) => b.get(CXK));
      if (v && cxBon(v.value)) return v.value;
      try {
        const c = cxBon(JSON.parse(localStorage.getItem(CX) || "null"));
        if (c) return (await cxMet(c), c);
      } catch (x) {}
      return null;
    },
    /* sans le jeton d'accès : il expire en une heure, le SDK en redemande un */
    cxCopie = (u) => {
      try {
        const v = JSON.parse(JSON.stringify(u.toJSON())),
          j = cxBon(v) && v.stsTokenManager;
        j && (delete j.accessToken, delete j.expirationTime, localStorage.setItem(CX, JSON.stringify(v)));
      } catch (x) {}
    },
    cxFinie = async (v) => {
      const fin = new AbortController(),
        tm = setTimeout(() => fin.abort(), 8e3);
      try {
        const r = await fetch("https://securetoken.googleapis.com/v1/token?key=" + e.apiKey, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(v.stsTokenManager.refreshToken),
          signal: fin.signal,
        });
        if (r.ok) return !1;
        const m = (((await r.json()) || {}).error || {}).message || "";
        return /^(TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN|MISSING_REFRESH_TOKEN)/.test(m);
      } catch (x) {
        return !1;
      } finally {
        clearTimeout(tm);
      }
    },
    cxReprend = async (A, c, v) => {
      if (c.currentUser || !v) return;
      if (await cxFinie(v)) return cxOublie();
      a.passager = !0;
      if (c.currentUser) return;
      await cxMet(v);
      await new Promise((ok) => {
        const t = setTimeout(() => (f(), ok()), 4e3),
          f = A.onAuthStateChanged(c, (u) => {
            u && (clearTimeout(t), (a.passager = !1), setTimeout(() => f(), 0), ok());
          });
      });
    };
  let o = null;
  const n = () =>
    o ||
    (o = (async () => {
      const [o, n, s] = await Promise.all([
          import(t + "firebase-app.js"),
          import(t + "firebase-auth.js"),
          import(t + "firebase-firestore.js"),
        ]),
        cx = await cxLit(),
        r = o.initializeApp(e),
        c = n.getAuth(r),
        i = (() => {
          try {
            return s.initializeFirestore(r, {
              localCache: s.persistentLocalCache({ tabManager: s.persistentMultipleTabManager() }),
            });
          } catch (e) {
            return s.getFirestore(r);
          }
        })();
      try {
        c.languageCode = "fr";
      } catch (e) {}
      return (
        await c.authStateReady(),
        await cxReprend(n, c, cx),
        compte(c.currentUser),
        (a.ready = !0),
        n.onAuthStateChanged(c, (u) => {
          compte(u);
          u ? ((a.passager = !1), parti(0), cxCopie(u)) : a.passager || cxOublie();
        }),
        { A: o, Au: n, Fs: s, app: r, auth: c, db: i }
      );
    })().catch((e) => {
      throw ((a.failed = !0), (o = null), e);
    }));
  setTimeout(() => {
    n().catch(() => {});
  }, 0);
  const s = (e) => {
      const t = e && e.code;
      return "permission-denied" === t || "unauthenticated" === t ? "not_granted" : "unavailable";
    },
    r = (e) => {
      try {
        const t = e && null != e.j ? JSON.parse(e.j) : null;
        return t && "object" == typeof t ? t : {};
      } catch (e) {
        return {};
      }
    };
  ((window.claude = {
    use: async (e) => {
      let t;
      try {
        t = await n();
      } catch (e) {
        return null;
      }
      const { Fs: a, auth: o, db: i } = t;
      return "user" === e
        ? {
            id: async () => (o.currentUser ? o.currentUser.uid : null),
            can: async () => !0,
            isOwner: async () => !1,
            canEdit: async () => !1,
          }
        : "db" === e && o.currentUser
          ? {
              collection: (e) =>
                "profiles" === e
                  ? (function (e) {
                      const { Fs: t, db: a, auth: o } = e,
                        n = o.currentUser.uid;
                      return {
                        doc: (o) => ({
                          set: async (r) => {
                            try {
                              await t.setDoc(t.doc(a, "profiles/" + o), { j: JSON.stringify(r) });
                            } catch (e) {
                              const t = new Error((e && e.message) || "x");
                              throw ((t.code = s(e)), t);
                            }
                            o === n && (p(e, n, r).catch(() => {}), l && l.mien && l.mien(r));
                          },
                          get: async () => {
                            try {
                              const e = await t.getDoc(t.doc(a, "profiles/" + o));
                              return { exists: e.exists(), data: () => r(e.data()) };
                            } catch (e) {
                              const t = new Error((e && e.message) || "x");
                              throw ((t.code = s(e)), t);
                            }
                          },
                          delete: async () => {
                            try {
                              await t.deleteDoc(t.doc(a, "profiles/" + o));
                            } catch (e) {
                              const t = new Error((e && e.message) || "x");
                              throw ((t.code = s(e)), t);
                            }
                          },
                        }),
                        onSnapshot: (o, s) => {
                          const i = new Map(),
                            d = new Map(),
                            u = new Set(),
                            f = new Set();
                          let h = null,
                            b = [],
                            m = !1,
                            w = !1,
                            g = !1,
                            y = !1,
                            x = 0,
                            v = 0;
                          const S = () => {
                              ((x = 0),
                                !y &&
                                  m &&
                                  o({
                                    docs: [...i].map(([e, t]) => ({ id: e, data: () => t })),
                                    metadata: { fromCache: !1, hasPendingWrites: !1 },
                                  }));
                            },
                            E = () => {
                              y ||
                                x ||
                                !m ||
                                !(g || (w && [...d.keys()].every((e) => u.has(e)))) ||
                                (x = setTimeout(S, 40));
                            },
                            k = (e) => {
                              d.has(e) ||
                                e === n ||
                                d.set(
                                  e,
                                  t.onSnapshot(
                                    t.doc(a, "profiles/" + e),
                                    (t) => {
                                      y || (u.add(e), t.exists() ? i.set(e, r(t.data())) : i.delete(e), E());
                                    },
                                    () => {
                                      (u.add(e), E());
                                    },
                                  ),
                                );
                            },
                            j = () => {
                              const e = [],
                                t = (t) => {
                                  c.test(t) && t !== n && !e.includes(t) && e.push(t);
                                };
                              (h &&
                                h.fr &&
                                "object" == typeof h.fr &&
                                Object.entries(h.fr).forEach(([e, a]) => {
                                  +a > 0 && t(e);
                                }),
                                h && h.sg && "object" == typeof h.sg && Object.keys(h.sg).forEach(t),
                                f.forEach(t),
                                /* boîte d'arrivée : pas les anciens amis retirés depuis plus de 30 jours */
                                b.forEach((x) => {
                                  const q = h && h.fr && +h.fr[x];
                                  (q < 0 && Date.now() + q > 2592e6) || t(x);
                                }));
                              const a = new Set(e.slice(0, 80));
                              (a.forEach(k),
                                d.forEach((e, t) => {
                                  a.has(t) || (e(), d.delete(t), i.delete(t), u.delete(t));
                                }));
                            },
                            /* économie Firebase : mon propre profil est lu une fois (et à chaque reprise du suivi), plus
                               suivi en continu ; après chacune de mes écritures, mien() le remplace par ce qui a été écrit */
                            mienLu = () =>
                              t.getDoc(t.doc(a, "profiles/" + n)).then(
                                (d) => {
                                  y ||
                                    ((h = d.exists() ? r(d.data()) : null),
                                    h ? i.set(n, h) : i.delete(n),
                                    (m = !0),
                                    j(),
                                    E(),
                                    h && p(e, n, h).catch(() => {}));
                                },
                                () => {
                                  y || (v = setTimeout(mienLu, 15e3));
                                },
                              ),
                            C = (mienLu(), () => {}),
                            A = t.onSnapshot(
                              t.doc(a, "inbox/" + n),
                              (e) => {
                                if (y) return;
                                const t = e.exists() ? e.data() : null;
                                ((b = t && "object" == typeof t ? Object.keys(t) : []), (w = !0), j(), E());
                              },
                              () => {
                                ((w = !0), E());
                              },
                            ),
                            D = setTimeout(() => {
                              ((g = !0), E());
                            }, 3e3),
                            P = {
                              mien: (x) => {
                                if (y || !x) return;
                                try {
                                  h = JSON.parse(JSON.stringify(x));
                                } catch (er) {
                                  return;
                                }
                                (i.set(n, h), (m = !0), j(), S());
                              },
                              addExtra: (e, t) => {
                                (f.add(e), i.set(e, t), u.add(e), j(), m && S());
                              },
                              stop: () => {
                                ((y = !0), clearTimeout(x), clearTimeout(D), clearTimeout(v));
                                try {
                                  C();
                                } catch (e) {}
                                try {
                                  A();
                                } catch (e) {}
                                (d.forEach((e) => {
                                  try {
                                    e();
                                  } catch (e) {}
                                }),
                                  d.clear());
                              },
                            };
                          return (
                            (l = P),
                            () => {
                              (P.stop(), l === P && (l = null));
                            }
                          );
                        },
                      };
                    })(t)
                  : {
                      doc: (t) => ({
                        set: async (o) => {
                          try {
                            await a.setDoc(a.doc(i, e + "/" + t), { j: JSON.stringify(o) });
                          } catch (e) {
                            const t = new Error((e && e.message) || "x");
                            throw ((t.code = s(e)), t);
                          }
                        },
                        get: async () => {
                          try {
                            const o = await a.getDoc(a.doc(i, e + "/" + t));
                            return { exists: o.exists(), data: () => r(o.data()) };
                          } catch (e) {
                            const t = new Error((e && e.message) || "x");
                            throw ((t.code = s(e)), t);
                          }
                        },
                        delete: async () => {
                          try {
                            await a.deleteDoc(a.doc(i, e + "/" + t));
                          } catch (e) {
                            const t = new Error((e && e.message) || "x");
                            throw ((t.code = s(e)), t);
                          }
                        },
                        /* m.meta : aussi l'instantané « serveur » quand rien n'a changé depuis la dernière lecture (reseau.js) */
                        onSnapshot: (o, n, m) =>
                          a.onSnapshot(
                            a.doc(i, e + "/" + t),
                            { includeMetadataChanges: !!(m && m.meta) },
                            (e) =>
                              o({
                                id: t,
                                exists: e.exists(),
                                data: () => (e.exists() ? r(e.data()) : void 0),
                                metadata: {
                                  fromCache: e.metadata.fromCache,
                                  hasPendingWrites: e.metadata.hasPendingWrites,
                                },
                              }),
                            (e) => {
                              n && n(e);
                            },
                          ),
                      }),
                      /* m.meta : aussi l'instantané « serveur » quand rien n'a changé (synchronisation.js) */
                      onSnapshot: (t, o, m) =>
                        a.onSnapshot(
                          a.collection(i, e),
                          { includeMetadataChanges: !!(m && m.meta) },
                          (e) =>
                            t({
                              docs: e.docs.map((e) => ({ id: e.id, data: () => r(e.data()) })),
                              metadata: {
                                fromCache: e.metadata.fromCache,
                                hasPendingWrites: e.metadata.hasPendingWrites,
                              },
                            }),
                          (e) => {
                            o && o(e);
                          },
                        ),
                    },
            }
          : null;
    },
  }),
    (window.fbShop = {
      live: !0,
      /* jeton du joueur connecté (null sinon), pour les téléchargements réservés aux acheteurs (musiquePack, v1882) */
      jeton: async () => {
        try {
          const t = await n(),
            u = t.auth.currentUser;
          return u ? await u.getIdToken() : null;
        } catch (e) {
          return null;
        }
      },
      buy: async (e) => {
        if (!ACHATS_OUVERTS) return { err: "x" };
        let t;
        try {
          t = await n();
        } catch (e) {
          return { err: "x" };
        }
        const a = t.auth.currentUser;
        if (!a) return { err: "login" };
        try {
          const t = await a.getIdToken(),
            o = await fetch("https://us-central1-calmonus.cloudfunctions.net/createCheckout", {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: "Bearer " + t },
              body: JSON.stringify({ pack: e }),
            });
          if (!o.ok) return { err: 401 === o.status ? "login" : "x" };
          const n = await o.json();
          return n.url ? ((location.href = n.url), {}) : { err: "x" };
        } catch (e) {
          return { err: "x" };
        }
      },
      playReady: async () => {
        try {
          return !!(await n()).auth.currentUser;
        } catch (e) {
          return !1;
        }
      },
      /* {} = livré ; sinon { err, c } : c = code montré au joueur (v2124). R0 réseau, C401 pas connecté, G403 refus de Google
         (son code), S400, S402, S409, S410, S500 = réponse du serveur (liste dans functions/index.js, verifyPlayPurchase). */
      playVerify: async (e, k, recu) => {
        let t;
        try {
          t = await n();
        } catch (e) {
          return { err: "x", c: "R0" };
        }
        const a = t.auth.currentUser;
        if (!a) return { err: "login", c: "C401" };
        const fin = new AbortController(),
          tm = setTimeout(() => fin.abort(), 45e3);
        try {
          const t = await a.getIdToken(),
            o = await fetch("https://us-central1-calmonus.cloudfunctions.net/verifyPlayPurchase", {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: "Bearer " + t },
              body: JSON.stringify({ pack: e, token: k, recu: (recu && recu.receipt) || "", sig: (recu && recu.signature) || "" }),
              signal: fin.signal,
            });
          if (o.ok) return {};
          const r = await o.json().catch(() => null);
          return { err: 401 === o.status ? "login" : "x", c: 401 === o.status ? "C401" : r && "google" === r.error ? "G" + (r.g || 0) : "S" + o.status };
        } catch (e) {
          return { err: "x", c: "R0" };
        } finally {
          clearTimeout(tm);
        }
      },
      watch: (e) => {
        n()
          .then((t) => {
            let a = null;
            t.Au.onAuthStateChanged(t.auth, (o) => {
              (a && (a(), (a = null)),
                o &&
                  (a = t.Fs.onSnapshot(
                    t.Fs.doc(t.db, "buys/" + o.uid),
                    (t) => e((t.exists() && +t.data().t) || 0, t.exists() ? t.data() : null),
                    () => {},
                  )));
            });
          })
          .catch(() => {});
      },
      /* Packs possédés selon le serveur (déc. 2026, audit sécurité) : cb({out:1, parti}) si personne n'est connecté (parti = déconnecté
         par le joueur lui-même, pas une connexion perdue),
         cb({u, pk}) (u = son uid) à chaque version de buys/<uid> venue du serveur (jamais du cache hors ligne). Même document que
         watch() : le SDK partage l'écoute, donc aucune lecture Firestore en plus. */
      pkWatch: (e) => {
        n()
          .then((t) => {
            let a = null;
            t.Au.onAuthStateChanged(t.auth, (o) => {
              (a && (a(), (a = null)),
                o
                  ? (a = t.Fs.onSnapshot(
                      t.Fs.doc(t.db, "buys/" + o.uid),
                      { includeMetadataChanges: !0 },
                      (t) => {
                        if (t.metadata.fromCache) return;
                        const d = t.exists() ? t.data() : null;
                        e({ u: o.uid, pk: (d && d.pk && "object" == typeof d.pk && d.pk) || {} });
                      },
                      () => {},
                    ))
                  : e({ out: 1, parti: estParti() }));
            });
          })
          .catch(() => {});
      },
    }));
  const c = /^[A-Za-z0-9_-]{1,128}$/,
    i = /^[A-HJKMNP-Z2-9]{8}$/,
    d = "fb:mk:",
    u = new Set();
  let l = null;
  async function p(e, t, a) {
    if (!a || "object" != typeof a) return;
    const { Fs: o, db: n } = e;
    let s;
    try {
      s = new Set(JSON.parse(localStorage.getItem(d + t)) || []);
    } catch (e) {
      s = new Set();
    }
    const r = [];
    "string" == typeof a.code &&
      i.test(a.code) &&
      r.push(["c:" + a.code, () => o.setDoc(o.doc(n, "codes/" + a.code), { u: t })]);
    const l = new Set();
    (Object.entries(a.fr || {}).forEach(([e, t]) => {
      +t > 0 && c.test(e) && l.add(e);
    }),
      Object.values(a.s || {}).forEach((e) => {
        e &&
          "object" == typeof e &&
          Object.entries(e).forEach(([e, t]) => {
            +t > 0 && c.test(e) && l.add(e);
          });
      }),
      l.forEach((e) => {
        e !== t && r.push(["i:" + e, () => o.setDoc(o.doc(n, "inbox/" + e), { [t]: 1 }, { merge: !0 })]);
      }));
    let p = !1;
    for (const [e, a] of r.filter((e) => !s.has(e[0]) && !u.has(t + e[0])).slice(0, 40)) {
      u.add(t + e);
      try {
        (await a(), s.add(e), (p = !0));
      } catch (a) {
        u.delete(t + e);
      }
    }
    if (p)
      try {
        localStorage.setItem(d + t, JSON.stringify([...s]));
      } catch (e) {}
  }
  ((a.mmPut = async (e) => {
    const t = await n(),
      F = t.Fs;
    await F.setDoc(F.doc(t.db, "mm/" + t.auth.currentUser.uid), {
      t: Date.now(),
      n: String(e || "").slice(0, 24),
    });
  }),
    (a.mmDel = async (e) => {
      const t = await n(),
        F = t.Fs;
      await F.deleteDoc(F.doc(t.db, "mm/" + e));
    }),
    (a.mmHas = async () => {
      const t = await n(),
        F = t.Fs;
      return (await F.getDoc(F.doc(t.db, "mm/" + t.auth.currentUser.uid))).exists();
    }),
    (a.mmList = async () => {
      const t = await n(),
        F = t.Fs;
      return (await F.getDocs(F.query(F.collection(t.db, "mm"), F.orderBy("t"), F.limit(20)))).docs.map(
        (e) => {
          const a = e.data() || {};
          return { id: e.id, t: +a.t || 0, n: String(a.n || "") };
        },
      );
    }),
    (a.ping = async (e) => {
      const t = await n(),
        F = t.Fs;
      c.test(e) &&
        (await F.setDoc(F.doc(t.db, "inbox/" + e), { [t.auth.currentUser.uid]: 1 }, { merge: !0 }));
    }),
    (a.addUid = async (e) => {
      const t = await n(),
        F = t.Fs;
      if (!c.test(e)) return;
      const o = await F.getDoc(F.doc(t.db, "profiles/" + e));
      o.exists() && l && l.addExtra(e, r(o.data()));
    }),
    (a.znSub = (e) => {
      let o = null;
      return (
        n()
          .then((t) => {
            const F = t.Fs;
            o = F.onSnapshot(
              F.doc(t.db, "zn/news"),
              (t) => {
                let a = [];
                try {
                  a = t.exists() ? JSON.parse(t.data().j).m || [] : [];
                } catch (e) {}
                e(a);
              },
              () => {},
            );
          })
          .catch(() => {}),
        () => {
          o && o();
        }
      );
    }),
    (a.znPut = async (e) => {
      const t = await n(),
        F = t.Fs;
      await F.setDoc(F.doc(t.db, "zn/news"), { j: JSON.stringify({ m: e }) });
    }),
    (a.avPut = async (e, o) => {
      const t = await n(),
        F = t.Fs;
      await F.setDoc(F.doc(t.db, "av/" + t.auth.currentUser.uid), {
        j: JSON.stringify({ m: e, n: String(o || "").slice(0, 24) }),
      });
    }),
    (a.avGet = async () => {
      const t = await n(),
        F = t.Fs,
        o = await F.getDoc(F.doc(t.db, "av/" + t.auth.currentUser.uid));
      try {
        return o.exists() ? JSON.parse(o.data().j).m || [] : [];
      } catch (e) {
        return [];
      }
    }),
    (a.avList = async () => {
      const t = await n(),
        F = t.Fs;
      return (await F.getDocs(F.query(F.collection(t.db, "av"), F.limit(200)))).docs.map((e) => {
        let o = {};
        try {
          o = JSON.parse(e.data().j);
        } catch (e) {}
        return { id: e.id, n: o.n || "", m: Array.isArray(o.m) ? o.m : [] };
      });
    }),
    /* déco de la semaine (deco-semaine.js) : compteur commun deco/<samedi> = {n niveaux, p joueurs}, ajouts groupés */
    (a.dsLire = async (w) => {
      const t = await n(),
        F = t.Fs;
      if (!t.auth.currentUser || !/^\d{4}-\d\d-\d\d$/.test(w)) return null;
      const o = await F.getDoc(F.doc(t.db, "deco/" + w)),
        d = (o.exists() && o.data()) || {};
      return { n: Math.max(0, Math.floor(+d.n) || 0), p: Math.max(0, Math.floor(+d.p) || 0) };
    }),
    (a.dsAjout = async (w, k, j) => {
      const t = await n(),
        F = t.Fs;
      if (!t.auth.currentUser || !/^\d{4}-\d\d-\d\d$/.test(w)) throw new Error("x");
      await F.setDoc(F.doc(t.db, "deco/" + w), { n: F.increment(Math.max(0, Math.min(500, k | 0))), p: F.increment(j ? 1 : 0) }, { merge: !0 });
    }),
    /* Mot du jour, classement Global (v1971) : wd/<langue>_<AAAA-MM-JJ>/e/<uid> = {s tri, n pseudo, k essais, r 1|2,
       p couleurs, t heure, a poisson}. Seulement les joueurs en « Global » ; 30 lignes au plus par lecture. */
    (a.wdTop = async (j) => {
      const t = await n(),
        F = t.Fs;
      if (!t.auth.currentUser || !/^[a-z]{2}_\d{4}-\d\d-\d\d$/.test(j)) return null;
      return (await F.getDocs(F.query(F.collection(t.db, "wd/" + j + "/e"), F.orderBy("s", "desc"), F.limit(30)))).docs.map((e) => Object.assign({ id: e.id }, e.data()));
    }),
    (a.wdPut = async (j, x) => {
      const t = await n(),
        F = t.Fs;
      if (!t.auth.currentUser || !/^[a-z]{2}_\d{4}-\d\d-\d\d$/.test(j)) throw new Error("x");
      await F.setDoc(F.doc(t.db, "wd/" + j + "/e/" + t.auth.currentUser.uid), x);
    }),
    (a.wdDel = async (j) => {
      const t = await n(),
        F = t.Fs;
      if (!t.auth.currentUser || !/^[a-z]{2}_\d{4}-\d\d-\d\d$/.test(j)) return;
      await F.deleteDoc(F.doc(t.db, "wd/" + j + "/e/" + t.auth.currentUser.uid));
    }),
    /* annuaire des pseudos (v2083, trouver.js) : nom/<clé>/e/<uid> = { n: pseudo, z: Zeni }, seulement pour qui l'a choisi */
    (a.nomGet = async (k) => {
      const t = await n(),
        F = t.Fs;
      if (!t.auth.currentUser || !k) return [];
      return (await F.getDocs(F.query(F.collection(t.db, "nom/" + k + "/e"), F.limit(5)))).docs.map((e) => {
        const d = e.data() || {};
        return { id: e.id, n: String(d.n || "").slice(0, 20), z: String(d.z || "").slice(0, 120) };
      });
    }),
    (a.nomPut = async (k, x, z) => {
      const t = await n(),
        F = t.Fs;
      await F.setDoc(F.doc(t.db, "nom/" + k + "/e/" + t.auth.currentUser.uid), { n: x, z });
    }),
    (a.nomDel = async (k) => {
      const t = await n(),
        F = t.Fs;
      await F.deleteDoc(F.doc(t.db, "nom/" + k + "/e/" + t.auth.currentUser.uid));
    }),
    (a.lookup = async (e) => {
      const t = await n(),
        { Fs: a, db: o, auth: s } = t;
      if (!s.currentUser || !i.test(e)) return null;
      const d = await a.getDoc(a.doc(o, "codes/" + e));
      if (!d.exists()) return null;
      const u = d.data(),
        p = u && u.u;
      if ("string" != typeof p || !c.test(p)) return null;
      const f = await a.getDoc(a.doc(o, "profiles/" + p));
      return f.exists() ? (l && l.addExtra(p, r(f.data())), p) : null;
    }));
  const f = {
    "auth/invalid-credential": "Adresse ou mot de passe incorrect.",
    "auth/wrong-password": "Adresse ou mot de passe incorrect.",
    "auth/user-not-found": "Adresse ou mot de passe incorrect.",
    "auth/invalid-email": "Cette adresse e-mail n’est pas valide.",
    "auth/email-already-in-use": "Un compte existe déjà avec cette adresse : connecte-toi.",
    "auth/weak-password": "Mot de passe trop court : 6 caractères au moins.",
    "auth/missing-password": "Entre ton mot de passe.",
    "auth/too-many-requests": "Trop d’essais. Réessaie dans quelques minutes.",
    "auth/network-request-failed": "Pas de connexion à internet.",
    "auth/unauthorized-domain": "Ce site n’est pas encore autorisé dans Firebase (domaines autorisés).",
    "auth/operation-not-allowed": "Cette méthode de connexion n’est pas activée dans Firebase.",
    "auth/popup-blocked": "La fenêtre Google a été bloquée par le navigateur.",
    "auth/account-exists-with-different-credential":
      "Un compte existe déjà avec cette adresse, avec une autre méthode.",
  };
  let h = null,
    b = "in";
  const m = (e) => h && h.querySelector(e);
  function w() {
    h && (h.remove(), (h = null));
  }
  function g() {
    if (!h) return;
    const e = "up" === b,
      pe = m("#fbe") ? m("#fbe").value : "",
      pp = m("#fbp") ? m("#fbp").value : "";
    ((h.innerHTML = `<div class="fbc" role="dialog" aria-modal="true" aria-labelledby="fbt"><h2 id="fbt">${e ? "Créer un compte" : "Se connecter"}</h2><p>${e ? "Un compte te permet de retrouver tes bulles, ton aquarium et tes amis sur tous tes appareils." : "Retrouve ta progression sur cet appareil."}</p><form id="fbf" novalidate><label for="fbe">Adresse e-mail</label><input id="fbe" type="email" autocomplete="email" inputmode="email" autocapitalize="off"><label for="fbp">Mot de passe</label><input id="fbp" type="password" autocomplete="${e ? "new-password" : "current-password"}"><div class="e" id="fbm" role="alert" hidden></div><button class="p" type="submit" id="fbs">${e ? "Créer mon compte" : "Me connecter"}</button></form><div class="sp">ou</div><button class="g" type="button" id="fbg">Continuer avec Google</button><p class="t">En continuant, tu acceptes les <a href="#" id="fbtc">conditions d’utilisation</a> et la <a href="./politique-confidentialite/" target="_blank" rel="noopener">politique de confidentialité</a>. Calmos s’adresse aux 14 ans et plus.</p>${e ? "" : '<button class="l" type="button" id="fbr">Mot de passe oublié ?</button>'}<button class="l" type="button" id="fbw">${e ? "J’ai déjà un compte" : "Créer un compte"}</button><button class="l" type="button" id="fbx">Plus tard</button></div>`),
      (m("#fbw").onclick = () => {
        ((b = e ? "in" : "up"), g());
      }),
      (m("#fbx").onclick = w),
      (m("#fbtc").onclick = (e) => {
        (e.preventDefault(), w());
        try {
          aboutScreen();
        } catch (e) {}
      }));
    const t = m("#fbr");
    (t && (t.onclick = k),
      (m("#fbf").onsubmit = (t) => {
        (t.preventDefault(),
          (async function (e) {
            const t = (m("#fbe").value || "").trim(),
              a = m("#fbp").value || "";
            if (!t) return y("Entre ton adresse e-mail.");
            if (!a) return y("Entre ton mot de passe.");
            (y(""), x(!0));
            try {
              const o = await n(),
                s = o.Au;
              (e
                ? await s.createUserWithEmailAndPassword(o.auth, t, a)
                : await s.signInWithEmailAndPassword(o.auth, t, a),
                S());
            } catch (e) {
              v(e);
            }
          })(e));
      }),
      (m("#fbg").onclick = E),
      (h.onclick = (e) => {
        e.target === h && w();
      }));
    const a = m("#fbe");
    a && ((a.value = pe), (m("#fbp").value = pp), a.focus());
  }
  const y = (e, t) => {
      const a = m("#fbm");
      a && ((a.className = t ? "o" : "e"), (a.hidden = !e), (a.textContent = e || ""));
    },
    x = (e) => {
      h && h.querySelectorAll("#fbs,#fbg").forEach((t) => (t.disabled = e));
      clearTimeout(window.__fbto);
      e &&
        (window.__fbto = setTimeout(() => {
          x(!1);
        }, 20000));
    },
    v = (e) => {
      x(!1);
      const t = e && e.code;
      if ("auth/popup-closed-by-user" === t || "auth/cancelled-popup-request" === t) return y("");
      if ("in" === b && ("auth/invalid-credential" === t || "auth/user-not-found" === t)) {
        y(
          "Adresse ou mot de passe incorrect. Tu n’as peut-être pas encore de compte : veux-tu en créer un ?",
        );
        const a = m("#fbm");
        if (a) {
          const c = document.createElement("button");
          c.type = "button";
          c.className = "l";
          c.style.cssText = "display:block;margin:8px auto 0;font-weight:700";
          c.textContent = "Créer un compte avec cette adresse";
          c.onclick = () => {
            ((b = "up"), g());
          };
          a.appendChild(c);
        }
        return;
      }
      y(f[t] || "Connexion impossible pour l’instant. Réessaie dans un moment.");
    };
  async function S() {
    w();
    try {
      window.__fbDone && window.__fbDone();
    } catch (e) {}
  }
  async function E() {
    if (inStore() && !window.CalmosAuth)
      return void y(
        "La connexion avec Google n’est pas encore disponible dans l’application. Utilise ton adresse e-mail pour te connecter ou créer un compte.",
      );
    (y(""), x(!0));
    try {
      const e = await n(),
        t = e.Au;
      (await (inStore() && window.CalmosAuth
        ? t.signInWithCredential(e.auth, t.GoogleAuthProvider.credential(await window.CalmosAuth.google()))
        : t.signInWithPopup(e.auth, new t.GoogleAuthProvider())),
        S());
    } catch (e) {
      v(e);
    }
  }
  async function k() {
    const e = (m("#fbe").value || "").trim();
    if (!e) return y("Entre d’abord ton adresse e-mail.");
    x(!0);
    try {
      const t = await n();
      (await t.Au.sendPasswordResetEmail(t.auth, e),
        x(!1),
        y("Un e-mail pour changer ton mot de passe vient d’être envoyé.", !0));
    } catch (e) {
      v(e);
    }
  }
  ((a.open = (e) => {
    if (!h) {
      if (((b = "up" === e ? "up" : "in"), !document.getElementById("fbcss"))) {
        const e = document.createElement("style");
        ((e.id = "fbcss"),
          (e.textContent =
            ".fbo{position:fixed;inset:0;z-index:2000;display:grid;place-items:center;padding:16px;background:rgba(8,10,40,.6);backdrop-filter:blur(4px);font-family:inherit}\n.fbo *{box-sizing:border-box}.fbc{width:min(100%,360px);background:#f6f2fc;color:#2e2a63;border-radius:20px;padding:22px 20px 18px;box-shadow:0 18px 50px rgba(0,0,20,.5);max-height:calc(calc(100dvh / var(--zp, 1)) - 32px);overflow:auto}\n.fbc h2{margin:0 0 4px;font:600 21px/1.25 Fraunces,Georgia,serif}.fbc p{margin:0 0 12px;font-size:14px;line-height:1.45;color:#4d4986}\n.fbc label{display:block;font-size:13px;font-weight:700;margin:10px 0 4px}.fbc input{width:100%;font:inherit;font-size:16px;padding:11px 12px;border-radius:12px;border:1.5px solid #b9b3e2;background:#fff;color:#2e2a63}\n.fbc input:focus{outline:2px solid #5458ab;outline-offset:1px}.fbc button{display:block;width:100%;font:inherit;font-weight:700;font-size:15px;min-height:46px;margin-top:10px;border-radius:14px;border:0;cursor:pointer}\n.fbc .p{background:#3d3a85;color:#fff}.fbc .g{background:#fff;color:#2e2a63;border:1.5px solid #b9b3e2}.fbc .l{background:none;color:#3d3a85;font-weight:600;text-decoration:underline;min-height:40px;margin-top:2px}\n.fbc button:disabled{opacity:.55}.fbc .e{margin:10px 0 0;color:#a12b2b;font-size:14px;font-weight:600}.fbc .o{margin:10px 0 0;color:#1b6b3d;font-size:14px;font-weight:600}.fbc .sp{margin:12px 0 2px;text-align:center;font-size:12px;color:#8a86c4}.fbc .t{margin:10px 0 0;font-size:12px;line-height:1.4;color:#4d4986;text-align:center}.fbc .t a{color:#3d3a85;font-weight:600}"),
          document.head.appendChild(e));
      }
      ((h = document.createElement("div")),
        (h.className = "fbo"),
        document.body.appendChild(h),
        g(),
        document.addEventListener("keydown", function e(t) {
          h ? "Escape" === t.key && w() : document.removeEventListener("keydown", e);
        }));
    }
  }),
    (a.lbTop = async (e) => {
      const t = await n(),
        { Fs: a, db: o } = t;
      return (
        await a.getDocs(a.query(a.collection(o, "lb/" + e + "/e"), a.orderBy("s", "desc"), a.limit(30)))
      ).docs.map((e) => {
        const t = e.data();
        return { id: e.id, s: t.s, n: t.n };
      });
    }),
    (a.lbPut = async (e, t, a) => {
      const o = await n(),
        { Fs: s, db: r, auth: c } = o;
      c.currentUser &&
        (await s.setDoc(s.doc(r, "lb/" + e + "/e/" + c.currentUser.uid), {
          s: Math.floor(t),
          n: String(a || "").slice(0, 24),
          t: Date.now(),
        }));
    }),
    (a.lbDel = async (e) => {
      const t = await n(),
        { Fs: a, db: o, auth: s } = t;
      s.currentUser && (await a.deleteDoc(a.doc(o, "lb/" + e + "/e/" + s.currentUser.uid)));
    }),
    (a.del = async () => {
      const t = await n(),
        { Fs: F, db: D, auth: A, Au: U } = t,
        u = A.currentUser;
      if (!u) return "none";
      const id = u.uid,
        T = async (f) => {
          try {
            await f();
          } catch (e) {}
        };
      let P = null;
      try {
        const d = await F.getDoc(F.doc(D, "profiles/" + id));
        P = d.exists() ? r(d.data()) : null;
      } catch (e) {}
      if (P && "string" == typeof P.code) await T(() => F.deleteDoc(F.doc(D, "codes/" + P.code)));
      /* annuaire des pseudos : ma ligne disparaît avec le compte */
      try {
        const N = new Set([P && window.TROUVE && TROUVE.cle(P.name), (JSON.parse(localStorage.getItem("soc:nom") || "null") || {}).k].filter(Boolean));
        for (const k of N) await T(() => F.deleteDoc(F.doc(D, "nom/" + k + "/e/" + id)));
      } catch (e) {}
      try {
        const q = await F.getDocs(F.collection(D, "data/users/" + id));
        for (const d of q.docs) await T(() => F.deleteDoc(d.ref));
      } catch (e) {}
      for (const b of ["g2048", "tetris", "pc", "po", "pu", "ca", "bl", "gf", "so", "zr", "zb", "zg", "zc", "nb"])
        await T(() => F.deleteDoc(F.doc(D, "lb/" + b + "/e/" + id)));
      /* Mot du jour : toutes mes lignes des 3 derniers mois (avant : 3 jours seulement) */
      const W = [];
      for (const g of ["fr", "en"])
        for (let k = -1; k < 92; k++)
          W.push(g + "_" + new Date(Date.now() - k * 864e5).toLocaleDateString("sv"));
      await Promise.all(W.map((j) => T(() => F.deleteDoc(F.doc(D, "wd/" + j + "/e/" + id)))));
      /* recherche de partie, avis à Zeni, aquariums à visiter, jeton de notification */
      for (const b of ["mm", "av", "vitrine", "pt"]) await T(() => F.deleteDoc(F.doc(D, b + "/" + id)));
      if (P && P.fr && "object" == typeof P.fr)
        for (const f of Object.keys(P.fr)) {
          if (!c.test(f)) continue;
          const k = [id, f].sort();
          await T(() => F.deleteDoc(F.doc(D, "cv/" + k[0] + "_" + k[1] + "_" + id)));
        }
      await T(() => F.deleteDoc(F.doc(D, "profiles/" + id)));
      try {
        parti(1);
        await U.deleteUser(u);
      } catch (e) {
        parti(0);
        return e && "auth/requires-recent-login" === e.code ? "recent" : "err";
      }
      return "ok";
    }),
    (a.out = async () => {
      parti(1);
      cxOublie();
      a.passager = !1;
      try {
        const e = await n();
        await e.Au.signOut(e.auth);
      } catch (e) {}
      try {
        window.__fbOut && window.__fbOut();
      } catch (e) {}
    }));
})();
