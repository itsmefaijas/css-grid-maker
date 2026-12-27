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
      var ns = order(g); ns.forEach(function (n, i) { L.push('      "' + n + '"' + (i === ns.length - 1 ? ';' : '')); });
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
    'Blog post': { cols: ['1fr', 'minmax(0, 680px)', '1fr'], rows: ['auto', 'auto', '1fr', 'auto'], areas: [['header', 'header', 'header'], ['.', 'title', '.'], ['.', 'article', 'aside'], ['footer', 'footer', 'footer']] },
    'Photo gallery': { cols: ['1fr', '1fr', '1fr', '1fr'], rows: ['200px', '200px'], areas: [['big', 'big', 'p1', 'p2'], ['big', 'big', 'p3', 'p4']] },
    'Product card': { cols: ['120px', '1fr'], rows: ['auto', '1fr', 'auto'], areas: [['image', 'title'], ['image', 'text'], ['price', 'button']] }
  };

  var SEMANTIC = { header: 'header', nav: 'nav', main: 'main', aside: 'aside', sidebar: 'aside', footer: 'footer', hero: 'section', article: 'article' };
  /** HTML with real landmark tags (header, nav, main, aside, footer) where the area name fits. */
  function semanticHtml(g, cls) {
    cls = cls || 'layout';
    return '<div class="' + cls + '">\n' + order(g).map(function (n) { var t = SEMANTIC[n] || 'div'; return '  <' + t + ' class="' + n + '">' + n + '</' + t + '>'; }).join('\n') + '\n</div>';
  }
  /** The order areas stack in on phones: g.stackOrder when it holds the same names, else reading order. */
  function order(g) {
    var ns = names(g.areas), so = (g.stackOrder || []).filter(function (n) { return ns.indexOf(n) >= 0; });
    ns.forEach(function (n) { if (so.indexOf(n) < 0) so.push(n); });
    return so;
  }
  /** Read grid-template-areas (and columns/rows if present) from pasted CSS. */
  function parseCss(text) {
    var t = String(text || ''), m = /grid-template-areas\s*:\s*((?:\s*"[^"]*")+)/i.exec(t);
    if (!m) return null;
    var rows = (m[1].match(/"([^"]*)"/g) || []).map(function (q) { return q.slice(1, -1).trim().split(/\s+/).map(function (c) { return /^\.+$/.test(c) ? '.' : c; }); });
    var w = rows.reduce(function (a, r) { return Math.max(a, r.length); }, 0);
    if (!rows.length || rows.some(function (r) { return r.length !== w; })) return { error: 'Every row of grid-template-areas needs the same number of cells.' };
    function trackList(prop, n, def) {
      var mm = new RegExp(prop + '\\s*:\\s*([^;]+);', 'i').exec(t), list = [];
      if (mm) { var s = mm[1].trim(), rep = /^repeat\(\s*(\d+)\s*,\s*(.+)\)$/.exec(s); if (rep) for (var i = 0; i < +rep[1]; i++) list.push(rep[2].trim()); else list = s.match(/minmax\([^)]*\)|fit-content\([^)]*\)|\S+/g) || []; }
      list = list.filter(validTrack); while (list.length < n) list.push(def); return list.slice(0, n);
    }
    var gap = /(?:^|[\s;{])gap\s*:\s*([^;]+);/i.exec(t), gp = gap ? gap[1].trim().split(/\s+/) : ['16px'];
    return { cols: trackList('grid-template-columns', w, '1fr'), rows: trackList('grid-template-rows', rows.length, 'auto'), areas: rows, rowGap: gp[0], colGap: gp[1] || gp[0] };
  }
  /** Tailwind arbitrary classes for the container. */
  function tailwind(g) {
    var u = function (s) { return s.replace(/,\s*/g, ',').replace(/\s+/g, '_'); };
    var areasVal = g.areas.map(function (r) { return "'" + r.join('_') + "'"; }).join('_');
    var cls = ['grid', 'grid-cols-[' + u(g.cols.join(' ')) + ']', 'grid-rows-[' + u(g.rows.join(' ')) + ']', '[grid-template-areas:' + areasVal + ']'];
    var cg = g.colGap || '0', rg = g.rowGap || '0'; if (cg !== '0' || rg !== '0') cls.push(cg === rg ? 'gap-[' + cg + ']' : 'gap-x-[' + cg + '] gap-y-[' + rg + ']');
    return { container: cls.join(' '), items: names(g.areas).map(function (n) { return n + ': [grid-area:' + n + ']'; }) };
  }
  /** A card grid that fits as many columns as there is room for. */
  function autoGrid(min, gap, fill, sel) {
    var mn = String(min || '220px'), gp = String(gap || '16px');
    return (sel || '.cards') + ' {\n  display: grid;\n  grid-template-columns: repeat(' + (fill ? 'auto-fill' : 'auto-fit') + ', minmax(min(' + mn + ', 100%), 1fr));\n  gap: ' + gp + ';\n}';
  }
  function pack(g) { return encodeURIComponent(JSON.stringify({ c: g.cols, r: g.rows, a: g.areas, cg: g.colGap, rg: g.rowGap, s: g.stackOrder || [] })); }
  function unpack(h) {
    try {
      var o = JSON.parse(decodeURIComponent(String(h).replace(/^#/, '')));
      if (!Array.isArray(o.a) || !o.a.length || o.a.length > 12) return null;
      var w = o.a[0].length; if (!w || w > 12 || o.a.some(function (r) { return !Array.isArray(r) || r.length !== w || r.some(function (c) { return c !== '.' && !validName(c); }); })) return null;
      var cols = (o.c || []).filter(validTrack), rows = (o.r || []).filter(validTrack); while (cols.length < w) cols.push('1fr'); while (rows.length < o.a.length) rows.push('auto');
      var gapOk = function (v) { return /^\d+(\.\d+)?(px|rem|em|%)?$/.test(String(v)) ? String(v) : '16px'; };
      return { cols: cols.slice(0, w), rows: rows.slice(0, o.a.length), areas: o.a, colGap: gapOk(o.cg), rowGap: gapOk(o.rg), stackOrder: (o.s || []).filter(validName) };
    } catch (e) { return null; }
  }

  return { semanticHtml: semanticHtml, order: order, parseCss: parseCss, tailwind: tailwind, autoGrid: autoGrid, pack: pack, unpack: unpack, names: names, areas: areas, validate: validate, css: css, html: html, resize: resize, validTrack: validTrack, validName: validName, TEMPLATES: TEMPLATES };
});
