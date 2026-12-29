(() => {
  const Off = window.OfflineAudioContext, DUR = window.__DUR || 60, SR = 48000;
  const R = { st: setTimeout.bind(window), ct: clearTimeout.bind(window), si: setInterval.bind(window), ci: clearInterval.bind(window), now: Date.now.bind(Date), pn: performance.now.bind(performance) };
  const VT = (window.__VT = { on: false, t: 0, q: new Map(), id: 1e7, d0: 0, p0: 0, ctx: [], pend: 0, log: [], R });
  window.setTimeout = (f, d, ...a) => { if (!VT.on) return R.st(f, d, ...a); const i = ++VT.id; VT.q.set(i, { t: VT.t + Math.max(1, +d || 0), f, a }); return i; };
  window.setInterval = (f, d, ...a) => { if (!VT.on) return R.si(f, d, ...a); const i = ++VT.id; VT.q.set(i, { t: VT.t + Math.max(4, +d || 0), f, a, e: Math.max(4, +d || 0) }); return i; };
  window.clearTimeout = (i) => { VT.q.delete(i); R.ct(i); }; window.clearInterval = (i) => { VT.q.delete(i); R.ci(i); };
  Date.now = () => (VT.on ? VT.d0 + VT.t : R.now()); performance.now = () => (VT.on ? VT.p0 + VT.t : R.pn());
  VT.run = (to) => { for (let g = 0; g < 5000; g++) { let b = null, k; for (const [i, e] of VT.q) if (e.t <= to && (!b || e.t < b.t)) (b = e), (k = i); if (!b) break; VT.t = Math.max(VT.t, b.t); if (b.e) b.t += b.e; else VT.q.delete(k); try { typeof b.f === "function" && b.f(...b.a); } catch (x) { VT.log.push("err " + x.message); } } VT.t = to; };
  const F = window.fetch.bind(window); window.fetch = (...a) => { VT.pend++; const p = F(...a); p.then((r) => { const ab = r.arrayBuffer.bind(r); r.arrayBuffer = () => { VT.pend++; const q = ab(); q.finally(() => R.st(() => VT.pend--, 30)); return q; }; }, () => {}); p.catch(() => {}).finally(() => R.st(() => VT.pend--, 30)); return p; };
  const dec = BaseAudioContext.prototype.decodeAudioData; BaseAudioContext.prototype.decodeAudioData = function (...a) { VT.pend++; const p = dec.apply(this, a); p.catch(() => {}).finally(() => R.st(() => VT.pend--, 30)); return p; };
  const mk = function (o) { const c = new Off(2, SR * DUR, SR); VT.ctx.push(c); c.__o = o; c.__sus = Off.prototype.suspend.bind(c); c.__res = Off.prototype.resume.bind(c);
    Object.defineProperty(c, "state", { get: () => "running" }); c.resume = () => Promise.resolve(); c.suspend = () => Promise.resolve(); c.close = () => Promise.resolve(); c.baseLatency = 0.02; c.outputLatency = 0.02;
    c.createMediaStreamDestination = () => c.createGain(); c.createMediaElementSource = () => c.createGain(); return c; };
  window.AudioContext = window.webkitAudioContext = mk;
  for (const n of ["AudioBufferSourceNode", "OscillatorNode"]) { const P = window[n].prototype, s0 = P.start, p0 = P.stop; VT.nb = 0;
    P.start = function (t, ...a) { VT.nb++; const c = this.context.currentTime; VT.ev && VT.ev.push(["+", Math.max(t || 0, c), n[0], +(t || 0) - c]); return s0.call(this, t, ...a); };
    P.stop = function (t) { const c = this.context.currentTime; VT.ev && VT.ev.push(["-", Math.max(t || 0, c), n[0], +(t || 0) - c]); return p0.call(this, t); }; }
  // gel : fonction(k) => vrai si le fil principal est bloqué à ce pas
  const cn = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) { const D = d.context || null; if (d instanceof AudioNode && D !== this.context) { VT.croise = (VT.croise || 0) + 1; VT.log.push('CROISE ' + (new Error().stack.split('\n')[2] || '').slice(-60)); } return cn.call(this, d, ...a); };
  VT.jouer = async (c, dur, pas, gel) => { VT.ev = []; let k = 0; const n = Math.floor(dur / pas); let to0 = VT.t; const t0 = R.pn(); let att = 0;
    const etape = async (i) => { if (!gel || !gel(i)) VT.run(to0 + i * pas * 1000); const w = R.pn(); let g = 0; while (VT.pend > 0 && g++ < 400) await new Promise((r) => R.st(r, 10)); att += R.pn() - w; };
    await etape(0);
    for (let i = 1; i < n; i++) c.__sus(i * pas).then(async () => { await etape(i); c.__res(); });
    const b = await Off.prototype.startRendering.call(c); return { b, ms: R.pn() - t0 - att }; };
})();
