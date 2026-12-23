// Sudoku : Ctrl + Z annule. Les chiffres, l'effacement et les flèches sont dans clavier.js (les écouter ici aussi
// posait le chiffre puis l'enlevait aussitôt : rien ne s'écrivait au clavier).
addEventListener("keydown", (e) => {
  try {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.key.toLowerCase() !== "z" || !document.querySelector(".sd[role=grid]") || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    act.sdu();
    e.preventDefault();
  } catch (x) {}
});
