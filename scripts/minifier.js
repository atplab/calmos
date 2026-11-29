// Allège index.html pour l'app (www/ et mises à jour OTA) : espaces, commentaires et noms locaux raccourcis.
// Les noms globaux (fonctions des jeux, act.*) ne sont pas touchés. Le dépôt garde la version lisible.
const { minify } = require('html-minifier-terser');
module.exports = (html) => minify(html, {
  collapseWhitespace: true, conservativeCollapse: true, removeComments: true,
  minifyCSS: true,
  minifyJS: { compress: { passes: 1, drop_debugger: true }, mangle: true, format: { comments: false } },
});
