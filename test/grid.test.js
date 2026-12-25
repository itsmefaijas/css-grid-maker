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
