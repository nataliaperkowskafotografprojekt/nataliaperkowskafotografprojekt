/* RENDEROWANIE strony z danych (state). Jeden plik dla: builda (node), Cloudflare Functions (SSR) i przeglądarki (panel, podgląd).
   Zero zależności od DOM — zwraca teksty HTML. UMD: window.NPR. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NPR = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var PF = ['pf-dzieci-rodzina', 'pf-kobieta', 'pf-pary', 'pf-ciaza', 'pf-lifestyle'];
  var PAGES = [
    { k: 'home', url: '/', file: 'index.html', crumb: 'Strona główna' },
    { k: 'portfolio', url: '/portfolio/', file: 'portfolio/index.html', crumb: 'Portfolio' },
    { k: 'pf-dzieci-rodzina', url: '/portfolio/dzieci-rodzina/', file: 'portfolio/dzieci-rodzina/index.html', crumb: 'Dzieci / Rodzina' },
    { k: 'pf-kobieta', url: '/portfolio/kobieta/', file: 'portfolio/kobieta/index.html', crumb: 'Kobieta' },
    { k: 'pf-pary', url: '/portfolio/pary/', file: 'portfolio/pary/index.html', crumb: 'Pary' },
    { k: 'pf-ciaza', url: '/portfolio/ciaza/', file: 'portfolio/ciaza/index.html', crumb: 'Ciąża' },
    { k: 'pf-lifestyle', url: '/portfolio/lifestyle/', file: 'portfolio/lifestyle/index.html', crumb: 'Lifestyle' },
    { k: 'cennik', url: '/cennik/', file: 'cennik/index.html', crumb: 'Cennik' },
    { k: 'regulamin', url: '/regulamin/', file: 'regulamin/index.html', crumb: 'Regulamin' },
    { k: 'kontakt', url: '/kontakt/', file: 'kontakt/index.html', crumb: 'Kontakt' },
    { k: 'blog', url: '/blog/', file: 'blog/index.html', crumb: 'Blog' },
    { k: 'o-mnie', url: '/o-mnie/', file: 'o-mnie/index.html', crumb: 'O mnie' },
    { k: 'polityka', url: '/polityka-prywatnosci/', file: 'polityka-prywatnosci/index.html', crumb: 'Polityka prywatności' }
  ];
  function isPf(k) { return /^pf-[a-z0-9-]+$/.test(String(k)); }
  function pfAll(d) { var l = (d && d.portfolioKat) || PF; return l.filter(function (k, i) { return isPf(k) && d.strony[k] && l.indexOf(k) === i; }); }
  function pfKeys(d) { return pfAll(d).filter(function (k) { return d.strony[k].on !== false; }); }
  function pfPage(k, d) { var c = d && d.strony[k]; return { k: k, url: '/portfolio/' + k.slice(3) + '/', file: 'portfolio/' + k.slice(3) + '/index.html', crumb: (c && c.menu) || k.slice(3) }; }
  var MENU_KEYS = ['home', 'portfolio', 'cennik', 'regulamin', 'kontakt', 'blog', 'o-mnie'];
  var MENU_DEF = { home: 'Home', portfolio: 'Portfolio', cennik: 'Cennik', regulamin: 'Regulamin', kontakt: 'Kontakt', blog: 'Blog', 'o-mnie': 'O mnie' };

  /* ---------- narzędzia ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var TODO_RE = /\[((?:DO |DANE |LOGO |HASŁO |LINK )[^\]]*)\]/g;
  function todo(h) { return h.replace(TODO_RE, '<mark class="np-todo">[$1]</mark>'); }
  function clean(s) { s = String(s == null ? '' : s); if (isRich(s)) s = s.replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '').replace(/<\/(p|h[2-4]|li|blockquote|div)>|<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'); return s.replace(TODO_RE, '').replace(/\s{2,}/g, ' ').trim(); }
  function inline(h) {
    return todo(h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em class="np-it">$1</em>'));
  }
  // *kursywa*, **pogrubienie**, pusta linia = akapit, „# ” = nagłówek sekcji, „## ” = śródtytuł, „---” = delikatna linia
  function fmt(s) {
    if (isRich(s)) return todo(sanitizeRich(s, false));
    return esc(s).split(/\n{2,}/).map(function (b) {
      return b.split('\n').map(function (l) {
        if (/^-{3,}$/.test(l.trim())) return '<hr class="np-hr">';
        if (/^## /.test(l)) return '<h3>' + inline(l.slice(3)) + '</h3>';
        if (/^# /.test(l)) return '<h2 class="np-sh2">' + inline(l.slice(2)) + '</h2>';
        return '<p>' + inline(l) + '</p>';
      }).join('');
    }).join('');
  }
  function plain(s) { return isRich(s) ? todo(sanitizeRich(s, true)) : todo(esc(s)); }
  function safeUrl(u) {
    u = String(u || '').trim();
    return /^(https?:\/\/|\/(?!\/)|mailto:|tel:|#)/i.test(u) ? u : '';
  }
  function clamp(n, a, b) { n = Number(n); if (isNaN(n)) n = 0; return Math.max(a, Math.min(b, n)); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function get(o, path) { return String(path).split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function set(o, path, v) {
    var p = String(path).split('.'), l = p.pop();
    p.reduce(function (a, k) { if (a[k] == null || typeof a[k] !== 'object') a[k] = {}; return a[k]; }, o)[l] = v;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function merge(def, saved) {
    if (saved === undefined || saved === null) return clone(def);
    if (Array.isArray(def) || Array.isArray(saved)) return clone(saved);
    if (def && typeof def === 'object' && saved && typeof saved === 'object') {
      var out = {};
      Object.keys(def).forEach(function (k) { out[k] = merge(def[k], saved[k]); });
      Object.keys(saved).forEach(function (k) { if (!(k in def)) out[k] = clone(saved[k]); });
      return out;
    }
    return saved;
  }
  function skrot(t) {
    t = String(t || '').replace(/^#+ /gm, '').replace(/\*\*?/g, '').replace(/\n+/g, ' ');
    var m = t.match(/^(.{40,170}?[.!?])(\s|$)/);
    return m ? m[1] : (t.length > 150 ? t.slice(0, 147).replace(/\s+\S*$/, '') + '…' : t);
  }
  function slugify(s) {
    return String(s || '').toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'wpis';
  }
  function pageByKey(k, d) { var p = PAGES.filter(function (p) { return p.k === k; })[0]; if (isPf(k) && d) return pfPage(k, d); return p || (isPf(k) ? pfPage(k, d) : undefined); }
  function pageByPath(path, d) {
    path = String(path || '/').replace(/index\.html$/, '').replace(/\/?$/, '/');
    if (path === '//') path = '/';
    var m = path.match(/^\/portfolio\/([a-z0-9-]+)\/$/);
    if (m && d) { var k = 'pf-' + m[1]; return pfKeys(d).indexOf(k) >= 0 ? pfPage(k, d) : undefined; }
    return PAGES.filter(function (p) { return p.url === path; })[0];
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return '';
    var mn = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
    return Number(m[3]) + ' ' + mn[Number(m[2]) - 1] + ' ' + m[1];
  }

  /* ---------- blog: wpisy, ich adresy i stany ---------- */
  function status(w, now) {
    now = now || today();
    if (w.wstrzymaj) return 'wstrzymana';
    if (w.od && w.od > now) return 'zaplanowana';
    if (w['do'] && w['do'] < now) return 'zakonczona';
    return 'aktywna';
  }
  function postSlug(w) { return w.slug || slugify(w.tytul); }
  function aktywneWpisy(d, now) {
    return (d.strony.blog.wpisy || []).filter(function (w) { return w.tytul && status(w, now) === 'aktywna'; })
      .sort(function (a, b) { return String(b.data || b.od || '').localeCompare(String(a.data || a.od || '')); });
  }
  function findPost(d, slug, now) {
    return aktywneWpisy(d, now).filter(function (w) { return postSlug(w) === slug; })[0];
  }
  function opinieWidoczne(d) { return ((d.strony.home.opinie || {}).lista || []).filter(function (o) { return o.widoczna !== false && o.tresc; }); }

  /* Adres → strona (statyczna lub wpis bloga) */
  function resolve(d, path, now) {
    var p = pageByPath(path, d);
    if (p) return { k: p.k, url: p.url };
    var m = String(path || '').match(/^\/blog\/([a-z0-9-]+)\/?(?:index\.html)?$/);
    if (m) { var w = findPost(d, m[1], now); if (w) return { k: 'blog-post', url: '/blog/' + m[1] + '/', post: w }; }
    return null;
  }
  // wspólne dane strony: adres, okruszek, SEO
  function info(d, k, post) {
    if (k === 'blog-post' && post) {
      return { k: k, url: '/blog/' + postSlug(post) + '/', crumb: post.tytul, seo: { title: post.tytul + ' | Blog — ' + d.firma.nazwa, desc: post.skrot || skrot(post.tresc) } };
    }
    var pg = pageByKey(k, d);
    return { k: k, url: pg.url, crumb: pg.crumb, seo: d.strony[k].seo || { title: (d.strony[k].menu || '') + ' | ' + d.firma.nazwa, desc: '' } };
  }

  function pageVisible(d, k) {
    if (k === 'home' || k === 'polityka' || k === 'blog-post') return true;
    var key = isPf(k) ? 'portfolio' : k;
    if (isPf(k) && d.strony[k] && d.strony[k].on === false) return false;
    var m = (d.menu || []).filter(function (x) { return x.k === key; })[0];
    return !(m && m.on === false);
  }
  // menu = zapisane (poprawne) wpisy + brakujące pozycje domyślne (po aktualizacji strony)
  function menuAll(d) {
    var seen = {}, out = [];
    (d.menu || []).forEach(function (m) { if (MENU_KEYS.indexOf(m.k) >= 0 && !seen[m.k]) { seen[m.k] = 1; out.push(m); } });
    MENU_KEYS.forEach(function (k) { if (!seen[k]) out.push({ k: k, e: MENU_DEF[k], on: true }); });
    return out;
  }
  function menuItems(d) { return menuAll(d).filter(function (m) { return m.k === 'home' || m.on !== false; }); }
  function pixelId(d) {
    var i = d.integracje || {};
    return i.fbPixelWlaczony !== false && /^\d{15,16}$/.test(String(i.fbPixelId || '').trim()) ? String(i.fbPixelId).trim() : '';
  }

  /* ---------- obrazy ---------- */
  function imgTag(src, alt, o) {
    o = o || {};
    src = safeUrl(src);
    if (!src) return '';
    var small = /^\/assets\/img\/.+\.webp$/.test(src) && !/-800\.webp$/.test(src) ? src.replace('.webp', '-800.webp') : '';
    var srcset = small ? ' srcset="' + esc(small) + ' ' + (o.sw || 800) + 'w, ' + esc(src) + ' ' + (o.fw || 1400) + 'w" sizes="' + (o.sizes || '100vw') + '"' : '';
    var ob = o.ob || {}, kk = o.k || 'img', fx = Number(ob[kk + 'Fx']), fy = Number(ob[kk + 'Fy']), st = '';
    if (ob[kk + 'Fx'] != null && ob[kk + 'Fx'] !== '' && isFinite(fx) && ob[kk + 'Fy'] != null && isFinite(fy)) st += 'object-position:' + Math.max(0, Math.min(100, fx)) + '% ' + Math.max(0, Math.min(100, fy)) + '%;';
    if (ob[kk + 'Fit'] === 'contain') st += 'object-fit:contain;';
    return '<img' + (o.cls ? ' class="' + o.cls + '"' : '') + (st ? ' style="' + st + '"' : '') + (o.df ? ' data-f="' + esc(o.df) + '"' : '') + ' src="' + esc(o.thumb && small ? small : src) + '"' + (o.thumb ? '' : srcset) + (o.w ? ' width="' + o.w + '" height="' + o.h + '"' : '') + ' alt="' + esc(alt || '') + '"' +
      (o.first ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"' + (o.low ? ' fetchpriority="low"' : '')) + '>';
  }
  function icon(n) {
    var p = {
      ig: '<path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.5-1.8a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>',
      fb: '<path d="M14 8V6.5c0-.7.3-1 1-1h2V2h-3a4 4 0 0 0-4 4v2H7v3.5h3V22h4v-10.5h3L17.5 8z"/>',
      tel: '<path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.5.55 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.2.2 2.4.55 3.5a1 1 0 0 1-.25 1z"/>',
      mail: '<path d="M2 6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v.5l-10 6.5L2 6.5zm0 3.2V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9.2l-10 6.5z"/>',
      pin: '<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>',
      lock: '<path d="M6 10V8a6 6 0 1 1 12 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h8V8a4 4 0 1 0-8 0z"/>'
    };
    return '<svg class="np-ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="currentColor">' + p[n] + '</svg>';
  }
  function iconO(n) {
    var p = {
      tel: '<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
      ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".7"/>',
      fb: '<path d="M14 21v-8h3l.5-3.5H14V7.7c0-1 .4-1.7 1.8-1.7h1.9V3.1A22 22 0 0 0 15 3c-2.6 0-4.5 1.6-4.5 4.5v2H7.5V13h3v8z"/>',
      pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'
    };
    return '<svg class="np-ico np-ico-o" viewBox="0 0 24 24" width="34" height="34" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">' + p[n] + '</svg>';
  }
  function arrow(dir) {
    return '<svg class="np-arr" viewBox="0 0 40 12" width="40" height="12" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1"><path d="' + (dir === 'l' ? 'M39 6H1m5-5L1 6l5 5' : 'M1 6h38m-5-5 5 5-5 5') + '"/></svg>';
  }

  /* ---------- dane strukturalne ---------- */
  function abs(d, url) { return (d.domena || '').replace(/\/$/, '') + url; }
  function jsonld(d, k, post) {
    var f = d.firma, pg = info(d, k, post), seo = pg.seo || {};
    var base = (d.domena || '').replace(/\/$/, '');
    var same = [f.ig, f.fb, f.gbp].filter(function (u) { return /^https?:/.test(u || ''); });
    var biz = {
      '@type': 'ProfessionalService', '@id': base + '/#firma', name: f.nazwa, url: base + '/',
      description: f.opisKrotki, telephone: f.tel, email: f.email,
      image: base + '/assets/img/og-image.jpg', logo: base + (f.logoPelne || '/assets/img/logo-natalia-perkowska-oryginal.jpg'),
      address: { '@type': 'PostalAddress', addressLocality: f.miasto, addressRegion: f.region, addressCountry: 'PL' },
      areaServed: (f.miejscowosci || []).map(function (c) { return { '@type': 'City', name: c }; }),
      founder: { '@type': 'Person', name: f.osoba, jobTitle: f.specjalizacja },
      sameAs: same, knowsAbout: ['sesje zdjęciowe', 'fotografia lifestylowa', 'sesje rodzinne', 'sesje kobiece', 'sesje ciążowe']
    };
    var g = [biz,
      { '@type': 'WebSite', '@id': base + '/#www', url: base + '/', name: f.nazwa, inLanguage: 'pl-PL', publisher: { '@id': base + '/#firma' } },
      { '@type': 'WebPage', '@id': base + pg.url + '#strona', url: base + pg.url, name: clean(seo.title), description: clean(seo.desc), inLanguage: 'pl-PL', isPartOf: { '@id': base + '/#www' }, about: { '@id': base + '/#firma' } }];
    if (k !== 'home') {
      var crumbs = [{ '@type': 'ListItem', position: 1, name: 'Strona główna', item: base + '/' }];
      if (isPf(k)) crumbs.push({ '@type': 'ListItem', position: 2, name: 'Portfolio', item: base + '/portfolio/' });
      if (k === 'blog-post') crumbs.push({ '@type': 'ListItem', position: 2, name: 'Blog', item: base + '/blog/' });
      crumbs.push({ '@type': 'ListItem', position: crumbs.length + 1, name: pg.crumb, item: base + pg.url });
      g.push({ '@type': 'BreadcrumbList', itemListElement: crumbs });
    }
    if (k === 'regulamin') {
      var qa = ((d.strony.regulamin.faq || {}).pytania || []).filter(function (x) { return x.widoczna !== false && x.ok && x.q && x.a && clean(x.a).length > 0; });
      if (qa.length) g.push({ '@type': 'FAQPage', mainEntity: qa.map(function (x) { return { '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: clean(x.a) } }; }) });
    }
    if (k === 'blog-post' && post) {
      g.push({ '@type': 'BlogPosting', headline: post.tytul, datePublished: post.data || post.od || undefined, description: clean(seo.desc), inLanguage: 'pl-PL', url: base + pg.url,
        image: post.img ? [base + post.img] : undefined, author: { '@type': 'Person', name: f.osoba }, publisher: { '@id': base + '/#firma' }, mainEntityOfPage: { '@id': base + pg.url + '#strona' } });
    }
    // celowo bez ocen, liczby opinii i recenzji (zasada: tylko prawdziwe dane)
    return JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c');
  }

  /* ---------- HEAD ---------- */
  function renderHead(d, k, now, post) {
    var pg = info(d, k, post), seo = pg.seo, f = d.firma;
    var url = abs(d, pg.url), img = abs(d, post && post.img ? post.img : '/assets/img/og-image.jpg'), noidx = !pageVisible(d, k);
    var px = pixelId(d), i = d.integracje || {};
    var ogImg = post && post.img ? '' : '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n';
    return '<title>' + esc(clean(seo.title)) + '</title>\n' +
      '<meta name="description" content="' + esc(clean(seo.desc)) + '">\n' +
      '<meta name="robots" content="' + (noidx ? 'noindex,follow' : 'index,follow,max-image-preview:large') + '">\n' +
      '<link rel="canonical" href="' + esc(url) + '">\n' +
      '<meta property="og:type" content="' + (k === 'home' ? 'website' : 'article') + '">\n' +
      '<meta property="og:locale" content="pl_PL">\n<meta property="og:site_name" content="' + esc(f.nazwa) + '">\n' +
      '<meta property="og:title" content="' + esc(clean(seo.title)) + '">\n<meta property="og:description" content="' + esc(clean(seo.desc)) + '">\n' +
      '<meta property="og:url" content="' + esc(url) + '">\n<meta property="og:image" content="' + esc(img) + '">\n' + ogImg +
      '<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="' + esc(clean(seo.title)) + '">\n' +
      '<meta name="twitter:description" content="' + esc(clean(seo.desc)) + '">\n<meta name="twitter:image" content="' + esc(img) + '">\n' +
      '<meta name="np:fbpx" content="' + esc(px) + '">\n' +
      '<style id="np-theme">' + themeCss(d) + '</style>\n' +
      ((d.wyglad || {}).animacje === false ? '<meta name="np:anim" content="0">\n' : '') +
      (/^[0-9A-Za-z_-]{10,60}$/.test(i.turnstileSiteKey || '') ? '<meta name="np:ts" content="' + esc(i.turnstileSiteKey) + '">\n' : '') +
      (/^[0-9A-Za-z]{10,60}$/.test(i.fbWeryfikacjaDomeny || '') ? '<meta name="facebook-domain-verification" content="' + esc(i.fbWeryfikacjaDomeny) + '">\n' : '') +
      '<script type="application/ld+json" id="np-ld">' + jsonld(d, k, post) + '</script>\n';
  }
  /* ---------- własny wygląd tekstów (panel: czcionka, wielkość, interlinia, szerokość…) ---------- */
  function encStyl(p) { return String(p).replace(/\./g, '~'); }
  var FONTS = { cormorant: '"Cormorant Garamond",Georgia,serif', cormorantn: 'Cormorant,"Cormorant Garamond",Georgia,serif', bodoni: '"Bodoni Moda","Didot",Georgia,serif', inter: 'Inter,system-ui,sans-serif', playfair: '"Playfair Display",Georgia,serif', lora: 'Lora,Georgia,serif', montserrat: 'Montserrat,Inter,sans-serif', dancing: '"Dancing Script",cursive', georgia: 'Georgia,"Times New Roman",serif', arial: 'Arial,Helvetica,sans-serif', courier: '"Courier New",monospace' };
  var FONT_LBL = [['cormorantn', 'Cormorant (delikatna szeryfowa, ozdobna)'], ['playfair', 'Playfair Display (wyrazista szeryfowa)'], ['bodoni', 'Bodoni Moda (wysokokontrastowa, modowa)'], ['cormorant', 'Cormorant Garamond (elegancka szeryfowa — jak na stronie)'], ['inter', 'Inter (nowoczesna bezszeryfowa — jak na stronie)'], ['lora', 'Lora (czytelna szeryfowa)'], ['montserrat', 'Montserrat (geometryczna)'], ['dancing', 'Dancing Script (pismo odręczne)'], ['georgia', 'Georgia'], ['arial', 'Arial'], ['courier', 'Courier New (maszynowa)']];

  /* ---------- tekst sformatowany w edytorze wizualnym (HTML z białej listy znaczników) ---------- */
  var RICH_RE = /<(p|h[2-4]|ul|ol|li|blockquote|div|strong|b|em|i|u|s|span|a|br|hr|font|sub|sup)(\s[^>]*)?\/?>/i;
  function isRich(s) { return typeof s === 'string' && RICH_RE.test(s); }
  var RF = { cormorant: 'Cormorant Garamond', cormorantn: 'Cormorant', bodoni: 'Bodoni Moda', inter: 'Inter', playfair: 'Playfair Display', lora: 'Lora', montserrat: 'Montserrat', dancing: 'Dancing Script', georgia: 'Georgia', arial: 'Arial', times: 'Times New Roman', mono: 'Courier New' };
  function rfont(v) {
    v = String(v || '').toLowerCase();
    for (var k in RF) if (v.indexOf(RF[k].toLowerCase()) >= 0) return FONTS[k];
    return '';
  }
  function rcolor(v) { v = String(v || '').trim(); return /^#[0-9a-f]{3,8}$/i.test(v) || /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*[\d.]+\s*)?\)$/i.test(v) ? v : ''; }
  function rstyle(str, kind) {
    var out = [];
    String(str || '').split(';').forEach(function (d) {
      var i = d.indexOf(':'); if (i < 1) return;
      var k = d.slice(0, i).trim().toLowerCase(), v = d.slice(i + 1).trim().replace(/\s*!important$/i, ''), m, f;
      if (kind === 'span') {
        if (k === 'font-family' && (f = rfont(v))) out.push('font-family:' + f);
        else if (k === 'font-size' && (m = v.match(/^(\d{1,3}(?:\.\d{1,2})?)(px|pt|rem|em)$/i))) { var n = Number(m[1]), u = m[2].toLowerCase(); if ((u === 'px' && n >= 8 && n <= 200) || (u === 'pt' && n >= 6 && n <= 150) || ((u === 'rem' || u === 'em') && n >= .5 && n <= 12)) out.push('font-size:' + n + u); }
        else if (k === 'color' && (f = rcolor(v))) out.push('color:' + f);
        else if (k === 'font-weight' && /^(bold|700|800|900|normal|400|300|500|600)$/i.test(v)) out.push('font-weight:' + v.toLowerCase());
        else if (k === 'font-style' && /^(italic|normal)$/i.test(v)) out.push('font-style:' + v.toLowerCase());
        else if ((k === 'text-decoration' || k === 'text-decoration-line') && /^(underline|line-through|none)$/i.test(v.split(' ')[0])) out.push('text-decoration:' + v.split(' ')[0].toLowerCase());
      } else {
        if (k === 'text-align' && /^(left|center|right|justify)$/i.test(v)) out.push('text-align:' + v.toLowerCase());
        else if ((k === 'margin-left' || k === 'padding-left') && (m = v.match(/^(\d{1,3}(?:\.\d+)?)(px|rem|em)$/i))) { var q = Number(m[1]) * (m[2] === 'px' ? 1 : 16); if (q > 0 && q <= 320) out.push('margin-left:' + m[1] + m[2].toLowerCase()); }
      }
    });
    return out.join(';');
  }
  function rattr(attrs, name) { var m = new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i').exec(' ' + attrs); return m ? (m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]) : null; }
  function dec(t) { return String(t).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'); }
  function sanitizeRich(html, inlineOnly) {
    var BL = { p: 1, h2: 1, h3: 1, h4: 1, blockquote: 1, ul: 1, ol: 1, li: 1, div: 1 }, IN = { strong: 1, em: 1, u: 1, s: 1, span: 1, a: 1, sub: 1, sup: 1 };
    var MAP = { b: 'strong', i: 'em', strike: 's', del: 's', div: 'p', h1: 'h2', h5: 'h4', h6: 'h4', font: 'span' };
    var out = '', stack = [];
    String(html == null ? '' : html).replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|iframe|object|embed|svg|math|template)\b[\s\S]*?<\/\1\s*>/gi, '').split(/(<[^<>]*>)/).forEach(function (tk) {
      if (!tk) return;
      var m = /^<(\/?)([a-zA-Z0-9]+)([^<>]*?)\/?>$/.exec(tk);
      if (!m) { out += tk.replace(/&(?!(?:amp|lt|gt|quot|nbsp|#\d{1,6}|#x[0-9a-f]{1,6});)/gi, '&amp;').replace(/[<>]/g, function (c) { return c === '<' ? '&lt;' : '&gt;'; }).replace(/"/g, '&quot;'); return; }
      var close = !!m[1], tag = m[2].toLowerCase(), attrs = m[3] || '', t = MAP[tag] || tag;
      if (tag === 'br') { if (!close) out += '<br>'; return; }
      if (tag === 'hr') { if (!close && !inlineOnly) out += '<hr class="np-hr">'; return; }
      var isBl = !!BL[t], isIn = !!IN[t];
      if (!isBl && !isIn) return;
      if (isBl && inlineOnly) { if (close && (t === 'p' || t === 'li' || t === 'h2' || t === 'h3' || t === 'h4' || t === 'blockquote')) out += '<br>'; return; }
      if (close) { var i = stack.lastIndexOf(t); if (i < 0) return; while (stack.length > i) out += '</' + stack.pop() + '>'; return; }
      var at = '', st;
      if (t === 'a') {
        var href = safeUrl(dec(rattr(attrs, 'href') || ''));
        if (!href) return;
        at = ' href="' + esc(href) + '"' + (/^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : '');
      } else if (tag === 'font') {
        var fc = rcolor(rattr(attrs, 'color') || ''), ff = rfont(rattr(attrs, 'face') || '');
        st = (ff ? 'font-family:' + ff : '') + (fc ? (ff ? ';' : '') + 'color:' + fc : ''); if (st) at = ' style="' + esc(st) + '"';
      } else if (t === 'span') { st = rstyle(dec(rattr(attrs, 'style') || ''), 'span'); if (st) at = ' style="' + esc(st) + '"'; }
      else if (isBl && t !== 'ul' && t !== 'ol') { st = rstyle(dec(rattr(attrs, 'style') || ''), 'blk'); var al = rattr(attrs, 'align'); if (!/text-align/.test(st || '') && al && /^(left|center|right|justify)$/i.test(al)) st = (st ? st + ';' : '') + 'text-align:' + al.toLowerCase(); if (st) at = ' style="' + esc(st) + '"'; }
      if (isBl && t === 'p' && stack.length && stack[stack.length - 1] === 'p') out += '</p>', stack.pop();
      out += '<' + t + at + '>'; stack.push(t);
    });
    while (stack.length) out += '</' + stack.pop() + '>';
    return out;
  }
  function nr(v, a, b) { if (v === '' || v == null) return null; v = Number(v); return isFinite(v) && v >= a && v <= b ? v : null; }
  function stylCss(d) {
    var S = d.styl || {}, out = [];
    Object.keys(S).forEach(function (e) {
      if (!/^[a-zA-Z0-9~_-]{1,140}$/.test(e) || !S[e] || typeof S[e] !== 'object') return;
      var t = S[e], x = [], v;
      if (FONTS[t.ff]) x.push('font-family:' + FONTS[t.ff]);
      if ((v = nr(t.fs, 0.6, 9))) x.push('font-size:clamp(' + (v * 0.6).toFixed(2) + 'rem,calc(' + (v * 0.35).toFixed(2) + 'rem + 2.2vw),' + v + 'rem)');
      if ((v = nr(t.lh, 0.8, 3.5))) x.push('line-height:' + v);
      if ((v = nr(t.ls, -0.1, 1))) x.push('letter-spacing:' + v + 'em');
      if ([300, 400, 500, 600, 700].indexOf(Number(t.fw)) >= 0) x.push('font-weight:' + Number(t.fw));
      if (t.it === true) x.push('font-style:italic');
      if (['uppercase', 'none', 'capitalize'].indexOf(t.tt) >= 0) x.push('text-transform:' + t.tt);
      if (['left', 'center', 'right', 'justify'].indexOf(t.al) >= 0) x.push('text-align:' + t.al);
      if (hexOk(t.c)) x.push('color:' + t.c);
      if ((v = nr(t.w, 20, 99))) {
        x.push('width:' + v + '%;max-width:100%');
        var bl = t.bl || 'left';
        x.push(bl === 'center' ? 'margin-left:auto;margin-right:auto' : bl === 'right' ? 'margin-left:auto;margin-right:0' : 'margin-left:0;margin-right:auto');
      }
      if (x.length) out.push('html:root [data-s="' + e + '"]{' + x.join(';') + '}');
    });
    return out.join('');
  }
  function hexOk(c) { return /^#[0-9a-fA-F]{6}$/.test(c || ''); }
  function dark(c) { var n = parseInt(c.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255) < 140; }
  var LIGHT_INK = '--ink:#F5F4F1;--mut:#C4C3BF;--line:#4A4A47';
  // kolory i rozmiar logo z panelu (Wygląd): zmienne CSS nadpisujące domyślne z krytycznego CSS
  /* kolumny galerii wpisywane bezpośrednio w stronę (niezależnie od wersji arkusza CSS w przeglądarce); max 5 w rzędzie */
  function galStyle(d) {
    var k = Math.round(Number(((d || {}).wyglad || {}).galKol)); if (!(k >= 2 && k <= 5)) k = 5;
    return 'display:grid;grid-template-columns:repeat(' + k + ',minmax(0,1fr));--g1:' + k + ';--g2:' + Math.min(k, 4) + ';--g3:' + Math.min(k, 3);
  }
  function themeCss(d) {
    var w = d.wyglad || {}, o = [], logo = Number(w.logoSzer);
    if (logo >= 80 && logo <= 360) o.push('--logo-w:' + Math.round(logo) + 'px');
    if (hexOk(w.tloTresc)) { o.push('--bg:' + w.tloTresc); if (dark(w.tloTresc)) o.push(LIGHT_INK); }
    if (hexOk(w.tloPanele)) o.push('--bg2:' + w.tloPanele);
    if (w.fontH && FONTS[w.fontH]) o.push('--serif:' + FONTS[w.fontH] + ',Georgia,serif');
    if (w.fontB && FONTS[w.fontB]) o.push('--sans:' + FONTS[w.fontB] + ',system-ui,sans-serif');
    var sb = hexOk(w.tloMenu) ? w.tloMenu : '#FFFFFF';
    o.push('--side-bg:' + sb);
    return 'html:root{' + o.join(';') + '}' + stylCss(d) + (dark(sb) ? '.np-side,.np-mbar{' + LIGHT_INK + '}.np-logo-img{filter:invert(1) brightness(1.1)}' : '');
  }
  function headPatch(d, k, now, post) {
    var seo = info(d, k, post).seo;
    return { title: clean(seo.title), desc: clean(seo.desc), ld: jsonld(d, k, post), px: pixelId(d), noindex: !pageVisible(d, k) };
  }

  /* ---------- BODY ---------- */
  function renderBody(d, k, opt) {
    opt = opt || {};
    var prev = !!opt.preview, now = opt.now, f = d.firma, S = d.strony, P = S[k] || {}, post = opt.post;
    var out = '', pf = isPf(k);
    var STY = d.styl || {};
    function fa(p) { if (!p) return ''; var e = encStyl(p), a = prev ? ' data-f="' + p + '"' : ''; if (STY[e] && Object.keys(STY[e]).length) a += ' data-s="' + e + '"'; return a; }
    function fi(p) { return prev ? p : ''; }
    var TX = d.teksty || {};
    function tx(key, def) { return TX[key] != null && String(TX[key]).trim() !== '' ? TX[key] : def; }
    var pp = opt.postPath || '';
    function rv(i) { return ' data-rv style="--d:' + ((i || 0) * 0.08).toFixed(2) + 's"'; }
    function btn(href, text, cls, extra) { return '<a class="np-btn ' + (cls || '') + '" href="' + esc(safeUrl(href) || '#') + '"' + (extra || '') + '>' + plain(text) + '</a>'; }
    function ttl(id, text, path, tag) { return '<' + (tag || 'h1') + ' id="' + id + '-h" class="np-ttl"' + fa(path) + '>' + plain(text) + '</' + (tag || 'h1') + '>'; }
    function lines(t) {
      if (isRich(t)) return todo(sanitizeRich(t, false));
      return String(t || '').split('\n').map(function (l) { return l.trim() ? '<p>' + inline(esc(l)) + '</p>' : '<p class="np-gap" aria-hidden="true"></p>'; }).join('');
    }

    /* ===== HOME ===== */
    if (k === 'home') {
      var SL = P.slider, zs = (SL.zdjecia || []).map(function (z, i) { z = Object.assign({}, z); z._i = i; return z; }).filter(function (z) { return z.img && z.widoczna !== false; });
      var slides = zs.map(function (z, i) {
        return '<li class="np-sl' + (i === 0 ? ' on' : '') + '" role="group" aria-roledescription="slajd" aria-label="Zdjęcie ' + (i + 1) + ' z ' + zs.length + '"' + (i ? ' aria-hidden="true"' : '') + '>' +
          imgTag(z.img, z.alt, { ob: z,  cls: 'np-sl-img', df: fi('strony.home.slider.zdjecia.' + z._i + '.img'), first: i === 0, low: i > 0, fw: 1920, sw: 960, sizes: '(min-width:981px) calc(100vw - 16rem), 100vw' }) + '</li>';
      }).join('');
      var ctl = zs.length > 1 ? '<div class="np-sl-ctl"><button type="button" class="np-sl-b" data-sl-prev aria-label="Poprzednie zdjęcie">' + arrow('l') + '</button>' +
        '<ol class="np-sl-dots">' + zs.map(function (z, i) { return '<li><button type="button" data-sl-go="' + i + '" aria-label="Zdjęcie ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : '') + '><span></span></button></li>'; }).join('') + '</ol>' +
        '<button type="button" class="np-sl-b" data-sl-next aria-label="Następne zdjęcie">' + arrow('r') + '</button></div>' +
        '<button type="button" class="np-sl-pp" data-sl-pp aria-pressed="false" aria-label="Zatrzymaj automatyczną zmianę zdjęć"><span aria-hidden="true">❚❚</span></button>' : '';
      out += '<section id="start" class="np-slider" data-slider data-sek="' + clamp(SL.sek || 5, 3, 15) + '"' + (SL.auto === false ? ' data-auto="0"' : '') + ' role="region" aria-roledescription="karuzela" aria-label="Zdjęcia z sesji" aria-live="off">' +
        '<ul class="np-slides">' + slides + '</ul>' +
        '<div class="np-sl-cap"><h1 id="start-h"' + fa('strony.home.slider.h1') + '>' + plain(SL.h1) + '</h1><p' + fa('strony.home.slider.podpis') + '>' + plain(SL.podpis) + '</p></div>' + ctl + '</section>';

      var D = P.dlaczego, cols = (D.elementy || []).map(function (e, i) {
        return '<article class="np-col4"' + rv(i + 1) + '><h3' + fa('strony.home.dlaczego.elementy.' + i + '.tytul') + '>' + plain(e.tytul) + '</h3><p' + fa('strony.home.dlaczego.elementy.' + i + '.tekst') + '>' + plain(e.tekst) + '</p></article>';
      }).join('');
      out += '<section id="dlaczego-warto" class="np-blk" aria-labelledby="dlaczego-warto-h">' + ttl('dlaczego-warto', D.h2, 'strony.home.dlaczego.h2', 'h2') + '<div class="np-cols4">' + cols + '</div></section>';

      var op = ((P.opinie || {}).lista || []).map(function (o, i) { return Object.assign({ _i: i }, o); }).filter(function (o) { return o.widoczna !== false && o.tresc; });
      if (op.length) {
        out += '<section id="opinie" class="np-band np-opinie" aria-labelledby="opinie-h"><div class="np-band-in"><div class="np-ops-top"><h2 id="opinie-h" class="np-kick"' + fa('strony.home.opinie.h2') + '>' + plain(P.opinie.h2 || 'Opinie') + '</h2>' +
          (op.length > 1 ? '<div class="np-ops-ar"><button type="button" data-ops-prev aria-label="Poprzednie opinie">' + arrow('l') + '</button><button type="button" data-ops-next aria-label="Następne opinie">' + arrow('r') + '</button></div>' : '') + '</div>' +
          '<ul class="np-ops" data-ops tabindex="0" aria-label="Opinie klientów">' + op.map(function (o) {
            return '<li class="np-op"><blockquote><p' + fa('strony.home.opinie.lista.' + o._i + '.tresc') + '>„' + plain(o.tresc) + '”</p></blockquote><p class="np-who"' + fa('strony.home.opinie.lista.' + o._i + '.autor') + '>' + plain(o.autor) + (o.usluga ? '<span> · ' + plain(o.usluga) + '</span>' : '') + '</p></li>';
          }).join('') + '</ul>' +
          (safeUrl(P.opinie.linkGoogle) ? '<p class="np-note"><a href="' + esc(safeUrl(P.opinie.linkGoogle)) + '" rel="noopener" target="_blank">Zobacz opinie w Google</a></p>' : '') + '</div></section>';
      }

      var IG = P.instagram || {}, igz = (IG.zdjecia || []).map(function (z, i) { return Object.assign({ _i: i }, z); }).filter(function (z) { return z.img && z.widoczna !== false; });
      if (IG.on !== false && igz.length && safeUrl(f.ig)) {
        out += '<section id="instagram" class="np-ig" aria-labelledby="instagram-h"><h2 id="instagram-h" class="np-kick"' + fa('strony.home.instagram.h2') + '>' + plain(IG.h2 || 'Obserwuj nas na Instagramie') + '</h2>' +
          '<div class="np-ig-in"><ul class="np-ig-grid">' + igz.map(function (z) {
            return '<li' + fa('strony.home.instagram.zdjecia.' + z._i + '.img') + '>' + imgTag(z.img, z.alt, { ob: z, thumb: 1, cls: 'np-ig-img', sizes: '(max-width:620px) 33vw, (max-width:980px) 33vw, 15vw' }) + '</li>';
          }).join('') + '</ul><a class="np-ig-btn" href="' + esc(safeUrl(f.ig)) + '" rel="noopener" target="_blank"' + fa('strony.home.instagram.btn') + '>' + plain(IG.btn || ('Instagram ' + f.igNazwa)) + '</a></div></section>';
      }
    }

    /* ===== PORTFOLIO — przegląd ===== */
    else if (k === 'portfolio') {
      var T0 = P.tlo, tiles = pfKeys(d).map(function (key) {
        var c = S[key], z0 = (c.zdjecia || []).filter(function (z) { return z.img && z.widoczna !== false; })[0];
        return '<li><a class="np-tile" href="' + pageByKey(key, d).url + '">' + (z0 ? imgTag(z0.img, z0.alt, { ob: z0,  cls: 'np-tile-img', thumb: 1, sizes: '(max-width:700px) 50vw, 20vw' }) : '') + '<span class="np-tile-t"' + fa('strony.' + key + '.menu') + '>' + plain(c.menu) + '</span></a></li>';
      }).join('');
      var pw = nr(T0.szer, 40, 100) || 96;
      out += '<section id="start" class="np-pg np-pf-over" style="width:' + pw + '%" aria-labelledby="start-h">' + ttl('start', T0.h1, 'strony.portfolio.tlo.h1') + (T0.wstep ? '<p class="np-lead"' + fa('strony.portfolio.tlo.wstep') + '>' + plain(T0.wstep) + '</p>' : '') +
        '<ul class="np-tiles">' + tiles + '</ul>' +
        (T0.tekst && String(T0.tekst).trim() ? '<div class="np-pf-txt"><div class="np-prose"' + fa('strony.portfolio.tlo.tekst') + '>' + fmt(T0.tekst) + '</div></div>' : '') + '</section>';
    }

    /* ===== PORTFOLIO — kategoria: galeria + tekst SEO ===== */
    else if (pf) {
      var zd = (P.zdjecia || []).map(function (z, i) { return Object.assign({ _i: i }, z); }).filter(function (z) { return z.img && z.widoczna !== false; });
      out += '<section id="start" class="np-pg np-gal" aria-labelledby="start-h">' + ttl('start', P.h1, 'strony.' + k + '.h1') +
        '<ul class="np-grid" data-grid style="' + galStyle(d) + '">' + zd.map(function (z, i) {
          return '<li><a class="np-g" href="' + esc(safeUrl(z.img)) + '" data-lb data-n="' + (i + 1) + '"' + fa('strony.' + k + '.zdjecia.' + z._i + '.img') + '>' + imgTag(z.img, z.alt, { ob: z,  cls: 'np-g-img', thumb: 1, sizes: '(max-width:620px) 50vw, (max-width:980px) 33vw, 18vw', first: i < 5 }) + '</a></li>';
        }).join('') + '</ul></section>';
      out += '<section id="tekst" class="np-seo" aria-label="Więcej o sesjach"><div class="np-prose"' + fa('strony.' + k + '.tekst') + '>' + fmt(P.tekst) + '</div>' +
        '<div class="np-actions np-c">' + btn('/kontakt/#formularz', tx('cta_termin', 'Zapytaj o termin')) + btn('/cennik/', tx('cta_cennik', 'Zobacz cennik'), 'np-btn-line') + '</div></section>';
    }

    /* ===== CENNIK ===== */
    else if (k === 'cennik') {
      var T1 = P.tlo;
      out += '<section id="start" class="np-pg" aria-labelledby="start-h">' + ttl('start', T1.h1, 'strony.cennik.tlo.h1') + '<div class="np-intro np-prose"' + fa('strony.cennik.tlo.tekst') + '>' + fmt(T1.tekst) + '</div></section>';
      var pk = (d.pakiety || []).filter(function (p) { return p.widoczna !== false; }).map(function (p, i) {
        var idx = (d.pakiety || []).indexOf(p), det = p.szczegoly || [p.zdjecia, p.czas ? 'czas trwania sesji: ' + p.czas : '', p.opis].filter(Boolean).join('\n');
        return '<article class="np-pk"' + rv(i + 1) + '>' + (p.img && p.imgOn !== false ? '<div class="np-pk-img">' + imgTag(p.img, p.alt, { ob: p,  df: fi('pakiety.' + idx + '.img'), sizes: '(max-width:760px) 100vw, 30vw' }) + '</div>' : '') +
          '<h3' + fa('pakiety.' + idx + '.nazwa') + '>' + plain(p.nazwa) + '</h3><div class="np-pk-d"' + fa('pakiety.' + idx + '.szczegoly') + '>' + lines(det) + '</div>' +
          '<p class="np-pk-p"><span>' + plain(p.cena) + '</span></p>' + btn('/kontakt/?temat=' + encodeURIComponent(p.nazwa) + '#formularz', P.pakiety.btn || tx('cta_termin', 'Zapytaj o termin'), 'np-btn-line') + '</article>';
      }).join('');
      out += '<section id="pakiety" class="np-blk" aria-labelledby="pakiety-h">' + ttl('pakiety', P.pakiety.h2, 'strony.cennik.pakiety.h2', 'h2') + '<div class="np-pks">' + pk + '</div>' +
        (P.uwaga ? '<p class="np-note np-c"' + fa('strony.cennik.uwaga') + '>' + plain(P.uwaga) + '</p>' : '') + '</section>';
      var V = P.vouchery;
      out += '<section id="vouchery" class="np-band" aria-labelledby="vouchery-h"><div class="np-band-in np-vch"><div class="np-vch-t">' + ttl('vouchery', V.h2, 'strony.cennik.vouchery.h2', 'h2') +
        '<div class="np-prose"' + fa('strony.cennik.vouchery.tekst') + '>' + fmt(V.tekst) + '</div><div class="np-actions">' + btn('/kontakt/?temat=' + encodeURIComponent('Voucher na sesję') + '#formularz', V.btn || 'Zapytaj o voucher') + '</div></div>' +
        (V.img && V.imgOn !== false ? '<div class="np-vch-i">' + imgTag(V.img, V.alt, { ob: V,  df: fi('strony.cennik.vouchery.img'), sizes: '(max-width:760px) 100vw, 40vw' }) + '</div>' : '') + '</div>' +
        ((V.przyklady || []).filter(function (x) { return x.widoczna !== false && x.nazwa; }).length ? '<ul class="np-vcs">' + (V.przyklady || []).map(function (x, i) { return { x: x, i: i }; }).filter(function (o) { return o.x.widoczna !== false && o.x.nazwa; }).map(function (o) {
          return '<li class="np-vc"' + rv(o.i + 1) + '><p class="np-vc-k">Voucher podarunkowy</p><h3' + fa('strony.cennik.vouchery.przyklady.' + o.i + '.nazwa') + '>' + plain(o.x.nazwa) + '</h3><p' + fa('strony.cennik.vouchery.przyklady.' + o.i + '.opis') + '>' + plain(o.x.opis) + '</p>' + (o.x.cena ? '<p class="np-vc-p"><span>' + plain(o.x.cena) + '</span></p>' : '') +
            '<a class="np-btn np-btn-line" href="/kontakt/?temat=' + encodeURIComponent(o.x.nazwa) + '#formularz">' + plain(tx('vouch_btn', 'Zapytaj o voucher')) + '</a></li>'; }).join('') + '</ul>' : '') + '</section>';
    }

    /* ===== REGULAMIN + FAQ ===== */
    else if (k === 'regulamin') {
      out += '<section id="start" class="np-pg" aria-labelledby="start-h">' + ttl('start', P.tlo.h1, 'strony.regulamin.tlo.h1') +
        '<div class="np-prose np-legal"' + fa('strony.regulamin.tekst') + '>' + fmt(P.tekst) + '</div>' + (P.aktualizacja ? '<p class="np-note">Ostatnia aktualizacja: ' + plain(P.aktualizacja) + '</p>' : '') + '</section>';
      var qs = ((P.faq || {}).pytania || []).map(function (x, i) { return Object.assign({ _i: i }, x); }).filter(function (x) { return x.widoczna !== false && x.q; });
      out += '<section id="faq" class="np-blk" aria-labelledby="faq-h">' + ttl('faq', (P.faq || {}).h2 || 'FAQ', 'strony.regulamin.faq.h2', 'h2') + '<div class="np-faqs">' + qs.map(function (x, i) {
        return '<details class="np-faq"' + rv(Math.min(i, 5)) + '><summary' + fa('strony.regulamin.faq.pytania.' + x._i + '.q') + '>' + plain(x.q) + '</summary><div class="np-prose">' + fmt(x.a) + '</div></details>';
      }).join('') + '</div><div class="np-actions np-c">' + btn('/kontakt/#formularz', tx('faq_cta', 'Nie znalazłaś odpowiedzi? Zapytaj mnie'), 'np-btn-line') + '</div></section>';
    }

    /* ===== KONTAKT ===== */
    else if (k === 'kontakt') {
      var T2 = P.tlo, mapq = encodeURIComponent(f.mapaZapytanie || f.miasto);
      var short = function (u) { return String(u || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''); };
      var ct = [
        '<li' + fa('firma.telTxt') + '><a href="tel:' + esc(f.tel) + '">' + iconO('tel') + '<span>' + plain(f.telTxt) + '</span></a></li>',
        '<li' + fa('firma.email') + '><a href="mailto:' + esc(f.email) + '">' + iconO('mail') + '<span>' + plain(f.email) + '</span></a></li>',
        safeUrl(f.ig) ? '<li><a href="' + esc(safeUrl(f.ig)) + '" rel="noopener" target="_blank">' + iconO('ig') + '<span>' + plain(f.igNazwa) + '</span></a></li>' : '',
        safeUrl(f.fb) ? '<li><a href="' + esc(safeUrl(f.fb)) + '" rel="noopener" target="_blank">' + iconO('fb') + '<span>' + esc(short(f.fb)) + '</span></a></li>' : '',
        safeUrl(f.gbp) ? '<li><a href="' + esc(safeUrl(f.gbp)) + '" rel="noopener" target="_blank">' + iconO('pin') + '<span>Profil Firmy w Google</span></a></li>' : ''
      ].join('');
      out += '<section id="start" class="np-pg" aria-labelledby="start-h">' + ttl('start', T2.h1, 'strony.kontakt.tlo.h1') + '<div class="np-intro np-prose"' + fa('strony.kontakt.tlo.tekst') + '>' + fmt(T2.tekst) + '</div>' +
        '<ul class="np-cts">' + ct + '</ul><p class="np-note np-c">' + plain(f.specjalizacja) + ' · ' + plain(f.miasto) + '. Obszar działania: ' + plain(f.obszar) + '.</p></section>';
      var kl = esc(d.rodo.klauzula).replace(/\{(\w+)\}/g, function (m, n) { return plain(d.rodo[n] || ''); });
      out += '<section id="formularz" class="np-band np-formband" aria-labelledby="formularz-h"><div class="np-band-in"><h2 id="formularz-h" class="np-sr">Formularz kontaktowy</h2>' +
        '<form class="np-form" id="np-form" action="/api/formularz" method="post" novalidate><p class="np-sr" id="np-req">Pola oznaczone gwiazdką są wymagane.</p>' +
        '<p class="np-hp" aria-hidden="true"><label>Nie wypełniaj tego pola<input type="text" name="www" tabindex="-1" autocomplete="off"></label></p>' +
        '<div class="np-fld"><label for="f-imie">' + plain(tx('f_imie', 'Imię')) + ' <span aria-hidden="true">*</span></label><input id="f-imie" name="imie" type="text" autocomplete="given-name" required aria-required="true" maxlength="80"><span class="np-err" data-err="imie"></span></div>' +
        '<div class="np-fld"><label for="f-nazwisko">' + plain(tx('f_nazwisko', 'Nazwisko')) + ' <span aria-hidden="true">*</span></label><input id="f-nazwisko" name="nazwisko" type="text" autocomplete="family-name" required aria-required="true" maxlength="80"><span class="np-err" data-err="nazwisko"></span></div>' +
        '<div class="np-fld np-fld-w"><label for="f-email">' + plain(tx('f_email', 'E-mail')) + ' <span aria-hidden="true">*</span></label><input id="f-email" name="email" type="email" autocomplete="email" required aria-required="true" maxlength="120" inputmode="email"><span class="np-err" data-err="email"></span></div>' +
        '<div class="np-fld np-fld-w"><label for="f-wiad">' + plain(tx('f_wiadomosc', 'Wiadomość')) + ' <span aria-hidden="true">*</span></label><textarea id="f-wiad" name="wiadomosc" rows="5" required aria-required="true" maxlength="2000"></textarea><span class="np-err" data-err="wiadomosc"></span></div>' +
        '<div class="np-fld np-fld-w" data-turnstile></div>' +
        '<div class="np-fld np-fld-w np-fsub"><button class="np-btn" type="submit">' + plain(tx('f_wyslij', 'Wyślij')) + '</button><p class="np-fst" role="status" aria-live="polite"></p></div></form>' +
        '<p class="np-rodo"' + fa('rodo.klauzula') + '>' + kl + ' <a href="/polityka-prywatnosci/">Polityka prywatności</a>.</p>' +
        '<div class="np-map" data-map="https://www.google.com/maps?q=' + mapq + '&amp;output=embed"><a class="np-btn np-btn-line" href="https://www.google.com/maps/search/?api=1&amp;query=' + mapq + '" rel="noopener" target="_blank">Otwórz ' + esc(f.miasto) + ' w Mapach Google</a> <button type="button" class="np-btn np-btn-line" data-showmap>Pokaż mapę</button></div></div></section>';
    }

    /* ===== BLOG: lista ===== */
    else if (k === 'blog') {
      var wp = aktywneWpisy(d, now);
      out += '<section id="start" class="np-pg np-pg-wide" aria-labelledby="start-h">' + ttl('start', P.tlo.h1, 'strony.blog.tlo.h1') + (P.tlo.wstep ? '<p class="np-lead"' + fa('strony.blog.tlo.wstep') + '>' + plain(P.tlo.wstep) + '</p>' : '') +
        (wp.length ? '<div class="np-posts">' + wp.map(function (w, i) {
          var u = '/blog/' + postSlug(w) + '/', wi = (P.wpisy || []).indexOf(w);
          return '<article class="np-post"' + rv(i % 3 + 1) + fa('strony.blog.wpisy.' + wi + '.tytul') + '>' + (w.img ? '<a class="np-post-img" href="' + u + '" tabindex="-1" aria-hidden="true">' + imgTag(w.img, '', { ob: w, sizes: '(max-width:760px) 100vw, 30vw' }) + '</a>' : '') +
            '<p class="np-date">' + esc(fmtDate(w.data || w.od)) + '</p><h2 class="np-post-t"><a href="' + u + '">' + plain(w.tytul) + '</a></h2><p>' + plain(w.skrot || skrot(w.tresc)) + '</p><a class="np-link" href="' + u + '" aria-label="Czytaj dalej: ' + esc(w.tytul) + '">' + plain(tx('blog_czytaj', 'Czytaj dalej')) + '</a></article>';
        }).join('') + '</div>' : '<p class="np-lead">Wkrótce pojawią się tu pierwsze wpisy.</p>') + '</section>';
    }

    /* ===== BLOG: wpis ===== */
    else if (k === 'blog-post' && post) {
      out += '<article id="start" class="np-pg np-article" aria-labelledby="start-h"><p class="np-crumb"><a href="/blog/">' + plain(tx('blog_wszystkie', '← Wszystkie wpisy')) + '</a></p><p class="np-date">' + esc(fmtDate(post.data || post.od)) + '</p>' +
        ttl('start', post.tytul, pp ? pp + 'tytul' : '') + (post.img && post.imgOn !== false ? '<div class="np-art-img">' + imgTag(post.img, post.alt, { ob: post,  df: pp ? fi(pp + 'img') : '', first: true, sizes: '(min-width:981px) 52rem, 100vw' }) + '</div>' : '') +
        '<div class="np-prose"' + (pp ? fa(pp + 'tresc') : '') + '>' + fmt(post.tresc) + '</div><div class="np-actions"><a class="np-btn" href="/kontakt/#formularz">' + plain(tx('blog_cta', 'Zapytaj o termin sesji')) + '</a><a class="np-btn np-btn-line" href="/blog/">' + plain(tx('blog_wiecej', 'Więcej wpisów')) + '</a></div></article>';
    }

    /* ===== O MNIE ===== */
    else if (k === 'o-mnie') {
      out += '<section id="start" class="np-pg np-pg-wide np-about" aria-labelledby="start-h"><div class="np-about-i">' + (P.img && P.imgOn !== false ? '<div class="np-about-img">' + imgTag(P.img, P.alt, { ob: P,  df: fi('strony.o-mnie.img'), first: true, sizes: '(max-width:900px) 90vw, 32vw' }) + '</div>' : '') +
        '<div class="np-about-t">' + ttl('start', P.h1, 'strony.o-mnie.h1') + (P.cytat ? '<p class="np-quote"' + fa('strony.o-mnie.cytat') + '>„' + plain(P.cytat) + '”</p>' : '') + '<div class="np-prose"' + fa('strony.o-mnie.tekst') + '>' + fmt(P.tekst) + '</div>' +
        '<div class="np-actions">' + btn('/kontakt/#formularz', tx('cta_termin', 'Zapytaj o termin')) + btn('/portfolio/', tx('cta_portfolio', 'Zobacz portfolio'), 'np-btn-line') + '</div></div></div></section>';
    }

    /* ===== POLITYKA ===== */
    else if (k === 'polityka') {
      out += '<section id="start" class="np-pg" aria-labelledby="start-h">' + ttl('start', P.tlo.h1, 'strony.polityka.tlo.h1') + '<div class="np-prose np-legal">' + polityka(d) + (P.dodatek ? fmt(P.dodatek) : '') + '</div></section>';
    }

    /* ----- menu boczne, stopka ----- */
    var cur = k === 'blog-post' ? '/blog/' + postSlug(post || {}) + '/' : pageByKey(k, d).url;
    function isCur(mk) { return k === mk || (mk === 'portfolio' && pf) || (mk === 'blog' && k === 'blog-post'); }
    var mi = menuItems(d, now);
    var nav = mi.map(function (m) {
      var p = pageByKey(m.k), exact = cur === p.url, c = exact ? ' aria-current="page"' : (isCur(m.k) ? ' aria-current="true"' : '');
      if (m.k === 'portfolio') {
        var op2 = isCur('portfolio');
        return '<li class="np-has-sub' + (op2 ? ' open' : '') + '"><div class="np-row"><a href="' + p.url + '"' + c + '>' + plain(m.e) + '</a><button type="button" class="np-sub-t" aria-expanded="' + (op2 ? 'true' : 'false') + '" aria-controls="np-sub" aria-label="Pokaż kategorie portfolio"><span aria-hidden="true"></span></button></div>' +
          '<ul id="np-sub" class="np-sub">' + pfKeys(d).map(function (key) { var u = pageByKey(key, d).url; return '<li><a href="' + u + '"' + (cur === u ? ' aria-current="page"' : '') + '>' + plain(S[key].menu) + '</a></li>'; }).join('') + '</ul></li>';
      }
      return '<li><a href="' + p.url + '"' + c + '>' + plain(m.e) + '</a></li>';
    }).join('');
    var side = '<aside class="np-side" id="np-side"><div class="np-side-in"><a class="np-logo" href="/" aria-label="' + esc(f.nazwa) + ' — strona główna"><img class="np-logo-img" src="' + esc(safeUrl(f.logoCiemne)) + '" width="233" height="89" alt="' + esc(f.nazwa) + '" decoding="async"></a>' +
      '<button type="button" class="np-burger" aria-expanded="false" aria-controls="np-menu"><span class="np-burger-t">' + plain(tx('menu_label', 'Menu')) + '</span><span class="np-burger-i" aria-hidden="true"></span></button>' +
      '<div id="np-menu" class="np-menu"><nav aria-label="Menu główne"><ul class="np-nav">' + nav + '</ul></nav>' +
      '<div class="np-side-ft"><p class="np-soc"><a href="' + esc(safeUrl(f.ig)) + '" rel="noopener" target="_blank" aria-label="Instagram — ' + esc(f.igNazwa) + '">' + icon('ig') + '</a><a href="' + esc(safeUrl(f.fb)) + '" rel="noopener" target="_blank" aria-label="Facebook — ' + esc(f.nazwa) + '">' + icon('fb') + '</a>' +
      '<button type="button" class="np-lock" data-panel aria-label="Panel administratora — zaloguj się">' + icon('lock') + '</button></p>' +
      '<p class="np-side-ct"><a href="tel:' + esc(f.tel) + '">' + esc(f.telTxt) + '</a></p></div></div></div></aside>';
    var fbOn = !!pixelId(d);
    var foot = '<footer class="np-ftr"><p>© ' + new Date().getFullYear() + ' ' + esc(f.nazwa) + '. ' + plain(f.specjalizacja) + ' · ' + plain(f.miasto) + '. Obszar działania: ' + plain(f.obszar) + '.</p>' +
      '<p class="np-ftr-l"><a href="/polityka-prywatnosci/">Polityka prywatności</a> · <a href="/regulamin/">Regulamin</a>' + (fbOn ? ' · <button type="button" class="np-link" data-cookies>Ustawienia cookies</button>' : '') +
      ' · <button type="button" class="np-link" data-panel>Panel administratora</button></p></footer>' +
      '<div class="np-credit"><a href="' + esc(safeUrl(d.stopka.autorUrl)) + '" rel="noopener" target="_blank" aria-label="' + esc(d.stopka.autor) + ' — otwiera się w nowej karcie"><span>Strona wykonana przez</span><img src="' + esc(safeUrl(d.stopka.logo || '/assets/img/logo-stronyaiwroclaw.png')) + '" width="127" height="22" alt="Strony AI Wrocław" loading="lazy" decoding="async"></a></div>';
    var mbar = '<div class="np-mbar"><a class="np-btn" href="tel:' + esc(f.tel) + '">' + plain(tx('mbar_dzwon', 'Zadzwoń')) + '</a><a class="np-btn np-btn-line" href="/kontakt/#formularz">' + plain(tx('mbar_napisz', 'Napisz')) + '</a></div>';
    var fbev = k === 'cennik' ? 'ViewContent:Cennik' : pf ? 'ViewContent:Portfolio' : '';
    return side + '<div class="np-col"><main id="tresc"' + (fbev ? ' data-fb="' + fbev + '"' : '') + '>' + out + '</main>' + foot + '</div>' + mbar;
  }

  /* ---------- polityka prywatności ---------- */
  function polityka(d) {
    var f = d.firma, r = d.rodo, px = pixelId(d);
    var P = function (t) { return '<p>' + plain(t) + '</p>'; };
    return '<h2>1. Administrator danych</h2>' + P('Administratorem danych osobowych jest ' + r.administrator + ', ' + r.adres + ', NIP: ' + r.nip + '. Kontakt w sprawach danych: ' + f.email + ', tel. ' + f.telTxt + '.') +
      '<h2>2. Formularz kontaktowy i korespondencja</h2>' + P('Dane podane w formularzu (imię, nazwisko, e-mail i treść wiadomości) przetwarzamy w celu odpowiedzi na zapytanie, przygotowania oferty i umówienia sesji — na podstawie art. 6 ust. 1 lit. b RODO (działania przed zawarciem umowy) oraz lit. f RODO (prawnie uzasadniony interes: odpowiedź na wiadomość). Dane przechowujemy do zakończenia korespondencji, najdłużej 12 miesięcy; w razie zawarcia umowy — przez czas wynikający z przepisów (np. rachunkowych i podatkowych). Wysłanie formularza nie wymaga zgody, a podanie danych jest dobrowolne, lecz niezbędne do odpowiedzi.') +
      '<h2>3. Odbiorcy danych i przekazywanie poza EOG</h2>' + P('Odbiorcami danych są dostawcy usług, z których korzystamy: Cloudflare, Inc. (hosting strony, USA), dostawca poczty elektronicznej obsługujący wiadomości z formularza [DO UZUPEŁNIENIA przy wdrożeniu — np. Resend / Google Gmail]. Przekazanie danych do USA odbywa się na podstawie standardowych klauzul umownych lub certyfikacji w ramach EU-US Data Privacy Framework.') +
      '<h2>4. Pliki cookies i podobne technologie</h2>' + P('Niezbędne: zapamiętanie Twojego wyboru w banerze cookies (wpis np_zgoda w pamięci przeglądarki) oraz — wyłącznie dla zalogowanej osoby zarządzającej stroną — ciasteczko sesji panelu administracyjnego (HttpOnly, Secure, SameSite=Strict, do 8 godzin).') +
      (px ? P('Opcjonalne — Piksel Facebooka (Meta): jeśli klikniesz „Akceptuję”, załadujemy Piksel Meta Platforms Ireland Ltd. Piksel zapisuje identyfikatory w ciasteczkach (_fbp — do ok. 90 dni, _fbc) i przesyła do Meta adres IP, dane przeglądarki oraz informacje o odwiedzanych podstronach i zdarzeniach: wyświetlenie strony (PageView), wyświetlenie cennika lub portfolio (ViewContent), kliknięcie w telefon lub e-mail (Contact) oraz wysłanie formularza (Lead — bez treści Twojej wiadomości i danych osobowych). Cel: mierzenie skuteczności reklam i dopasowywanie reklam do osób zainteresowanych ofertą. Podstawa: Twoja zgoda (art. 6 ust. 1 lit. a RODO oraz przepisy o komunikacji elektronicznej). W zakresie zbierania danych przez Piksel administrator i Meta Platforms Ireland Ltd. są współadministratorami (art. 26 RODO); dane mogą być przekazywane do USA na podstawie DPF lub standardowych klauzul umownych. Zgodę możesz w każdej chwili wycofać przyciskiem „Ustawienia cookies” w stopce — wycofanie nie wpływa na zgodność z prawem wcześniejszego przetwarzania. Odmowa nie ogranicza korzystania ze strony.') :
        P('Strona nie używa obecnie cookies analitycznych ani marketingowych. Jeśli w przyszłości włączymy narzędzia takie jak Piksel Facebooka, pojawi się baner z równorzędnymi przyciskami „Akceptuję” i „Odrzuć”, a narzędzia załadują się dopiero po Twojej zgodzie.')) +
      '<h2>5. Twoje prawa</h2>' + P('Masz prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, sprzeciwu wobec przetwarzania opartego na prawnie uzasadnionym interesie, przenoszenia danych oraz wniesienia skargi do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa). Aby skorzystać z praw, napisz na ' + f.email + '.') +
      '<h2>6. Bezpieczeństwo</h2>' + P('Strona działa wyłącznie przez HTTPS. Formularz jest chroniony przed spamem bez śledzenia (pole-pułapka, limit wysyłek, opcjonalnie Cloudflare Turnstile). Dane z formularza nie są zapisywane w pamięci przeglądarki ani w adresie URL.') +
      (d.strony.polityka.aktualizacja ? '<p class="np-note">Aktualizacja polityki: ' + plain(d.strony.polityka.aktualizacja) + '</p>' : '');
  }

  /* ---------- sitemap / robots ---------- */
  function sitemap(d, now, lastmod) {
    var base = (d.domena || '').replace(/\/$/, ''), u = [];
    PAGES.filter(function (p) { return !isPf(p.k); }).concat(pfKeys(d).map(function (k) { return pfPage(k, d); })).filter(function (p) { return pageVisible(d, p.k); }).forEach(function (p) { u.push({ url: p.url, f: p.k === 'home' ? 'weekly' : 'monthly', pr: p.k === 'home' ? '1.0' : p.k === 'polityka' || p.k === 'regulamin' ? '0.3' : isPf(p.k) ? '0.9' : '0.8', lm: lastmod }); });
    aktywneWpisy(d, now).forEach(function (w) { u.push({ url: '/blog/' + postSlug(w) + '/', f: 'monthly', pr: '0.6', lm: String(w.data || w.od || lastmod || '').slice(0, 10) || lastmod }); });
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      u.map(function (x) { return '  <url><loc>' + base + x.url + '</loc>' + (x.lm ? '<lastmod>' + x.lm + '</lastmod>' : '') + '<changefreq>' + x.f + '</changefreq><priority>' + x.pr + '</priority></url>'; }).join('\n') + '\n</urlset>\n';
  }
  function robots(d) {
    return 'User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ' + (d.domena || '').replace(/\/$/, '') + '/sitemap.xml\n';
  }

  return { PAGES: PAGES, PF: PF, themeCss: themeCss, FONTS: FONTS, isRich: isRich, sanitizeRich: sanitizeRich, encStyl: encStyl, FONT_LBL: FONT_LBL, isPf: isPf, pfAll: pfAll, pfKeys: pfKeys, pfPage: pfPage, MENU_KEYS: MENU_KEYS, esc: esc, fmt: fmt, plain: plain, clean: clean, safeUrl: safeUrl, merge: merge, clone: clone, get: get, set: set, today: today, status: status,
    aktywneWpisy: aktywneWpisy, opinieWidoczne: opinieWidoczne, pageVisible: pageVisible, menuItems: menuItems, menuAll: menuAll, pixelId: pixelId, pageByKey: pageByKey, pageByPath: pageByPath,
    resolve: resolve, findPost: findPost, postSlug: postSlug, slugify: slugify, info: info,
    renderHead: renderHead, renderBody: renderBody, headPatch: headPatch, jsonld: jsonld, sitemap: sitemap, robots: robots, fmtDate: fmtDate, polityka: polityka, imgTag: imgTag };
});
