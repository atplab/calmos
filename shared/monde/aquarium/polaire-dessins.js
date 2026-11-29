/* Aquarium : dessins des nouveaux poissons, animaux marins et animaux du Pack Polaire (viewBox 0 -8 84 64, tête à droite). */
(() => {
  const eye = (x, y, r, iris, pupil = "#07070c") =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#0c0c16"/><circle cx="${x}" cy="${y}" r="${(r * 0.8).toFixed(2)}" fill="${iris}"/><g class="zvLook"><circle cx="${x + 0.3}" cy="${y + 0.1}" r="${(r * 0.42).toFixed(2)}" fill="${pupil}"/></g><ellipse cx="${(x + r * 0.32).toFixed(2)}" cy="${(y - r * 0.38).toFixed(2)}" rx="${(r * 0.3).toFixed(2)}" ry="${(r * 0.2).toFixed(2)}" fill="#fff" opacity=".92" transform="rotate(-30 ${(x + r * 0.32).toFixed(2)} ${(y - r * 0.38).toFixed(2)})"/>`;
  /* yeux « mignons » des bébés : grands, noirs, très brillants */
  const cute = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#0b0d16"/><circle cx="${x}" cy="${y}" r="${(r * 0.72).toFixed(2)}" fill="#1c2236"/><g class="zvLook"><circle cx="${x + 0.25}" cy="${y + 0.2}" r="${(r * 0.5).toFixed(2)}" fill="#05060c"/></g><circle class="zvBlink" cx="${(x + r * 0.35).toFixed(2)}" cy="${(y - r * 0.35).toFixed(2)}" r="${(r * 0.34).toFixed(2)}" fill="#fff"/><circle cx="${(x - r * 0.35).toFixed(2)}" cy="${(y + r * 0.38).toFixed(2)}" r="${(r * 0.15).toFixed(2)}" fill="#fff" opacity=".8"/>`;
  const rnd = (s) => () => ((s = (s * 9301 + 49297) % 233280), s / 233280);

  Object.assign(FSH, {
    /* Diable bleu du Sud : corps bleu nuit constellé de points bleu électrique, longues nageoires, nageoire caudale ronde */
    zv_devil: () => {
      const R = rnd(7);
      let sp = "";
      for (let i = 0; i < 46; i++) {
        const x = 24 + R() * 52,
          y = 13 + R() * 26;
        sp += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.55 + R() * 0.55).toFixed(2)}"/>`;
      }
      const fs = ["", "", ""];
      for (let i = 0; i < 16; i++) {
        fs[0] += `<circle cx="${(32 + R() * 32).toFixed(1)}" cy="${(7 + R() * 6).toFixed(1)}" r=".55"/>`;
        fs[1] += `<circle cx="${(37 + R() * 20).toFixed(1)}" cy="${(38.6 + R() * 4).toFixed(1)}" r=".5"/>`;
        fs[2] += `<circle cx="${(8 + R() * 14).toFixed(1)}" cy="${(18 + R() * 16).toFixed(1)}" r=".5"/>`;
      }
      const body =
        "M77 26C76 18 65 13.4 51 13.4C39 13.4 30 18 24 22.4L24 30C30 34 39 38.6 51 38.6C65 38.6 76 34 77 26Z";
      return `<defs><linearGradient id="PdB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1648"/><stop offset=".5" stop-color="#1b3ea6"/><stop offset="1" stop-color="#2f62c8"/></linearGradient><linearGradient id="PdF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f9cff"/><stop offset="1" stop-color="#12307e"/></linearGradient><linearGradient id="PdP" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#3f7fe0" stop-opacity=".8"/></linearGradient><clipPath id="PdK"><path d="${body}"/></clipPath></defs><g class="zvW tRoll"><g class="zvTail" style="animation-duration:1.1s;transform-origin:100% 50%"><path d="M26 21.5C19 13 8 13 5 19.5C3 24 3 28.5 5 33C8 39.5 19 39.5 26 31Z" fill="url(#PdF)" stroke="#071036" stroke-width=".6"/><g fill="#9fe2ff" opacity=".9">${fs[2]}</g></g><g class="zvRip" style="animation-duration:2s;transform-origin:50% 100%"><path d="M29 17C31 8 43 4.4 55 5.6C62 6.2 67 9.4 68 14.6C60 13.2 48 12.6 40 14.4C35 15.4 31 16.4 29 17Z" fill="url(#PdF)"/><g fill="#9fe2ff" opacity=".85">${fs[0]}</g><path d="M29 17C31 8 43 4.4 55 5.6C62 6.2 67 9.4 68 14.6" fill="none" stroke="#7fd0ff" stroke-width=".5" opacity=".7"/></g><g class="zvRip" style="animation-duration:2s;animation-delay:.5s;transform-origin:50% 0"><path d="M33 36C35 43.5 45 46 56 43C58.6 42.2 60 40.6 60.5 38.6C52 38.4 42 37.8 33 36Z" fill="url(#PdF)"/><g fill="#9fe2ff" opacity=".85">${fs[1]}</g></g><path d="${body}" fill="url(#PdB)"/><g clip-path="url(#PdK)"><g fill="#8fdcff" opacity=".88">${sp}</g><path d="M24 33C40 40 62 39 77 30V44H24Z" fill="#06103a" opacity=".25"/></g><path d="M66 16.6Q61.6 25 66 33" stroke="#061038" stroke-width=".9" fill="none" opacity=".7" class="zvGill"/><path d="M59 37C57.6 42 54.6 45.6 51.4 46.8C53 42.6 55 39.6 56.4 36.6Z" fill="url(#PdF)"/><path class="zvPec" style="animation-duration:.6s;transform-origin:90% 20%" d="M62 27.4C56.6 28.2 52.4 31.4 52 35.2C56.4 34.4 59.8 31.8 62.4 29Z" fill="url(#PdP)" opacity=".95"/>${eye(69.4, 21.6, 2.7, "#3fa9ff")}<path class="zvM" d="M76.6 26.4q-1.7.9-3.3.1" stroke="#020824" stroke-width=".8" fill="none" stroke-linecap="round"/><g class="zvMo"><ellipse cx="75.6" cy="26.8" rx="1.5" ry="2" fill="#0a0a1e"/></g><ellipse class="zvSheen" cx="50" cy="17" rx="10" ry="1.8" fill="#bfe8ff" opacity=".5" transform="rotate(-4 50 17)"/></g>`;
    },
    /* Mandarin : bleu électrique zébré de vagues orange, grosse tête, grandes nageoires pectorales qui battent vite */
    zv_mandarin: () => {
      const body =
        "M75 27C74 19 65 15 53 15.4C41 15.8 31 19.6 22 23.8C31 30 41 35.6 53 36.4C65 37 74 34 75 27Z";
      let st = "";
      [17, 21.2, 25.4, 29.6, 33.8].forEach((y, i) => {
        const o = i % 2 ? 4 : 0;
        st += `<path d="M${18 + o} ${y}q3-3 6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0" stroke="#22e0b4" stroke-width="3.2" fill="none"/><path d="M${18 + o} ${y}q3-3 6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0" stroke="#ff8a1c" stroke-width="2" fill="none"/>`;
      });
      return `<defs><linearGradient id="PmB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1240b8"/><stop offset=".55" stop-color="#1f6fe6"/><stop offset="1" stop-color="#2aa6e8"/></linearGradient><linearGradient id="PmO" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#ff6a1a"/></linearGradient><radialGradient id="PmP" cx=".9" cy=".2" r="1"><stop offset="0" stop-color="#ffb347" stop-opacity=".95"/><stop offset=".6" stop-color="#2a7ff0" stop-opacity=".8"/><stop offset="1" stop-color="#1240b8" stop-opacity=".4"/></radialGradient><clipPath id="PmK"><path d="${body}"/></clipPath></defs><g class="zvW tWiggle"><g class="zvTail" style="animation-duration:1.3s;transform-origin:100% 50%"><path d="M24 22.6C17 16 8 16.4 5.4 22C4 25.4 4 28.6 5.4 32C8 37.6 17 38 24 31.4Z" fill="url(#PmO)"/><path d="M23 27Q14 22 7 21.5M23 27H5M23 27Q14 32 7 32.5" stroke="#1f6fe6" stroke-width="1.2" fill="none"/></g><g class="zvRip" style="animation-duration:1.8s;transform-origin:50% 100%"><path d="M26 22C28 14 36 10 47 12.4C47.6 14 46 15.4 44 15.8C37 17 31 19.6 26 22Z" fill="url(#PmO)" opacity=".95"/><path d="M30 18.4Q38 13 46 14" stroke="#22e0b4" stroke-width=".9" fill="none"/></g><g class="zvSail" style="animation-duration:2.4s;transform-origin:50% 100%"><path d="M50 15.6L51 4.6L54.6 6.4L57.4 3.6L60 7.6L60.4 15.4Z" fill="url(#PmO)" stroke="#1240b8" stroke-width=".5"/><circle cx="54" cy="10" r="1" fill="#1f6fe6"/><circle cx="57.6" cy="8.6" r=".8" fill="#22e0b4"/></g><path d="${body}" fill="url(#PmB)"/><g clip-path="url(#PmK)">${st}<path d="M22 31C40 38 62 38 76 31V44H22Z" fill="#061a5a" opacity=".2"/></g><path d="M44 35C42 40 38 43 34 43.4C36.4 40 39.6 37.4 42 35Z" fill="url(#PmO)"/><path class="zvMaPec" d="M61.6 27.6C55 26.4 49.4 29.4 48.6 34.6C50.4 37.8 55.6 36.6 58.6 33.4C60.2 31.6 61.2 29.6 61.6 27.6Z" fill="url(#PmP)" stroke="#ffb347" stroke-width=".4"/>${eye(67, 21.6, 3.3, "#ff9a2a")}<circle cx="67" cy="21.6" r="3.6" fill="none" stroke="#22e0b4" stroke-width=".7"/><path class="zvM" d="M74.6 27.8q-1.4.8-2.8.1" stroke="#061a5a" stroke-width=".8" fill="none" stroke-linecap="round"/><g class="zvMo"><ellipse cx="73.8" cy="28" rx="1.3" ry="1.7" fill="#08123a"/></g><ellipse class="zvSheen" cx="52" cy="18" rx="9" ry="1.6" fill="#fff" opacity=".35" transform="rotate(-6 52 18)"/></g>`;
    },
    /* Poisson-lanterne : petit poisson argenté des profondeurs, œil immense, rangées de photophores bleus lumineux */
    /* Poisson-lanterne (baudroie) : corps rond brun moucheté, grande bouche aux petites dents, leurre lumineux au bout d'une tige */
    zv_lanterne: () => {
      const R = rnd(13);
      let sp = "";
      for (let i = 0; i < 40; i++) {
        const a = R() * Math.PI * 2,
          r = Math.sqrt(R());
        sp += `<circle cx="${(44 + Math.cos(a) * r * 22).toFixed(1)}" cy="${(28 + Math.sin(a) * r * 16).toFixed(1)}" r="${(0.45 + R() * 0.55).toFixed(2)}"/>`;
      }
      const body =
        "M71 27C71 14 59 8.6 45 9.4C31 10.2 21 18 21 28.4C21 38.6 31 46.4 45 46.6C59 46.8 71 40 71 27Z";
      return `<defs><radialGradient id="PlB" cx=".55" cy=".3" r=".85"><stop offset="0" stop-color="#b8705a"/><stop offset=".55" stop-color="#7a3e30"/><stop offset="1" stop-color="#3e1c18"/></radialGradient><radialGradient id="PlG"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#d8fff4"/><stop offset=".7" stop-color="#7ff0d8" stop-opacity=".6"/><stop offset="1" stop-color="#7ff0d8" stop-opacity="0"/></radialGradient><radialGradient id="PlI" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#e8ffd0"/><stop offset=".55" stop-color="#7a9a3a"/><stop offset="1" stop-color="#1a2a0a"/></radialGradient><clipPath id="PlK"><path d="${body}"/></clipPath></defs><g class="zvW tPuff"><g class="zvTail" style="animation-duration:1.4s;transform-origin:100% 50%"><path d="M24 26C17 18 9 15 5 17C6 22 8 25 10 28C8 31 6 34 5 39C9 41 17 38 24 31Z" fill="#7a3e30" opacity=".92"/><path d="M23 28.4L6 18M23 28.4L7 23.6M23 28.4H9M23 28.4L7 33.4M23 28.4L6 38.6" stroke="#c88a6a" stroke-width=".6" opacity=".8"/></g><g class="zvRip" style="animation-duration:2.2s;transform-origin:50% 100%"><path d="M28 15L30 6L33 13L36 4.6L38 12L41 5.4L42 11.4Z" fill="#8a4a38"/></g><path d="${body}" fill="url(#PlB)"/><g clip-path="url(#PlK)"><g fill="#fff2e2" opacity=".85">${sp}</g><path d="M20 38C34 46 56 47 72 36V50H20Z" fill="#2a0e0c" opacity=".3"/></g><g class="zvAnS" style="transform-origin:52px 10px;transform-box:view-box"><path d="M52 10.4C53 3 59 -1 67 -0.6" stroke="#8a4a38" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle class="zvLnG" cx="69" cy="-0.6" r="6.2" fill="url(#PlG)"/><ellipse cx="69" cy="-0.6" rx="2.4" ry="2.8" fill="#f4fff8"/><ellipse cx="68.2" cy="-1.6" rx=".9" ry="1.1" fill="#fff"/></g><path class="zvM" d="M64.6 30.4Q67.4 33 70.4 30.6" stroke="#3a1414" stroke-width="1" fill="none" stroke-linecap="round"/><g class="zvMo"><ellipse cx="67.6" cy="31.4" rx="1.8" ry="1.6" fill="#4a1420"/></g><path class="zvPec" style="animation-duration:.8s;transform-origin:90% 30%" d="M44 34C37 33 31 37 31 42C36 43 41 40 45 37Z" fill="#8a4a38" opacity=".9"/>${cute(58, 20.4, 4)}<ellipse cx="64.4" cy="26.4" rx="2.6" ry="1.2" fill="#ff9a8a" opacity=".6"/><ellipse class="zvSheen" cx="42" cy="15" rx="10" ry="2" fill="#fff" opacity=".22"/></g>`;
    },
    /* Axolotl : rose, large tête souriante, trois paires de branchies plumeuses, petites pattes qui marchent au fond */
    zv_axolotl: () => {
      const gill = (x, y, a, d) =>
        `<g class="zvAxG" style="animation-delay:${d}s;transform-origin:${x}px ${y}px;transform-box:view-box"><path d="M${x} ${y}q${(Math.cos(a) * 6).toFixed(1)} ${(Math.sin(a) * 6).toFixed(1)} ${(Math.cos(a) * 11).toFixed(1)} ${(Math.sin(a) * 11).toFixed(1)}" stroke="#e8467a" stroke-width="2.2" fill="none" stroke-linecap="round"/>${[
          0.25, 0.42, 0.58, 0.74, 0.9,
        ]
          .map((k) => {
            const px = x + Math.cos(a) * 11 * k,
              py = y + Math.sin(a) * 11 * k;
            return `<path d="M${px.toFixed(1)} ${py.toFixed(1)}l${(Math.cos(a - 1.2) * 2.6).toFixed(1)} ${(Math.sin(a - 1.2) * 2.6).toFixed(1)}M${px.toFixed(1)} ${py.toFixed(1)}l${(Math.cos(a + 1.2) * 2.6).toFixed(1)} ${(Math.sin(a + 1.2) * 2.6).toFixed(1)}" stroke="#ff6f9c" stroke-width="1.1" stroke-linecap="round"/>`;
          })
          .join("")}</g>`;
      const leg = (x, y, d) =>
        `<g class="zvAxL" style="animation-delay:${d}s;transform-origin:${x}px ${y}px;transform-box:view-box"><path d="M${x} ${y}q1 5 -1 9" stroke="#f4a0bb" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${x - 1} ${y + 9}l-2.6 1.2M${x - 1} ${y + 9}l-.6 2.6M${x - 1} ${y + 9}l1.6 2.2M${x - 1} ${y + 9}l2.8.8" stroke="#f4a0bb" stroke-width="1.2" stroke-linecap="round"/></g>`;
      return `<defs><linearGradient id="PaB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd6e2"/><stop offset=".55" stop-color="#ffb3c8"/><stop offset="1" stop-color="#f08aa8"/></linearGradient><linearGradient id="PaF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6ee" stop-opacity=".9"/><stop offset="1" stop-color="#ffc2d4" stop-opacity=".7"/></linearGradient></defs><g class="zvW tWiggle">${leg(36, 30, -0.45)}${leg(58, 31, 0)}<g class="zvAxT" style="transform-origin:30px 26px;transform-box:view-box"><path d="M36 21C26 18 14 19.6 2 24C14 27.4 26 31.6 36 31Z" fill="url(#PaF)"/><path d="M38 23C28 22.4 16 23.6 4 24.6C16 26 28 27.4 38 28.4Z" fill="url(#PaB)"/></g><path d="M34 20.6C42 18.4 52 18.4 60 19.4L62 33C52 34.4 42 34 34 31.2C30 29 30 22.6 34 20.6Z" fill="url(#PaB)"/><path d="M36 20.4C42 16.4 50 15.6 58 17.4" stroke="#ffe6ee" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"/>${leg(40, 31, -0.9)}<path d="M58 23C58 15.6 66 13 73.4 14.6C80 16 83 20.6 82.6 25.4C82 30.6 77 33.6 70 33.6C62.6 33.6 58 29.6 58 23Z" fill="url(#PaB)"/>${gill(63, 16, -2.0, 0)}${gill(62, 19.2, -2.5, -0.3)}${gill(62, 22.6, -2.95, -0.6)}<ellipse cx="70" cy="17.6" rx="6" ry="1.8" fill="#fff" opacity=".35"/>${cute(72.6, 20.6, 1.9)}<path class="zvM" d="M71.6 28.2Q76.6 31 81.8 27.4" stroke="#c45a7e" stroke-width=".9" fill="none" stroke-linecap="round"/><g class="zvMo"><path d="M72 28.2Q76.6 33 81.6 27.6Q76.6 30 72 28.2Z" fill="#7a2a48"/></g><ellipse cx="75.6" cy="25.6" rx="2" ry="1.1" fill="#ff8aaa" opacity=".5"/></g>`;
    },
    /* Bébé phoque du Groenland : fourrure blanche duveteuse, grands yeux noirs, museau à moustaches */
    zv_phoque: () => {
      let fur = "";
      [
        [30, 24],
        [38, 21],
        [46, 19],
        [54, 18],
        [36, 30],
        [44, 28],
        [52, 26],
        [60, 24],
        [42, 35],
        [50, 34],
        [58, 32],
        [28, 28],
      ].forEach(
        ([x, y]) =>
          (fur += `<path d="M${x} ${y}q1.6 1.6 3.4 .2" stroke="#d8e2ee" stroke-width=".8" fill="none" stroke-linecap="round"/>`),
      );
      return `<defs><radialGradient id="PsB" cx=".6" cy=".32" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f2f6fb"/><stop offset="1" stop-color="#c8d6e6"/></radialGradient><linearGradient id="PsF" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8c8da"/><stop offset="1" stop-color="#e8eef6"/></linearGradient></defs><g class="zvW tBob"><g class="zvPsRF" style="transform-origin:15px 26px;transform-box:view-box"><path d="M16 24.4C10 17 3.4 15.4 1.2 18.4C1.6 22 6.4 24.4 12 25.6Z" fill="url(#PsF)"/><path d="M16 27.6C10 34.4 3.4 36 1.2 33C1.6 29.4 6.4 27 12 25.8Z" fill="url(#PsF)"/><path d="M4 18.6l4 3.6M3 21l5 2.4M4 33l4-3.4M3 30.6l5-2.4" stroke="#9aacc2" stroke-width=".5"/></g><path d="M81 26C81 17.6 73 12.6 61 12.6C47 12.6 33 16 22 21C17.6 23 14.4 25 12 26C14.4 27.2 17.6 29 22 31C33 36.4 47 40 61 40C73 40 81 34.4 81 26Z" fill="url(#PsB)" stroke="#aabdd0" stroke-width=".6"/>${fur}<ellipse cx="54" cy="17.4" rx="14" ry="2.6" fill="#fff" opacity=".8"/><g class="zvPsFF" style="transform-origin:58px 34px;transform-box:view-box"><path d="M60 33.6C58.6 39.6 54.6 43.6 50 44C51.6 39.6 54.4 36 57.4 33Z" fill="url(#PsF)"/><path d="M52.4 42.4l1-2.6M54.6 41.6l.8-2.8" stroke="#8a9ab0" stroke-width=".5"/></g>${cute(70.2, 21.2, 3.1)}<path d="M66.8 17.2q3-1.6 6 .2" stroke="#c8d6e6" stroke-width=".7" fill="none"/><ellipse cx="79.2" cy="25.6" rx="1.8" ry="1.4" fill="#22242e"/><ellipse cx="79.6" cy="25.1" rx=".6" ry=".35" fill="#fff" opacity=".7"/><path class="zvM" d="M79 27.4q-1.4 2-3.4 1.2" stroke="#6a7484" stroke-width=".7" fill="none" stroke-linecap="round"/><g class="zvMo"><ellipse cx="77.6" cy="28.6" rx="1.3" ry="1.5" fill="#4a2a32"/></g><g fill="#8a96a8"><circle cx="76.4" cy="27" r=".35"/><circle cx="75.4" cy="26.2" r=".35"/><circle cx="75.6" cy="27.8" r=".35"/></g><path d="M76.6 26.6l8-1.6M76.6 27.4l8.4.8M76.2 28.2l7 2.6" stroke="#b8c4d4" stroke-width=".35" stroke-linecap="round"/><ellipse cx="74" cy="29.6" rx="2.2" ry="1" fill="#ffc8d6" opacity=".55"/></g>`;
    },
    /* Loutre de mer : flotte sur le dos, coquillage sur le ventre, pattes qui frottent, pieds palmés en l'air */
    /* Loutre de mer : nage sur le ventre, corps allongé et souple, tête claire, pattes palmées qui poussent, queue épaisse */
    zv_loutre: () =>
      `<defs><linearGradient id="PoB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5236"/><stop offset=".55" stop-color="#5a3a24"/><stop offset="1" stop-color="#3a2416"/></linearGradient><radialGradient id="PoH" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#f2e6d2"/><stop offset=".65" stop-color="#cdb294"/><stop offset="1" stop-color="#8a6a4c"/></radialGradient></defs><g class="zvW tBob"><g class="zvOtT" style="transform-origin:20px 27px;transform-box:view-box"><path d="M22 25C14 25.4 7 27 1.4 30.4C6 32 14 31.6 22 30Z" fill="#4a2e1c"/></g><g class="zvOtF" style="transform-origin:24px 30px;transform-box:view-box"><path d="M25 29.6C21 32 16 34.6 11.6 34.4C12 32.4 15 30.6 19 29.4Z" fill="#3a2416"/><path d="M12.4 34l2-3M14.6 34.4l1.8-3.2" stroke="#5a3e28" stroke-width=".4"/></g><path d="M20 27.4C20 21 30 17.6 44 17.4C56 17.2 64 19.4 66 24C66 30 58 34.4 44 34.6C30 34.8 20 33 20 27.4Z" fill="url(#PoB)"/><path d="M24 21.4C34 18.6 50 18.2 62 20.6" stroke="#a07a58" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/><g class="zvOtF" style="animation-delay:-.5s;transform-origin:30px 31px;transform-box:view-box"><path d="M31 31C27 34.6 22 37.4 17.6 37.4C18 35 21 33 25 31.4Z" fill="#2e1c10"/></g><g class="zvOtP" style="transform-origin:56px 32px;transform-box:view-box"><path d="M57 31.6C56 35 54 37.4 51.4 38C51.6 35.6 53 33.4 55 31.4Z" fill="#3a2416"/></g><path d="M60 24C60 17 65 13.4 71 13.4C77 13.4 81.4 17.4 81.4 22.4C81.4 27.6 77.6 30.6 71.6 30.6C65 30.6 60 28.6 60 24Z" fill="url(#PoH)"/><ellipse cx="65" cy="14.6" rx="1.7" ry="1.3" fill="#8a6a4c"/><ellipse cx="77.4" cy="24.4" rx="4.4" ry="3.4" fill="#f6eee0"/><ellipse cx="80.6" cy="22.4" rx="1.6" ry="1.2" fill="#1a1210"/><ellipse cx="81" cy="22" rx=".5" ry=".3" fill="#fff" opacity=".7"/><path class="zvM" d="M80.4 24v1.2q-1.4 1.4-3 .6M80.4 25.2q1 1 1.8.4" stroke="#3a2618" stroke-width=".6" fill="none" stroke-linecap="round"/><g class="zvMo"><ellipse cx="79.4" cy="26" rx="1.2" ry="1.2" fill="#4a2020"/></g><path d="M77 24.4l-5.4-1M77 25.2l-5.6.8M77.6 26l-4.4 2.2M82 24l2-.8M82 25l2 .4" stroke="#fff" stroke-width=".3" opacity=".8"/>${cute(72.4, 20, 1.8)}</g>`,
    /* Bébé narval : petit cétacé gris tacheté, défense courte en spirale, nageoire caudale qui monte et descend */
    zv_narval: () => {
      const R = rnd(31);
      let sp = "";
      for (let i = 0; i < 26; i++)
        sp += `<ellipse cx="${(18 + R() * 50).toFixed(1)}" cy="${(16 + R() * 9).toFixed(1)}" rx="${(0.8 + R() * 1.4).toFixed(1)}" ry="${(0.5 + R() * 0.7).toFixed(1)}"/>`;
      const body =
        "M72 26.4C72 19 64 15 52 15C40 15 28 18.6 18 23C14 24.6 11 25.4 8 25.8C11 26.6 14 27.6 18 29.2C28 33.8 40 37.4 52 37.4C64 37.4 72 33.6 72 26.4Z";
      return `<defs><linearGradient id="PnB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4e5f72"/><stop offset=".5" stop-color="#8fa2b4"/><stop offset="1" stop-color="#e4ecf2"/></linearGradient><linearGradient id="PnT" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8dcc0"/><stop offset="1" stop-color="#fffaf0"/></linearGradient><clipPath id="PnK"><path d="${body}"/></clipPath></defs><g class="zvW"><g class="zvNwF" style="transform-origin:12px 26px;transform-box:view-box"><path d="M12 25.6C7 20 2.4 17.6.6 18.6C1.2 22 3.6 24.6 7 26C3.6 27.4 1.2 30 .6 33.4C2.4 34.4 7 32 12 26.4Z" fill="#5e7084"/></g><path d="${body}" fill="url(#PnB)"/><g clip-path="url(#PnK)"><g fill="#3a4858" opacity=".55">${sp}</g></g><path d="M36 17.4Q44 15.6 50 16.6" stroke="#3a4858" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".5"/><g class="zvNwP" style="transform-origin:56px 33px;transform-box:view-box"><path d="M57 32.4C55 37.6 51 40.4 47 40.6C48.6 37 51.4 34.2 54.6 32Z" fill="#6a7c90"/></g><g class="zvNwT"><path d="M70.4 23.6L83.6 20.6L83.8 21.4L70.8 25.6Z" fill="url(#PnT)"/><path d="M73 23.4l.6 1.2M75.4 22.8l.6 1.2M77.8 22.2l.5 1.1M80.2 21.6l.4 1M82.4 21.1l.3.8" stroke="#b8a888" stroke-width=".5"/></g><path d="M65 17.4C68.4 18 71.6 21 72 25" stroke="#c8d6e2" stroke-width="1.2" fill="none" opacity=".6"/>${cute(63.6, 24, 1.5)}<path class="zvM" d="M71.4 28.6Q68 31 64 30.2" stroke="#3a4858" stroke-width=".7" fill="none" stroke-linecap="round"/><g class="zvMo"><ellipse cx="69.6" cy="29.4" rx="1.4" ry="1.2" fill="#2a2a3a"/></g><ellipse class="zvSheen" cx="50" cy="18" rx="10" ry="1.6" fill="#fff" opacity=".35"/></g>`;
    },
    /* Manchot empereur adulte : torpille noire et blanche, taches jaune d'or, ailerons qui « volent » sous l'eau */
    zv_manchot: () => {
      const body =
        "M78 24C76 17.6 68 14.6 56 14.6C42 14.6 28 18.6 16 23C12 24.4 9 25 6 25.2C9 26 12 26.8 16 28C28 33 42 36.4 56 36.4C68 36.4 76 31 78 24Z";
      return `<defs><linearGradient id="PeB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1220"/><stop offset=".48" stop-color="#1e2840"/><stop offset=".52" stop-color="#f6f8fb"/><stop offset="1" stop-color="#d4dce8"/></linearGradient><radialGradient id="PeY" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#ffd84a"/><stop offset=".6" stop-color="#ffb21e"/><stop offset="1" stop-color="#ffb21e" stop-opacity="0"/></radialGradient><linearGradient id="PeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset="1" stop-color="#fff8e0" stop-opacity="0"/></linearGradient><clipPath id="PeK"><path d="${body}"/></clipPath></defs><g class="zvW tZip"><path d="M10 26.6L4 29.6L5 27.6L2.6 27Z" fill="#1a1a24"/><path d="M14 27.4C11 30 8.4 31.6 6 32C8 29.6 10 28 12 27Z" fill="#2a2a34"/><path d="${body}" fill="url(#PeB)"/><g clip-path="url(#PeK)"><path d="M56 28C62 28 70 26 78 24.6V34H56Z" fill="url(#PeG)" opacity=".8"/><path d="M20 24.4Q40 22.6 74 23.6" stroke="#36405a" stroke-width=".6" fill="none" opacity=".6"/></g><ellipse cx="66.4" cy="25" rx="3.6" ry="2.8" fill="url(#PeY)"/><path d="M68 19.6C70 20.4 71.6 22.6 71 25.6" stroke="#ffcf3a" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".9"/><g class="zvPgFl" style="transform-origin:54px 23px;transform-box:view-box"><path d="M55 23C49 27.6 41 31 31 33C38 28.6 46 25 52.6 21.6Z" fill="#141c30"/><path d="M52.6 22C45 27 38 30.6 31 33" stroke="#d8e0ea" stroke-width=".7" fill="none" opacity=".8"/></g><path d="M77 22.4L84 23.8L77.4 25.4Z" fill="#141820"/><path d="M78 24.6L83.4 24L78.4 25.2Z" fill="#ff9a3a"/><circle cx="72.6" cy="21" r="1.2" fill="#05060a"/><circle cx="73" cy="20.6" r=".4" fill="#fff"/><path class="zvM" d="M77.2 24.6h-1.4" stroke="#05060a" stroke-width=".5"/><g class="zvMo"><path d="M77 23.4L83 24.6L77 26Z" fill="#3a1a1a"/></g><ellipse class="zvSheen" cx="48" cy="18.6" rx="12" ry="1.4" fill="#8fa8d8" opacity=".5" transform="rotate(-4 48 18.6)"/></g>`;
    },
    /* Bébé manchot (poussin) : boule de duvet gris, masque blanc, calotte noire, petits ailerons qui battent */
    zv_bebeping: () => {
      let fl = "";
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2,
          x = 42 + Math.cos(a) * 16.4,
          y = 31 + Math.sin(a) * 15.4;
        fl += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6"/>`;
      }
      return `<defs><radialGradient id="PbB" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#e2e8ee"/><stop offset=".6" stop-color="#aab4c0"/><stop offset="1" stop-color="#7c8896"/></radialGradient><radialGradient id="PbF" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dde4ec"/></radialGradient></defs><g class="zvW tBob"><g transform="rotate(14 44 30)"><g class="zvBpFt"><ellipse cx="36" cy="46.6" rx="3.4" ry="1.6" fill="#5a5f6a"/><ellipse cx="46" cy="47" rx="3.4" ry="1.6" fill="#5a5f6a"/></g><g fill="#8e99a6">${fl}</g><ellipse cx="42" cy="31" rx="16.6" ry="15.6" fill="url(#PbB)"/><path d="M30 26q2-2 4 0M36 22q2-2 4 0M28 33q2-2 4 0M33 38q2-2 4 0M40 41q2-2 4 0" stroke="#c8d0da" stroke-width=".9" fill="none"/><g class="zvBpW" style="transform-origin:31px 25px;transform-box:view-box"><path d="M30 25C25 28 22.4 33 23 37C26 36 29.6 32.6 32 28Z" fill="#8c97a4"/></g><g class="zvBpW" style="animation-delay:-.18s;transform-origin:52px 25px;transform-box:view-box"><path d="M52 24C57 26 60.6 30 60.6 34C57.6 33.6 54 31 51 28Z" fill="#9aa4b0"/></g><circle cx="54" cy="13.6" r="11" fill="#14161e"/><path d="M47 13.6C47 9.6 51 8 55 8.6C61.6 9.6 64.6 14 63.6 18.6C62.6 22.4 58.6 24 54.6 23.4C50 22.8 47 18.8 47 13.6Z" fill="url(#PbF)"/><path d="M46 11.6C48 7 53 5.4 58 6.6C55 7.6 52.4 8.6 51 10.4C49.4 12.4 48.4 15.4 48.6 18.4C46.4 16.4 45.6 14 46 11.6Z" fill="#14161e"/>${cute(57.4, 13.6, 2.2)}<path d="M62.4 15.2L68.6 16.4L62.6 18Z" fill="#20222a"/><path class="zvM" d="M62.6 17.4l3 .2" stroke="#05060a" stroke-width=".4"/><g class="zvMo"><path d="M62.4 16.2L68 17.6L62.6 18.8Z" fill="#5a2a2a"/></g><ellipse cx="60" cy="19" rx="2" ry="1" fill="#ffc8d6" opacity=".6"/></g></g>`;
    },
    /* Béluga : baleine blanche, front rond (melon) qui se déforme, sourire, grande nageoire caudale */
    zv_beluga: () => {
      const body =
        "M81 26C81 19 78.4 13.6 71 12.2C66 11.4 61.6 12.6 57.6 14C45 15.4 31 19 18 23.2C14 24.6 11 25.4 8 25.8C11 26.8 14 27.8 18 29.4C31 34.6 45 38 58 38C72 38 81 33.4 81 26Z";
      return `<defs><radialGradient id="PgB" cx=".62" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eef4f8"/><stop offset=".85" stop-color="#cbd8e4"/><stop offset="1" stop-color="#aebfd0"/></radialGradient><clipPath id="PgK"><path d="${body}"/></clipPath></defs><g class="zvW"><g class="zvBlF" style="transform-origin:12px 26px;transform-box:view-box"><path d="M12 25.4C7 19.4 2.4 16.8.6 17.8C1.2 21.4 3.6 24.4 7 26C3.6 27.6 1.2 30.6.6 34.2C2.4 35.2 7 32.6 12 26.6Z" fill="#d6e2ec" stroke="#b8c8d6" stroke-width=".4"/></g><path d="${body}" fill="url(#PgB)" stroke="#9fb4c8" stroke-width=".7"/><g clip-path="url(#PgK)"><path d="M20 31C40 38 64 40 82 31V44H20Z" fill="#9fb2c6" opacity=".25"/><path d="M40 17.6Q50 16 58 16.4" stroke="#c8d6e2" stroke-width="1" fill="none"/></g><g class="zvBlM" style="transform-origin:70px 18px;transform-box:view-box"><path d="M62 15.4C64 12 68 11.2 72 11.8C77.6 12.8 80.6 17 80.6 21.6C76 18.6 69 16.6 62 15.4Z" fill="#ffffff" opacity=".85"/></g><g class="zvBlP" style="transform-origin:60px 33px;transform-box:view-box"><path d="M61 32.6C59.6 38.6 56 42 51.6 42.6C53 38.4 55.6 35 58.6 32.4Z" fill="#dbe6ee" stroke="#b8c8d6" stroke-width=".4"/></g>${cute(70.4, 23.4, 1.5)}<path class="zvM" d="M80.6 27.6Q76 31.8 69.6 29.8" stroke="#8a9cb0" stroke-width=".8" fill="none" stroke-linecap="round"/><g class="zvMo"><path d="M80.4 27.8Q76 33.6 70.4 30.2Q76 31 80.4 27.8Z" fill="#6a4050"/></g><ellipse cx="74.6" cy="29.4" rx="2.2" ry="1" fill="#ffc8d6" opacity=".45"/><ellipse class="zvSheen" cx="56" cy="17.6" rx="10" ry="1.6" fill="#fff" opacity=".7"/></g>`;
    },
  });
  /* bouches pour la nourriture */
  Object.assign(AQMO, {
    zv_devil: [76.6, 26.4],
    zv_mandarin: [74.6, 27.8],
    zv_lanterne: [67.6, 31.6],
    zv_axolotl: [81.8, 27.6],
    zv_phoque: [78.6, 28],
    zv_loutre: [80.4, 25],
    zv_narval: [71.4, 28.8],
    zv_manchot: [83, 24.4],
    zv_bebeping: [66, 17.2],
    zv_beluga: [80.6, 28],
  });
})();
