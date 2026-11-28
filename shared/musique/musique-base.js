var bsMu = {
  on: !1,
  L: null,
  T: 0,
  build() {
    const a = typeof AC !== "undefined" ? AC : null;
    if (!a || typeof music === "undefined" || !music || this.L) return;
    const out = a.createGain();
    out.gain.value = 0;
    out.connect(music);
    /* houle : souffle d'eau très doux qui monte et descend lentement */
    const n = a.createBuffer(1, a.sampleRate * 4, a.sampleRate),
      c = n.getChannelData(0);
    let p = 0;
    for (let k = 0; k < c.length; k++) {
      p = 0.985 * p + 0.015 * (Math.random() * 2 - 1);
      c[k] = p * 7;
    }
    const src = a.createBufferSource();
    src.buffer = n;
    src.loop = !0;
    const bp = a.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 380;
    bp.Q.value = 0.5;
    const wg = a.createGain();
    wg.gain.value = 0.05;
    const lf = a.createOscillator(),
      lg = a.createGain();
    lf.frequency.value = 0.09;
    lg.gain.value = 0.04;
    lf.connect(lg);
    lg.connect(wg.gain);
    src.connect(bp);
    bp.connect(wg);
    wg.connect(out);
    src.start();
    lf.start();
    this.L = { a, out };
  },
  set(e) {
    this.build();
    if (!this.L) return;
    this.on = !!e;
    const { a, out } = this.L;
    out.gain.cancelScheduledValues(a.currentTime);
    out.gain.setTargetAtTime(this.on ? 0.5 : 0, a.currentTime, 0.9);
    clearTimeout(this.T);
    this.k = 0;
    if (this.on) this.loop();
  },
  /* reflets : accords scintillants qui montent lentement, et un long chant grave de baleine, de loin en loin */
  loop() {
    if (!this.on || !this.L) return;
    const { a, out } = this.L,
      t = a.currentTime + 0.05;
    this.k = (this.k || 0) + 1;
    const ch = [
        [440, 554.37, 659.25],
        [392, 493.88, 587.33],
        [440, 523.25, 659.25],
        [370, 440, 554.37],
      ][this.k % 4],
      lp = a.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1400;
    const g = a.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.014, t + 3.2);
    g.gain.linearRampToValueAtTime(0, t + 9);
    lp.connect(g);
    g.connect(out);
    ch.forEach((f, i) =>
      [-5, 5].forEach((d) => {
        const o = a.createOscillator();
        o.type = "sine";
        o.frequency.value = f;
        o.detune.value = d;
        o.connect(lp);
        o.start(t + i * 0.35);
        o.stop(t + 9.2);
      }),
    );
    if (this.k % 3 === 0) {
      const w = a.createOscillator(),
        wg = a.createGain(),
        wl = a.createBiquadFilter(),
        t2 = t + 2;
      w.type = "sine";
      w.frequency.setValueAtTime(210, t2);
      w.frequency.exponentialRampToValueAtTime(150, t2 + 7);
      wl.type = "lowpass";
      wl.frequency.value = 420;
      wg.gain.setValueAtTime(0, t2);
      wg.gain.linearRampToValueAtTime(0.022, t2 + 2.5);
      wg.gain.linearRampToValueAtTime(0, t2 + 8);
      w.connect(wl);
      wl.connect(wg);
      wg.connect(out);
      w.start(t2);
      w.stop(t2 + 8.2);
    }
    this.T = setTimeout(() => this.loop(), 9500);
  },
};
