/* Zachowania strony publicznej: menu boczne, slider, galeria (lightbox), opinie, formularz, cookies + Piksel Facebooka, logowanie do panelu. */
(function () {
  'use strict';
  var D = document, W = window, $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var CK = 'np_zgoda', t0 = Date.now();
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var mq = W.matchMedia ? matchMedia('(max-width:700px)') : { matches: false };

  /* ---------- API z limitem czasu ---------- */
  function api(path, opt, ms) {
    opt = opt || {}; var c = new AbortController(), id = setTimeout(function () { c.abort(); }, ms || 9000);
    opt.signal = c.signal; opt.credentials = 'same-origin';
    opt.headers = Object.assign({ 'X-CMS': '1' }, opt.headers || {});
    return fetch(path, opt).then(function (r) { clearTimeout(id); return r; }, function (e) { clearTimeout(id); throw e; });
  }
  W.NP_API = api;

  /* ---------- menu boczne: szuflada na telefonie, rozwijane Portfolio ---------- */
  function menu() {
    if (menu._b) return; menu._b = 1;
    function toggle(open) {
      var m = $('#np-menu'), bt = $('.np-burger'); if (!m || !bt) return;
      m.classList.toggle('open', open); bt.setAttribute('aria-expanded', open ? 'true' : 'false');
      D.documentElement.classList.toggle('np-lockscroll', open);
      var main = $('.np-col'); if (main) main.inert = open;
    }
    D.addEventListener('click', function (e) {
      if (e.target.closest('.np-burger')) { toggle(!$('#np-menu').classList.contains('open')); return; }
      var t = e.target.closest('.np-sub-t');
      if (t) { var li = t.closest('.np-has-sub'), o = !li.classList.contains('open'); li.classList.toggle('open', o); t.setAttribute('aria-expanded', o ? 'true' : 'false'); return; }
      if (e.target.closest('#np-menu a')) toggle(false);
    });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#np-menu.open')) { toggle(false); var b = $('.np-burger'); b && b.focus(); } });
    if (mq.addEventListener) mq.addEventListener('change', function () { toggle(false); });
  }

  /* ---------- pojawianie się treści ---------- */
  function observe() {
    if (!W.IntersectionObserver) { $$('[data-rv]').forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    $$('[data-rv]').forEach(function (e) { if (!e.classList.contains('in')) io.observe(e); });
  }

  /* ---------- slider na stronie głównej: automatyczna zmiana, przeciąganie palcem, strzałki, kropki ---------- */
  var SL = { i: 0, tm: 0, paused: false, user: false };
  function sl() { return $('[data-slider]'); }
  function slGo(n, byUser) {
    var r = sl(); if (!r) return; var li = $$('.np-sl', r); if (li.length < 2) return;
    n = (n + li.length) % li.length; SL.i = n;
    li.forEach(function (x, k) { x.classList.toggle('on', k === n); k === n ? x.removeAttribute('aria-hidden') : x.setAttribute('aria-hidden', 'true'); });
    $$('[data-sl-go]', r).forEach(function (b) { +b.getAttribute('data-sl-go') === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
    var img = li[n].querySelector('img'); if (img) img.loading = 'eager';
    var nx = li[(n + 1) % li.length].querySelector('img'); if (nx) nx.loading = 'eager';
    if (byUser) slTick();
  }
  function slTick() {
    clearTimeout(SL.tm); var r = sl(); if (!r || SL.paused || reduce || r.getAttribute('data-auto') === '0') return;
    SL.tm = setTimeout(function () { if (!D.hidden && !r.matches(':hover,:focus-within')) slGo(SL.i + 1); slTick(); }, (+r.getAttribute('data-sek') || 5) * 1000);
  }
  function slider() {
    var r = sl(); if (!r) return; SL.i = 0; SL.paused = false; clearTimeout(SL.tm);
    if (r._init) { slTick(); return; } r._init = 1;
    r.addEventListener('click', function (e) {
      if (e.target.closest('[data-sl-next]')) slGo(SL.i + 1, 1);
      else if (e.target.closest('[data-sl-prev]')) slGo(SL.i - 1, 1);
      var g = e.target.closest('[data-sl-go]'); if (g) slGo(+g.getAttribute('data-sl-go'), 1);
      var p = e.target.closest('[data-sl-pp]');
      if (p) { SL.paused = !SL.paused; p.setAttribute('aria-pressed', SL.paused ? 'true' : 'false'); p.setAttribute('aria-label', SL.paused ? 'Wznów automatyczną zmianę zdjęć' : 'Zatrzymaj automatyczną zmianę zdjęć'); p.firstChild.textContent = SL.paused ? '▶' : '❚❚'; slTick(); }
    });
    r.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') slGo(SL.i + 1, 1); else if (e.key === 'ArrowLeft') slGo(SL.i - 1, 1); });
    var x0 = null, y0 = 0;
    r.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    r.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) slGo(SL.i + (dx < 0 ? 1 : -1), 1);
    }, { passive: true });
    var pd = null;
    r.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && !e.target.closest('button')) pd = e.clientX; });
    r.addEventListener('pointerup', function (e) { if (pd === null) return; var dx = e.clientX - pd; pd = null; if (Math.abs(dx) > 60) slGo(SL.i + (dx < 0 ? 1 : -1), 1); });
    D.addEventListener('visibilitychange', slTick);
    slTick();
  }

  /* ---------- opinie: strzałki przewijają karuzelę ---------- */
  function opinie() {
    if (opinie._b) return; opinie._b = 1;
    D.addEventListener('click', function (e) {
      var n = e.target.closest('[data-ops-next]'), p = e.target.closest('[data-ops-prev]'), l = $('[data-ops]'); if (!l || !(n || p)) return;
      var it = $('.np-op', l), w = it ? it.getBoundingClientRect().width + 32 : l.clientWidth, dir = n ? 1 : -1;
      if (n && l.scrollLeft + l.clientWidth >= l.scrollWidth - 4) l.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' });
      else if (p && l.scrollLeft <= 4) l.scrollTo({ left: l.scrollWidth, behavior: reduce ? 'auto' : 'smooth' });
      else l.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* ---------- galeria: powiększenie zdjęć (dialog, strzałki, klawiatura, przesunięcie palcem) ---------- */
  function lightbox() {
    if (lightbox._b) return; lightbox._b = 1;
    var dlg, items = [], idx = 0, from;
    function show(i) {
      idx = (i + items.length) % items.length; var a = items[idx], im = $('img', a);
      var fig = $('.np-lb-fig img', dlg); fig.src = a.getAttribute('href'); fig.alt = im ? im.alt : '';
      $('.np-lb-c', dlg).textContent = (idx + 1) + ' / ' + items.length;
      var nx = new Image(); nx.src = items[(idx + 1) % items.length].getAttribute('href');
    }
    function open(a) {
      items = $$('[data-grid] [data-lb]'); if (!items.length) return;
      if (!dlg) {
        dlg = D.createElement('dialog'); dlg.className = 'np-lb'; dlg.setAttribute('aria-label', 'Powiększone zdjęcie');
        dlg.innerHTML = '<figure class="np-lb-fig"><img alt=""></figure><button type="button" class="np-lb-b np-lb-x" aria-label="Zamknij">×</button><button type="button" class="np-lb-b np-lb-p" aria-label="Poprzednie zdjęcie">‹</button><button type="button" class="np-lb-b np-lb-n" aria-label="Następne zdjęcie">›</button><p class="np-lb-c" aria-live="polite"></p>';
        D.body.appendChild(dlg);
        dlg.addEventListener('click', function (e) {
          if (e.target.closest('.np-lb-x') || e.target === dlg || e.target.matches('.np-lb-fig')) dlg.close();
          else if (e.target.closest('.np-lb-p')) show(idx - 1); else if (e.target.closest('.np-lb-n')) show(idx + 1);
        });
        dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(idx + 1); else if (e.key === 'ArrowLeft') show(idx - 1); });
        dlg.addEventListener('close', function () { D.documentElement.classList.remove('np-lockscroll'); from && from.focus && from.focus(); });
        var x0 = null; dlg.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
        dlg.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); }, { passive: true });
      }
      from = a; show(items.indexOf(a)); D.documentElement.classList.add('np-lockscroll'); dlg.showModal();
      var cb = $('.np-lb-x', dlg); cb && cb.focus();
    }
    D.addEventListener('click', function (e) { var a = e.target.closest('[data-lb]'); if (a && D.createElement('dialog').showModal) { e.preventDefault(); open(a); } });
  }

  /* ---------- mapa po kliknięciu ---------- */
  D.addEventListener('click', function (e) {
    var b = e.target.closest('[data-showmap]'); if (!b) return;
    var box = b.closest('[data-map]'); var f = D.createElement('iframe');
    f.src = box.getAttribute('data-map'); f.title = 'Mapa Google — obszar działania'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.className = 'np-mapf';
    box.appendChild(f); b.remove();
  });

  /* ---------- formularz ---------- */
  function form() {
    var f = $('#np-form'); if (!f) return;
    var p = new URLSearchParams(location.search).get('temat');
    if (p && !f.wiadomosc.value) f.wiadomosc.value = 'Dzień dobry, piszę w sprawie: ' + p.slice(0, 80) + '. ';
    var ts = $('meta[name="np:ts"]'), tsTok = '', tsInit = false;
    function initTs() {
      if (!ts || tsInit) return; tsInit = true;
      var s = D.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
      s.onload = function () { W.turnstile && W.turnstile.render('[data-turnstile]', { sitekey: ts.content, callback: function (t) { tsTok = t; } }); };
      D.head.appendChild(s);
    }
    f.addEventListener('focusin', initTs, { once: true });
    var TY = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.pl': 'gmail.com', 'wp.com': 'wp.pl', 'onet.com': 'onet.pl', 'o2.com': 'o2.pl', 'interia.com': 'interia.pl' };
    function err(n, m) { var e = $('[data-err="' + n + '"]', f); if (e) e.textContent = m || ''; var i = f.elements[n]; if (i) { m ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); } return !!m; }
    function validate() {
      var bad = null, v = function (n) { return (f.elements[n].value || '').trim(); };
      var chk = function (n, m) { if (err(n, m) && !bad) bad = f.elements[n]; };
      chk('imie', v('imie').length < 2 ? 'Podaj imię.' : '');
      chk('nazwisko', v('nazwisko').length < 2 ? 'Podaj nazwisko.' : '');
      var em = v('email'), re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, dom = em.split('@')[1] || '';
      chk('email', !re.test(em) ? 'Podaj poprawny adres e-mail.' : (TY[dom.toLowerCase()] ? 'Czy chodziło o ' + em.split('@')[0] + '@' + TY[dom.toLowerCase()] + '?' : ''));
      chk('wiadomosc', v('wiadomosc').length < 5 ? 'Napisz kilka słów wiadomości.' : '');
      return bad;
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var st = $('.np-fst', f), btn = $('button[type=submit]', f), bad = validate();
      if (bad) { st.textContent = 'Popraw zaznaczone pola.'; bad.focus(); return; }
      if (ts && !tsTok) { st.textContent = 'Potwierdź, że nie jesteś robotem (pole powyżej).'; return; }
      btn.disabled = true; st.textContent = 'Wysyłanie…';
      var body = { imie: f.imie.value.trim(), nazwisko: f.nazwisko.value.trim(), email: f.email.value.trim(), wiadomosc: f.wiadomosc.value.trim(), www: f.www.value, t: Date.now() - t0, ts: tsTok };
      api('/api/formularz', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, 15000)
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (x) {
          if (x.ok) { f.reset(); st.textContent = 'Dziękuję! Wiadomość wysłana — odpiszę najszybciej, jak to możliwe.'; track('Lead'); }
          else st.textContent = x.j.blad || 'Nie udało się wysłać. Spróbuj ponownie lub zadzwoń.';
        })
        .catch(function () { st.textContent = 'Serwer chwilowo nie odpowiada — spróbuj ponownie lub zadzwoń.'; })
        .then(function () { btn.disabled = false; });
    });
  }

  /* ---------- zgoda na cookies + Piksel Facebooka ---------- */
  function pixelId() { var m = $('meta[name="np:fbpx"]'); return m ? m.content : ''; }
  function consent() { try { return localStorage.getItem(CK); } catch (e) { return null; } }
  function setConsent(v) { try { localStorage.setItem(CK, v); } catch (e) {} }
  function loadPixel(id) {
    if (W.fbq) return;
    var n = W.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!W._fbq) W._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    var s = D.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; D.head.appendChild(s);
    W.fbq('init', id); W.fbq('track', 'PageView');
    var ev = $('main[data-fb]'); if (ev) { var a = ev.getAttribute('data-fb').split(':'); W.fbq('track', a[0], { content_name: a[1] }); }
  }
  function track(name, params) { if (W.fbq && consent() === 'tak') W.fbq('track', name, params || {}); }
  function wipeFb() {
    ['_fbp', '_fbc'].forEach(function (n) {
      var h = location.hostname.split('.'); var doms = ['', location.hostname]; if (h.length > 2) doms.push('.' + h.slice(-2).join('.')); else doms.push('.' + location.hostname);
      doms.forEach(function (d) { D.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : ''); });
    });
  }
  function banner(force) {
    var id = pixelId(); if (!id) return;
    var c = consent();
    if (c === 'tak') loadPixel(id);
    if (c && !force) return;
    if ($('.np-cb')) return;
    var b = D.createElement('div'); b.className = 'np-cb'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-labelledby', 'np-cb-h'); b.setAttribute('aria-label', 'Ustawienia cookies');
    b.innerHTML = '<h2 id="np-cb-h">Cookies i Piksel Facebooka</h2><p>Strona używa niezbędnych zapisów w przeglądarce. Za Twoją zgodą załadujemy też Piksel Facebooka (Meta), który mierzy skuteczność reklam. Możesz odmówić — strona działa tak samo.</p>' +
      '<div class="np-cb-a"><button type="button" class="np-btn" data-cb="tak">Akceptuję</button><button type="button" class="np-btn" data-cb="nie">Odrzuć</button></div><p><a href="/polityka-prywatnosci/#start">Polityka prywatności</a></p>';
    D.body.appendChild(b);
    if (force) { var cur = b.querySelector('[data-cb="' + (c === 'tak' ? 'tak' : 'nie') + '"]'); cur && cur.focus(); }
    b.addEventListener('click', function (e) {
      var x = e.target.closest('[data-cb]'); if (!x) return;
      var v = x.getAttribute('data-cb'), prev = consent(); setConsent(v); b.remove();
      if (v === 'tak') loadPixel(id);
      else if (prev === 'tak') { wipeFb(); try { W.fbq && W.fbq('consent', 'revoke'); } catch (e2) {} location.reload(); }
    });
  }
  D.addEventListener('click', function (e) {
    if (e.target.closest('[data-cookies]')) banner(true);
    var a = e.target.closest('a[href^="tel:"],a[href^="mailto:"]');
    if (a) track('Contact', { content_name: a.getAttribute('href').split(':')[0] });
  });

  /* ---------- logowanie i panel ---------- */
  function adminMarker() { return /(?:^|;\s*)np_admin=1/.test(D.cookie); }
  function markLock() {
    if (!adminMarker()) return;
    var l = $('.np-lock'); if (l) { l.classList.add('np-lock-on'); l.setAttribute('aria-label', 'Otwórz panel'); }
  }
  function loadPanel() {
    if (W.NP_CMS) return W.NP_CMS.open();
    var css = D.createElement('link'); css.rel = 'stylesheet'; css.href = '/assets/css/cms.css'; D.head.appendChild(css);
    var q = ['/assets/js/dane.js', '/assets/js/render.js', '/assets/js/cms-schema.js', '/assets/js/cms.js'];
    (function next() {
      if (!q.length) return W.NP_CMS && W.NP_CMS.open();
      var s = D.createElement('script'); s.src = q.shift(); s.onload = next; s.onerror = function () { alert('Nie udało się wczytać panelu. Odśwież stronę.'); }; D.head.appendChild(s);
    })();
  }
  function loginDialog(from) {
    var d = D.createElement('dialog'); d.className = 'np-dlg np-login'; d.setAttribute('aria-labelledby', 'np-lg-h');
    d.innerHTML = '<form class="np-dlg-b" method="dialog" novalidate><h2 id="np-lg-h">Panel administratora</h2><div class="np-fld"><label for="np-lg-p">Hasło</label><input id="np-lg-p" type="password" autocomplete="current-password" required></div>' +
      '<p class="np-err" role="alert" data-lgerr></p><div class="np-actions"><button class="np-btn" type="submit">Zaloguj</button><button class="np-btn np-btn-line" type="button" data-cancel>Anuluj</button></div></form>';
    D.body.appendChild(d); d.showModal(); $('#np-lg-p', d).focus();
    var f = $('form', d), er = $('[data-lgerr]', d);
    function close() { d.close(); d.remove(); from && from.focus(); }
    d.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    $('[data-cancel]', d).addEventListener('click', close);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var pw = $('#np-lg-p', d).value; if (!pw) { er.textContent = 'Wpisz hasło.'; return; }
      er.textContent = 'Logowanie…';
      api('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ haslo: pw }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { r: r, j: j }; }); })
        .then(function (x) {
          if (x.r.ok) { close(); markLock(); loadPanel(); }
          else if (x.r.status === 404 || x.r.status === 405) { close(); loadPanel(); } // brak API (np. plik z dysku) → tryb demonstracyjny
          else er.textContent = x.j.blad || 'Nie udało się zalogować.';
        })
        .catch(function () { close(); W.NP_DEMO = true; loadPanel(); }); // API nie odpowiada → tryb demonstracyjny
    });
  }
  function panelEntry(from) {
    if (adminMarker()) {
      api('/api/sesja', {}, 6000).then(function (r) { return r.ok ? loadPanel() : loginDialog(from); }).catch(function () { loginDialog(from); });
    } else loginDialog(from);
  }
  D.addEventListener('click', function (e) { var b = e.target.closest('[data-panel]'); if (b) panelEntry(b); });

  /* ---------- start ---------- */
  function init() {
    menu(); observe(); slider(); opinie(); lightbox(); form(); markLock(); banner(false);
    try { var fl = sessionStorage.getItem('np_flash'); if (fl !== null) { sessionStorage.removeItem('np_flash'); var fe = fl && D.getElementById(fl); if (fe) { fe.classList.add('cmsp-flash'); setTimeout(function () { fe.classList.remove('cmsp-flash'); }, 2800); } } } catch (e) {}
    if (location.hash === '#panel' || /[?&]panel\b/.test(location.search)) panelEntry($('.np-lock'));
  }
  // ponowne podpięcie po odświeżeniu treści z panelu (podgląd na żywo)
  W.NP_SITE = { refresh: function () { observe(); slider(); form(); }, observe: observe, track: track, markLock: markLock };
  function boot() { if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init(); }
  // strona wczytana „na zapas” (prerender) uruchamia się dopiero po wejściu na nią — Piksel i zgody nie ruszają przed czasem
  if (D.prerendering) D.addEventListener('prerenderingchange', boot, { once: true }); else boot();
})();
