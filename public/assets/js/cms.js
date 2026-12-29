/* Panel administracyjny (CMS) — ładowany dopiero po kliknięciu kłódki / #panel. Interfejs po polsku. Klasy z prefiksem .cmsp- */
(function () {
  'use strict';
  var W = window, D = document, NPR = W.NPR, DANE = W.NP_DANE, SC = W.NP_SCHEMA, api = W.NP_API;
  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var esc = NPR.esc, get = NPR.get, set = NPR.set, clone = NPR.clone;
  var S = { st: null, demo: false, page: 'pulpit', saving: false, pending: false, dirty: false, timer: 0, previews: [], lists: {}, filt: {}, px0: '', t: 0 };
  var UID = 0, root, main;

  /* ---------- tryb demonstracyjny: IndexedDB ---------- */
  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open('np-cms', 1); r.onupgradeneeded = function () { r.result.createObjectStore('k'); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
  }
  function idbGet() { return idb().then(function (db) { return new Promise(function (res) { var q = db.transaction('k').objectStore('k').get('state'); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; }); }).catch(function () { return null; }); }
  function idbPut(v) { return idb().then(function (db) { return new Promise(function (res, rej) { var tx = db.transaction('k', 'readwrite'); tx.objectStore('k').put(v, 'state'); tx.oncomplete = res; tx.onerror = function () { rej(tx.error); }; }); }); }

  /* ---------- wczytanie i zapis ---------- */
  function load() {
    if (W.NP_DEMO) { S.demo = true; return idbGet().then(function (v) { S.st = NPR.merge(DANE, v || {}); }); }
    return api('/api/tresci', {}, 8000).then(function (r) {
      var ct = r.headers.get('Content-Type') || '';
      if (r.status === 404 || r.status === 405 || r.status === 501 || (r.ok && ct.indexOf('json') < 0)) throw { demo: 1 };
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw { msg: j.blad || 'Serwer chwilowo nie odpowiada — spróbuj ponownie.' }; });
      return r.json().then(function (j) { S.st = NPR.merge(DANE, j); S.demo = false; });
    }).catch(function (e) {
      if (e && e.msg) throw e;
      if (e && e.name === 'AbortError') throw { msg: 'Serwer chwilowo nie odpowiada — spróbuj ponownie.' };
      S.demo = true; return idbGet().then(function (v) { S.st = NPR.merge(DANE, v || {}); });
    });
  }
  function indicate(mode, e) {
    var b = $('.cmsp-save', root); if (!b) return;
    var t = { ok: ['Zapisano ' + new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }), 'ok'], wait: ['Niezapisane zmiany…', 'wait'], save: ['Zapisywanie…', 'wait'] }[mode];
    if (mode === 'err') {
      var m = e && e.status === 401 ? 'Sesja wygasła — zaloguj się ponownie' : (e && e.msg) || 'Serwer chwilowo nie odpowiada — spróbuj ponownie';
      b.className = 'cmsp-save cmsp-err'; b.innerHTML = '<i class="cmsp-dot"></i><b>' + esc(m) + '</b> <button type="button" class="cmsp-b2" data-act="' + (e && e.status === 401 ? 'reload' : 'retry') + '">' + (e && e.status === 401 ? 'Zaloguj' : 'Ponów') + '</button>'; return;
    }
    b.className = 'cmsp-save cmsp-' + t[1]; b.innerHTML = '<i class="cmsp-dot"></i><b>' + t[0] + '</b>';
  }
  function save() {
    if (S.saving) { S.pending = true; return Promise.resolve(); }
    clearTimeout(S.timer); S.saving = true; indicate('save');
    var p = S.demo ? idbPut(S.st) : api('/api/tresci', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(S.st) }, 10000)
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw { msg: j.blad, status: r.status }; }); });
    return p.then(function () { S.saving = false; S.dirty = false; indicate('ok'); if (S.pending) { S.pending = false; return save(); } })
      .catch(function (e) { S.saving = false; if (e && e.name === 'AbortError') e = { msg: 'Serwer chwilowo nie odpowiada — spróbuj ponownie.' }; indicate('err', e); throw e; });
  }
  /* ---------- wygląd tekstu: czcionka, wielkość, interlinia, kolor, szerokość — dla każdego tekstu na stronie ---------- */
  function collectF() {
    var set = {}, st = S.st;
    function add(h) { (h.match(/data-f="[^"]+"/g) || []).forEach(function (m) { set[m.slice(8, -1)] = 1; }); }
    try {
      NPR.PAGES.filter(function (p) { return !NPR.isPf(p.k); }).concat(NPR.pfAll(st).map(function (k) { return NPR.pfPage(k, st); })).forEach(function (p) { add(NPR.renderBody(st, p.k, { preview: true })); });
      (st.strony.blog.wpisy || []).forEach(function (w, i) { add(NPR.renderBody(st, 'blog-post', { preview: true, post: w, postPath: 'strony.blog.wpisy.' + i + '.' })); });
    } catch (e) {}
    return set;
  }
  function hasF(path) { var f = S.fpaths || (S.fpaths = collectF()); return !!(f[path] || f[path.replace(/\.\d+\./, '.0.')]); }
  function styHas(enc) { var t = (S.st.styl || {})[enc]; return !!(t && Object.keys(t).length); }
  function styBtn(hp) {
    var enc = NPR.encStyl(hp);
    return '<div class="cmsp-sbar"><button type="button" class="cmsp-sbtn" data-sty="' + esc(enc) + '" aria-expanded="false">Aa Cały blok: szerokość, interlinia…' + (styHas(enc) ? ' <b title="Ustawiono własny wygląd">●</b>' : '') + '</button><div class="cmsp-sty" data-enc="' + esc(enc) + '" hidden></div></div>';
  }
  function styHtml(enc) {
    var t = ((S.st.styl || {})[enc]) || {}, id = 'sty' + (++UID);
    function sel(k, l, o) { return '<div class="cmsp-sf"><label for="' + id + k + '">' + l + '</label><select id="' + id + k + '" data-sp="' + k + '"' + (k === 'fw' ? ' data-num="1"' : '') + '>' + o.map(function (x) { return '<option value="' + x[0] + '"' + (String(x[0]) === String(t[k] == null ? '' : t[k]) ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></div>'; }
    function num(k, l, min, max, step, ph) { return '<div class="cmsp-sf"><label for="' + id + k + '">' + l + '</label><input id="' + id + k + '" type="number" data-sp="' + k + '" data-num="1" min="' + min + '" max="' + max + '" step="' + step + '" placeholder="' + ph + '" value="' + (t[k] == null ? '' : t[k]) + '"></div>'; }
    var w = t.w || 100;
    return '<div class="cmsp-sg">' +
      sel('ff', 'Czcionka', [['', 'Domyślna dla tego miejsca']].concat(NPR.FONT_LBL)) +
      num('fs', 'Wielkość liter (rem; 1 ≈ 16 px)', 0.6, 9, 0.1, 'domyślna') + num('lh', 'Interlinia (np. 1,4)', 0.8, 3.5, 0.05, 'domyślna') + num('ls', 'Odstęp między literami (em)', -0.1, 1, 0.01, 'domyślny') +
      sel('fw', 'Grubość pisma', [['', 'Domyślna'], [300, 'Cienka'], [400, 'Zwykła'], [500, 'Średnia'], [600, 'Półgruba'], [700, 'Pogrubiona']]) +
      sel('tt', 'Wielkość liter', [['', 'Domyślnie'], ['uppercase', 'WIELKIE LITERY'], ['capitalize', 'Każdy Wyraz Wielką'], ['none', 'zwykłe, małe litery']]) +
      sel('al', 'Wyrównanie tekstu', [['', 'Domyślne'], ['left', 'Do lewej'], ['center', 'Na środku'], ['right', 'Do prawej'], ['justify', 'Wyjustowane']]) +
      '<div class="cmsp-sf"><label for="' + id + 'c">Kolor tekstu</label><span class="cmsp-sc"><input id="' + id + 'c" type="color" data-sp="c" value="' + (/^#[0-9a-fA-F]{6}$/.test(t.c) ? t.c : '#161616') + '"><button type="button" class="cmsp-b2" data-sprst="c">Domyślny</button></span></div>' +
      '<div class="cmsp-sf"><label class="cmsp-sck"><input type="checkbox" data-sp="it"' + (t.it ? ' checked' : '') + '> Pochylenie (kursywa)</label></div>' +
      '<div class="cmsp-sf cmsp-sfw"><label for="' + id + 'w">Szerokość bloku tekstu: <output>' + (w >= 100 ? 'pełna' : w + '%') + '</output></label><input id="' + id + 'w" type="range" min="20" max="100" step="5" data-sp="w" data-num="1" value="' + w + '"></div>' +
      sel('bl', 'Położenie węższego bloku', [['', 'Domyślne (do lewej)'], ['left', 'Do lewej'], ['center', 'Na środku'], ['right', 'Do prawej']]) +
      '</div><button type="button" class="cmsp-b2" data-sprst="*">Przywróć domyślny wygląd tego tekstu</button>';
  }
  function setStyl(enc, prop, val) {
    [S.st, S.draft].forEach(function (st) {
      if (!st) return; st.styl = st.styl || {}; var t = st.styl[enc] = st.styl[enc] || {};
      if (val === '' || val === false || val == null || (typeof val === 'number' && isNaN(val)) || (prop === 'w' && val >= 100)) delete t[prop]; else t[prop] = val;
      if (!Object.keys(t).length) delete st.styl[enc];
    });
    touched();
  }
  function styMark(box) { var b = $('.cmsp-sbtn', box.parentNode), on = styHas(box.getAttribute('data-enc')); b.innerHTML = 'Aa Cały blok: szerokość, interlinia…' + (on ? ' <b title="Ustawiono własny wygląd">●</b>' : ''); }
  function readSp(el) { if (el.type === 'checkbox') return el.checked; if (el.getAttribute('data-num')) return el.value === '' ? '' : Number(el.value); return el.value; }
  D.addEventListener('click', function (e) {
    if (!root || !root.contains(e.target)) return;
    var b = e.target.closest('.cmsp-sbtn');
    if (b) { var bx = b.nextElementSibling; if (bx.hidden) { bx.innerHTML = styHtml(bx.getAttribute('data-enc')); bx.hidden = false; } else bx.hidden = true; b.setAttribute('aria-expanded', bx.hidden ? 'false' : 'true'); return; }
    var r = e.target.closest('[data-sprst]'); if (!r) return;
    var box = r.closest('.cmsp-sty'), enc = box.getAttribute('data-enc'), pr = r.getAttribute('data-sprst');
    if (pr === '*') { [S.st, S.draft].forEach(function (st) { st && st.styl && delete st.styl[enc]; }); touched(); } else setStyl(enc, pr, '');
    box.innerHTML = styHtml(enc); styMark(box);
  });
  ['input', 'change'].forEach(function (ev) { D.addEventListener(ev, function (e) {
    if (!root || !root.contains(e.target)) return;
    var el = e.target.closest('[data-sp]'); if (!el || (ev === 'change' && el.type !== 'select-one' && el.type !== 'checkbox')) return;
    var box = el.closest('.cmsp-sty'); setStyl(box.getAttribute('data-enc'), el.getAttribute('data-sp'), readSp(el));
    if (el.type === 'range') { var o = $('output', el.parentNode); o && (o.textContent = el.value >= 100 ? 'pełna' : el.value + '%'); }
    styMark(box);
  }); });
  function touched() { S.dirty = true; indicate('wait'); clearTimeout(S.timer); S.timer = setTimeout(function () { save().catch(function () {}); }, 1200); updatePreviews(); }
  function flush() { return S.dirty ? save() : Promise.resolve(); }
  function toast(m) { var t = $('.cmsp-toast', root); t.textContent = m; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 3200); }

  /* ---------- podgląd strony na żywo (po lewej): cała podstrona, klik w element = edycja ---------- */
  var PREV_CSS = '.np-prev .np-col,.np-prev body{min-height:0!important}.np-prev{overflow:hidden}.np-prev .np-lock,.np-prev .np-cb{display:none!important}html.np-prev{scroll-behavior:auto}.np-prev [data-rv]{opacity:1!important;transform:none!important}.np-prev .np-slider{height:700px;min-height:0}.np-prev *{animation:none!important}.np-prev .np-sl{transition:none}[data-f]{cursor:pointer}[data-f]:hover{outline:2px dashed #ff4d00;outline-offset:4px}.np-hl{outline:4px solid #ff4d00!important;outline-offset:6px;background-color:rgba(255,77,0,.1)}.np-prev a,.np-prev .np-sl-cap *{pointer-events:auto}.np-prev .np-sl-cap{pointer-events:none}';
  function Preview(box, pageKey, getSt) {
    var self = this, fr = D.createElement('iframe'), ready = false, hlEl = null, mobile = false, ro;
    fr.className = 'cmsp-if'; fr.setAttribute('title', 'Podgląd strony na żywo');
    function body() {
      var o = S.pvOver; try { return NPR.renderBody(getSt(), o ? o.key : pageKey, { preview: true, post: o && o.post, postPath: o && o.postPath }); } catch (e) { return '<p>Błąd podglądu</p>'; }
    }
    function theme() { try { return NPR.themeCss(getSt()); } catch (e) { return ''; } }
    fr.srcdoc = '<!doctype html><html lang="pl" class="js np-prev"><head><meta charset="utf-8"><base href="/"><link rel="stylesheet" href="/assets/css/krytyczny.css"><link rel="stylesheet" href="/assets/css/site.css"><style>' + PREV_CSS + '</style><style id="np-theme">' + theme() + '</style></head><body>' + body() + '</body></html>';
    var hold = 0, holdT = 0, ch = 800, sc = 0, mode = S.pvMode || 'page', lastW = 0, lastH = 0, shown = false, mq = 0, fq = 0;
    fr.style.visibility = 'hidden';
    function reveal() { if (!shown) { shown = true; fr.style.visibility = ''; } }
    setTimeout(reveal, 1800);
    function fit() {
      var cs = W.getComputedStyle(box), px = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0), py = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      var Wd = mobile ? 390 : 1280, bw = Math.max(60, box.clientWidth - px), bh = Math.max(60, box.clientHeight - py);
      var s2 = mode === 'page' ? Math.max(.05, Math.min(bw / Wd, bh / ch, 1)) : Math.min(bw / Wd, 1);
      s2 = Math.floor(s2 * 1000) / 1000;
      box.classList.toggle('cmsp-pv-fit', mode === 'page');
      if (s2 === sc && Wd === lastW && ch === lastH) return;
      sc = s2; lastW = Wd; lastH = ch;
      fr.style.width = Wd + 'px'; fr.style.height = ch + 'px'; fr.style.transform = 'scale(' + sc + ')';
      wrap.style.width = Math.floor(Wd * sc) + 'px'; wrap.style.height = Math.floor(ch * sc) + 'px';
    }
    function fitSoon() { if (fq) return; fq = W.requestAnimationFrame(function () { fq = 0; fit(); }); }
    function measure() {
      if (mq) return;
      mq = W.requestAnimationFrame(function () {
        mq = 0; var d = doc(); if (!d || !d.body) return;
        var h = Math.max(700, Math.ceil(d.body.getBoundingClientRect().height));
        if (Date.now() < hold && h < ch) { clearTimeout(holdT); holdT = setTimeout(measure, hold - Date.now() + 30); fit(); reveal(); return; }   /* po edycji nie zwężaj podglądu, dopóki zdjęcia się nie wczytają */
        if (Math.abs(h - ch) > 8) ch = h;
        fit(); reveal();
      });
    }
    function doc() { try { return fr.contentDocument; } catch (e) { return null; } }
    fr.addEventListener('load', function () {
      ready = true; var d = doc(); if (!d) return;
      d.addEventListener('click', function (e) { e.preventDefault(); var el = e.target.closest && e.target.closest('[data-f]'); if (el) { S.pvSmall && S.pvSmall(); editPath(el.getAttribute('data-f')); } });
      d.addEventListener('submit', function (e) { e.preventDefault(); });
      d.addEventListener('load', function () { measure(); }, true);
      try { new fr.contentWindow.ResizeObserver(measure).observe(d.body); } catch (e) {}
      measure();
      if (S.pvGoto) { var g = S.pvGoto; S.pvGoto = null; self.goto(g); }
    });
    var wrap = D.createElement('div'); wrap.className = 'cmsp-pvw'; wrap.appendChild(fr);
    box.innerHTML = ''; box.appendChild(wrap); fit();
    ro = W.ResizeObserver ? new ResizeObserver(fitSoon) : null; ro && ro.observe(box);
    this.update = function () { if (!ready) return; var d = doc(); if (!d) return; try { var th = d.getElementById('np-theme'); if (th) th.textContent = theme(); var y = d.documentElement.scrollTop; hlEl = null; hold = Date.now() + 700; d.body.style.minHeight = ch + 'px'; d.body.innerHTML = body(); measure(); clearTimeout(holdT); holdT = setTimeout(function () { try { d.body.style.minHeight = ''; } catch (e) {} measure(); }, 760); } catch (e) {} };
    this.reload = function () { ready = false; fr.srcdoc = fr.srcdoc.replace(/<body>[\s\S]*<\/body>/, function () { return '<body>' + body() + '</body>'; }); };
    this.setMobile = function (m) { mobile = !!m; fit(); };
    this.setMode = function (m) { mode = S.pvMode = m; fit(); };
    this.refit = function () { fit(); };
    function scrollTo(el, off) { var r = el.getBoundingClientRect(); box.scrollTo({ top: Math.max(0, r.top * sc - (off == null ? 24 : off)), behavior: 'smooth' }); }
    this.goto = function (sec) {
      var d = doc(); if (!ready || !d) { S.pvGoto = sec; return; }
      var el = sec && sec !== 'start' && d.getElementById(sec), w = fr.contentWindow;
      try { el ? scrollTo(el, 16) : box.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
    };
    this.hl = function (path, scroll) {
      var d = doc(); if (!d) return false;
      try {
        if (hlEl) hlEl.classList.remove('np-hl'); hlEl = path ? d.querySelector('[data-f="' + path + '"]') : null;
        if (!hlEl) return false;
        hlEl.classList.add('np-hl');
        var sl = hlEl.closest('.np-sl'); if (sl) { [].forEach.call(d.querySelectorAll('.np-sl'), function (x) { x.classList.toggle('on', x === sl); }); }
        if (scroll) { var rr = hlEl.getBoundingClientRect(); if (rr.top * sc < box.scrollTop || (rr.top + rr.height) * sc > box.scrollTop + box.clientHeight) scrollTo(hlEl, box.clientHeight / 2 - rr.height * sc / 2); }
        return true;
      } catch (e) { return false; }
    };
    this.info = function (path, ed) {   // aktualna czcionka i rozmiar w podglądzie dla pola `path` (i miejsca kursora w edytorze)
      var d = doc(); if (!d || !path) return null;
      try {
        var el = d.querySelector('[data-f="' + path + '"]'); if (!el) return null;
        var n = null, sel = W.getSelection();
        if (ed && sel && sel.rangeCount && ed.contains(sel.anchorNode)) {
          n = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentNode;
          var own = null, x = n;
          while (x && x !== ed) { if (x.style && (x.style.fontFamily || x.style.fontSize)) { own = x; break; } x = x.parentNode; }
          var top = n; while (top && top.parentNode !== ed) top = top.parentNode;
          var idx = top ? [].indexOf.call(ed.children, top) : -1;
          if (!own && idx > -1 && el.children.length === ed.children.length && el.children[idx]) el = el.children[idx];
          if (own) { var cs0 = W.getComputedStyle(own), base = W.getComputedStyle(el);
            return { ff: own.style.fontFamily || base.fontFamily, fs: own.style.fontSize || base.fontSize, own: true }; }
        }
        var cs = fr.contentWindow.getComputedStyle(el); return { ff: cs.fontFamily, fs: cs.fontSize };
      } catch (e) { return null; }
    };
    this.destroy = function () { ro && ro.disconnect(); };
  }
  function fiTxt(i) {
    if (!i) return 'Czcionka: — · Rozmiar: —';
    var ff = String(i.ff || '').split(',')[0].replace(/["']/g, '').trim() || '—', fs = String(i.fs || '');
    var m = /^([\d.]+)(px|pt|rem|em)$/.exec(fs), pt = '—';
    if (m) { var v = parseFloat(m[1]); pt = (m[2] === 'px' ? v * .75 : m[2] === 'pt' ? v : v * 12) ; pt = (Math.round(pt * 10) / 10).toString().replace('.', ',') + ' pt'; }
    return 'Czcionka: ' + ff + ' · Rozmiar: ' + pt + (i.own ? ' (zaznaczenie)' : '');
  }
  function fiUpdate(ed) {
    try {
      var wrap = ed.closest('.cmsp-rte'), chip = wrap && wrap.querySelector('.cmsp-fi'); if (!chip) return;
      var pv = S.previews && S.previews[0]; chip.textContent = fiTxt(pv && pv.info(ed.getAttribute('data-hp'), ed));
    } catch (e) {}
  }
  function fiAll() { [].forEach.call(D.querySelectorAll('.cmsp-rta'), function (ed) { if (ed === D.activeElement || ed.contains(D.activeElement) || ed.closest('.cmsp-rte').contains(D.activeElement)) fiUpdate(ed); }); }
  function updatePreviews() { clearTimeout(updatePreviews._t); updatePreviews._t = setTimeout(function () { S.previews.forEach(function (p) { p.update(); }); setTimeout(fiAll, 350); }, 120); }
  function killPreviews() { S.previews.forEach(function (p) { p.destroy(); }); S.previews = []; S.pv = null; }
  function closeModals() { $$('.cmsp-mdl').forEach(function (d) { d._close && d._close(); }); }
  /* klik w podglądzie → pole formularza albo okno elementu listy (także na innej podstronie panelu) */
  function PG(id) { return SC.pages[id] || (NPR.isPf(id) && S.st.strony[id] ? SC.pfSchema(id, S.st.strony[id].menu || id) : null); }
  function findPage(path) {
    var keys = Object.keys(SC.pages).concat(NPR.pfAll(S.st));
    for (var i = 0; i < keys.length; i++) {
      var bl = (PG(keys[i]) || {}).blocks || [];
      for (var j = 0; j < bl.length; j++) {
        if ((bl[j].fields || []).some(function (f) { return f.p === path; })) return keys[i];
        if ((bl[j].lists || []).some(function (L) { return path.indexOf(L.p + '.') === 0; })) return keys[i];
      }
    }
    return null;
  }
  function flashFld(el) { var f = el.closest('.cmsp-fld') || el; f.classList.add('cmsp-fl'); setTimeout(function () { f.classList.remove('cmsp-fl'); }, 1800); }
  function editPath(path, tried) {
    if (!path) return; closeModals();
    var el = $('[data-hp="' + path + '"]', main);
    if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); try { el.focus({ preventScroll: true }); } catch (e) {} flashFld(el); return; }
    var m = path.match(/^(.*)\.(\d+)\.([^.]+)$/);
    if (m && S.lists[m[1]]) { openModal(S.lists[m[1]], Number(m[2])); setTimeout(function () { var f = $('.cmsp-mdl [data-p="' + m[3] + '"]'); f && f.focus(); }, 60); return; }
    var tp = !tried && findPage(path);
    if (tp) { render(tp); setTimeout(function () { editPath(path, true); }, 80); }
  }

  /* ---------- pola formularzy ---------- */
  var BGT = [['zdjecie', 'Zdjęcie'], ['wideo', 'Wideo'], ['kolor', 'Kolor']];
  function optList(f) {
    if (f.opts === 'kategorie') return [''].concat((S.st.strony.portfolio.kategorie || []).map(function (k) { return k.nazwa; })).map(function (n) { return [n, n || '— brak —']; });
    return (f.opts || []).map(function (o) { return Array.isArray(o) ? o : [o, o]; });
  }
  /* punkt centralny zdjęcia (object-position) i dopasowanie: wypełnij kadr albo pokaż w całości */
  function focusHtml(f, obj, v, hp) {
    var fx = get(obj, f.p + 'Fx'), fy = get(obj, f.p + 'Fy'), ft = get(obj, f.p + 'Fit') || 'cover';
    fx = fx == null || fx === '' ? 50 : fx; fy = fy == null || fy === '' ? 50 : fy;
    var a = function (k, val) { return '<input type="hidden" data-p="' + esc(f.p + k) + '" data-hp="' + esc(hp) + '" data-num="1" value="' + val + '">'; };
    return '<div class="cmsp-focus"' + (v ? '' : ' hidden') + '><span class="cmsp-lab">Ustawienie zdjęcia w kadrze</span>' +
      '<div class="cmsp-fbox" data-fbox role="group" aria-label="Punkt centralny zdjęcia: kliknij lub przeciągnij"><img src="' + esc(v || '') + '" alt="" draggable="false"><i class="cmsp-fdot" style="left:' + fx + '%;top:' + fy + '%"></i></div>' +
      a('Fx', fx) + a('Fy', fy) +
      '<small class="cmsp-hint">Kliknij najważniejsze miejsce na zdjęciu (np. twarz). Przy wypełnianiu kadru zdjęcie zostanie przycięte tak, aby ten punkt został w środku.</small>' +
      '<label class="cmsp-sub">Dopasowanie do kadru</label><select data-p="' + esc(f.p + 'Fit') + '" data-hp="' + esc(hp) + '"><option value="cover"' + (ft === 'cover' ? ' selected' : '') + '>Wypełnij kadr (przycięcie wg punktu centralnego)</option><option value="contain"' + (ft === 'contain' ? ' selected' : '') + '>Pokaż całe zdjęcie (bez przycinania)</option></select></div>';
  }
  function richOk(f, hp) { return (f.t === 'area' || !f.t || f.t === 'text') && !f.nosty && !f.pattern && !/^firma\./.test(f.p) && hasF(hp); }
  /* ---------- edytor wizualny tekstu (pasek nad polem jak w WordPressie): HTML z białej listy, zapisywany w tym samym polu ---------- */
  var IC = {
    link: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
    unlink: 'M17 7h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1 0 1.43-.98 2.63-2.31 2.98l1.46 1.46C20.88 15.61 22 13.95 22 12c0-2.76-2.24-5-5-5zm-1 4h-2.19l2 2H16v-2zM2 4.27l3.11 3.11C3.29 8.12 2 9.91 2 12c0 2.76 2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1 0-1.59 1.21-2.9 2.76-3.07L8.73 11H8v2h2.73L13 15.27V17h1.73l4.01 4L20 19.74 3.27 3 2 4.27z',
    al: 'M15 15H3v2h12v-2zm0-8H3v2h12V7zM3 13h18v-2H3v2zm0 8h18v-2H3v2zM3 3v2h18V3H3z', ac: 'M7 15v2h10v-2H7zm-4 6h18v-2H3v2zm0-8h18v-2H3v2zm4-6v2h10V7H7zM3 3v2h18V3H3z',
    ar: 'M3 21h18v-2H3v2zm6-4h12v-2H9v2zm-6-4h18v-2H3v2zm6-4h12V7H9v2zM3 3v2h18V3H3z', aj: 'M3 21h18v-2H3v2zm0-4h18v-2H3v2zm0-4h18v-2H3v2zm0-4h18V7H3v2zm0-6v2h18V3H3z',
    ul: 'M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z',
    ol: 'M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z',
    qt: 'M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z', in: 'M3 21h18v-2H3v2zM3 8v8l4-4-4-4zm8 9h10v-2H11v2zM3 3v2h18V3H3zm8 6h10V7H11v2zm0 4h10v-2H11v2z',
    out: 'M11 17h10v-2H11v2zm-8-5l4 4V8l-4 4zm0 9h18v-2H3v2zM3 3v2h18V3H3zm8 6h10V7H11v2zm0 4h10v-2H11v2z',
    clr: 'M3.27 5L2 6.27l6.97 6.97L6.5 19h3l1.57-3.66L16.73 21 18 19.73 3.55 5.27 3.27 5zM6 5v.18L8.82 8h2.4l-.72 1.68 2.1 2.1L14.21 8H20V5H6z',
    pst: 'M19 2h-4.18C14.4.84 13.3 0 12 0c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm7 18H5V4h2v3h10V4h2v16z',
    un: 'M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z',
    re: 'M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z', hr: 'M4 11h16v2H4z'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="' + IC[n] + '"/></svg>'; }
  var RT_COL = ['#161616', '#5C5B58', '#8F8E8A', '#FFFFFF', '#7A3B2E', '#B08968', '#6B705C', '#3D405B', '#9C2F2F', '#2F6B4F'];
  var RT_CH = ['€', '©', '®', '™', '§', '—', '–', '…', '„', '”', '«', '»', '°', '½', '¼', '±', '×', '→', '♥', '✓', '★', '•', '’', '№'];
  var RT_SZ = [10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 60];
  function rtb(cmd, icn, title, extra) { return '<button type="button" class="cmsp-rb" data-cmd="' + cmd + '" title="' + title + '" aria-label="' + title + '"' + (extra || '') + '>' + icn + '</button>'; }
  function rtToolbar(inl, id) {
    var fonts = [['', 'Czcionka']].concat(NPR.FONT_LBL.map(function (x) { return [x[0], x[1].replace(/\s*\(.*$/, '')]; }));
    var r1 = '', r2 = '';
    if (!inl) r1 += '<select class="cmsp-rs" data-cmd="block" aria-label="Styl akapitu"><option value="p">Akapit</option><option value="h2">Nagłówek 2</option><option value="h3">Nagłówek 3</option><option value="h4">Nagłówek 4</option><option value="blockquote">Cytat</option></select>';
    r1 += rtb('bold', '<b>B</b>', 'Pogrubienie (Ctrl+B)') + rtb('italic', '<i>I</i>', 'Kursywa (Ctrl+I)') + rtb('underline', '<u>U</u>', 'Podkreślenie (Ctrl+U)') + rtb('strikeThrough', '<s>S</s>', 'Przekreślenie');
    if (!inl) r1 += '<span class="cmsp-rsp"></span>' + rtb('quote', ic('qt'), 'Cytat') + rtb('insertUnorderedList', ic('ul'), 'Lista punktowana') + rtb('insertOrderedList', ic('ol'), 'Lista numerowana') + '<span class="cmsp-rsp"></span>' + rtb('justifyLeft', ic('al'), 'Do lewej') + rtb('justifyCenter', ic('ac'), 'Na środek') + rtb('justifyRight', ic('ar'), 'Do prawej') + rtb('justifyFull', ic('aj'), 'Wyjustuj');
    r1 += '<span class="cmsp-rsp"></span>' + rtb('link', ic('link'), 'Wstaw link') + rtb('unlink', ic('unlink'), 'Usuń link');
    r2 += '<select class="cmsp-rs" data-cmd="font" aria-label="Czcionka">' + fonts.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select>' +
      '<select class="cmsp-rs cmsp-rss" data-cmd="size" aria-label="Rozmiar liter"><option value="">Rozmiar</option>' + RT_SZ.map(function (n) { return '<option value="' + n + '">' + n + ' pt</option>'; }).join('') + '</select>';
    if (!inl) r2 += rtb('outdent', ic('out'), 'Zmniejsz wcięcie') + rtb('indent', ic('in'), 'Zwiększ wcięcie');
    r2 += rtb('plain', ic('pst'), 'Wklej jako zwykły tekst') + rtb('clear', ic('clr'), 'Wyczyść formatowanie') + rtb('chars', '<b>Ω</b>', 'Znaki specjalne') + (inl ? '' : rtb('insertHorizontalRule', ic('hr'), 'Linia pozioma')) +
      rtb('color', '<b class="cmsp-rcol">A</b><span class="cmsp-rcar">▾</span>', 'Kolor tekstu') + '<span class="cmsp-rsp"></span>' + rtb('undo', ic('un'), 'Cofnij (Ctrl+Z)') + rtb('redo', ic('re'), 'Ponów (Ctrl+Y)');
    return '<div class="cmsp-rtb" role="toolbar" aria-label="Formatowanie tekstu"><div class="cmsp-rr">' + r1 + '</div><div class="cmsp-rr">' + r2 + '</div><div class="cmsp-fi" aria-live="polite" title="Czcionka i rozmiar liter w miejscu kursora (jak na stronie)">Czcionka: — · Rozmiar: —</div></div>' +
      '<div class="cmsp-rtl" hidden><input type="text" class="cmsp-rli" placeholder="https://… albo /kontakt/" aria-label="Adres linku"><button type="button" class="cmsp-b2" data-cmd="linkok">Wstaw</button><button type="button" class="cmsp-b2" data-cmd="linkno">Anuluj</button></div>' +
      '<div class="cmsp-pop" data-pop="color" hidden>' + RT_COL.map(function (c) { return '<button type="button" class="cmsp-sw" data-col="' + c + '" style="background:' + c + '" aria-label="Kolor ' + c + '"></button>'; }).join('') + '<label class="cmsp-sw cmsp-swc" title="Własny kolor">+<input type="color" data-col-in value="#161616"></label></div>' +
      '<div class="cmsp-pop cmsp-popc" data-pop="chars" hidden>' + RT_CH.map(function (c) { return '<button type="button" data-ch="' + c + '">' + c + '</button>'; }).join('') + '</div>';
  }
  function rtHtml(v, inl) {
    var h;
    if (NPR.isRich(v)) h = NPR.sanitizeRich(v, inl);
    else if (inl) h = NPR.sanitizeRich(NPR.plain(v), true);
    else h = NPR.sanitizeRich(NPR.fmt(v || '').replace(/<p class="np-gap"[^>]*><\/p>/g, ''), false);
    return !inl && !h ? '<p><br></p>' : h;
  }
  function richFld(f, obj, pre) {
    var id = 'cmsp-f' + (++UID), v = get(obj, f.p), hp = (pre || '') + f.p, inl = f.t !== 'area';
    return '<div class="cmsp-fld cmsp-rtf"><span class="cmsp-lab" id="' + id + 'l">' + esc(f.l) + (f.req ? ' <span aria-hidden="true">*</span>' : '') + '</span><div class="cmsp-rte" data-inl="' + (inl ? 1 : 0) + '">' + rtToolbar(inl) +
      '<div class="cmsp-rta' + (inl ? ' cmsp-rta1' : '') + '" id="' + id + '" contenteditable="true" role="textbox" aria-multiline="' + (!inl) + '" aria-labelledby="' + id + 'l" data-pp="' + esc(f.p) + '" data-hp="' + esc(hp) + '" style="min-height:' + (inl ? 2.7 : Math.max(5, (f.rows || 4) * 1.55)) + 'rem">' + rtHtml(v, inl) + '</div>' +
      '<input type="hidden" data-p="' + esc(f.p) + '" data-hp="' + esc(hp) + '" value="' + esc(v == null ? '' : v) + '"></div>' + (f.hint && !/^Formatowanie:/.test(f.hint) ? '<small class="cmsp-hint">' + esc(f.hint) + '</small>' : '') + '</div>';
  }
  function rtSync(ed) {
    var wrap = ed.closest('.cmsp-rte'), hid = $('input[type=hidden]', wrap), inl = wrap.getAttribute('data-inl') === '1';
    if (!inl && [].some.call(ed.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); })) { try { D.execCommand('formatBlock', false, 'p'); } catch (e) {} }
    rtFonts(ed);
    var html = ed.innerHTML, empty = !ed.textContent.replace(/​/g, '').trim() && !/<(hr|li)\b/i.test(html);
    var val = empty ? '' : NPR.sanitizeRich(html, inl); if (inl) val = val.replace(/(<br>)+$/, '');
    if (hid.value === val) return; hid.value = val; hid.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function rtFonts(ed) {   // <font size=7> z execCommand → <span style=…>
    var pend = ed._pend || {};
    [].slice.call(ed.querySelectorAll('font[size="7"]')).forEach(function (f) {
      var sp = D.createElement('span'); sp.style.setProperty(pend.prop || 'font-size', pend.val || '14pt');
      while (f.firstChild) sp.appendChild(f.firstChild); f.replaceWith(sp);
      [].forEach.call(sp.querySelectorAll('span'), function (c) { c.style.removeProperty(pend.prop || 'font-size'); });
    });
    [].slice.call(ed.querySelectorAll('span[style*="xxx-large"],span[style*="-webkit-xxx-large"]')).forEach(function (sp) { sp.style.setProperty(pend.prop || 'font-size', pend.val || '14pt'); });
  }
  function rtStyle(ed, prop, val) {
    ed._pend = { prop: prop, val: val }; D.execCommand('styleWithCSS', false, false); D.execCommand('fontSize', false, '7'); rtFonts(ed);
  }
  function rtBlocks(ed) {
    var s = W.getSelection(); if (!s.rangeCount) return []; var r = s.getRangeAt(0);
    return [].slice.call(ed.querySelectorAll('p,h2,h3,h4,blockquote,li')).filter(function (b) { try { return r.intersectsNode(b) && !b.querySelector('p,h2,h3,h4,blockquote,li'); } catch (e) { return false; } });
  }
  function rtRun(btn) {
    var wrap = btn.closest('.cmsp-rte'), ed = $('.cmsp-rta', wrap), cmd = btn.getAttribute('data-cmd'), val = btn.value;
    function restore() { ed.focus(); if (ed._r) { var s = W.getSelection(); s.removeAllRanges(); s.addRange(ed._r); } }
    function pop(n) { $$('.cmsp-pop', wrap).forEach(function (p) { p.hidden = p.getAttribute('data-pop') !== n || !p.hidden; }); }
    if (cmd === 'color') { pop('color'); return; }
    if (cmd === 'chars') { pop('chars'); return; }
    if (cmd === 'link') { ed._r = ed._r || null; var lb = $('.cmsp-rtl', wrap); lb.hidden = false; var li = $('.cmsp-rli', wrap); var cur = W.getSelection().anchorNode; var a = cur && (cur.nodeType === 1 ? cur : cur.parentNode).closest && (cur.nodeType === 1 ? cur : cur.parentNode).closest('a'); li.value = a ? a.getAttribute('href') : ''; li.focus(); return; }
    if (cmd === 'linkno') { $('.cmsp-rtl', wrap).hidden = true; restore(); return; }
    if (cmd === 'linkok') {
      var u = $('.cmsp-rli', wrap).value.trim(); $('.cmsp-rtl', wrap).hidden = true; restore();
      if (u && !/^(https?:\/\/|\/|mailto:|tel:|#)/i.test(u)) u = /@/.test(u) ? 'mailto:' + u : 'https://' + u;
      if (u) { var sel = W.getSelection(); if (sel.isCollapsed) D.execCommand('insertHTML', false, '<a href="' + esc(u) + '">' + esc(u) + '</a>'); else D.execCommand('createLink', false, u); }
      rtSync(ed); return;
    }
    if (cmd === 'plain') {
      restore();
      if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(function (t) { restore(); D.execCommand('insertText', false, wrap.getAttribute('data-inl') === '1' ? t.replace(/\s*\n\s*/g, ' ') : t); rtSync(ed); }).catch(function () { toast('Przeglądarka nie dała dostępu do schowka — wklej skrótem Ctrl+Shift+V.'); });
      else toast('Wklej jako zwykły tekst skrótem Ctrl+Shift+V.');
      return;
    }
    restore();
    if (cmd === 'block') { D.execCommand('formatBlock', false, '<' + val + '>'); }
    else if (cmd === 'quote') { var sc = W.getSelection().anchorNode; var el = sc && (sc.nodeType === 1 ? sc : sc.parentNode); D.execCommand('formatBlock', false, el && el.closest && el.closest('blockquote') ? '<p>' : '<blockquote>'); }
    else if (cmd === 'font') { if (val) rtStyle(ed, 'font-family', NPR.FONTS[val]); btn.value = ''; }
    else if (cmd === 'size') { if (val) rtStyle(ed, 'font-size', val + 'pt'); btn.value = ''; }
    else if (cmd === 'indent' || cmd === 'outdent') {
      rtBlocks(ed).forEach(function (b) { var n = parseFloat(b.style.marginLeft) || 0; n = Math.max(0, Math.min(10, n + (cmd === 'indent' ? 2 : -2))); if (n) b.style.marginLeft = n + 'rem'; else b.style.removeProperty('margin-left'); if (!b.getAttribute('style')) b.removeAttribute('style'); });
    }
    else if (cmd === 'clear') {
      D.execCommand('removeFormat'); D.execCommand('unlink'); var rr = W.getSelection().rangeCount && W.getSelection().getRangeAt(0);
      [].slice.call(ed.querySelectorAll('span,font,u,b,i,strong,em,s,a')).forEach(function (n) { try { if (!rr || rr.intersectsNode(n)) { while (n.firstChild) n.parentNode.insertBefore(n.firstChild, n); n.remove(); } } catch (e) {} });
      rtBlocks(ed).forEach(function (b) { b.removeAttribute('style'); });
    }
    else { D.execCommand('styleWithCSS', false, false); D.execCommand(cmd, false, null); }
    rtSync(ed); ed._r = W.getSelection().rangeCount ? W.getSelection().getRangeAt(0).cloneRange() : ed._r;
  }
  (function rteEvents() {
    try { D.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {}
    var inRoot = function (e) { return root && root.contains(e.target); };
    D.addEventListener('selectionchange', function () { var s = W.getSelection(); if (!s.rangeCount) return; var n = s.anchorNode, el = n && (n.nodeType === 1 ? n : n.parentNode), ed = el && el.closest && el.closest('.cmsp-rta'); if (ed) { ed._r = s.getRangeAt(0).cloneRange(); fiUpdate(ed); } });
    D.addEventListener('mousedown', function (e) { if (!inRoot(e) || !e.target.closest) return; if (e.target.closest('.cmsp-rb,.cmsp-pop button,.cmsp-swc')) { if (!e.target.closest('.cmsp-swc')) e.preventDefault(); } });
    D.addEventListener('click', function (e) {
      if (!inRoot(e) || !e.target.closest) return;
      var b = e.target.closest('.cmsp-rb,[data-cmd="linkok"],[data-cmd="linkno"]'); if (b) { rtRun(b); return; }
      var c = e.target.closest('[data-col]'), ch = e.target.closest('[data-ch]');
      if (c || ch) { var wrap = (c || ch).closest('.cmsp-rte'), ed = $('.cmsp-rta', wrap); ed.focus(); if (ed._r) { var s = W.getSelection(); s.removeAllRanges(); s.addRange(ed._r); } if (c) rtStyle(ed, 'color', c.getAttribute('data-col')); else D.execCommand('insertText', false, ch.getAttribute('data-ch')); $$('.cmsp-pop', wrap).forEach(function (p) { p.hidden = true; }); rtSync(ed); }
    });
    D.addEventListener('change', function (e) {
      if (!inRoot(e) || !e.target.closest) return;
      var sl = e.target.closest('select.cmsp-rs'); if (sl) { rtRun(sl); return; }
      var ci = e.target.closest('[data-col-in]'); if (ci) { var wrap = ci.closest('.cmsp-rte'), ed = $('.cmsp-rta', wrap); ed.focus(); if (ed._r) { var s = W.getSelection(); s.removeAllRanges(); s.addRange(ed._r); } rtStyle(ed, 'color', ci.value); $$('.cmsp-pop', wrap).forEach(function (p) { p.hidden = true; }); rtSync(ed); }
    });
    D.addEventListener('input', function (e) { if (inRoot(e) && e.target.classList && e.target.classList.contains('cmsp-rta')) rtSync(e.target); });
    D.addEventListener('focusout', function (e) { if (inRoot(e) && e.target.classList && e.target.classList.contains('cmsp-rta')) { var ed = e.target; if (ed.getAttribute('aria-multiline') === 'false') ed.innerHTML = ed.innerHTML.replace(/<br\s*\/?>/g, ' ').trim(); } });
    D.addEventListener('keydown', function (e) {
      if (!inRoot(e) || !e.target.classList) return;
      if (e.target.classList.contains('cmsp-rta') && e.key === 'Enter' && e.target.getAttribute('aria-multiline') === 'false') e.preventDefault();
      if (e.target.classList.contains('cmsp-rli') && e.key === 'Enter') { e.preventDefault(); rtRun($('[data-cmd="linkok"]', e.target.closest('.cmsp-rte'))); }
    });
    D.addEventListener('paste', function (e) {
      if (!inRoot(e) || !e.target.classList || !e.target.classList.contains('cmsp-rta')) return;
      e.preventDefault(); var ed = e.target, inl = ed.getAttribute('aria-multiline') === 'false', cd = e.clipboardData, html = cd.getData('text/html'), txt = cd.getData('text/plain');
      if (html && !inl) D.execCommand('insertHTML', false, NPR.sanitizeRich(html.replace(/[\s\S]*<body[^>]*>|<\/body>[\s\S]*/gi, ''), false));
      else D.execCommand('insertText', false, inl ? txt.replace(/\s*\n\s*/g, ' ') : txt);
      rtSync(ed);
    });
    D.addEventListener('drop', function (e) { if (inRoot(e) && e.target.closest && e.target.closest('.cmsp-rta') && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) e.preventDefault(); });
  })();

  function fld(f, rootObj, pre) {
    var h = richOk(f, (pre || '') + f.p) ? richFld(f, rootObj, pre) : fld0(f, rootObj, pre);
    if ((f.t === 'area' || !f.t || f.t === 'text') && !f.nosty) { var hp = (pre || '') + f.p; if (hasF(hp)) h = h.replace(/<\/div>$/, styBtn(hp) + '</div>'); }
    return h;
  }
  function fld0(f, rootObj, pre) {
    var id = 'cmsp-f' + (++UID), v = get(rootObj, f.p), hp = (pre || '') + f.p, at = ' id="' + id + '" data-p="' + esc(f.p) + '" data-hp="' + esc(hp) + '"';
    var lab = '<label for="' + id + '">' + esc(f.l) + (f.req ? ' <span aria-hidden="true">*</span>' : '') + '</label>', hint = f.hint ? '<small class="cmsp-hint">' + esc(f.hint) + '</small>' : '';
    if (f.t === 'check') return '<div class="cmsp-fld cmsp-chk"><label><input type="checkbox"' + at + ' data-t="check"' + ((f.def ? v !== false : v) ? ' checked' : '') + '> ' + esc(f.l) + '</label>' + hint + '</div>';
    if (f.t === 'area') return '<div class="cmsp-fld">' + lab + '<textarea' + at + ' rows="' + (f.rows || 4) + '"' + (f.max ? ' maxlength="' + f.max + '"' : '') + '>' + esc(v == null ? '' : v) + '</textarea>' + hint + '</div>';
    if (f.t === 'sel') return '<div class="cmsp-fld">' + lab + '<select' + at + (f.num ? ' data-num="1"' : '') + '>' + optList(f).map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v == null ? '' : v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' + hint + '</div>';
    if (f.t === 'range') return '<div class="cmsp-fld">' + lab + '<div class="cmsp-rng"><input type="range" min="' + (f.min != null ? f.min : 0) + '" max="' + (f.max != null ? f.max : 80) + '" step="' + (f.step || 5) + '"' + at + ' data-num="1" data-u="' + (f.unit || '%') + '" value="' + (v || f.min || 0) + '"><output>' + (v || f.min || 0) + (f.unit || '%') + '</output></div>' + hint + '</div>';
    if (f.t === 'color') return '<div class="cmsp-fld">' + lab + '<input type="color"' + at + ' value="' + esc(/^#[0-9a-fA-F]{6}$/.test(v) ? v : '#F5F4F1') + '"></div>';
    if (f.t === 'img') {
      return '<div class="cmsp-fld cmsp-img">' + '<span class="cmsp-lab">' + esc(f.l) + (f.req ? ' <span aria-hidden="true">*</span>' : '') + '</span><div class="cmsp-imgrow"><div class="cmsp-thumb">' + (v ? '<img src="' + esc(v) + '" alt="">' : '<span>brak</span>') + '</div>' +
        '<div class="cmsp-imgb"><button type="button" class="cmsp-b2" data-upl>Wgraj z dysku</button> <button type="button" class="cmsp-b2" data-rmimg>Usuń zdjęcie</button><input type="file" accept="image/*" hidden></div></div>' +
        '<label class="cmsp-sub" for="' + id + '">lub adres URL zdjęcia</label><input type="text"' + at + ' value="' + esc(v || '') + '" placeholder="/assets/img/… lub https://…">' + focusHtml(f, rootObj, v, hp) + hint + '</div>';
    }
    if (f.t === 'bg') {
      var bg = v || {}, p = f.p + '.', t = bg.typ || 'zdjecie';
      return '<fieldset class="cmsp-bg" data-typ="' + esc(t) + '"><legend>' + esc(f.l) + '</legend>' +
        fld({ p: p + 'typ', l: 'Rodzaj tła', t: 'sel', opts: BGT, bgtyp: 1 }, rootObj, pre) +
        '<div class="cmsp-bg-img">' + fld({ p: p + 'img', l: 'Zdjęcie w tle', t: 'img' }, rootObj, pre) + fld({ p: p + 'alt', l: 'Opis zdjęcia (alt)', t: 'text' }, rootObj, pre) + '</div>' +
        '<div class="cmsp-bg-vid">' + fld({ p: p + 'wideo', l: 'Adres pliku wideo MP4 (wyciszone, z przyciskiem pauzy; na telefonie i przy wolnym łączu pokazuje się plakat)', t: 'text' }, rootObj, pre) + fld({ p: p + 'plakat', l: 'Plakat (poster) wideo', t: 'img' }, rootObj, pre) + '</div>' +
        '<div class="cmsp-bg-col">' + fld({ p: p + 'kolor', l: 'Kolor tła', t: 'color' }, rootObj, pre) + '</div>' +
        '<div class="cmsp-bg-ov">' + fld({ p: p + 'ov', l: 'Przyciemnienie tła', t: 'range' }, rootObj, pre) + '</div>' +
        fld({ p: p + 'txt', l: 'Kolor tekstu na tym tle', t: 'sel', opts: [['jasny', 'Jasny (na ciemnym tle)'], ['ciemny', 'Ciemny (na jasnym tle)']] }, rootObj, pre) + '</fieldset>';
    }
    return '<div class="cmsp-fld">' + lab + '<input type="' + (f.t || 'text') + '"' + at + ' value="' + esc(v == null ? '' : v) + '"' + (f.max ? ' maxlength="' + f.max + '"' : '') + (f.pattern ? ' pattern="' + esc(f.pattern) + '"' : '') + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + (f.datalist ? ' list="cmsp-dl-' + f.datalist + '"' : '') + '>' + hint + '</div>';
  }
  function readVal(el) {
    if (el.type === 'checkbox') return el.checked;
    if (el.getAttribute('data-num')) return Number(el.value);
    return el.value;
  }
  function afterEdit(el, scopeRoot) {
    if (el.type === 'range') { var o = el.parentNode.querySelector('output'); if (o) o.textContent = el.value + (el.getAttribute('data-u') || '%'); }
    var th = el.closest('.cmsp-img'); if (th && !/(Fx|Fy|Fit)$/.test(el.getAttribute('data-p'))) { var box = $('.cmsp-thumb', th); box.innerHTML = el.value ? '<img src="' + esc(el.value) + '" alt="">' : '<span>brak</span>'; }
    if (th && el.type === 'text' && !/(Fx|Fy|Fit)$/.test(el.getAttribute('data-p'))) { var fb = $('.cmsp-focus', th); if (fb) { fb.hidden = !el.value; var im2 = $('img', fb); im2 && (im2.src = el.value || ''); } }
    var bg = el.closest('.cmsp-bg'); if (bg && /\.typ$/.test(el.getAttribute('data-p'))) bg.setAttribute('data-typ', el.value);
    var c = el.getAttribute('data-cnt'); if (c) { var n = $('[data-cn="' + c + '"]', scopeRoot); if (n) n.textContent = el.value.length; }
  }
  /* wgrywanie zdjęcia: zmniejszenie do ok. 1600 px w przeglądarce, zapis na serwerze (KV) albo data: w trybie demonstracyjnym */
  function resize(file) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var s = Math.min(1, 1600 / Math.max(im.width, im.height)), c = D.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? res(b) : rej(new Error('Nie udało się przetworzyć zdjęcia.')); }, 'image/webp', 0.82);
      };
      im.onerror = function () { rej(new Error('Nie udało się odczytać pliku — wybierz zdjęcie JPG, PNG lub WebP.')); }; im.src = u;
    });
  }
  function upload(file) {
    return resize(file).then(function (blob) {
      if (S.demo) return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.readAsDataURL(blob); });
      return api('/api/zdjecia', { method: 'POST', headers: { 'Content-Type': blob.type || 'image/webp' }, body: blob }, 30000).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.blad || 'Nie udało się wgrać zdjęcia.'); return j.url; }); });
    });
  }
  // wspólna obsługa zdarzeń pól w kontenerze; obj() zwraca obiekt, do którego zapisujemy, onChange — reakcja
  function bindFields(box, obj, onChange, previewRef) {
    box.addEventListener('input', function (e) { var el = e.target.closest('[data-p]'); if (!el) return; set(obj(), el.getAttribute('data-p'), readVal(el)); afterEdit(el, box); onChange(el); });
    box.addEventListener('change', function (e) { var el = e.target.closest('[data-p]'); if (!el || el.type === 'text' || el.tagName === 'TEXTAREA') return; set(obj(), el.getAttribute('data-p'), readVal(el)); afterEdit(el, box); onChange(el); });
    box.addEventListener('click', function (e) {
      var up = e.target.closest('[data-upl]'), rm = e.target.closest('[data-rmimg]');
      if (up) { var f = $('input[type=file]', up.parentNode); f.value = ''; f.click(); }
      if (rm) { var inp = $('[data-p]', rm.closest('.cmsp-img')); inp.value = ''; inp.dispatchEvent(new Event('input', { bubbles: true })); }
    });
    var drag = null;
    function pick(ev) {
      var fb = drag; if (!fb) return; var r = fb.getBoundingClientRect(), x = Math.round(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * 100), y = Math.round(Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height)) * 100), w = fb.parentNode;
      var dot = $('.cmsp-fdot', fb); dot.style.left = x + '%'; dot.style.top = y + '%';
      [['Fx', x], ['Fy', y]].forEach(function (z) { var h = $('[data-p$="' + z[0] + '"]', w); h.value = z[1]; h.dispatchEvent(new Event('input', { bubbles: true })); });
    }
    box.addEventListener('pointerdown', function (e) { var fb = e.target.closest('[data-fbox]'); if (!fb) return; e.preventDefault(); drag = fb; pick(e); try { fb.setPointerCapture(e.pointerId); } catch (x) {} });
    box.addEventListener('pointermove', function (e) { if (drag) pick(e); });
    box.addEventListener('pointerup', function () { drag = null; }); box.addEventListener('pointercancel', function () { drag = null; });
    box.addEventListener('change', function (e) {
      if (e.target.type !== 'file') return; var f = e.target.files[0]; if (!f) return; var inp = $('[data-p]', e.target.closest('.cmsp-img')), th = $('.cmsp-thumb', e.target.closest('.cmsp-img'));
      th.innerHTML = '<span>Wgrywanie…</span>';
      upload(f).then(function (url) {
        inp.value = url; inp.dispatchEvent(new Event('input', { bubbles: true }));
        var wrap = e.target.closest('.cmsp-img'), sel = $('select[data-p$="Fit"]', wrap);
        if (sel) { sel.value = 'contain'; sel.dispatchEvent(new Event('change', { bubbles: true })); }   // nowe zdjęcie: domyślnie w całości, bez przycinania
        ['Fx', 'Fy'].forEach(function (k) { var h = $('[data-p$="' + k + '"]', wrap); if (h) { h.value = 50; h.dispatchEvent(new Event('input', { bubbles: true })); } }); var dt = $('.cmsp-fdot', wrap); if (dt) { dt.style.left = '50%'; dt.style.top = '50%'; }
        toast('Zdjęcie wgrane. Ustaw punkt centralny albo zostaw dopasowanie „w całości”.'); }).catch(function (er) { th.innerHTML = '<span>błąd</span>'; toast(er.message || 'Nie udało się wgrać zdjęcia.'); });
    });
    var hl = function (e) {
      var el = e.target.closest && e.target.closest('[data-hp]'), pv = previewRef(); if (!el || !pv) return;
      var foc = e.type === 'focusin', ok = pv.hl(el.getAttribute('data-hp'), foc);
      if (!ok && foc) { var b = el.closest('.cmsp-blk'); b && pv.goto(b.getAttribute('data-sec')); }
    };
    box.addEventListener('focusin', hl); box.addEventListener('mouseover', hl);
  }

  /* ---------- listy (kolekcje) ---------- */
  var BADGE = { aktywna: ['Aktywna', 'g'], zaplanowana: ['Zaplanowana', 'y'], zakonczona: ['Zakończona', 'x'], wstrzymana: ['Wstrzymana', 'x'] };
  function titleOf(L, it) { return it[L.title] || '(bez tytułu)'; }
  function sumOf(L, it) {
    if (L.status) { return [it.od ? 'od ' + NPR.fmtDate(it.od) : '', it['do'] ? 'do ' + NPR.fmtDate(it['do']) : 'bez końca'].filter(Boolean).join(' ') ; }
    return (L.sumf || []).map(function (k) { return NPR.clean(it[k]) ? it[k] : ''; }).filter(Boolean).join(' · ');
  }
  function listHtml(L) {
    var arr = get(S.st, L.p) || [], f = S.filt[L.p] || 'all';
    var cnt = { all: arr.length, aktywna: 0, zaplanowana: 0, zakonczona: 0, wstrzymana: 0 };
    if (L.status) arr.forEach(function (it) { cnt[NPR.status(it)]++; });
    var h = '<div class="cmsp-list" data-lp="' + esc(L.p) + '"><div class="cmsp-lh"><h3>' + esc(L.l) + ' <span class="cmsp-n">' + arr.length + '</span>' + (L.status && cnt.aktywna ? ' <span class="cmsp-n cmsp-ng">' + cnt.aktywna + ' aktywne</span>' : '') + '</h3><button type="button" class="cmsp-b" data-a="add">' + esc(L.add) + '</button></div>';
    if (L.filters) h += '<div class="cmsp-flt" role="group" aria-label="Filtr">' + [['all', 'Wszystkie'], ['aktywna', 'Aktywne'], ['zaplanowana', 'Zaplanowane'], ['zakonczona', 'Zakończone'], ['wstrzymana', 'Wstrzymane']].map(function (x) { return '<button type="button" class="cmsp-chip" aria-pressed="' + (f === x[0]) + '" data-flt="' + x[0] + '">' + x[1] + ' (' + cnt[x[0]] + ')</button>'; }).join('') + '</div>';
    var rows = arr.map(function (it, i) {
      var st = L.status ? NPR.status(it) : '', hid = L.hide && it[L.hide] === false;
      if (f !== 'all' && st !== f) return '';
      var th = L.thumb && it[L.thumb] ? '<img src="' + esc(it[L.thumb]) + '" alt="">' : '<span>' + (i + 1) + '</span>';
      return '<li class="cmsp-row' + (hid ? ' cmsp-off' : '') + '" data-i="' + i + '"><span class="cmsp-ord"><button type="button" data-a="up" aria-label="Przesuń w górę"' + (i === 0 ? ' disabled' : '') + '>▲</button><button type="button" data-a="down" aria-label="Przesuń w dół"' + (i === arr.length - 1 ? ' disabled' : '') + '>▼</button></span>' +
        '<span class="cmsp-th">' + th + '</span><span class="cmsp-rt"><strong>' + esc(NPR.clean(titleOf(L, it)).slice(0, 90) || titleOf(L, it)) + '</strong><small>' + esc(sumOf(L, it)) + '</small></span>' +
        (L.status ? '<span class="cmsp-bd cmsp-' + BADGE[st][1] + '">' + BADGE[st][0] + '</span>' : '') + (hid ? '<span class="cmsp-bd cmsp-x">Ukryta</span>' : '') +
        '<span class="cmsp-ra">' + (L.hide ? '<button type="button" class="cmsp-b2" data-a="hide">' + (hid ? 'Pokaż' : 'Ukryj') + '</button>' : '') + '<button type="button" class="cmsp-b2" data-a="dup">Duplikuj</button><button type="button" class="cmsp-b2" data-a="edit">Edytuj</button><button type="button" class="cmsp-b2 cmsp-danger" data-a="del">Usuń</button></span></li>';
    }).join('');
    h += rows ? '<ul class="cmsp-rows">' + rows + '</ul>' : '<p class="cmsp-empty">Brak pozycji. Kliknij „' + esc(L.add) + '”.</p>';
    return h + '</div>';
  }
  function refreshList(L) { var c = $('[data-lp="' + L.p + '"]', main); if (c) c.outerHTML = listHtml(L); refreshNavCounts(); }
  function confirmBtn(btn, fn) {
    if (btn.getAttribute('data-c')) { clearTimeout(btn._t); fn(); return; }
    var old = btn.textContent; btn.setAttribute('data-c', '1'); btn.textContent = 'Na pewno?';
    btn._t = setTimeout(function () { btn.removeAttribute('data-c'); btn.textContent = old; }, 3500);
  }
  function listClick(e) {
    var box = e.target.closest('[data-lp]'); if (!box) return;
    var L = S.lists[box.getAttribute('data-lp')], arr = get(S.st, L.p), a = e.target.closest('[data-a]'), fl = e.target.closest('[data-flt]');
    if (fl) { S.filt[L.p] = fl.getAttribute('data-flt'); return refreshList(L); }
    if (!a) return; var act = a.getAttribute('data-a'), row = a.closest('.cmsp-row'), i = row ? Number(row.getAttribute('data-i')) : -1;
    if (act === 'add') return openModal(L, -1);
    if (act === 'edit') return openModal(L, i);
    if (act === 'up' || act === 'down') { var j = act === 'up' ? i - 1 : i + 1; if (j < 0 || j >= arr.length) return; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; touched(); return refreshList(L); }
    if (act === 'hide') { arr[i][L.hide] = arr[i][L.hide] === false; touched(); return refreshList(L); }
    if (act === 'dup') { var c = clone(arr[i]); if (L.title && c[L.title]) c[L.title] += ' (kopia)'; if (c.id) c.id = ''; if (L.before) L.before(c, arr); arr.splice(i + 1, 0, c); touched(); toast('Zduplikowano.'); return refreshList(L); }
    if (act === 'del') return confirmBtn(a, function () { arr.splice(i, 1); touched(); toast('Usunięto.'); refreshList(L); });
  }

  /* ---------- panel boczny edycji elementu listy (podgląd po lewej pokazuje zmiany na żywo) ---------- */
  function openModal(L, i) {
    closeModals();
    var arr = get(S.st, L.p), edit = i >= 0, orig = edit ? clone(arr[i]) : null, draft = edit ? clone(arr[i]) : L.make();
    var idx = edit ? i : (L.newTop ? 0 : arr.length), pre = L.p + '.' + idx + '.';
    var d = D.createElement('dialog'); d.className = 'cmsp-mdl'; d.setAttribute('aria-labelledby', 'cmsp-mt');
    d.innerHTML = '<form class="cmsp-mf" novalidate><h2 id="cmsp-mt">' + (edit ? 'Edytuj: ' : 'Dodaj: ') + esc(L.name) + '</h2>' + L.fields.map(function (f) { return fld(f, draft, pre); }).join('') +
      '<p class="cmsp-merr" role="alert"></p><div class="cmsp-mb"><button type="submit" class="cmsp-b">' + (edit ? 'Zapisz zmiany' : 'Dodaj') + '</button><button type="button" class="cmsp-b2" data-cancel>Anuluj</button>' + (edit ? '<button type="button" class="cmsp-b2 cmsp-danger" data-del>Usuń</button>' : '') + '</div></form>';
    root.appendChild(d); d.show(); root.classList.add('cmsp-drawer');
    $$('[data-hp]', d).forEach(function (el) { el.setAttribute('data-hp', pre + (el.getAttribute('data-p') || el.getAttribute('data-pp'))); });
    function getSt() { var t = clone(S.st), a = get(t, L.p); if (edit) a[i] = draft; else if (L.newTop) a.unshift(draft); else a.push(draft); return t; }
    S.draft = null;
    var isPost = L.p === 'strony.blog.wpisy';
    function sync() { S.draft = getSt(); S.pvOver = isPost ? { key: 'blog-post', post: draft, postPath: pre } : null; S.pv && S.pv.update(); }
    sync();
    if (S.pv) { if (isPost) S.pv.reload(); setTimeout(function () { var f = L.fields.filter(function (x) { return x.t === 'img'; })[0]; S.pv && S.pv.hl(pre + (f ? f.p : ''), true); }, 250); }
    var upd = function () { clearTimeout(upd._t); upd._t = setTimeout(sync, 90); };
    bindFields(d, function () { return draft; }, upd, function () { return S.pv; });
    var form = $('form', d), er = $('.cmsp-merr', d);
    function close() { clearTimeout(upd._t); S.draft = null; var had = S.pvOver; S.pvOver = null; root.classList.remove('cmsp-drawer'); d._close = null; d.close(); d.remove(); if (S.pv) { had ? S.pv.reload() : S.pv.update(); } }
    d._close = close;
    d.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); close(); } });
    $('[data-cancel]', d).addEventListener('click', close);
    var del = $('[data-del]', d); if (del) del.addEventListener('click', function () { confirmBtn(del, function () { arr.splice(i, 1); touched(); close(); toast('Usunięto.'); render(S.page); }); });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var miss = L.fields.filter(function (f) { return f.req && !String(get(draft, f.p) || '').trim(); })[0];
      if (miss) { er.textContent = 'Uzupełnij pole: ' + miss.l.replace(/\s*—.*$/, '') + '.'; var inp = $('[data-p="' + miss.p + '"]', d); inp && inp.focus(); return; }
      if (draft.od && draft['do'] && draft['do'] < draft.od) { er.textContent = 'Data końca nie może być wcześniejsza niż data startu.'; return; }
      if (L.before) L.before(draft, arr);
      if (edit) arr[i] = draft; else if (L.newTop) arr.unshift(draft); else arr.push(draft);
      if (L.after) L.after(S.st, orig, draft);
      S.dirty = true; close(); save().then(function () { toast(edit ? 'Zapisano zmiany.' : 'Dodano. Zmiana jest już na stronie.'); }).catch(function () {}); render(S.page);
    });
    var first = $('input:not([type=file]):not([type=hidden]),textarea,select', form); first && first.focus();
  }

  /* ---------- nawigacja i strony panelu ---------- */
  function count(id) {
    var st = S.st, pfn = 0; NPR.pfAll(st).forEach(function (k) { pfn += (st.strony[k].zdjecia || []).length; });
    if (NPR.isPf(id) && st.strony[id]) return (st.strony[id].zdjecia || []).length;
    var n = { blog: NPR.aktywneWpisy(st).length, cennik: (st.pakiety || []).length, portfolio: pfn, opinie: NPR.opinieWidoczne(st).length, faq: (st.strony.regulamin.faq.pytania || []).length, home: (st.strony.home.slider.zdjecia || []).length }[id];
    return n == null ? '' : n;
  }
  S.navClosed = S.navClosed || null;
  function navItems(g) { return g.g === 'Portfolio' ? g.items.concat(NPR.pfAll(S.st).map(function (k) { return [k, S.st.strony[k].menu + (S.st.strony[k].on === false ? ' (ukryta)' : '')]; })) : g.items; }
  function navHtml() {
    if (!S.navClosed) { S.navClosed = {}; SC.nav.forEach(function (g) { if (g.fold) S.navClosed[g.g] = 1; }); }
    return SC.nav.map(function (g, gi) {
      var items = navItems(g), has = items.some(function (it) { return it[0] === S.page; });
      if (has) delete S.navClosed[g.g];
      var closed = !!S.navClosed[g.g], tot = '';
      return '<div class="cmsp-ng' + (closed ? ' cmsp-ngc' : '') + '"><h2><button type="button" class="cmsp-nh" data-ng="' + gi + '" aria-expanded="' + (closed ? 'false' : 'true') + '"><span>' + esc(g.g) + '</span><i aria-hidden="true">' + (closed ? '+' : '–') + '</i></button></h2><div class="cmsp-nl"' + (closed ? ' hidden' : '') + '>' + items.map(function (it) {
        var n = count(it[0]);
        return '<button type="button" data-go="' + it[0] + '"' + (S.page === it[0] ? ' aria-current="page"' : '') + '>' + esc(it[1]) + (n !== '' ? ' <span class="cmsp-n' + (it[0] === 'blog' && n ? ' cmsp-ng2' : '') + '">' + n + '</span>' : '') + '</button>';
      }).join('') + '</div></div>';
    }).join('');
  }
  function refreshNavCounts() { var n = $('.cmsp-nav', root); if (n) n.innerHTML = navHtml(); }
  function pageHead(id, t, d, pk, sec) {
    return '<div class="cmsp-ph"><div><h1 id="cmsp-h1" tabindex="-1">' + esc(t) + '</h1><p>' + esc(d || '') + '</p></div>' + (pk ? '<button type="button" class="cmsp-b2" data-act="show" data-pg="' + pk + '" data-sec="' + (sec || '') + '">Zobacz na stronie</button>' : '') + '</div>';
  }
  function secLabel(b) { return b.t; }
  function renderSchemaPage(id) {
    var pg = PG(id), h = pageHead(id, pg.t, pg.d) + '<datalist id="cmsp-dl-kat"></datalist>';
    pg.blocks.forEach(function (b, bi) {
      h += '<section class="cmsp-blk" data-bi="' + bi + '" data-sec="' + (b.sec || '') + '"><div class="cmsp-bh"><h2>' + esc(b.t) + '</h2>' + (pg.page ? '<button type="button" class="cmsp-b2" data-act="goto" data-sec="' + (b.sec || '') + '">Pokaż w podglądzie</button>' : '') + '</div>' +
        (b.note ? '<p class="cmsp-note">' + esc(b.note) + '</p>' : '') + '<div class="cmsp-fields" data-bi="' + bi + '">' + (b.fields || []).map(function (f) { return fld(f, S.st); }).join('') + '</div>' + (b.custom ? CUSTOM[b.custom]() : '');
      (b.lists || []).forEach(function (L) { S.lists[L.p] = L; h += listHtml(L); });
      h += '</section>';
    });
    return h;
  }
  function setBig(on) {
    root.classList.toggle('cmsp-pv-big', !!on);
    var b = $('[data-big]', root); if (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? 'Zamknij' : 'Powiększ'; }
    setTimeout(function () { S.pv && S.pv.refit(); }, 30); setTimeout(function () { S.pv && S.pv.refit(); }, 200);
  }
  S.pvSmall = function () { if (root && root.classList.contains('cmsp-pv-big')) setBig(false); };
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root && root.classList.contains('cmsp-pv-big')) { e.stopPropagation(); setBig(false); } }, true);
  function mountPreview(box, pk) {
    var bar = $('.cmsp-pvbar', box.parentNode);
    S.pv = new Preview(box, pk, function () { return S.draft || S.st; }); S.previews = [S.pv];
    bar.addEventListener('click', function (e) {
      var pm = e.target.closest('[data-pm]'), bg = e.target.closest('[data-big]');
      if (bg) { setBig(!root.classList.contains('cmsp-pv-big')); return; }
      if (pm) { $$('[data-pm]', bar).forEach(function (x) { x.setAttribute('aria-pressed', x === pm ? 'true' : 'false'); }); S.pv.setMode(pm.getAttribute('data-pm')); return; }
      var b = e.target.closest('[data-vw]'); if (!b) return;
      $$('[data-vw]', bar).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      S.pv.setMobile(b.getAttribute('data-vw') === 'm');
    });
  }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }
  function render(id) {
    killPreviews(); S.page = id; S.lists = {}; S.fpaths = null;
    var fn = CUSTOM_PAGES[id], pg = PG(id), split = !fn && pg && pg.page;
    S.draft = null; S.pvOver = null; closeModals();
    main.className = 'cmsp-main' + (split ? ' cmsp-split' : '');
    var slot = $('#cmsp-pvslot', root);
    main.innerHTML = '<div class="cmsp-edcol">' + (fn ? fn() : (pg ? renderSchemaPage(id) : '<p class="cmsp-empty">Nie ma takiej strony.</p>')) + '</div>';
    root.classList.remove('cmsp-pv-big');
    if (split) {
      slot.hidden = false;
      slot.innerHTML = '<div class="cmsp-pvbar" role="toolbar" aria-label="Widok podglądu"><strong>Podgląd na żywo</strong><button type="button" class="cmsp-b2" data-big aria-pressed="false" title="Powiększ podgląd (Esc zamyka)">Powiększ</button><span class="cmsp-hint">Kliknij element na podglądzie, aby go edytować</span><span class="cmsp-seg"><button type="button" class="cmsp-b2" data-vw="d" aria-pressed="true">Komputer</button><button type="button" class="cmsp-b2" data-vw="m" aria-pressed="false">Telefon</button></span><span class="cmsp-seg"><button type="button" class="cmsp-b2" data-pm="page" aria-pressed="' + ((S.pvMode || 'page') === 'page') + '" title="Cała strona w oknie">Cała</button><button type="button" class="cmsp-b2" data-pm="width" aria-pressed="' + (S.pvMode === 'width') + '" title="Dopasuj do szerokości okna">Do szerokości</button></span></div><div class="cmsp-pvbox"></div>';
    } else { slot.hidden = true; slot.innerHTML = ''; }
    refreshNavCounts();
    if (split) mountPreview($('.cmsp-pvbox', slot), pg.page);
    if (CUSTOM_PAGES_AFTER[id]) CUSTOM_PAGES_AFTER[id]();
    var ec = $('.cmsp-edcol', main); ec && (ec.scrollTop = 0); var h1 = $('#cmsp-h1', main); h1 && h1.focus({ preventScroll: true });
  }

  /* ---------- strony własne ---------- */
  var CUSTOM = {
    pikselInfo: function () {
      var px = NPR.pixelId(S.st);
      return '<div class="cmsp-card"><p><strong>Stan:</strong> ' + (px ? '<span class="cmsp-bd cmsp-g">Aktywny — ID ' + esc(px) + '</span>' : '<span class="cmsp-bd cmsp-x">Wyłączony (brak poprawnego ID)</span>') + '</p>' +
        '<h3>Jak to działa</h3><ul><li>Piksel ładuje się <strong>dopiero po kliknięciu „Akceptuję”</strong> w banerze cookies. Przycisk „Odrzuć” jest równie widoczny, a odmowa nie blokuje strony.</li>' +
        '<li>Odwiedzający może zmienić decyzję przyciskiem „Ustawienia cookies” w stopce (wycofanie zgody usuwa ciasteczka _fbp i _fbc).</li>' +
        '<li>Zdarzenia: <strong>PageView</strong> (każda podstrona), <strong>ViewContent</strong> (Oferta, Cennik), <strong>Contact</strong> (kliknięcie telefonu lub e-maila), <strong>Lead</strong> (wysłanie formularza — bez treści wiadomości i danych osobowych).</li>' +
        '<li>Polityka prywatności uzupełnia się sama o informację o Meta, wspólnym administrowaniu i transferze do USA.</li></ul>' +
        '<h3>Test po wdrożeniu</h3><ol><li>Wpisz ID, poczekaj na „Zapisano”, otwórz stronę w oknie incognito i kliknij „Akceptuję”.</li><li>W Meta Events Manager → Test Events wpisz adres strony — pojawi się PageView.</li><li>Wyślij testowe zapytanie z formularza — pojawi się Lead.</li></ol></div>';
    }
  };
  var CUSTOM_PAGES = {}, CUSTOM_PAGES_AFTER = {};

  /* ---------- kategorie portfolio: dodawanie, usuwanie, kolejność, widoczność ---------- */
  function katList() { if (!S.st.portfolioKat) S.st.portfolioKat = NPR.pfAll(S.st); S.st.portfolioKat = NPR.pfAll(S.st); return S.st.portfolioKat; }
  CUSTOM.pfAkcje = function () {
    var k = S.page, u = NPR.pfPage(k, S.st).url;
    return '<p class="cmsp-note">Adres tej kategorii: <strong>' + esc(u) + '</strong> (powstaje z pierwszej nazwy i nie zmienia się po jej edycji).</p><div class="cmsp-inl"><button type="button" class="cmsp-b2 cmsp-danger" data-act="katdel" data-k="' + esc(k) + '">Usuń tę kategorię</button><button type="button" class="cmsp-b2" data-go="kategorie">Wszystkie kategorie</button></div>';
  };
  function katAdd(name) {
    var base = SC.slug(name), key = 'pf-' + base, n = 2, L = katList();
    while (L.indexOf(key) >= 0) key = 'pf-' + base + '-' + (n++);
    S.st.strony[key] = { menu: name, h1: name, seo: { title: name + ' — sesja zdjęciowa | ' + S.st.firma.nazwa, desc: '' }, zdjecia: [], tekst: '', on: true };
    L.push(key); touched(); return key;
  }
  function katDel(key) {
    var L = katList(), i = L.indexOf(key); if (i < 0) return;
    L.splice(i, 1); if (NPR.PF.indexOf(key) < 0) delete S.st.strony[key]; touched();
  }
  CUSTOM_PAGES.kategorie = function () {
    var L = katList(), h = pageHead('kategorie', 'Kategorie portfolio', 'Każda kategoria ma własną stronę z galerią i tekstem SEO, pozycję w menu po lewej i kafelek na stronie Portfolio.');
    h += '<section class="cmsp-blk"><h2>Dodaj kategorię</h2><div class="cmsp-fld"><label for="kat-n">Nazwa nowej kategorii</label><input id="kat-n" type="text" maxlength="40" placeholder="np. Sesje noworodkowe"></div><div class="cmsp-inl"><button type="button" class="cmsp-b" data-act="katadd">+ Dodaj kategorię</button></div><p class="cmsp-merr" id="kat-e" role="alert"></p></section>';
    h += '<section class="cmsp-blk"><h2>Kategorie <span class="cmsp-n">' + L.length + '</span></h2><ul class="cmsp-list">' + L.map(function (k, i) {
      var c = S.st.strony[k], on = c.on !== false;
      return '<li class="cmsp-row" data-k="' + esc(k) + '"><div class="cmsp-rt"><strong>' + esc(c.menu) + '</strong>' + (on ? '' : ' <span class="cmsp-bd cmsp-x">ukryta</span>') + '<br><small>' + esc(NPR.pfPage(k, S.st).url) + ' · zdjęć: ' + (c.zdjecia || []).length + '</small></div><div class="cmsp-ra">' +
        '<button type="button" class="cmsp-b2" data-act="katup" aria-label="Przesuń w górę"' + (i === 0 ? ' disabled' : '') + '>▲</button><button type="button" class="cmsp-b2" data-act="katdown" aria-label="Przesuń w dół"' + (i === L.length - 1 ? ' disabled' : '') + '>▼</button>' +
        '<button type="button" class="cmsp-b2" data-go="' + esc(k) + '">Edytuj</button><button type="button" class="cmsp-b2" data-act="katon">' + (on ? 'Ukryj' : 'Pokaż') + '</button><button type="button" class="cmsp-b2 cmsp-danger" data-act="katdel">Usuń</button></div></li>';
    }).join('') + '</ul></section>';
    return h;
  };
  CUSTOM_PAGES.pulpit = function () {
    var st = S.st, now = NPR.today(), wp = st.strony.blog.wpisy || [], akt = NPR.aktywneWpisy(st).length, zap = wp.filter(function (w) { return NPR.status(w) === 'zaplanowana'; });
    var px = NPR.pixelId(st), pfn = 0; NPR.pfAll(st).forEach(function (k) { pfn += (st.strony[k].zdjecia || []).length; });
    var tile = function (go, n, l, s2) { return '<button type="button" class="cmsp-tile" data-go="' + go + '"><strong>' + n + '</strong><span>' + l + '</span>' + (s2 ? '<small>' + s2 + '</small>' : '') + '</button>'; };
    var warn = S.startowe ? '<div class="cmsp-warn" role="alert"><strong>Używasz hasła startowego.</strong> Zmień je na własne — zajmie to minutę, a nic nie trzeba ustawiać w Cloudflare ani na GitHubie. <button type="button" class="cmsp-b" data-go="haslo">Zmień hasło</button></div>' : '';
    var h = warn + '<div class="cmsp-ph"><div><h1 id="cmsp-h1" tabindex="-1">Dzień dobry!</h1><p>Co chcesz dziś zmienić na stronie?</p></div></div><div class="cmsp-quick"><button type="button" class="cmsp-b" data-q="blog">+ Wpis na blogu</button><button type="button" class="cmsp-b2" data-go="portfolio">Portfolio</button><button type="button" class="cmsp-b2" data-go="cennik">Cennik</button><button type="button" class="cmsp-b2" data-go="regulamin">Regulamin</button></div>' +
      '<div class="cmsp-tiles">' + tile('blog', akt, 'wpisy na blogu', zap.length ? '+ ' + zap.length + ' zaplanowane' : '') + tile('cennik', (st.pakiety || []).length, 'pakiety w cenniku') + tile('portfolio', pfn, 'zdjęcia w portfolio', '5 kategorii') + tile('opinie', NPR.opinieWidoczne(st).length, 'opinie klientów') + tile('faq', (st.strony.regulamin.faq.pytania || []).length, 'pytań w FAQ') + tile('piksel', px ? 'włączony' : 'wyłączony', 'Piksel Facebooka', px ? 'ID ' + px : 'wpisz ID w ustawieniach') + '</div>';
    h += '<section class="cmsp-blk"><h2>Zaplanowane wpisy</h2>' + (zap.length ? '<ul class="cmsp-ev">' + zap.sort(function (a, b) { return a.od < b.od ? -1 : 1; }).map(function (w) { return '<li><strong>' + esc(NPR.fmtDate(w.od)) + '</strong> — pojawi się na blogu: ' + esc(w.tytul) + '</li>'; }).join('') + '</ul>' : '<p class="cmsp-empty">Brak zaplanowanych wpisów. Ustaw datę „Opublikuj od” w przyszłości, a wpis pojawi się sam.</p>') + '</section>';
    return h;
  };
  CUSTOM_PAGES.sekcje = function () {
    var h = pageHead('sekcje', 'Sekcje strony i menu', 'Włączaj i wyłączaj pozycje menu po lewej oraz zmieniaj ich kolejność i nazwy. Strona główna jest zawsze włączona. Wyłączenie Portfolio ukrywa też jego pięć kategorii.', 'home', '') + '<ul class="cmsp-rows" id="cmsp-menu">';
    S.st.menu = NPR.menuAll(S.st);
    S.st.menu.forEach(function (m, i) {
      var vis = NPR.pageVisible(S.st, m.k), auto = m.on !== false && !vis;
      h += '<li class="cmsp-row' + (m.on === false ? ' cmsp-off' : '') + '" data-i="' + i + '"><span class="cmsp-ord"><button type="button" data-a="up" aria-label="Przesuń w górę"' + (i === 0 ? ' disabled' : '') + '>▲</button><button type="button" data-a="down" aria-label="Przesuń w dół"' + (i === S.st.menu.length - 1 ? ' disabled' : '') + '>▼</button></span>' +
        '<span class="cmsp-rt"><label class="cmsp-sub" for="cmsp-mn' + i + '">Nazwa w menu</label><input id="cmsp-mn' + i + '" type="text" value="' + esc(m.e) + '" data-mn="' + i + '"><small>' + NPR.pageByKey(m.k).url + (auto ? ' — chowa się automatycznie, dopóki nie ma treści' : '') + '</small></span>' +
        '<label class="cmsp-sw"><input type="checkbox" data-on="' + i + '"' + (m.on !== false ? ' checked' : '') + (m.k === 'home' ? ' disabled' : '') + '> ' + (m.on !== false ? 'Widoczna' : 'Ukryta') + '</label><button type="button" class="cmsp-b2" data-go="' + (SC.pages[m.k] ? m.k : 'pulpit') + '">Edytuj tę sekcję</button></li>';
    });
    return h + '</ul>';
  };
  CUSTOM_PAGES_AFTER.sekcje = function () {
    var ul = $('#cmsp-menu', main);
    ul.addEventListener('click', function (e) { var a = e.target.closest('[data-a]'); if (!a) return; var i = Number(a.closest('.cmsp-row').getAttribute('data-i')), j = a.getAttribute('data-a') === 'up' ? i - 1 : i + 1, m = S.st.menu; if (j < 0 || j >= m.length) return; var t = m[i]; m[i] = m[j]; m[j] = t; touched(); render('sekcje'); });
    ul.addEventListener('input', function (e) { if (e.target.hasAttribute('data-mn')) { S.st.menu[e.target.getAttribute('data-mn')].e = e.target.value; touched(); } });
    ul.addEventListener('change', function (e) { if (e.target.hasAttribute('data-on')) { S.st.menu[e.target.getAttribute('data-on')].on = e.target.checked; touched(); render('sekcje'); } });
  };
  CUSTOM_PAGES.seo = function () {
    var h = pageHead('seo', 'SEO — tytuły i opisy stron', 'Tytuł do ok. 60 znaków, opis 140–160 znaków. Zmiana aktualizuje też dane dla Google i podgląd w wynikach wyszukiwania.', '', '');
    NPR.PAGES.filter(function (p) { return !NPR.isPf(p.k); }).concat(NPR.pfAll(S.st).map(function (k) { return NPR.pfPage(k, S.st); })).forEach(function (p) {
      var s = S.st.strony[p.k].seo || (S.st.strony[p.k].seo = { title: '', desc: '' }), id = p.k;
      h += '<section class="cmsp-blk"><h2>' + esc(p.crumb) + ' <small>' + esc(p.url) + '</small></h2><div class="cmsp-fld"><label for="seo-t-' + id + '">Tytuł strony (title) <span class="cmsp-cnt"><b data-cn="t' + id + '">' + s.title.length + '</b>/60</span></label><input id="seo-t-' + id + '" type="text" data-p="strony.' + p.k + '.seo.title" data-cnt="t' + id + '" value="' + esc(s.title) + '"></div>' +
        '<div class="cmsp-fld"><label for="seo-d-' + id + '">Opis (meta description) <span class="cmsp-cnt"><b data-cn="d' + id + '">' + s.desc.length + '</b> (zalecane 140–160)</span></label><textarea id="seo-d-' + id + '" rows="3" data-p="strony.' + p.k + '.seo.desc" data-cnt="d' + id + '">' + esc(s.desc) + '</textarea></div></section>';
    });
    return h;
  };
  CUSTOM_PAGES.jezyki = function () {
    var h = pageHead('jezyki', 'Wersje językowe', 'Polski jest zawsze włączony. Wyłączona wersja znika ze strony (przełącznik języka, menu, hreflang, sitemap), ale jej treści zostają w panelu.', '', '') + '<ul class="cmsp-rows" id="cmsp-lang">';
    S.st.jezyki.forEach(function (j, i) {
      h += '<li class="cmsp-row"><span class="cmsp-rt"><strong>' + esc(j.nazwa) + '</strong> <small>(' + esc(j.kod) + ')</small></span>' + (j.kod === 'pl' ? '<span class="cmsp-bd cmsp-g">Zawsze włączony</span>' : '<label class="cmsp-sw"><input type="checkbox" data-lg="' + i + '"' + (j.on ? ' checked' : '') + '> ' + (j.on ? 'Włączona' : 'Wyłączona') + '</label><button type="button" class="cmsp-b2 cmsp-danger" data-lgdel="' + i + '">Usuń</button>') + '</li>';
    });
    return h + '</ul><div class="cmsp-card"><h3>Dodaj język</h3><div class="cmsp-inl"><div class="cmsp-fld"><label for="lg-k">Kod (np. en)</label><input id="lg-k" maxlength="5"></div><div class="cmsp-fld"><label for="lg-n">Nazwa (np. English)</label><input id="lg-n"></div><button type="button" class="cmsp-b" data-lgadd>+ Dodaj język</button></div><p class="cmsp-note">Dodany język jest wyłączony. Przełącznik języka pojawia się dopiero, gdy włączone są co najmniej dwa języki, a treści w nowym języku muszą zostać przetłumaczone (osobny krok).</p></div>';
  };
  CUSTOM_PAGES_AFTER.jezyki = function () {
    main.addEventListener('change', langH = function (e) { if (e.target.hasAttribute('data-lg')) { S.st.jezyki[e.target.getAttribute('data-lg')].on = e.target.checked; touched(); render('jezyki'); } });
    main.onclick = function (e) {
      if (e.target.hasAttribute('data-lgdel')) { S.st.jezyki.splice(Number(e.target.getAttribute('data-lgdel')), 1); touched(); render('jezyki'); }
      if (e.target.hasAttribute('data-lgadd')) { var k = $('#lg-k').value.trim().toLowerCase(), n = $('#lg-n').value.trim(); if (!/^[a-z]{2,5}$/.test(k) || !n) return toast('Podaj kod (2–5 liter) i nazwę języka.'); if (S.st.jezyki.some(function (j) { return j.kod === k; })) return toast('Taki język już jest.'); S.st.jezyki.push({ kod: k, nazwa: n, on: false }); touched(); render('jezyki'); }
    };
  };
  var langH;
  CUSTOM_PAGES.haslo = function () {
    return pageHead('haslo', 'Zmiana hasła do panelu', 'Nowe hasło obowiązuje od razu; pozostałe zalogowane przeglądarki zostaną wylogowane. Hasło przechowywane jest wyłącznie jako hash na serwerze.', '', '') +
      (S.demo ? '<p class="cmsp-note">W trybie demonstracyjnym zmiana hasła jest niedostępna.</p>' : '') +
      '<form class="cmsp-card cmsp-pw" id="cmsp-pw" novalidate><div class="cmsp-fld"><label for="pw0">Obecne hasło</label><input id="pw0" type="password" autocomplete="current-password"></div><div class="cmsp-fld"><label for="pw1">Nowe hasło (min. 8 znaków)</label><input id="pw1" type="password" autocomplete="new-password"><div class="cmsp-meter" aria-hidden="true"><i></i></div><small id="pw-s" class="cmsp-hint">Siła hasła: —</small></div><div class="cmsp-fld"><label for="pw2">Powtórz nowe hasło</label><input id="pw2" type="password" autocomplete="new-password"></div><p class="cmsp-merr" role="alert" id="pw-e"></p><button type="submit" class="cmsp-b"' + (S.demo ? ' disabled' : '') + '>Zmień hasło</button></form>';
  };
  CUSTOM_PAGES_AFTER.haslo = function () {
    var f = $('#cmsp-pw'), p1 = $('#pw1'), er = $('#pw-e');
    p1.addEventListener('input', function () {
      var v = p1.value, sc = (v.length >= 10) + (v.length >= 14) + (/[a-z]/.test(v) && /[A-Z]/.test(v)) + /\d/.test(v) + /[^\w\s]/.test(v), t = ['bardzo słabe', 'słabe', 'średnie', 'dobre', 'mocne', 'bardzo mocne'][sc];
      $('.cmsp-meter i', f).style.width = (sc * 20) + '%'; $('#pw-s').textContent = 'Siła hasła: ' + (v ? t : '—');
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (S.demo) return;
      if ($('#pw1').value.length < 8) { er.textContent = 'Nowe hasło musi mieć co najmniej 8 znaków.'; return; }
      if ($('#pw1').value !== $('#pw2').value) { er.textContent = 'Nowe hasła nie są takie same.'; return; }
      er.textContent = 'Zapisywanie…';
      api('/api/haslo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stare: $('#pw0').value, nowe: $('#pw1').value }) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.blad || 'Nie udało się zmienić hasła.'); }); })
        .then(function () { er.textContent = ''; f.reset(); S.startowe = false; toast('Hasło zmienione. Obowiązuje od teraz.'); }).catch(function (x) { er.textContent = x.name === 'AbortError' ? 'Serwer chwilowo nie odpowiada — spróbuj ponownie.' : x.message; });
    });
  };
  CUSTOM_PAGES.kopia = function () {
    return pageHead('kopia', 'Kopia zapasowa', 'Eksportuj wszystkie treści do pliku, wczytaj je z powrotem albo wróć do jednego z 10 ostatnich zapisów.', '', '') +
      '<section class="cmsp-blk"><h2>Eksport</h2><div class="cmsp-fld"><label for="kp-e">Dane (JSON)</label><textarea id="kp-e" rows="6" readonly>' + esc(JSON.stringify(S.st, null, 2)) + '</textarea></div><div class="cmsp-inl"><button type="button" class="cmsp-b" data-kp="copy">Kopiuj do schowka</button><button type="button" class="cmsp-b2" data-kp="dl">Pobierz plik .json</button></div></section>' +
      '<section class="cmsp-blk"><h2>Import</h2><div class="cmsp-fld"><label for="kp-i">Wklej dane z kopii</label><textarea id="kp-i" rows="5"></textarea></div><div class="cmsp-inl"><button type="button" class="cmsp-b" data-kp="imp">Wczytaj wklejone dane</button><label class="cmsp-b2 cmsp-file">Wybierz plik<input type="file" accept=".json,application/json" hidden data-kp-file></label></div><p class="cmsp-merr" id="kp-err" role="alert"></p></section>' +
      '<section class="cmsp-blk"><h2>Ostatnie zapisy na serwerze</h2><div id="kp-list">' + (S.demo ? '<p class="cmsp-empty">W trybie demonstracyjnym kopie serwera są niedostępne.</p>' : '<p class="cmsp-empty">Ładowanie…</p>') + '</div></section>' +
      '<section class="cmsp-blk"><h2>Przywróć treści początkowe</h2><p>Wraca wszystkie teksty, zdjęcia i listy do wersji z dnia wdrożenia strony. Poprzedni stan zostaje w kopii zapisów.</p><button type="button" class="cmsp-b2 cmsp-danger" data-kp="reset">Przywróć treści początkowe</button></section>';
  };
  function applyImport(txt) {
    var er = $('#kp-err'), o; er.textContent = '';
    try { o = JSON.parse(txt); } catch (e) { er.textContent = 'To nie jest poprawny plik JSON.'; return; }
    if (!o || o._cms !== 'np-fotografia' || !o.strony || !o.firma) { er.textContent = 'To nie jest kopia z tego panelu.'; return; }
    S.st = NPR.merge(DANE, o); S.dirty = true; save().then(function () { toast('Kopia wczytana.'); render('kopia'); }).catch(function () {});
  }
  CUSTOM_PAGES_AFTER.kopia = function () {
    var kp = function (e) {
      var b = e.target.closest('[data-kp]'); if (!b) return; var a = b.getAttribute('data-kp');
      if (a === 'copy') { var t = $('#kp-e'); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(function () { toast('Skopiowano do schowka.'); }, function () { D.execCommand('copy'); toast('Skopiowano.'); }); }
      if (a === 'dl') { var bl = new Blob([JSON.stringify(S.st, null, 2)], { type: 'application/json' }), l = D.createElement('a'); l.href = URL.createObjectURL(bl); l.download = 'kopia-strony-' + NPR.today() + '.json'; l.click(); }
      if (a === 'imp') applyImport($('#kp-i').value);
      if (a === 'reset') confirmBtn(b, function () { b.textContent = 'Ostatnie potwierdzenie — kliknij ponownie'; b.setAttribute('data-c2', '1'); b.onclick = function (ev) { ev.stopPropagation(); S.st = clone(DANE); S.dirty = true; save().then(function () { toast('Przywrócono treści początkowe.'); render('kopia'); }).catch(function () {}); }; setTimeout(function () { b.onclick = null; b.textContent = 'Przywróć treści początkowe'; }, 4000); });
      if (a === 'restore') confirmBtn(b, function () { api('/api/kopie/przywroc', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: b.getAttribute('data-t') }) }, 12000).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.blad); S.st = NPR.merge(DANE, j.dane); toast('Przywrócono zapis.'); render('kopia'); }); }).catch(function (x) { toast(x.message || 'Nie udało się przywrócić.'); }); });
    };
    main.onclick = kp;
    main.onchange = function (e) { if (e.target.hasAttribute('data-kp-file')) { var f = e.target.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { applyImport(String(r.result)); }; r.readAsText(f); } };
    if (!S.demo) api('/api/kopie', {}, 8000).then(function (r) { return r.json(); }).then(function (j) {
      var l = $('#kp-list'); if (!l) return;
      l.innerHTML = (j.kopie && j.kopie.length) ? '<ul class="cmsp-rows">' + j.kopie.map(function (k) { return '<li class="cmsp-row"><span class="cmsp-rt"><strong>' + esc(new Date(k.t).toLocaleString('pl-PL')) + '</strong><small>zapis sprzed zmiany</small></span><button type="button" class="cmsp-b2" data-kp="restore" data-t="' + esc(k.t) + '">Przywróć</button></li>'; }).join('') + '</ul>' : '<p class="cmsp-empty">Brak zapisów. Pojawią się po pierwszej zmianie.</p>';
    }).catch(function () { var l = $('#kp-list'); if (l) l.innerHTML = '<p class="cmsp-empty">Serwer chwilowo nie odpowiada.</p>'; });
  };

  /* ---------- szkielet panelu ---------- */
  function shell() {
    root = D.createElement('div'); root.id = 'cmsp'; root.className = 'cmsp-ov'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'cmsp-t');
    root.innerHTML = '<header class="cmsp-top"><div class="cmsp-brand"><img src="' + esc(S.st.firma.logoCiemne) + '" alt="" width="233" height="89"><div><strong id="cmsp-t">' + esc(S.st.firma.nazwa) + '</strong><span>Panel administratora</span></div></div>' +
      '<span class="cmsp-save cmsp-ok" role="status" aria-live="polite"><i class="cmsp-dot"></i><b>Zapisano</b></span><div class="cmsp-ta"><button type="button" class="cmsp-b2" data-act="view">Zobacz stronę</button><button type="button" class="cmsp-b2" data-act="logout">Wyloguj</button></div></header>' +
      (S.demo ? '<div class="cmsp-demo" role="status">Tryb demonstracyjny — zmiany zapisują się tylko na tym komputerze</div>' : '') +
      '<div class="cmsp-body"><aside class="cmsp-side"><nav class="cmsp-nav" aria-label="Menu panelu">' + navHtml() + '</nav></aside><main class="cmsp-main" id="cmsp-main"></main><section class="cmsp-pvmini" id="cmsp-pvslot" aria-label="Podgląd strony na żywo" hidden></section></div><div class="cmsp-toast" role="status" aria-live="polite"></div>';
    D.body.appendChild(root); main = $('#cmsp-main', root);
    // pola stron
    bindFields(main, function () { return S.st; }, function (el) { touched(); if (el.hasAttribute('data-cnt')) return; var b = el.closest('.cmsp-blk'); }, function () { return S.pv; });
    main.addEventListener('click', listClick);
    root.addEventListener('click', function (e) {
      var ngb = e.target.closest('[data-ng]'); if (ngb) { var gg = SC.nav[+ngb.getAttribute('data-ng')]; if (S.navClosed[gg.g]) delete S.navClosed[gg.g]; else S.navClosed[gg.g] = 1; refreshNavCounts(); return; }
      var g = e.target.closest('[data-go]'); if (g) { render(g.getAttribute('data-go')); return; }
      var q = e.target.closest('[data-q]'); if (q) { render('blog'); setTimeout(function () { var L = S.lists['strony.blog.wpisy']; L && openModal(L, -1); }, 60); return; }
      var a = e.target.closest('[data-act]'); if (!a) return; var act = a.getAttribute('data-act');
      if (act === 'view') close(); if (act === 'retry') save().catch(function () {}); if (act === 'reload') location.reload();
      if (act === 'logout') { flush().catch(function () {}).then(function () { return api('/api/logout', { method: 'POST' }).catch(function () {}); }).then(function () { location.reload(); }); }
      var kr = a.closest('[data-k]'), kk = a.getAttribute('data-k') || (kr && kr.getAttribute('data-k'));
      if (act === 'katadd') { var inp = $('#kat-n', root), nm = inp.value.trim(), er = $('#kat-e', root); if (nm.length < 2) { er.textContent = 'Wpisz nazwę kategorii (min. 2 znaki).'; inp.focus(); return; } var nk = katAdd(nm); toast('Dodano kategorię. Wgraj teraz zdjęcia.'); render(nk); return; }
      if (act === 'katup' || act === 'katdown') { var L = katList(), ix = L.indexOf(kk), jx = act === 'katup' ? ix - 1 : ix + 1; if (jx < 0 || jx >= L.length) return; var tmp = L[ix]; L[ix] = L[jx]; L[jx] = tmp; touched(); render('kategorie'); return; }
      if (act === 'katon') { S.st.strony[kk].on = S.st.strony[kk].on === false; touched(); render('kategorie'); return; }
      if (act === 'katdel') { confirmBtn(a, function () { katDel(kk); toast('Usunięto kategorię. Poprzedni stan zostaje w kopii zapisów.'); render('kategorie'); }); return; }
      if (act === 'goto') { S.pv && S.pv.goto(a.getAttribute('data-sec')); return; }
      if (act === 'show') showOnSite(a.getAttribute('data-pg'), a.getAttribute('data-sec'));
    });
    root.addEventListener('input', function (e) { var c = e.target.closest('[data-cnt]'); if (c) { afterEdit(c, root); touched(); S.st && set(S.st, c.getAttribute('data-p'), c.value); } });
    return root;
  }
  function refreshSite() {
    var rt = D.getElementById('np-root'); if (!rt) return;
    var r = NPR.resolve(S.st, location.pathname); if (!r) return;
    rt.innerHTML = NPR.renderBody(S.st, r.k, { post: r.post });
    var hp = NPR.headPatch(S.st, r.k, undefined, r.post); D.title = hp.title;
    var m = $('meta[name="description"]'); m && m.setAttribute('content', hp.desc);
    var ld = $('#np-ld'); ld && (ld.textContent = hp.ld);
    W.NP_SITE && (W.NP_SITE.refresh(), W.NP_SITE.markLock());
  }
  function teardown() { killPreviews(); root && root.remove(); root = null; D.body.classList.remove('cmsp-open'); var r = D.getElementById('np-root'); r && (r.inert = false); }
  function close() {
    flush().catch(function () {}).then(function () {
      var px = NPR.pixelId(S.st); teardown(); refreshSite(); var l = $('.np-lock'); l && l.focus();
      if (px !== S.px0) location.reload();
    });
  }
  function showOnSite(pk, sec) {
    flush().catch(function () {}).then(function () {
      var key = (D.body.className.match(/np-p-([\w-]+)/) || [])[1];
      if (key === pk || (pk === 'home' && key === 'home')) { teardown(); refreshSite(); flash(sec); }
      else { try { sessionStorage.setItem('np_flash', sec || ''); } catch (e) {} location.href = NPR.pageByKey(pk, S.st).url + (sec ? '#' + sec : ''); }
    });
  }
  function flash(sec) {
    var el = sec && D.getElementById(sec); if (!el) return; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('cmsp-flash'); setTimeout(function () { el.classList.remove('cmsp-flash'); }, 2800);
  }
  function open() {
    if (root || S.opening) return; S.opening = true;
    load().then(function () {
      S.px0 = NPR.pixelId(S.st); return (S.demo ? Promise.resolve() : api('/api/sesja', {}, 6000).then(function (r) { return r.json(); }).then(function (j) { S.startowe = !!j.startowe; }).catch(function () {})).then(function () { shell(); D.body.classList.add('cmsp-open'); var r = D.getElementById('np-root'); r && (r.inert = true);
      S.opening = false; render(S.page || 'pulpit'); });
    }).catch(function (e) {
      S.opening = false; var d = D.createElement('div'); d.className = 'cmsp-ov cmsp-fail'; d.setAttribute('role', 'alertdialog');
      d.innerHTML = '<div class="cmsp-card"><h1>Panel administratora</h1><p>' + esc((e && e.msg) || 'Serwer chwilowo nie odpowiada — spróbuj ponownie.') + '</p><button type="button" class="cmsp-b" data-r>Spróbuj ponownie</button> <button type="button" class="cmsp-b2" data-x>Zamknij</button></div>';
      D.body.appendChild(d); $('[data-r]', d).focus();
      $('[data-r]', d).onclick = function () { d.remove(); open(); }; $('[data-x]', d).onclick = function () { d.remove(); };
    });
  }
  W.NP_CMS = { open: open, flash: flash };
})();
