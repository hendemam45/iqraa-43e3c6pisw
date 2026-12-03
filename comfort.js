/* comfort.js - وضع القراءة المريحة: تباعد الحروف والكلمات، لون الخلفية، حجم الخط، ومسطرة التركيز.
   كود فقط. الإعدادات تُحفظ على الجهاز. لا صور جديدة ولا أصوات جديدة. */
(function () {
  'use strict';
  if (window.__comfort) return;
  var A = window.__app;
  if (!A || !A.V) return;
  window.__comfort = 1;
  var V = A.V, KEY = 'iq.comfort.v1';

  var LS = [0, 1.5, 3, 5];            /* px تُضاف إلى تباعد الحروف */
  var WS = [0, 0.2, 0.45, 0.8];       /* em تباعد الكلمات */
  var BG = ['', '#FFF6C7', '#E3F5E1', '#FFFFFF'];
  var FS = [0.9, 1, 1.2, 1.4];
  var DEF = { ls: 0, ws: 0, bg: 0, fs: 1, ruler: 0 };     /* الفهارس: ls, ws, bg, fs ; fs=1 يعني متوسط */
  var SUGGESTED = { ls: 1, ws: 2, bg: 1, fs: 2, ruler: 0 };

  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v) return Object.assign({}, DEF, v); } catch (e) {}
    return Object.assign({}, DEF);
  }
  var st = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function isEn() { return document.body.classList.contains('en'); }

  /* ---------- CSS ---------- */
  var css = document.createElement('style');
  css.id = 'cmf-css';
  css.textContent =
    'html body.cmf .reader{font-size:calc(var(--fs,32px)*var(--cmf-fs,1))!important;letter-spacing:calc(var(--ls,2px) + var(--cmf-ls,0px))!important;word-spacing:var(--cmf-ws,0em)!important}' +
    'html body.cmf #enout{font-size:calc(28px*var(--cmf-fs,1))!important;letter-spacing:var(--cmf-ls,0px)!important;word-spacing:var(--cmf-ws,0em)!important}' +
    'html body.cmf .reader .w,html body.cmf #enout .w{letter-spacing:inherit!important;word-spacing:inherit!important}' +
    'html body.cmf.cmf-bg .reader,html body.cmf.cmf-bg #enout{background:var(--cmf-bg)!important;color:#2d3b2f!important}' +
    '#cmf-rl{position:fixed;inset:0;z-index:40;pointer-events:none;display:none}' +
    '#cmf-rl .t,#cmf-rl .b{position:absolute;left:0;right:0;background:rgba(28,38,32,.62)}' +
    '#cmf-rl .t{top:0}#cmf-rl .b{bottom:0}' +
    '#cmf-rl .ln{position:absolute;left:0;right:0;border-top:2px solid rgba(240,140,88,.9);border-bottom:2px solid rgba(240,140,88,.9)}' +
    '#cmf-mv{position:fixed;left:0;right:0;bottom:0;height:52px;z-index:41;display:none;flex-direction:row;justify-content:center;align-items:center;gap:14px;background:#fff;border-top:2px solid #F08C58}' +
    '#cmf-mv span{font-size:15px;color:#2d3b2f}' +
    '#cmf-mv button{width:64px;height:40px;border-radius:20px;border:0;background:#F08C58;color:#fff;font-size:20px;line-height:1}' +
    'body.cmf-rl #app{margin-bottom:56px}' +
    '.cmf-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0 14px}' +
    '.cmf-row .btn{margin:0;width:100%;min-width:0}' +
    '.cmf-sw{display:inline-block;width:18px;height:18px;border-radius:9px;border:1px solid #999;vertical-align:middle;margin-inline-start:6px}';
  document.head.appendChild(css);

  /* ---------- تطبيق الإعدادات ---------- */
  function apply() {
    var b = document.body, s = b.style;
    var any = st.ls || st.ws || st.bg || st.fs !== 1;
    b.classList.toggle('cmf', !!any);
    b.classList.toggle('cmf-bg', !!st.bg);
    s.setProperty('--cmf-ls', (LS[st.ls] * (isEn() ? 0.5 : 1)) + 'px');
    s.setProperty('--cmf-ws', WS[st.ws] + 'em');
    s.setProperty('--cmf-fs', FS[st.fs]);
    s.setProperty('--cmf-bg', BG[st.bg] || '#fff');
    draw();
  }

  /* ---------- مسطرة التركيز ---------- */
  var ov = document.createElement('div');
  ov.id = 'cmf-rl'; ov.className = 'noprint';
  ov.innerHTML = '<i class="t"></i><i class="ln"></i><i class="b"></i>';
  var mv = document.createElement('div');
  mv.id = 'cmf-mv'; mv.className = 'noprint';
  mv.innerHTML = '<button type="button" data-cmf="rup" aria-label="up">▲</button><span id="cmf-lbl"></span><button type="button" data-cmf="rdn" aria-label="down">▼</button>';
  document.body.appendChild(ov); document.body.appendChild(mv);
  var elT = ov.querySelector('.t'), elB = ov.querySelector('.b'), elL = ov.querySelector('.ln');
  var cur = 0, lastSurf = null;

  function surface() { return document.querySelector('.reader') || document.getElementById('enout'); }
  function lines(sf) {
    var ws = Array.prototype.slice.call(sf.querySelectorAll('.w')).filter(function (w) { return w.offsetParent !== null; });
    var sy = window.pageYOffset, out = [];
    if (ws.length) {
      var rs = ws.map(function (w) { var r = w.getBoundingClientRect(); return { t: r.top + sy, b: r.bottom + sy, h: r.height }; }).sort(function (a, c) { return a.t - c.t; });
      rs.forEach(function (r) {
        var l = out[out.length - 1];
        if (l && r.t < l.b - r.h * 0.4) { l.t = Math.min(l.t, r.t); l.b = Math.max(l.b, r.b); } else out.push({ t: r.t, b: r.b });
      });
    } else {
      var r0 = sf.getBoundingClientRect(), cs = getComputedStyle(sf), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.8;
      var pt = parseFloat(cs.paddingTop) || 0, n = Math.max(1, Math.floor((r0.height - pt) / lh));
      for (var i = 0; i < n; i++) out.push({ t: r0.top + sy + pt + i * lh, b: r0.top + sy + pt + (i + 1) * lh });
    }
    /* املأ الفجوات الصغيرة بين الأسطر حتى لا تظهر شرائط معتمة بين السطور */
    for (var k = 0; k < out.length - 1; k++) { var mid = (out[k].b + out[k + 1].t) / 2; out[k].b = mid; out[k + 1].t = mid; }
    return out;
  }
  function draw() {
    var sf = surface();
    var on = !!st.ruler && !!sf && sf.querySelector('.w') !== null;
    ov.style.display = on ? 'block' : 'none';
    mv.style.display = on ? 'flex' : 'none';
    document.body.classList.toggle('cmf-rl', on);
    if (!on) return;
    var nv = document.querySelector('nav.bar'); mv.style.bottom = (nv ? Math.round(nv.getBoundingClientRect().height) : 0) + 'px';
    if (sf !== lastSurf) { lastSurf = sf; cur = 0; setTimeout(reveal, 50); setTimeout(reveal, 500); setTimeout(reveal, 1300); }
    var L = lines(sf);
    if (!L.length) { ov.style.display = 'none'; mv.style.display = 'none'; return; }
    if (cur >= L.length) cur = L.length - 1;
    if (cur < 0) cur = 0;
    document.getElementById('cmf-lbl').textContent = (isEn() ? 'Line ' : 'السطر ') + (cur + 1) + '/' + L.length;
    var sy = window.pageYOffset, t = L[cur].t - sy - 3, b = L[cur].b - sy + 3;
    elT.style.height = Math.max(0, t) + 'px';
    elB.style.top = Math.max(0, b) + 'px';
    elL.style.top = t + 'px'; elL.style.height = Math.max(0, b - t) + 'px';
  }
  function reveal() {
    var sf = surface(); if (!sf) return;
    var L = lines(sf); if (!L[cur]) return;
    var sy = window.pageYOffset, vh = window.innerHeight, t = L[cur].t - sy, b = L[cur].b - sy;
    var lim = vh - 110, mvr = document.getElementById('cmf-mv');
    if (mvr && mvr.style.display !== 'none') lim = mvr.getBoundingClientRect().top - 14;
    if (t < 70 || b > lim) window.scrollTo({ top: Math.max(0, L[cur].t - Math.min(vh * 0.35, Math.max(80, lim - (L[cur].b - L[cur].t) - 40))), behavior: 'smooth' });
  }
  function move(d) { var sf = surface(); if (!sf) return; var n = lines(sf).length; cur = Math.max(0, Math.min(n - 1, cur + d)); draw(); reveal(); }
  function nearest(y) {
    var sf = surface(); if (!sf) return;
    var L = lines(sf), sy = window.pageYOffset, best = 0, bd = 1e9;
    L.forEach(function (l, i) { var c = (l.t + l.b) / 2 - sy, d = Math.abs(c - y); if (d < bd) { bd = d; best = i; } });
    cur = best; draw();
  }
  /* لمس سطر ينقل المسطرة إليه */
  document.addEventListener('click', function (e) {
    if (!st.ruler) return;
    var sf = surface();
    if (sf && sf.contains(e.target)) nearest(e.clientY);
  }, true);
  /* عند القراءة بصوت عالٍ تتبع المسطرة الكلمة المضاءة */
  var mo = new MutationObserver(function (ms) {
    if (!st.ruler) return;
    var sf = surface(); if (!sf) return;
    var hl = sf.querySelector('.w.hl'); if (!hl) return;
    var r = hl.getBoundingClientRect(); nearest(r.top + r.height / 2); reveal();
  });
  mo.observe(document.getElementById('app') || document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('scroll', draw, { passive: true });
  window.addEventListener('resize', draw);
  setInterval(draw, 400);

  /* ---------- شاشة الإعدادات ---------- */
  var T = {
    ar: {
      title: 'وضع القراءة المريحة', sub: 'اضبطي شكل النص على قدر راحة الطفل',
      note: 'يمكن للطفل أو للأم تغيير هذه الإعدادات. تُطبَّق على القراءة الملونة والحكايات، وتُحفظ على الجهاز.',
      prev: 'معاينة', sample: ['ذَ', 'هَ', 'بَ', ' ', 'الوَ', 'لَ', 'دُ', ' ', 'إِ', 'لَى', ' ', 'المَدْ', 'رَ', 'سَ', 'ةِ'],
      ls: 'تباعد الحروف', ws: 'تباعد الكلمات', bg: 'لون الخلفية', fs: 'حجم الخط', rl: 'مسطرة التركيز',
      lv: ['عادي', 'متوسط', 'واسع', 'واسع جدًا'], bgn: ['الأصلي', 'أصفر فاتح', 'أخضر فاتح', 'أبيض'], fsn: ['صغير', 'متوسط', 'كبير', 'كبير جدًا'],
      rlon: 'تشغيل', rloff: 'إيقاف',
      rlnote: 'تُظهر سطرًا واحدًا وتُعتّم الباقي. المس أي سطر لتنتقل إليه، أو استخدم السهمين. عند الاستماع للنص تتبع الكلمة المقروءة.',
      sug: 'الإعداد المقترح للبداية', rst: 'العودة إلى الوضع الأصلي', back: '‹ رجوع', home: '#/home'
    },
    en: {
      title: 'Comfortable reading mode', sub: 'Set the text so it feels easy for your child',
      note: 'The child or the parent can change these. They apply to Colored reading and Stories, and stay on this device.',
      prev: 'Preview', sample: ['The', ' ', 'little', ' ', 'rabbit', ' ', 'went', ' ', 'to', ' ', 'the', ' ', 'garden.'],
      ls: 'Letter spacing', ws: 'Word spacing', bg: 'Background color', fs: 'Font size', rl: 'Focus ruler',
      lv: ['Normal', 'Medium', 'Wide', 'Extra wide'], bgn: ['Original', 'Light yellow', 'Light green', 'White'], fsn: ['Small', 'Medium', 'Large', 'Extra large'],
      rlon: 'On', rloff: 'Off',
      rlnote: 'Shows one line and dims the rest. Tap any line to move to it, or use the arrows. While the text is read aloud it follows the word.',
      sug: 'Suggested starting setup', rst: 'Back to the original look', back: '‹ Back', home: '#/e-home'
    }
  };
  function group(key, labels, sel) {
    return '<div class="cmf-row">' + labels.map(function (l, i) {
      return '<button type="button" class="btn ' + (sel === i ? '' : 'light') + '" data-cmf="' + key + ':' + i + '" data-g="' + key + '">' + l + '</button>';
    }).join('') + '</div>';
  }
  function sampleHtml(t, en) {
    if (en) return t.sample.map(function (s) { return s === ' ' ? ' ' : '<span class="w">' + s + '</span>'; }).join('');
    var out = '', i = 0, wordOpen = false;
    t.sample.forEach(function (s) {
      if (s === ' ') { if (wordOpen) out += '</span>'; out += ' '; wordOpen = false; i = 0; return; }
      if (!wordOpen) { out += '<span class="w">'; wordOpen = true; }
      out += '<span class="s' + (i % 4) + '">' + s + '</span>'; i++;
    });
    if (wordOpen) out += '</span>';
    return out;
  }
  function view() {
    var en = isEn(), t = T[en ? 'en' : 'ar'];
    var h = A.head(t.title, t.sub, true).replace('data-go="#/home"', 'data-go="' + t.home + '"').replace('‹ رجوع', t.back);
    return h + '<main>' +
      '<div class="note">' + t.note + '</div>' +
      '<h2>' + t.prev + '</h2><div class="card flat" id="cmf-prev"><div class="reader" style="--fs:30px;--ls:2px;--lh:2.2' + (en ? ';direction:ltr;text-align:left' : '') + '">' + sampleHtml(t, en) + '</div></div>' +
      '<div class="card flat" id="cmf-set">' +
      '<button type="button" class="btn peach" data-cmf="sug">' + t.sug + '</button>' +
      '<h3>' + t.ls + '</h3>' + group('ls', t.lv, st.ls) +
      '<h3>' + t.ws + '</h3>' + group('ws', t.lv, st.ws) +
      '<h3>' + t.bg + '</h3>' + group('bg', t.bgn, st.bg) +
      '<h3>' + t.fs + '</h3>' + group('fs', t.fsn, st.fs) +
      '<h3>' + t.rl + '</h3>' + group('ruler', [t.rloff, t.rlon], st.ruler) +
      '<div class="note">' + t.rlnote + '</div>' +
      '<button type="button" class="btn light" data-cmf="rst">' + t.rst + '</button>' +
      '</div></main>';
  }
  V.comfort = view; V['e-comfort'] = view;

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-cmf]') : null;
    if (!b) return;
    var v = b.getAttribute('data-cmf');
    if (v === 'rup') { move(-1); return; }
    if (v === 'rdn') { move(1); return; }
    if (v === 'sug') { st = Object.assign({}, SUGGESTED); }
    else if (v === 'rst') { st = Object.assign({}, DEF); }
    else { var p = v.split(':'); if (p.length === 2) st[p[0]] = +p[1]; }
    save(); apply();
    /* حدّث أزرار الشاشة دون إعادة رسمها */
    ['ls', 'ws', 'bg', 'fs', 'ruler'].forEach(function (k) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-g="' + k + '"]'), function (x) {
        var i = +x.getAttribute('data-cmf').split(':')[1];
        x.classList.toggle('light', i !== st[k]);
      });
    });
    if (st.ruler) { cur = 0; draw(); }
  });

  /* ---------- روابط الدخول ---------- */
  function inject() {
    var app = document.getElementById('app'); if (!app) return;
    var rt = app.querySelector('.tile[data-go="#/reader"]');
    if (rt && !app.querySelector('[data-go="#/comfort"]')) {
      var c = rt.cloneNode(true); c.setAttribute('data-go', '#/comfort');
      c.className = 'tile t-pk';
      var sm = c.querySelector('small'); if (sm) sm.textContent = 'تباعد وألوان ومسطرة';
      Array.prototype.forEach.call(c.childNodes, function (n) { if (n.nodeType === 3) n.nodeValue = 'وضع القراءة المريحة'; });
      rt.parentNode.insertBefore(c, rt.nextSibling);
    }
    var er = app.querySelector('.tile[data-go="#/e-reader"]');
    if (er && !app.querySelector('[data-go="#/e-comfort"]')) {
      var c2 = er.cloneNode(true); c2.setAttribute('data-go', '#/e-comfort');
      var sm2 = c2.querySelector('small'); if (sm2) sm2.textContent = 'spacing, colors, ruler';
      Array.prototype.forEach.call(c2.childNodes, function (n) { if (n.nodeType === 3) n.nodeValue = 'Comfortable reading'; });
      er.parentNode.insertBefore(c2, er.nextSibling);
    }
    /* رابط سريع أعلى صفحتي القراءة الملونة والحكايات */
    var sf = app.querySelector('.reader') || app.querySelector('#enout'), main = app.querySelector('main');
    if (sf && main && !app.querySelector('.cmf-link') && !app.querySelector('#cmf-set')) {
      var en = isEn(), a = document.createElement('button');
      a.type = 'button'; a.className = 'btn light cmf-link noprint'; a.setAttribute('data-go', en ? '#/e-comfort' : '#/comfort');
      a.textContent = en ? '🎨 Comfortable reading' : '🎨 وضع القراءة المريحة';
      main.insertBefore(a, main.firstChild);
    }
  }
  new MutationObserver(inject).observe(document.getElementById('app'), { childList: true, subtree: true });

  window.addEventListener('hashchange', function () { setTimeout(apply, 0); });
  apply();
  inject();
  if (/^#\/(e-)?comfort/.test(location.hash)) A.route();
})();
