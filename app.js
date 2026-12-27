(function () {
  'use strict';
  var G = window.GridMaker, $ = function (id) { return document.getElementById(id); }, KEY = 'css-grid-v1';
  var g = JSON.parse(JSON.stringify(G.TEMPLATES['Holy grail'])), painting = false, erase = false;
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.areas) { g = s; } } catch (e) {}
  var shared = location.hash.length > 1 ? G.unpack(location.hash) : null; if (shared) g = Object.assign({ stack: true, breakpoint: 640 }, shared);
  var COLORS = ['#74d3f4', '#ffd166', '#9be7a4', '#f7a1c4', '#c3b5fd', '#ffb37b', '#8fd3c7', '#e0e7a0', '#a7c7ff', '#f9d99e'];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function color(n) { var i = G.names(g.areas).indexOf(n); return i < 0 ? 'transparent' : COLORS[i % COLORS.length]; }
  function tracks(id, list, kind) {
    var box = $(id); box.textContent = ''; box.appendChild(el('span', null, kind + ':'));
    list.forEach(function (t, i) {
      var inp = el('input'); inp.value = t; inp.setAttribute('aria-label', kind + ' ' + (i + 1) + ' size');
      inp.oninput = function () { if (G.validTrack(inp.value)) { inp.removeAttribute('aria-invalid'); list[i] = inp.value.trim(); update(false); } else inp.setAttribute('aria-invalid', 'true'); };
      box.appendChild(inp);
    });
  }
  function paint(r, c) { var n = erase ? '.' : $('area').value.trim(); if (!erase && !G.validName(n)) { $('area').setAttribute('aria-invalid', 'true'); return; } $('area').removeAttribute('aria-invalid'); g.areas[r][c] = n; update(false); }
  function board() {
    var b = $('board'); b.textContent = ''; b.style.gridTemplateColumns = 'repeat(' + g.cols.length + ', 1fr)';
    g.areas.forEach(function (row, r) { row.forEach(function (n, c) {
      var d = el('div', 'cell', n === '.' ? '' : n); d.style.background = color(n); d.dataset.r = r; d.dataset.c = c;
      d.addEventListener('pointerdown', function (e) { e.preventDefault(); painting = true; paint(r, c); });
      d.addEventListener('pointerenter', function () { if (painting) paint(r, c); });
      b.appendChild(d);
    }); });
  }
  function chips() {
    var box = $('chips'); box.textContent = '';
    G.names(g.areas).forEach(function (n) { var b = el('button', null, n); b.type = 'button'; b.style.background = color(n); b.setAttribute('aria-pressed', String(!erase && $('area').value === n)); b.onclick = function () { erase = false; $('area').value = n; chips(); }; box.appendChild(b); });
    $('erase').setAttribute('aria-pressed', String(erase));
  }
  function update(full) {
    g.colGap = $('cg').value.trim() || '0'; g.rowGap = $('rg').value.trim() || '0'; g.stack = $('stack').checked; g.breakpoint = Number($('bp').value) || 640;
    try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) {}
    if (full) { tracks('colTracks', g.cols, 'Columns'); tracks('rowTracks', g.rows, 'Rows'); }
    board(); chips();
    var errs = G.validate(g.areas), ul = $('errs'); ul.textContent = ''; errs.forEach(function (e) { ul.appendChild(el('li', null, e)); });
    var p = $('preview'); p.textContent = '';
    p.style.gridTemplateColumns = g.cols.join(' '); p.style.gridTemplateRows = g.rows.join(' '); p.style.gap = g.rowGap + ' ' + g.colGap;
    p.style.gridTemplateAreas = errs.length ? 'none' : g.areas.map(function (r) { return '"' + r.join(' ') + '"'; }).join(' ');
    G.names(g.areas).forEach(function (n) { var d = el('div', null, n); d.style.gridArea = errs.length ? 'auto' : n; d.style.background = color(n); p.appendChild(d); });
    $('css').textContent = errs.length ? '/* Fix the layout errors above first */' : G.css(g);
    $('html').textContent = $('semantic').checked ? G.semanticHtml(g) : G.html(g);
    var tw = G.tailwind(g); $('tw').textContent = errs.length ? '' : 'Container: ' + tw.container + '\n' + tw.items.join('\n');
    drawOrder();
  }
  function drawOrder() {
    var ol = $('order'), list = G.order(g); ol.textContent = ''; g.stackOrder = list;
    list.forEach(function (n, i) {
      var li = el('li'), up = el('button', null, '↑'), dn = el('button', null, '↓'); up.type = dn.type = 'button';
      up.disabled = i === 0; dn.disabled = i === list.length - 1; up.setAttribute('aria-label', 'Move ' + n + ' up'); dn.setAttribute('aria-label', 'Move ' + n + ' down');
      up.onclick = function () { var o = list.slice(); o.splice(i - 1, 0, o.splice(i, 1)[0]); g.stackOrder = o; update(false); };
      dn.onclick = function () { var o = list.slice(); o.splice(i + 1, 0, o.splice(i, 1)[0]); g.stackOrder = o; update(false); };
      var chip = el('span', 'chip', n); chip.style.background = color(n); li.appendChild(chip); li.appendChild(up); li.appendChild(dn); ol.appendChild(li);
    });
  }
  function autoGrid() {
    var min = G.validTrack($('agMin').value.trim()) ? $('agMin').value.trim() : '220px', gap = $('agGap').value.trim() || '16px', n = Math.min(24, Math.max(1, +$('agN').value || 7));
    $('agCss').textContent = G.autoGrid(min, gap, $('agFill').checked);
    var p = $('agPrev'); p.textContent = ''; p.style.display = 'grid'; p.style.gap = gap; p.style.gridTemplateColumns = 'repeat(' + ($('agFill').checked ? 'auto-fill' : 'auto-fit') + ', minmax(min(' + min + ', 100%), 1fr))';
    for (var i = 0; i < n; i++) p.appendChild(el('div', null, 'Card ' + (i + 1)));
  }
  ['agMin', 'agGap', 'agN', 'agFill'].forEach(function (k) { $(k).addEventListener('input', autoGrid); $(k).addEventListener('change', autoGrid); });
  $('copyAg').onclick = function () { copy('agCss'); }; $('copyTw').onclick = function () { copy('tw'); };
  $('semantic').addEventListener('change', function () { update(false); });
  $('importBtn').onclick = function () {
    var p = G.parseCss($('importCss').value);
    if (!p) { $('importMsg').textContent = 'No grid-template-areas found.'; return; } if (p.error) { $('importMsg').textContent = p.error; return; }
    g = Object.assign({ stack: $('stack').checked, breakpoint: Number($('bp').value) || 640 }, p); $('nc').value = g.cols.length; $('nr').value = g.rows.length; $('cg').value = g.colGap; $('rg').value = g.rowGap;
    $('importMsg').textContent = 'Loaded ' + g.rows.length + ' × ' + g.cols.length + '.'; update(true);
  };
  $('share').onclick = function () { var url = location.href.split('#')[0] + '#' + G.pack(g); if (navigator.clipboard) navigator.clipboard.writeText(url); };
  function setSize() {
    var nc = Math.min(12, Math.max(1, +$('nc').value || 1)), nr = Math.min(12, Math.max(1, +$('nr').value || 1));
    g.areas = G.resize(g.areas, nr, nc); while (g.cols.length < nc) g.cols.push('1fr'); g.cols.length = nc; while (g.rows.length < nr) g.rows.push('auto'); g.rows.length = nr; update(true);
  }
  window.addEventListener('pointerup', function () { painting = false; });
  $('nc').addEventListener('input', setSize); $('nr').addEventListener('input', setSize);
  ['cg', 'rg', 'bp'].forEach(function (k) { $(k).addEventListener('input', function () { update(false); }); });
  $('stack').addEventListener('change', function () { update(false); });
  $('area').addEventListener('input', function () { erase = false; chips(); });
  $('erase').onclick = function () { erase = !erase; chips(); };
  Object.keys(G.TEMPLATES).forEach(function (k) { var o = el('option', null, k); o.value = k; $('tpl').appendChild(o); });
  $('tpl').addEventListener('change', function () { var t = G.TEMPLATES[$('tpl').value]; if (!t) return; g = JSON.parse(JSON.stringify(t)); $('nc').value = g.cols.length; $('nr').value = g.rows.length; update(true); });
  function copy(id) { if (navigator.clipboard) navigator.clipboard.writeText($(id).textContent); }
  $('copyCss').onclick = function () { copy('css'); }; $('copyHtml').onclick = function () { copy('html'); };
  $('nc').value = g.cols.length; $('nr').value = g.rows.length; $('cg').value = g.colGap || '16px'; $('rg').value = g.rowGap || '16px';
  update(true); autoGrid();
})();
