const SK = {
  coral: {
    w: 26,
    s: [0.85, 1.3],
    f: (e, v) => {
      const A = [e.r, e.c, [scLt(e.r[0], 0.25), scDk(e.r[1], 0.1)]][v % 3].map((c) => qn(e, c)),
        g = (d, w) =>
          `<path d="${d}" stroke="${A[1]}" stroke-width="${w}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${A[0]}" stroke-width="${w - 3}" stroke-linecap="round" fill="none"/>`,
        L = `<ellipse cx="0" cy="-1" rx="17" ry="6" fill="${A[1]}"/><ellipse cx="0" cy="-3" rx="13" ry="4.5" fill="${A[0]}"/>`;
      if (v % 3 == 1) {
        const [d, f] = qg(A[0], A[1], 0, 0, 1, 0);
        return (
          L +
          [
            [-10, 26, 5],
            [0, 40, 6],
            [10, 30, 5],
          ]
            .map(
              ([x, h, w], i) =>
                `<g class="qsw" ${qd(6, v, i, "--a:1.5deg;")}><path d="M${x - w} -2V${-h}Q${x - w} ${-h - w} ${x} ${-h - w}Q${x + w} ${-h - w} ${x + w} ${-h}V-2Z" fill="${f}"/><ellipse cx="${x}" cy="${-h}" rx="${w - 1}" ry="2.6" fill="${scDk(A[1], 0.3)}"/>${SHL(x - w / 2, -h / 2, 1.4, h / 3, 0, 0.4)}</g><defs>${d}</defs>`,
            )
            .join("")
        );
      }
      if (v % 3 == 2) {
        const [d, f] = qr(A[0], A[1]);
        return `<defs>${d}</defs><g class="qsw" ${qd(7, v, 0, "--a:2.5deg;")}><path d="M0 0V-12M0 -10C-30 -18 -30 -52 0 -58C30 -52 30 -18 0 -10Z" fill="${f}" stroke="${A[1]}" stroke-width="1.5"/><path d="M0 -10V-56M0 -12L-16 -44M0 -12L16 -44M0 -12L-24 -30M0 -12L24 -30" stroke="#fff" stroke-opacity=".4" stroke-width="1.2" fill="none"/>${SHL(-8, -44, 3, 9, 20, 0.45)}</g>${L}`;
      }
      return (
        L +
        `<g class="qsw" ${qd(6, v, 0, "--a:2deg;")}>` +
        g(
          "M0 -2V-20M0 -12Q-10 -16 -13 -30M0 -16Q9 -22 12 -36M-13 -30Q-16 -36 -14 -40M12 -36Q15 -42 12 -46M-13 -30Q-8 -38 -6 -42",
          6.5,
        ) +
        [
          [-14, -41],
          [12, -47],
          [-6, -43],
          [0, -21],
        ]
          .map(
            ([x, y]) =>
              `<circle cx="${x}" cy="${y}" r="3.6" fill="${A[0]}" stroke="${A[1]}" stroke-width="1"/><circle cx="${x - 1}" cy="${y - 1}" r="1.2" fill="#fff" opacity=".75"/>`,
          )
          .join("") +
        "</g>"
      );
    },
  },
  kelp: {
    w: 22,
    s: [0.85, 1.35],
    f: (e, v) =>
      [-11, 0, 11]
        .map((x, i) => {
          const h = 46 + (i % 2) * 16 + v * 6,
            c = qn(e, i % 2 ? e.c[0] : e.c[1]),
            [d, f] = qg(scLt(c, 0.3), scDk(c, 0.2), 0, 0, 1, 0);
          return `<defs>${d}</defs><g class="qsw" ${qd(5, v, i, "--a:5deg;")}><path d="M${x} 0C${x - 12} ${-h * 0.3} ${x + 6} ${-h * 0.55} ${x - 4} ${-h * 0.8}Q${x - 2} ${-h * 0.92} ${x + 2} ${-h}C${x + 12} ${-h * 0.7} ${x - 2} ${-h * 0.4} ${x + 6} 0Z" fill="${f}"/><path d="M${x + 2} -2C${x - 5} ${-h * 0.3} ${x + 3} ${-h * 0.6} ${x} ${-h * 0.95}" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" fill="none"/></g>`;
        })
        .join(""),
  },
  seagrass: {
    w: 10,
    s: [0.8, 1.4],
    f: (e, v) =>
      [
        [-7, -18, -5],
        [-3, -24, -5],
        [2, -21, 7],
        [7, -15, 11],
      ]
        .map(
          ([x, y, X], i) =>
            `<g class="qsw" ${qd(4, v, i, "--a:7deg;")}><path d="M${x} 0Q${x - 2} ${y / 2} ${X} ${y}" stroke="${qn(e, e.c[1])}" stroke-width="2.8" stroke-linecap="round" fill="none"/><path d="M${x} 0Q${x - 2} ${y / 2} ${X} ${y}" stroke="${qn(e, e.c[0])}" stroke-width="1.1" stroke-linecap="round" fill="none"/></g>`,
        )
        .join(""),
  },
  anemone: {
    w: 16,
    s: [0.8, 1.3],
    f: (e, v) => {
      const C = qn(e, [e.r[0], e.c[0], "#ffd1e8"][v % 3]),
        D = qn(e, scDk(e.r[1], 0.1)),
        [d, f] = qg(scLt(D, 0.3), D, 1, 0, 0, 0);
      return (
        `<defs>${d}</defs><path d="M-8 0Q-10 -9 -6 -14H6Q10 -9 8 0Z" fill="${f}"/>` +
        [-1, 0, 1]
          .map(
            (g, j) =>
              `<g class="qsw" ${qd(4, v, j, "--a:7deg;")}>` +
              [0, 1, 2]
                .map((i) => {
                  const a = -Math.PI / 2 + ((j - 1) * 3 + (i - 1) * 0.5) * 0.22,
                    x = Math.cos(a) * 15,
                    y = Math.sin(a) * 24 - 12,
                    m = (x * 0.5 + (i - 1) * 2).toFixed(1);
                  return `<path d="M${(j - 1) * 3 + (i - 1) * 2} -13Q${m} ${(y * 0.55 - 8).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" stroke="${C}" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.3" fill="#fff" opacity=".9"/>`;
                })
                .join("") +
              "</g>",
          )
          .join("") +
        SHL(-3, -9, 1.8, 3.4, 0, 0.4)
      );
    },
  },
  shell: {
    w: 12,
    s: [0.8, 1.3],
    f: (e, v) => {
      const c = qn(e, [e.e, e.r[0], "#fff1f5"][v % 3]),
        d = scDk(qn(e, e.r[1]), 0.15),
        [a, f] = qr(scLt(c, 0.6), scDk(c, 0.1)),
        R = 22,
        N = 9,
        A0 = -0.94 * Math.PI,
        A1 = -0.06 * Math.PI,
        P = (t, r) => (Math.cos(t) * r).toFixed(1) + "," + (0.95 * Math.sin(t) * r).toFixed(1);
      let rim = "",
        w = "",
        l = "";
      for (let i = 0; i < N; i++) {
        const t0 = A0 + ((A1 - A0) * i) / N,
          t1 = A0 + ((A1 - A0) * (i + 1)) / N,
          m = (t0 + t1) / 2;
        rim += (i ? "" : "M" + P(t0, R)) + "Q" + P(m, 1.1 * R) + " " + P(t1, R);
        i % 2 &&
          (w += `<path d="M0 0L${P(t0, R)}Q${P(m, 1.1 * R)} ${P(t1, R)}Z" fill="${scDk(c, 0.2)}" opacity=".3"/>`);
        l += `<path d="M0 0L${P(t0, 0.96 * R)}" stroke="${d}" stroke-width=".8" opacity=".4"/>`;
      }
      return (
        `<defs>${a}</defs><path d="M0 0L${P(A0, R)}${rim.slice(rim.indexOf("Q"))}Z" fill="${f}"/>${w}${l}<path d="M${P(A0, 0.5 * R)}A${0.5 * R} ${0.48 * R} 0 0 1 ${P(A1, 0.5 * R)}M${P(A0, 0.75 * R)}A${0.75 * R} ${0.71 * R} 0 0 1 ${P(A1, 0.75 * R)}" stroke="#fff" stroke-opacity=".25" stroke-width="1" fill="none"/><path d="${rim}" stroke="${d}" stroke-width="1.3" stroke-linejoin="round" fill="none"/><path d="M-8 2L-6 -3L0 -1.5L6 -3L8 2Q0 5 -8 2Z" fill="${scDk(c, 0.18)}" stroke="${d}" stroke-width="1"/>` +
        SHL(-6, -15, 5, 2, -35, 0.5)
      );
    },
  },
  starfish: {
    w: 14,
    s: [0.8, 1.3],
    flat: 1,
    f: (e, v) => {
      const c = qn(e, [e.r[0], "#ffb36b", "#ff9db3"][v % 3]),
        [a, f] = qr(scLt(c, 0.35), scDk(c, 0.12));
      return (
        `<defs>${a}</defs><polygon points="${sStar(0, -6, 13, 5.5)}" fill="${f}" stroke="${f}" stroke-width="4" stroke-linejoin="round"/>` +
        [0, 1, 2, 3, 4]
          .map((i) => {
            const t = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
            return [4.5, 8, 11]
              .map(
                (r, k) =>
                  `<circle cx="${(Math.cos(t) * r).toFixed(1)}" cy="${(-6 + Math.sin(t) * r).toFixed(1)}" r="${1.2 - k * 0.2}" fill="${scDk(c, 0.25)}" opacity=".55"/>`,
              )
              .join("");
          })
          .join("") +
        `<circle cx="0" cy="-6" r="2.2" fill="${scLt(c, 0.5)}"/>` +
        SHL(-3, -10, 3, 1.4, -30, 0.5)
      );
    },
  },
  pearl: {
    w: 16,
    s: [0.8, 1.2],
    f: (e) => {
      const c = qn(e, e.e),
        d = scDk(qn(e, e.r[1]), 0.15),
        [a, f] = qg(scLt(c, 0.5), scDk(c, 0.12)),
        [b, g] = qr("#ffffff", "#d8b4cf");
      return `<defs>${a}${b}</defs><path d="M-15 0Q-17 -8 -13 -14L0 -9L13 -14Q17 -8 15 0Z" fill="${scDk(c, 0.2)}" stroke="${d}" stroke-width="1.2"/><g class="qpul2"><path d="M-15 0Q-19 -16 0 -22Q19 -16 15 0Q0 -6 -15 0Z" fill="${f}" stroke="${d}" stroke-width="1.3"/><path d="M0 -6L-9 -16M0 -6L0 -20M0 -6L9 -16" stroke="${d}" stroke-width="1" opacity=".4"/></g><path d="M-15 0Q-11 8 0 8Q11 8 15 0Q0 -4 -15 0Z" fill="${f}" stroke="${d}" stroke-width="1.2"/><circle cx="0" cy="-3" r="5.6" fill="${g}"/><ellipse class="qglow" ${qd(3, 0)} cx="-1.8" cy="-5" rx="1.9" ry="1.1" fill="#fff"/>`;
    },
  },
  bubbles: {
    w: 20,
    s: [0.8, 1.6],
    layer: 1,
    air: 1,
    f: (e, v) => {
      const [d, f] = qr("#ffffff", "#bfe8ff", 0.02, 0.18),
        k = e.night ? "#cfefff" : "#ffffff";
      return (
        `<defs>${d}</defs>` +
        [
          [0, 0, 6],
          [11, -22, 4],
          [-7, -36, 3],
          [6, -52, 2.4],
        ]
          .map(
            ([x, y, r], i) =>
              `<g class="qrise" ${qd(7, v, i)}><circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${k}" stroke-opacity=".32" stroke-width="1"/><ellipse cx="${x - r * 0.35}" cy="${y - r * 0.4}" rx="${r * 0.28}" ry="${r * 0.16}" fill="#fff" opacity=".5" transform="rotate(-30 ${x - r * 0.35} ${y - r * 0.4})"/></g>`,
          )
          .join("")
      );
    },
  },
  fish: {
    w: 22,
    s: [0.6, 1.05],
    layer: 0,
    air: 1,
    f: (e, v) =>
      [[0, 0, 1, 0]]
        .map(
          ([x, y, k, i]) =>
            `<g transform="translate(${x} ${y}) scale(${k})" opacity="${e.night ? 0.7 : 1}"><g class="qfs" ${qd(15, v, i)}>${qF(e, v + i)}</g></g>`,
        )
        .join(""),
  },
  jelly: {
    w: 18,
    s: [0.8, 1.5],
    layer: 1,
    air: 1,
    f: (e, v) => {
      const c = [
          ["#e7b8ff", "#a070e8"],
          ["#a8ecff", "#4aa8e0"],
          ["#ffc2e6", "#e070b0"],
        ][v % 3].map((x) => qn(e, x)),
        [d, f] = qr(scLt(c[0], 0.55), c[1], 0.95, 0.55);
      return (
        `<defs>${d}</defs>` +
        (e.night ? `<circle cy="-8" r="32" fill="url(#sygl${e.m})" opacity=".5"/>` : "") +
        `<g class="qbob" ${qd(7, v)}><g class="qtn" ${qd(4, v, 1)}>` +
        [-9, -4, 1, 6, 11]
          .map(
            (x, i) =>
              `<path d="M${x} -1Q${x + 4} ${8 + (i % 2) * 3} ${x - 2} ${18 + (i % 3) * 4}T${x + 1} ${30 + (i % 2) * 5}" stroke="${c[0]}" stroke-width="1.7" stroke-linecap="round" fill="none" opacity=".7"/>`,
          )
          .join("") +
        `<path d="M-5 0Q-9 10 -4 18T-6 30M4 0Q9 10 3 18T6 28" stroke="${c[1]}" stroke-width="3.4" stroke-linecap="round" fill="none" opacity=".5"/></g><g class="qpul" ${qd(3.2, v, 2)}><path d="M-16 2C-17 -16 -8 -24 0 -24C8 -24 17 -16 16 2C11 -2 6 3 0 -1C-6 3 -11 -2 -16 2Z" fill="${f}" stroke="${c[0]}" stroke-opacity=".7" stroke-width="1.2"/><ellipse cx="0" cy="-10" rx="8" ry="6" fill="${c[1]}" opacity=".3"/><circle cx="-8" cy="-14" r="1.4" fill="#fff" opacity=".5"/><circle cx="7" cy="-17" r="1.1" fill="#fff" opacity=".5"/>${SHL(-6, -18, 5, 2.4, -25, 0.65)}</g></g>`
      );
    },
  },
  lanternfish: {
    w: 16,
    s: [0.8, 1.3],
    layer: 1,
    air: 1,
    f: (e, v) => {
      const b = qn(e, "#5d6fc0"),
        b2 = qn(e, "#2e3a86"),
        [d, f] = qg(b, b2);
      return (
        `<defs>${d}</defs><g class="qfs" ${qd(22, v)}><g class="qtail"><path d="M-15 0Q-24 -9 -30 -10Q-26 0 -30 10Q-24 9 -15 0Z" fill="${b2}"/></g><path d="M-3 -10Q4 -18 9 -9Z" fill="${b2}"/><path d="M10 -9Q14 -22 24 -20" stroke="#8aa0d8" stroke-width="1.5" fill="none"/><path d="M-16 0C-14 -10 0 -13 10 -9C17 -6 20 -2 20 0C20 3 17 7 10 9C0 12 -14 9 -16 0Z" fill="${f}"/><path d="M-8 -7Q2 -11 11 -7Q2 -9 -8 -7Z" fill="#fff" opacity=".35"/><path d="M20 1Q14 6 8 3" stroke="#14194a" stroke-width="1.2" fill="none"/><path d="M17 3L16 6L14.5 4.2M12 4.6L11.4 7.2L9.6 5" fill="#fff"/>` +
        [-9, -4, 1, 6, 11]
          .map(
            (x, i) =>
              `<circle cx="${x}" cy="${6.5 - (i % 2)}" r="1" fill="#bff6ff" class="qglow" ${qd(3, v, i)}/>`,
          )
          .join("") +
        `<circle cx="12" cy="-2" r="3.4" fill="#fff"/><circle cx="12.7" cy="-2" r="2" fill="#14194a"/><circle cx="13.3" cy="-2.7" r=".7" fill="#fff"/><g class="qglow" ${qd(2.6, v)}><circle cx="24" cy="-20" r="${e.night ? 14 : 9}" fill="url(#sygl${e.m})"/><circle cx="24" cy="-20" r="3.4" fill="#fff6b8"/></g></g>`
      );
    },
  },
  ink: {
    w: 44,
    s: [0.9, 1.6],
    layer: 0,
    air: 1,
    f: (e, v) => {
      const [d, f] = qr(e.night ? "#2a2d6a" : "#6a6fb8", e.night ? "#14163e" : "#3b3f86", 0.55, 0);
      return `<defs>${d}</defs><g class="qdr" ${qd(11, v)}><ellipse cx="0" cy="0" rx="42" ry="17" fill="${f}"/><ellipse cx="26" cy="-10" rx="28" ry="13" fill="${f}"/><ellipse cx="-26" cy="-8" rx="25" ry="12" fill="${f}"/></g>`;
    },
  },
  sakura: {
    w: 30,
    s: [0.85, 1.15],
    f: (e) => {
      const t = `url(#sysk${e.m})`;
      return `<path d="M-2 0Q-9 -20 0 -34Q6 -44 -2 -52" stroke="url(#sywd${e.m})" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="-20" cy="-56" r="18" fill="${t}"/><circle cx="20" cy="-58" r="17" fill="${t}"/><circle cx="-6" cy="-52" r="16" fill="${t}"/><circle cx="0" cy="-70" r="24" fill="${t}"/>${SHL(-9, -80, 10, 5.6)}<circle cx="26" cy="-16" r="2.2" fill="#ffc6da"/><circle cx="-24" cy="-7" r="2" fill="#ffc6da"/><circle cx="14" cy="-4" r="1.8" fill="#ffc6da"/>`;
    },
  },
  bonsai: {
    w: 30,
    s: [0.8, 1.15],
    f: (e) =>
      `<path d="M0 0Q-6 -14 4 -26Q10 -34 2 -42" stroke="url(#sywd${e.m})" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="-16" cy="-30" rx="17" ry="9.5" fill="${e.F}"/><ellipse cx="14" cy="-46" rx="19" ry="10" fill="${e.F}"/><ellipse cx="2" cy="-61" rx="15" ry="8.5" fill="${e.F}"/>${SHL(-8, -65, 7, 3)}`,
  },
  tree: {
    w: 28,
    s: [0.8, 1.15],
    f: (e) =>
      `<rect x="-5.5" y="-42" width="11" height="42" rx="5.5" fill="url(#sywd${e.m})"/><circle cx="-17" cy="-50" r="17" fill="${e.F}"/><circle cx="17" cy="-51" r="16" fill="${e.F}"/><circle cx="0" cy="-64" r="29" fill="${e.F}"/>${SHL(-9, -77, 11, 6.5)}`,
  },
  bush: {
    w: 24,
    s: [0.7, 1.1],
    f: (e) =>
      `<circle cx="-17" cy="-12" r="13" fill="${e.F}"/><circle cx="17" cy="-11" r="12" fill="${e.F}"/><circle cx="0" cy="-18" r="17" fill="${e.F}"/>${SHL(-6, -26, 8, 4.5)}${e.fl ? `<circle cx="-14" cy="-16" r="2.5" fill="${e.fl}"/><circle cx="8" cy="-24" r="2.5" fill="${e.fl}"/><circle cx="18" cy="-12" r="2.5" fill="${e.fl}"/>` : ""}`,
  },
  flw: {
    w: 14,
    s: [0.9, 1.3],
    f: (e) =>
      `<path d="M-9 -3V0M1 -6V0M10 -2V0" stroke="${scDk(e.c[1], 0.1)}" stroke-width="1.8" stroke-linecap="round"/>${SFW(-9, -5, e.fl || "#ffb6cf")}${SFW(1, -9, "#fff")}${SFW(10, -4, "#ffd36a")}`,
  },
  tuft: {
    w: 9,
    s: [0.8, 1.4],
    f: (e) =>
      `<path d="M-6 0Q-5 -10-9 -14M0 0Q0 -12 0 -17M6 0Q5 -10 9 -14" stroke="${e.night ? scLt(e.c[0], 0.12) : scDk(e.c[1], 0.05)}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
  },
  stones: {
    w: 22,
    s: [0.8, 1.25],
    f: (e) =>
      `<ellipse cx="0" cy="-7" rx="22" ry="9" fill="${e.K}"/><ellipse cx="1" cy="-20" rx="16" ry="7.5" fill="${e.K}"/><ellipse cx="-1" cy="-31" rx="10" ry="5.6" fill="${e.K}"/><ellipse cx="-7" cy="-9" rx="8" ry="2.2" fill="#fff" opacity=".45"/><ellipse cx="-4" cy="-22" rx="6" ry="1.8" fill="#fff" opacity=".45"/><ellipse cx="-3" cy="-32" rx="3.6" ry="1.4" fill="#fff" opacity=".45"/>`,
  },
  sand: {
    w: 46,
    s: [0.8, 1.2],
    flat: 1,
    f: (e) =>
      `<ellipse cx="0" cy="-2" rx="46" ry="19" fill="${e.e}"/>${[0.82, 0.6, 0.4].map((t) => `<ellipse cx="0" cy="-2" rx="${(46 * t).toFixed(1)}" ry="${(19 * t).toFixed(1)}" fill="none" stroke="${e.night ? "#7480c4" : "#e3d3ae"}" stroke-width="1.6"/>`).join("")}<ellipse cx="0" cy="-5" rx="9" ry="6" fill="${e.K}"/>${SHL(-3, -8, 3.4, 1.8)}`,
  },
  lantern: {
    w: 14,
    s: [0.9, 1.2],
    f: (e) =>
      `<ellipse cx="0" cy="-3" rx="13" ry="4.5" fill="${e.K}"/><rect x="-3.5" y="-26" width="7" height="24" rx="3" fill="${e.K}"/><rect x="-10" y="-31" width="20" height="8" rx="3" fill="${e.K}"/>${e.night ? `<circle cx="0" cy="-39" r="28" fill="url(#sygl${e.m})"/>` : ""}<rect x="-7" y="-45" width="14" height="14" rx="3" fill="${e.night ? "#ffe9a0" : "#fff3c8"}"/><path d="M-14 -45Q0 -60 14 -45Z" fill="${e.K}" stroke="${e.K}" stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="-57" r="3" fill="${e.K}"/>`,
  },
  torii: {
    w: 38,
    s: [0.85, 1.05],
    f: (e) =>
      `<rect x="-24" y="-52" width="7" height="52" rx="3" fill="${e.R}"/><rect x="17" y="-52" width="7" height="52" rx="3" fill="${e.R}"/><rect x="-27" y="-42" width="54" height="5" rx="2.5" fill="${e.R}"/><path d="M-36 -52Q0 -63 36 -52L34 -45Q0 -55 -34 -45Z" fill="${e.R}" stroke="${e.R}" stroke-width="3" stroke-linejoin="round"/>${SHL(-16, -52, 10, 2, -6, 0.4)}`,
  },
  dome: {
    w: 26,
    s: [0.85, 1.1],
    f: (e) =>
      `<rect x="-22" y="-26" width="44" height="26" rx="8" fill="#fbf3e2"/><path d="M-22 -26Q-22 -57 0 -57Q22 -57 22 -26Z" fill="${e.R}"/><path d="M-3 -57V-33H3V-57Z" fill="#2c2a6a" opacity=".45"/><rect x="-8" y="-17" width="16" height="17" rx="8" fill="#c98a56"/><path d="M6 -48L27 -68" stroke="#9aa3d6" stroke-width="5" stroke-linecap="round"/><circle cx="28" cy="-69" r="3.2" fill="#d8deff"/>${SHL(-12, -48, 8, 3, -30, 0.4)}`,
  },
  rock: {
    w: 28,
    s: [0.7, 1.2],
    f: (e) =>
      `<path d="M-27 0Q-31 -16 -17 -24Q-3 -34 14 -26Q31 -18 27 0Z" fill="${e.K}"/><ellipse cx="-6" cy="-14" rx="6" ry="2.6" fill="#2a2250" opacity=".1"/><ellipse cx="10" cy="-9" rx="4" ry="1.8" fill="#2a2250" opacity=".1"/>${SHL(-9, -22, 9, 5)}${e.sn ? '<path d="M-19 -24Q-3 -34 14 -26L9 -19Q-4 -24 -17 -17Z" fill="#fff"/>' : ""}`,
  },
  crystal: {
    w: 22,
    s: [0.8, 1.3],
    f: (e) =>
      `${e.night ? `<circle cx="0" cy="-24" r="32" fill="url(#sygl${e.m})"/>` : ""}<path d="M-14 0L-9 -26L-1 -42L8 -28L14 0Z" fill="${e.night ? "#a8ecff" : "#b9e4fb"}" stroke="${e.night ? "#a8ecff" : "#b9e4fb"}" stroke-width="5" stroke-linejoin="round"/><path d="M-1 -42L8 -28L14 0H3Z" fill="${e.night ? "#86d6f4" : "#93cff3"}" stroke="${e.night ? "#86d6f4" : "#93cff3"}" stroke-width="3" stroke-linejoin="round"/><path d="M16 0L24 -3L21 -18L15 -22Z" fill="${e.night ? "#c9f4ff" : "#cdf1ff"}" stroke="${e.night ? "#c9f4ff" : "#cdf1ff"}" stroke-width="3" stroke-linejoin="round"/>${SHL(-6, -28, 2.6, 10, -8, 0.7)}`,
  },
  mushroom: {
    w: 14,
    s: [0.9, 1.4],
    f: (e) =>
      `${e.night ? `<circle cx="0" cy="-22" r="26" fill="url(#sygl${e.m})" opacity=".7"/>` : ""}<rect x="-4.5" y="-15" width="9" height="15" rx="4" fill="#fbeedb"/><path d="M-16 -13Q-15 -36 0 -36T16 -13Q0 -9 -16 -13Z" fill="url(#symc${e.m})"/><circle cx="-6" cy="-24" r="2.6" fill="#fff"/><circle cx="4" cy="-28" r="2.2" fill="#fff"/><circle cx="8" cy="-19" r="2" fill="#fff"/>${SHL(-8, -30, 5, 2.6)}`,
  },
  pine: {
    w: 26,
    s: [0.85, 1.25],
    f: (e) =>
      `<rect x="-5" y="-16" width="10" height="16" rx="3" fill="url(#sywd${e.m})"/>${STIER(40, 26, -12, e.c[1])}${STIER(36, 21, -38, scMix(e.c[1], e.c[0], 0.5))}${STIER(32, 15, -62, e.c[0])}${SSNOW(40, 26, -12) + SSNOW(36, 21, -38) + SSNOW(32, 15, -62)}`,
  },
  snowman: {
    w: 20,
    s: [0.9, 1.2],
    f: (e) =>
      `<ellipse cx="0" cy="-13" rx="15" ry="14" fill="url(#synw${e.m})"/><circle cx="0" cy="-35" r="10.5" fill="url(#synw${e.m})"/><path d="M-1 -35l10 2.6-10 1.6z" fill="#ff9a3a"/><path d="M-6 -38q2 2 4 0M2 -38q2 2 4 0" stroke="#33305a" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M-11 -27Q0 -22 11 -27L10 -22Q0 -17-10 -22Z" fill="#ff8e9e"/><path d="M-14 -17L-26 -25M14 -17L26 -25" stroke="#9a7048" stroke-width="2.2" stroke-linecap="round"/><circle cx="0" cy="-13" r="1.5" fill="#33305a"/><circle cx="0" cy="-8" r="1.5" fill="#33305a"/>`,
  },
  bamboo: {
    w: 22,
    s: [0.9, 1.25],
    f: (e) =>
      [-16, -5, 6, 17]
        .map(
          (t, a) =>
            `<path d="M${t} 0V${-62 - 8 * a}" stroke="${e.c[1]}" stroke-width="6" stroke-linecap="round"/><path d="M${t - 3.4} ${-18 - 2 * a}h6.8M${t - 3.4} ${-38 - 3 * a}h6.8" stroke="${e.c[0]}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="${t + 6}" cy="${-62 - 8 * a}" rx="8" ry="3" fill="${e.c[0]}" transform="rotate(-24 ${t + 6} ${-62 - 8 * a})"/>`,
        )
        .join(""),
  },
  koi: {
    w: 44,
    s: [0.8, 1.2],
    flat: 1,
    f: (e) =>
      `<ellipse cx="0" cy="-3" rx="47" ry="19" fill="#fff" opacity=".6"/><ellipse cx="0" cy="-3" rx="42" ry="16" fill="url(#sywt${e.m})"/>${SHL(-14, -8, 18, 3.6, 0, 0.4)}<g transform="translate(-10 -2) rotate(-12)"><ellipse rx="9" ry="3.6" fill="#ffb25c"/><path d="M8 0L15 -4V4Z" fill="#ffb25c"/><circle cx="-5" cy="-1" r="1" fill="#33305a"/></g><g transform="translate(14 -5) rotate(170)"><ellipse rx="8" ry="3.2" fill="#fff"/><path d="M7 0L13 -3.4V3.4Z" fill="#fff"/><ellipse cx="2" rx="3" ry="2" fill="#ff7a6a"/></g>`,
  },
  lotus: {
    w: 44,
    s: [0.8, 1.2],
    flat: 1,
    f: (e) =>
      `<ellipse cx="0" cy="-3" rx="47" ry="19" fill="#fff" opacity=".6"/><ellipse cx="0" cy="-3" rx="42" ry="16" fill="url(#sywt${e.m})"/><ellipse cx="-16" cy="-1" rx="10" ry="4" fill="${e.c[0]}"/><ellipse cx="18" cy="-6" rx="9" ry="3.6" fill="${e.c[1]}"/><g transform="translate(-4 -9)">${[-52, -26, 0, 26, 52].map((e) => `<ellipse cx="0" cy="-6" rx="3.6" ry="8" fill="#ffc8dc" transform="rotate(${e})"/>`).join("")}<circle cy="-2" r="2.4" fill="#ffe27a"/></g>`,
  },
  planet: {
    w: 26,
    s: [0.8, 1.5],
    layer: 0,
    air: 1,
    f: (e, t) => {
      const a = `url(#sypa${t % 3}${e.m})`,
        s = ["#ffd9a6", "#bfe3ff", "#ffc2dc"][t % 3];
      return `${e.night ? `<circle r="44" fill="url(#sygl${e.m})" opacity=".35"/>` : ""}<ellipse rx="38" ry="10" fill="none" stroke="${s}" stroke-width="4.5" transform="rotate(-18)" opacity=".9"/><circle r="22" fill="${a}"/><path d="M-20 -6Q0 2 20 -8M-21 6Q0 14 21 4" stroke="#fff" stroke-width="2.4" fill="none" opacity=".28"/>${SHL(-8, -10, 7, 3.6)}<path d="M-38 0A38 10 0 0 0 38 0" fill="none" stroke="${s}" stroke-width="4.5" transform="rotate(-18)"/>`;
    },
  },
  moon: {
    w: 22,
    s: [0.8, 1.4],
    layer: 0,
    air: 1,
    f: (e) =>
      `<circle r="${e.night ? 44 : 36}" fill="url(#sygl${e.m})" opacity="${e.night ? 0.5 : 0.4}"/><path d="M8 -20A21 21 0 1 0 8 20A15.5 15.5 0 1 1 8 -20Z" fill="${e.night ? "#fff6d8" : "#fff3d4"}"/>${SHL(-8, -8, 3, 8, 10, 0.5)}`,
  },
  star: {
    w: 6,
    s: [0.8, 1.6],
    layer: 0,
    air: 1,
    f: (e) =>
      `<circle r="12" cy="-3" fill="url(#sygl${e.m})" opacity=".5"/><path d="M0 -13Q1.6 -1.6 13 0Q1.6 1.6 0 13Q-1.6 1.6 -13 0Q-1.6 -1.6 0 -13Z" fill="${e.night ? "#fff6c8" : "#ffffff"}"/>`,
  },
  cloud: {
    w: 40,
    s: [0.9, 1.6],
    layer: 0,
    air: 1,
    f: (e) =>
      e.night
        ? '<g opacity=".6"><g fill="#625db8"><ellipse cx="0" cy="-7" rx="54" ry="12"/><circle cx="-46" cy="-8" r="8"/><circle cx="-34" cy="-13" r="13"/><circle cx="-17" cy="-21" r="17"/><circle cx="4" cy="-27" r="21"/><circle cx="25" cy="-21" r="17"/><circle cx="40" cy="-12" r="13"/><circle cx="51" cy="-7" r="8"/></g><g fill="#8e88e6" opacity=".85"><circle cx="-17" cy="-24" r="12"/><circle cx="4" cy="-30" r="15"/><circle cx="25" cy="-24" r="12"/><circle cx="-34" cy="-16" r="8"/><circle cx="40" cy="-15" r="8"/></g><ellipse cx="0" cy="-3" rx="48" ry="6" fill="#4a45a0" opacity=".55"/></g>'
        : '<ellipse cx="0" cy="-6" rx="48" ry="12" fill="#dfe6ff"/><circle cx="-26" cy="-14" r="16" fill="#fff"/><circle cx="26" cy="-13" r="15" fill="#fff"/><circle cx="1" cy="-22" r="22" fill="#fff"/><ellipse cx="0" cy="-10" rx="46" ry="12" fill="#fff"/>',
  },
  pebble: {
    w: 20,
    s: [0.8, 1.3],
    layer: 1,
    air: 1,
    f: (e) =>
      `<path d="M-18 0Q-16 22 0 34Q16 22 18 0Z" fill="url(#syund${e.i}${e.m})"/><ellipse cx="0" cy="0" rx="19" ry="7.5" fill="${e.L[0]}"/><ellipse cx="-5" cy="-1.5" rx="9" ry="3" fill="#fff" opacity=".4"/>${SFW(7, -6, e.fl || "#ffd36a", 0.9)}`,
  },
  flant: {
    w: 14,
    s: [0.8, 1.3],
    layer: 1,
    air: 1,
    f: (e) =>
      `<circle cy="-4" r="${e.night ? 30 : 22}" fill="url(#sygl${e.m})" opacity="${e.night ? 0.9 : 0.5}"/><rect x="-8" y="-16" width="16" height="20" rx="7" fill="${e.night ? "#ffe08a" : "#ffd7a0"}"/><rect x="-8" y="-9" width="16" height="3.4" fill="#ff8f7a" opacity=".85"/><path d="M-3 4Q0 12 3 4" stroke="#ff8f7a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  },
  comet: {
    w: 30,
    s: [0.8, 1.3],
    layer: 1,
    air: 1,
    f: (e) =>
      `<path d="M0 -3.4L-58 15Q-60 18 -58 19L0 3.4Z" fill="url(#sycm${e.m})"/><circle r="4.4" fill="#fff6c8"/><circle r="9" fill="url(#sygl${e.m})" opacity=".8"/>`,
  },
};
