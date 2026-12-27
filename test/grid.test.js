const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../grid.js');

test('validation', () => {
  assert.deepEqual(G.validate(G.TEMPLATES['Holy grail'].areas), []);
  assert.match(G.validate([['a', 'b'], ['b', 'a']])[0], /solid rectangle/);
  assert.match(G.validate([['1x', '.']])[0], /not a valid/);
  assert.deepEqual(G.validate([['.', '.']]), []);
});

test('css output', () => {
  const g = Object.assign({ colGap: '16px', rowGap: '16px', stack: true, breakpoint: 600 }, G.TEMPLATES['Sidebar left']);
  const c = G.css(g);
  assert.match(c, /grid-template-columns: 240px 1fr;/);
  assert.match(c, /"header  header"\n    "sidebar main"\n    "footer  footer";/);
  assert.match(c, /gap: 16px;/);
  assert.match(c, /\.layout > \.sidebar \{ grid-area: sidebar; \}/);
  assert.match(c, /@media \(max-width: 600px\)[\s\S]*"header"\n      "sidebar"\n      "main"\n      "footer";/);
  assert.match(G.css({ cols: ['1fr'], rows: ['auto'], areas: [['a']], colGap: '8px', rowGap: '4px' }), /gap: 4px 8px;/);
});

test('helpers', () => {
  assert.deepEqual(G.resize([['a']], 2, 2), [['a', '.'], ['.', '.']]);
  assert.ok(G.validTrack('minmax(200px, 1fr)') && G.validTrack('1.5fr') && G.validTrack('auto'));
  assert.ok(!G.validTrack('wide'));
  assert.equal(G.html({ areas: [['a', 'b']] }), '<div class="layout">\n  <div class="a">a</div>\n  <div class="b">b</div>\n</div>');
});

test('stack order and semantic HTML', () => {
  const g = Object.assign({ stack: true, stackOrder: ['main', 'nav', 'ghost'] }, G.TEMPLATES['Holy grail']);
  assert.deepEqual(G.order(g), ['main', 'nav', 'header', 'aside', 'footer']);
  assert.match(G.css(g), /"main"\n      "nav"\n      "header"/);
  assert.equal(G.semanticHtml({ areas: [['header', 'x'], ['main', 'footer']] }), '<div class="layout">\n  <header class="header">header</header>\n  <div class="x">x</div>\n  <main class="main">main</main>\n  <footer class="footer">footer</footer>\n</div>');
});

test('import pasted CSS', () => {
  const p = G.parseCss('.x { display:grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: auto 1fr; gap: 8px 12px; grid-template-areas: "a a" ". b"; }');
  assert.deepEqual(p, { cols: ['1fr', '1fr'], rows: ['auto', '1fr'], areas: [['a', 'a'], ['.', 'b']], rowGap: '8px', colGap: '12px' });
  assert.match(G.parseCss('grid-template-areas: "a b" "c";').error, /same number/);
  assert.equal(G.parseCss('color: red'), null);
  const rt = G.parseCss(G.css(Object.assign({ colGap: '16px', rowGap: '16px' }, G.TEMPLATES.Dashboard)));
  assert.deepEqual(rt.areas, G.TEMPLATES.Dashboard.areas); assert.deepEqual(rt.cols, G.TEMPLATES.Dashboard.cols);
});

test('tailwind, auto grid, share links', () => {
  const t = G.tailwind(Object.assign({ colGap: '16px', rowGap: '16px' }, G.TEMPLATES['Sidebar left']));
  assert.equal(t.container, "grid grid-cols-[240px_1fr] grid-rows-[auto_1fr_auto] [grid-template-areas:'header_header'_'sidebar_main'_'footer_footer'] gap-[16px]");
  assert.equal(G.autoGrid('200px', '12px'), '.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));\n  gap: 12px;\n}');
  const g = Object.assign({ colGap: '8px', rowGap: '8px', stackOrder: ['main'] }, G.TEMPLATES['Holy grail']);
  assert.deepEqual(G.unpack('#' + G.pack(g)), { cols: g.cols, rows: g.rows, areas: g.areas, colGap: '8px', rowGap: '8px', stackOrder: ['main'] });
  assert.equal(G.unpack('#' + encodeURIComponent(JSON.stringify({ a: [['<x>']] }))), null);
  assert.deepEqual(G.validate(G.TEMPLATES['Photo gallery'].areas), []); assert.deepEqual(G.validate(G.TEMPLATES['Blog post'].areas), []);
});
