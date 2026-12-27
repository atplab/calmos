const GSV = {
  galac:
    '<path d="M12 4.5c3 0 5.2 2.6 5.2 5.6 0 2.6-1.7 4.7-4 5.4"/><path d="M12 4.5c-3 0-5.2 2.6-5.2 5.6 0 2.6 1.7 4.7 4 5.4"/><path d="M10.8 15.5c-1 2-1.3 3.4-2.8 4.5M13.2 15.5c1 2 1.3 3.4 2.8 4.5"/><circle cx="10" cy="9" r="1.2" fill="currentColor" stroke="none"/><circle cx="14" cy="9" r="1.2" fill="currentColor" stroke="none"/><path d="M19.5 4.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z" fill="currentColor" stroke="none"/>',
  medit:
    '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3.2 14.5l4.3-4.5 3.5 3.7 3.2-5.2 6.6 6M3.2 17h17.6"/><circle cx="8" cy="7.8" r="1.2"/>',
  mots: '<circle cx="12" cy="12" r="9"/><path d="M8.6 15.6 12 7.6l3.4 8M9.9 12.9h4.2"/>',
  croises:
    '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/><rect x="9.3" y="9.3" width="5.4" height="5.4" fill="currentColor" stroke="none"/>',
  phrase:
    '<path d="M5.5 4.5h13A2.5 2.5 0 0 1 21 7v7a2.5 2.5 0 0 1-2.5 2.5H12l-4.5 3.5v-3.5h-2A2.5 2.5 0 0 1 3 14V7a2.5 2.5 0 0 1 2.5-2.5z"/><path d="M9.8 9.2a2.2 2.2 0 1 1 3.2 1.9c-.7.4-1 .8-1 1.5"/><circle cx="12" cy="14.4" r=".5" fill="currentColor"/>',
  tournade:
    '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20.2 3.8v4.6h-4.6"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/>',
  memo: '<rect x="3.5" y="6.5" width="10" height="13" rx="2.2" transform="rotate(-9 8.5 13)"/><rect x="10.5" y="4.5" width="10" height="13" rx="2.2" transform="rotate(9 15.5 11)"/><circle cx="15.5" cy="11" r="1.7" fill="currentColor" stroke="none"/>',
  puzzle:
    '<path d="M9 4h3.2v1.2a1.9 1.9 0 1 0 3.8 0V4H19v4.2h-1.2a1.9 1.9 0 1 0 0 3.8H19V20H5v-8h1.2a1.9 1.9 0 1 0 0-3.8H5V4h4z"/>',
  sudoku:
    '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" stroke-width="1.2"/><path d="M11.3 11.3 12 10.8v3.6" stroke-width="1.5"/>',
  caches:
    '<circle cx="10.5" cy="10.5" r="6.3"/><path d="m15.2 15.2 5 5"/><path d="M7.6 10.5h5.8M10.5 7.6v5.8" stroke-width="1.4" opacity=".7"/>',
  maze: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M8.5 4v11.5h7V9.2H12"/><circle cx="12" cy="12.6" r="1.1" fill="currentColor" stroke="none"/>',
  match3:
    '<path d="m4.8 17.2 5-7.6 4.5 4.4 4.9-8.2" stroke-dasharray="1 2.4"/><circle cx="4.8" cy="17.2" r="1.9" fill="currentColor" stroke="none"/><circle cx="9.8" cy="9.6" r="1.9" fill="currentColor" stroke="none"/><circle cx="14.3" cy="14" r="1.9" fill="currentColor" stroke="none"/><circle cx="19.2" cy="5.8" r="1.9" fill="currentColor" stroke="none"/>',
  demenage: '<path d="M3.5 8 12 4l8.5 4v8L12 20l-8.5-4z"/><path d="m3.5 8 8.5 4 8.5-4M12 12v8"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.6a2.6 2.6 0 1 1 3.9 2.2c-.9.5-1.4 1-1.4 2"/><circle cx="12" cy="16.6" r=".6" fill="currentColor"/>',
  cherche:
    '<path d="M2.8 12S6.2 5.6 12 5.6 21.2 12 21.2 12 17.8 18.4 12 18.4 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="3"/>',
  flow: '<path d="M6 6.6c6.5 0 1.5 10.8 12 10.8"/><circle cx="6" cy="6.6" r="2.2" fill="currentColor" stroke="none"/><circle cx="18" cy="17.4" r="2.2" fill="currentColor" stroke="none"/>',
  g2048:
    '<rect x="3.5" y="12.5" width="8" height="8" rx="2"/><rect x="12.5" y="3.5" width="8" height="8" rx="2"/><rect x="12.5" y="12.5" width="8" height="8" rx="2" fill="currentColor" fill-opacity=".35"/>',
  tetris:
    '<rect x="9" y="3.8" width="6" height="6" rx="1.3"/><rect x="3" y="9.8" width="6" height="6" rx="1.3"/><rect x="9" y="9.8" width="6" height="6" rx="1.3" fill="currentColor" fill-opacity=".35"/><rect x="15" y="9.8" width="6" height="6" rx="1.3"/>',
  brick:
    '<rect x="3.5" y="4" width="7" height="3.6" rx="1"/><rect x="13.5" y="4" width="7" height="3.6" rx="1"/><rect x="8.5" y="9" width="7" height="3.6" rx="1" fill="currentColor" fill-opacity=".35"/><circle cx="12" cy="16" r="1.5" fill="currentColor" stroke="none"/><path d="M7 20h10"/>',
  planetes:
    '<circle cx="12" cy="12" r="5.2"/><ellipse cx="12" cy="12" rx="10" ry="3.3" transform="rotate(-20 12 12)"/>',
  ana: '<path d="M3 7h3.2c5 0 5.6 10 10.6 10H21M3 17h3.2c1.7 0 2.9-.8 3.8-2M13.9 9.2C14.8 7.9 16 7 17.7 7H21"/><path d="m18.5 4.5 2.5 2.5-2.5 2.5M18.5 14.5l2.5 2.5-2.5 2.5"/>',
  wordle:
    '<rect x="2.8" y="8.8" width="5.4" height="6.4" rx="1.4" fill="currentColor" fill-opacity=".4"/><rect x="9.3" y="8.8" width="5.4" height="6.4" rx="1.4"/><rect x="15.8" y="8.8" width="5.4" height="6.4" rx="1.4" fill="currentColor" fill-opacity=".4"/><path d="m10.9 12 1.1 1.2 1.9-2.3" stroke-width="1.5"/>',
  scrabble: '<rect x="4" y="4" width="16" height="16" rx="3.2"/><path d="M8 16V8l4 4.5L16 8v8"/>',
  chess: '<circle cx="12" cy="7.3" r="3"/><path d="M10 11.4h4l1.2 5.1H8.8zM7 20h10M8.2 16.5h7.6"/>',
  hoho: '<rect x="6" y="3.2" width="12" height="17.6" rx="2.8"/><ellipse cx="12" cy="12" rx="3.3" ry="5.8" transform="rotate(28 12 12)"/>',
  solitaire:
    '<path d="M12 3.6c3 3.4 7.4 5.4 7.4 9.2 0 2.1-1.7 3.6-3.6 3.6-1.2 0-2.1-.5-2.8-1.4.2 1.7.8 2.9 1.8 4.4H9.2c1-1.5 1.6-2.7 1.8-4.4-.7.9-1.6 1.4-2.8 1.4-1.9 0-3.6-1.5-3.6-3.6 0-3.8 4.4-5.8 7.4-9.2z" fill="currentColor" fill-opacity=".3"/>',
  colorie:
    '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 2-.8 2-1.8 0-1-.8-1.4-.8-2.2 0-.9.7-1.5 1.6-1.5H17a3.5 3.5 0 0 0 3.5-3.5c0-4.1-3.8-8-8.5-8z"/><circle cx="7.8" cy="11.6" r="1.1" fill="currentColor" stroke="none"/><circle cx="10.2" cy="7.6" r="1.1" fill="currentColor" stroke="none"/><circle cx="14.8" cy="7.6" r="1.1" fill="currentColor" stroke="none"/>',
  airhockey:
    '<circle cx="9" cy="15" r="5.2"/><circle cx="9" cy="15" r="1.8" fill="currentColor" stroke="none"/><ellipse cx="17.2" cy="7.4" rx="3.1" ry="1.8" fill="currentColor" fill-opacity=".4"/><path d="m12.4 11.6 2.5-2.4"/>',
  cuisine:
    '<path d="M4 11q0-6 8-6t8 6z"/><path d="M3.5 14h17"/><path d="M4 17h16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M9 8h.01M13 7.5h.01"/>',
  matchalot: '<path d="M3 12.5c0-4 3.500-6 8-6 5 0 7.500 3 7.500 6s-3 5-7.500 5c-4.500 0-8-1.500-8-5z"/><path d="M18 11c1.500-.5 2.500-2 2.500-4M18 11c1.500.3 3 0 3.500-1.500"/><path d="M7.500 11.500h.01M5 14.500h6"/>',
  ricochets: '<ellipse cx="6" cy="17.5" rx="3.6" ry="1.5"/><path d="M9.5 15.5q2.5-6 5.5 0q1.8-3.6 3.6 0q1-2 2 0"/>',
  peche:
    '<path d="M3 13c3-4 9-4 12 0-3 4-9 4-12 0z"/><path d="M15 13l4-3v6z"/><path d="M18 3v4a2 2 0 0 1-4 0"/>',
  blocs:
    '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/>',
};
const gSv = (e) =>
  (window.GIL && GIL[e.id]
    ? '<svg class="gsv gil" viewBox="0 0 64 64" aria-hidden="true">' + GIL[e.id] + "</svg>"
    : 0) ||
  ("ana" === e.id && (e = ALL.find((e) => "mots" === e.id)),
  GSV[e.id]
    ? '<svg class="gsv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      GSV[e.id] +
      "</svg>"
    : e.ic || "");
