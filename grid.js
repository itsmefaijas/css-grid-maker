/* CSS grid-template-areas model. Browser: window.GridMaker. Node: require('./grid.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GridMaker = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function names(m) { var seen = []; m.forEach(function (r) { r.forEach(function (c) { if (c !== '.' && seen.indexOf(c) < 0) seen.push(c); }); }); return seen; }
  function validName(n) { return /^[a-zA-Z_][\w-]*$/.test(n) && n !== 'auto' && n !== 'span'; }
  /** bounding box of each area and whether it is a filled rectangle */
  function areas(m) {
    var out = {};
    m.forEach(function (row, r) { row.forEach(function (c, k) { if (c === '.') return; var a = out[c] || (out[c] = { r1: r, r2: r, c1: k, c2: k, cells: 0 }); a.r1 = Math.min(a.r1, r); a.r2 = Math.max(a.r2, r); a.c1 = Math.min(a.c1, k); a.c2 = Math.max(a.c2, k); a.cells++; }); });
    Object.keys(out).forEach(function (n) { var a = out[n]; a.rect = a.cells === (a.r2 - a.r1 + 1) * (a.c2 - a.c1 + 1); });
    return out;
  }
  function validate(m) {
    var errs = [], a = areas(m);
    Object.keys(a).forEach(function (n) { if (!validName(n)) errs.push('"' + n + '" is not a valid area name (letters, digits, - and _, not starting with a digit).'); if (!a[n].rect) errs.push('Area "' + n + '" must be one solid rectangle.'); });
    return errs;
  }
  function pad(s, w) { return s + ' '.repeat(Math.max(0, w - s.length)); }
  /** g: {cols:[sizes], rows:[sizes], colGap, rowGap, areas:[[name]] , stack:boolean, breakpoint} */
  function css(g, sel) {
    sel = sel || '.layout';
    var w = 1; g.areas.forEach(function (r) { r.forEach(function (c) { w = Math.max(w, c.length); }); });
    var L = [sel + ' {', '  display: grid;', '  grid-template-columns: ' + g.cols.join(' ') + ';', '  grid-template-rows: ' + g.rows.join(' ') + ';', '  grid-template-areas:'];
    g.areas.forEach(function (r, i) { L.push('    "' + r.map(function (c) { return pad(c, w); }).join(' ').trimEnd() + '"' + (i === g.areas.length - 1 ? ';' : '')); });
    var cg = g.colGap || '0', rg = g.rowGap || '0';
    if (cg !== '0' || rg !== '0') L.push('  gap: ' + (cg === rg ? cg : rg + ' ' + cg) + ';');
    L.push('}');
    names(g.areas).forEach(function (n) { L.push('', sel + ' > .' + n + ' { grid-area: ' + n + '; }'); });
    if (g.stack) {
      L.push('', '@media (max-width: ' + (g.breakpoint || 640) + 'px) {', '  ' + sel + ' {', '    grid-template-columns: 1fr;', '    grid-template-rows: auto;', '    grid-template-areas:');
      var ns = names(g.areas); ns.forEach(function (n, i) { L.push('      "' + n + '"' + (i === ns.length - 1 ? ';' : '')); });
      L.push('  }', '}');
    }
    return L.join('\n');
  }
  function html(g, cls) { cls = cls || 'layout'; return '<div class="' + cls + '">\n' + names(g.areas).map(function (n) { return '  <div class="' + n + '">' + n + '</div>'; }).join('\n') + '\n</div>'; }
  function resize(m, rows, cols) {
    var out = []; for (var r = 0; r < rows; r++) { out.push([]); for (var c = 0; c < cols; c++) out[r].push(m[r] && m[r][c] != null ? m[r][c] : '.'); } return out;
  }
  function validTrack(t) { return /^(auto|min-content|max-content|\d+(\.\d+)?(fr|px|%|rem|em|vh|vw)|minmax\(\s*[\w.%]+\s*,\s*[\w.%]+\s*\)|fit-content\(\s*[\w.%]+\s*\))$/.test(String(t).trim()); }
  var TEMPLATES = {
    'Holy grail': { cols: ['200px', '1fr', '200px'], rows: ['auto', '1fr', 'auto'], areas: [['header', 'header', 'header'], ['nav', 'main', 'aside'], ['footer', 'footer', 'footer']] },
    'Sidebar left': { cols: ['240px', '1fr'], rows: ['auto', '1fr', 'auto'], areas: [['header', 'header'], ['sidebar', 'main'], ['footer', 'footer']] },
    'Dashboard': { cols: ['1fr', '1fr', '1fr'], rows: ['auto', '1fr', '1fr'], areas: [['top', 'top', 'top'], ['chart', 'chart', 'stats'], ['table', 'table', 'stats']] },
    'Landing page': { cols: ['1fr', '1fr'], rows: ['auto', 'auto', 'auto', 'auto'], areas: [['hero', 'hero'], ['feature1', 'feature2'], ['cta', 'cta'], ['footer', 'footer']] },
    'Product card': { cols: ['120px', '1fr'], rows: ['auto', '1fr', 'auto'], areas: [['image', 'title'], ['image', 'text'], ['price', 'button']] }
  };
  return { names: names, areas: areas, validate: validate, css: css, html: html, resize: resize, validTrack: validTrack, validName: validName, TEMPLATES: TEMPLATES };
});
