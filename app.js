(function () {
  'use strict';
  var N = 360, MAXZ = 4;
  var $ = function (s) { return document.querySelector(s); };
  var home = $('#home'), reader = $('#reader'), stage = $('#stage'), img = $('#pg'), pn = $('#pn');
  var cur = 1, S = 1, tx = 0, ty = 0, largeFor = 0, lastTap = 0;

  function pad(n) { return ('00' + n).slice(-3); }
  function small(n) { return 'pages/s/' + pad(n) + '.webp'; }
  function large(n) { return 'pages/l/' + pad(n) + '.webp'; }
  function getSaved() { try { return parseInt(localStorage.getItem('lastPage'), 10) || 0; } catch (e) { return 0; } }
  function setSaved(n) { try { localStorage.setItem('lastPage', n); } catch (e) {} }

  /* ---------- маршрутизація: #12 = сторінка 12, порожній хеш = головна ---------- */
  function route() {
    var m = location.hash.match(/^#(\d+)$/);
    if (m) { showReader(); show(Math.min(N, Math.max(1, +m[1]))); }
    else showHome();
  }
  function showHome() {
    reader.hidden = true; home.hidden = false;
    var s = getSaved(), c = $('#cont');
    if (s > 1) { $('#contn').textContent = s; c.href = '#' + s; c.hidden = false; $('#read').href = '#1'; }
    window.scrollTo(0, 0);
  }
  function showReader() { home.hidden = true; reader.hidden = false; $('#srch').hidden = true; }

  /* ---------- сторінки ---------- */
  function show(n) {
    cur = n; S = 1; tx = ty = 0; largeFor = 0;
    img.style.transition = 'opacity .15s'; img.style.transform = '';
    img.style.opacity = '.35';
    img.onload = function () { img.style.opacity = '1'; };
    img.src = small(n);
    img.alt = 'Сторінка ' + n + ' з ' + N;
    pn.value = n;
    setSaved(n);
    history.replaceState(null, '', '#' + n);
    if (n < N) new Image().src = small(n + 1);
    if (n > 1) new Image().src = small(n - 1);
  }
  function go(n) { if (n >= 1 && n <= N) show(n); }

  /* ---------- масштаб і зсув ---------- */
  function clamp() {
    var r = stage.getBoundingClientRect(), ratio = (img.naturalWidth / img.naturalHeight) || 1;
    var iw, ih;
    if (r.width / r.height > ratio) { ih = r.height; iw = ih * ratio; } else { iw = r.width; ih = iw / ratio; }
    var mx = Math.max(0, (iw * S - r.width) / 2), my = Math.max(0, (ih * S - r.height) / 2);
    tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
  }
  function apply(anim) {
    img.style.transition = anim ? 'transform .2s' : 'none';
    img.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + S + ')';
    if (S > 1.05 && largeFor !== cur) {
      var n = cur, big = new Image();
      big.onload = function () { if (cur === n) { img.src = big.src; largeFor = n; } };
      big.src = large(n);
    }
  }
  function zoomAt(ns, cx, cy, base) {
    ns = Math.max(1, Math.min(MAXZ, ns));
    var r = stage.getBoundingClientRect(), px = cx - r.left - r.width / 2, py = cy - r.top - r.height / 2;
    tx = px - (px - base.tx) * (ns / base.S); ty = py - (py - base.ty) * (ns / base.S);
    S = ns; clamp(); apply(false);
  }

  /* ---------- жести ---------- */
  var P = new Map(), g = null;
  stage.addEventListener('pointerdown', function (e) {
    stage.setPointerCapture(e.pointerId);
    P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (P.size === 1) g = { x: e.clientX, y: e.clientY, tx: tx, ty: ty, moved: false, mode: null };
    else if (P.size === 2) {
      var v = Array.from(P.values());
      g = { mode: 'pinch', d: Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y), S: S, tx: tx, ty: ty, cx: (v[0].x + v[1].x) / 2, cy: (v[0].y + v[1].y) / 2 };
    }
  });
  stage.addEventListener('pointermove', function (e) {
    if (!P.has(e.pointerId) || !g) return;
    P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (g.mode === 'pinch') {
      if (P.size < 2) return;
      var v = Array.from(P.values());
      zoomAt(g.S * Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y) / g.d, g.cx, g.cy, g);
      return;
    }
    var dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) g.moved = true;
    if (S > 1) { tx = g.tx + dx; ty = g.ty + dy; clamp(); apply(false); }
    else if (g.moved && (g.mode === 'swipe' || Math.abs(dx) > Math.abs(dy))) {
      g.mode = 'swipe'; img.style.transition = 'none'; img.style.transform = 'translateX(' + dx * 0.6 + 'px)';
    }
  });
  function end(e) {
    if (!P.has(e.pointerId)) return;
    P.delete(e.pointerId);
    if (!g) return;
    if (g.mode === 'pinch') {
      if (P.size < 2) { g = null; if (S < 1.05) { S = 1; tx = ty = 0; apply(true); } }
      return;
    }
    var dx = e.clientX - g.x;
    if (g.mode === 'swipe') {
      if (Math.abs(dx) > 60) go(cur + (dx < 0 ? 1 : -1)); else apply(true);
    } else if (!g.moved) {
      var now = Date.now();
      if (now - lastTap < 320) {
        lastTap = 0;
        if (S > 1) { S = 1; tx = ty = 0; apply(true); }
        else { S = 2.5; zoomAt(2.5, e.clientX, e.clientY, { S: 1, tx: 0, ty: 0 }); }
      } else lastTap = now;
    }
    g = null;
  }
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  window.addEventListener('resize', function () { if (S > 1) { clamp(); apply(false); } });

  /* ---------- кнопки та клавіатура ---------- */
  $('#next').onclick = function () { go(cur + 1); };
  $('#prev').onclick = function () { go(cur - 1); };
  $('#back').onclick = function () { location.hash = ''; };
  pn.onchange = function () { var v = parseInt(pn.value, 10); if (v) go(Math.min(N, Math.max(1, v))); else pn.value = cur; };
  document.addEventListener('keydown', function (e) {
    if (reader.hidden || !$('#srch').hidden || e.target === pn || e.target.id === 'q') return;
    if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1);
  });
  window.addEventListener('hashchange', route);

  /* ---------- пошук ---------- */
  var idx = null, loading = false, srch = $('#srch'), q = $('#q'), res = $('#res');
  function u(s) { return s.toLowerCase().replace(/[ʼ’`ʻ]/g, "'").replace(/ґ/g, 'г'); }
  function st(s) { return s.replace(/'/g, ''); }
  function msg(t) { res.innerHTML = ''; var p = document.createElement('p'); p.className = 'msg'; p.textContent = t; res.appendChild(p); }
  function openSearch() {
    srch.hidden = false; q.focus();
    if (!idx && !loading) {
      loading = true; msg('Завантажую пошук…');
      fetch('search.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (a) {
        idx = a.map(function (t) { var n = u(t); return { t: t, n: n, s: st(n) }; });
        loading = false; run();
      }).catch(function () { loading = false; msg('Не вдалося завантажити пошук. Перевірте з’єднання та спробуйте ще раз.'); });
    } else run();
  }
  function run() {
    if (!idx) return;
    var toks = u(q.value).split(/\s+/).map(st).filter(Boolean);
    if (!toks.length) { msg('Введіть прізвище, ім’я або назву села.'); return; }
    var out = [];
    for (var i = 0; i < idx.length && out.length < 60; i++) {
      var d = idx[i], ok = true;
      for (var k = 0; k < toks.length; k++) if (d.s.indexOf(toks[k]) < 0) { ok = false; break; }
      if (!ok) continue;
      var pos = d.n.indexOf(toks[0]); if (pos < 0) pos = d.s.indexOf(toks[0]);
      out.push({ page: i + 1, text: (pos > 60 ? '…' : '') + d.t.slice(Math.max(0, pos - 60), pos + 120) + '…' });
    }
    if (!out.length) { msg('Нічого не знайдено. Спробуйте ввести лише прізвище.'); return; }
    res.innerHTML = '';
    out.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'hit';
      var h = document.createElement('b'); h.textContent = 'Сторінка ' + o.page;
      var s = document.createElement('span'); s.textContent = o.text;
      b.appendChild(h); b.appendChild(s);
      b.onclick = function () { srch.hidden = true; go(o.page); };
      res.appendChild(b);
    });
  }
  $('#opensearch').onclick = openSearch;
  $('#closesearch').onclick = function () { srch.hidden = true; };
  q.addEventListener('input', run);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') srch.hidden = true; });

  route();
})();
