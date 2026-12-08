// Buduje statyczne pliki HTML (treść widoczna dla Google bez JavaScriptu) z danych początkowych: node narzedzia/zbuduj.mjs
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), PUB = join(ROOT, 'public');
const DANE = require(join(PUB, 'assets/js/dane.js')), R = require(join(PUB, 'assets/js/render.js'));
const tpl = readFileSync(join(ROOT, 'szablony/strona.html'), 'utf8'), crit = readFileSync(join(ROOT, 'szablony/krytyczny.css'), 'utf8').trim();
// strony z poprzedniej wersji (przekierowania w _redirects) i wpisy bloga sprzed przebudowy
for (const d of ['oferta', 'opinie', 'faq', 'aktualnosci', 'bony', 'blog']) rmSync(join(PUB, d), { recursive: true, force: true });
const today = new Date().toISOString().slice(0, 10);
import { createHash } from 'crypto';
import { readdirSync } from 'fs';
// wersja zasobów (CSS/JS) = skrót ich zawartości; dopisywana do adresów, żeby przeglądarka i CDN nigdy nie trzymały starych stylów po wdrożeniu
const VH = createHash('sha1');
for (const d of ['assets/css', 'assets/js']) { try { for (const f of readdirSync(join(PUB, d)).sort()) if (/\.(css|js)$/.test(f) && f !== 'krytyczny.css') VH.update(readFileSync(join(PUB, d, f))); } catch (e) {} }
VH.update(crit);
const VER = VH.digest('hex').slice(0, 10);
const bust = (html) => html.replace(/(\/assets\/(?:css|js)\/[\w.-]+\.(?:css|js))(?=["'])/g, '$1?v=' + VER);
const w = (rel, txt) => { const p = join(PUB, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, /\.html$/.test(rel) ? bust(txt) : txt); };

function preload(body) {
  const m = body.match(/<img class="np-sl-img" src="([^"]+)"(?: srcset="([^"]+)" sizes="([^"]+)")?/);
  if (!m) return '';
  return '<link rel="preload" as="image" href="' + m[1] + '"' + (m[2] ? ' imagesrcset="' + m[2] + '" imagesizes="' + m[3] + '"' : '') + ' fetchpriority="high">\n';
}
function page(k, file, post) {
  const body = R.renderBody(DANE, k, { post });
  const html = tpl.replace('{{HEAD}}', () => R.renderHead(DANE, k, undefined, post)).replace('{{BODY}}', () => body).replace('{{KEY}}', k)
    .replace('{{KRYTYCZNY}}', () => crit).replace('{{PRELOAD_IMG}}', () => preload(body));
  w(file, html);
}
R.PAGES.forEach((p) => page(p.k, p.file));
// wpisy bloga (opublikowane w danych początkowych) — kolejne wpisy dodane w panelu renderuje SSR (functions/_middleware.js)
R.aktywneWpisy(DANE).forEach((post) => page('blog-post', 'blog/' + R.postSlug(post) + '/index.html', post));
// 404 — z linkiem do strony głównej
{
  const body = R.renderBody(DANE, 'polityka').replace(/<main id="tresc">[\s\S]*<\/main>/, '<main id="tresc"><section class="np-pg" aria-labelledby="b404"><h1 id="b404" class="np-ttl">Nie znaleziono strony</h1><p class="np-lead">Takiej strony nie ma lub została przeniesiona.</p><div class="np-actions np-c"><a class="np-btn" href="/">Wróć na stronę główną</a><a class="np-btn np-btn-line" href="/kontakt/">Kontakt</a></div></section></main>');
  const head = '<title>Nie znaleziono strony | ' + DANE.firma.nazwa + '</title>\n<meta name="robots" content="noindex">\n<meta name="np:fbpx" content="' + R.pixelId(DANE) + '">\n';
  const html = tpl.replace(/<!--NP:HEAD-->[\s\S]*?<!--\/NP:HEAD-->/, head).replace(/<!--NP:BODY-->[\s\S]*?<!--\/NP:BODY-->/, body).replace('{{KEY}}', '404').replace('{{KRYTYCZNY}}', () => crit).replace('{{PRELOAD_IMG}}', '');
  w('404.html', html);
}
w('assets/css/krytyczny.css', crit + '\n'); // używany przez podgląd w panelu
w('sitemap.xml', R.sitemap(DANE, undefined, today));
w('robots.txt', R.robots(DANE));
w('site.webmanifest', JSON.stringify({ name: DANE.firma.nazwa, short_name: 'N. Perkowska', lang: 'pl', start_url: '/', display: 'standalone', background_color: '#F5F4F1', theme_color: '#F5F4F1',
  icons: [{ src: '/assets/icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/assets/icons/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2));
w('_routes.json', JSON.stringify({ version: 1, include: ['/*'], exclude: ['/assets/*', '/favicon*', '/apple-touch-icon.png', '/robots.txt', '/site.webmanifest'] }, null, 2));
// stare adresy → nowe (301)
w('_redirects', `/oferta /cennik/ 301
/oferta/ /cennik/ 301
/bony /cennik/#vouchery 301
/bony/ /cennik/#vouchery 301
/faq /regulamin/#faq 301
/faq/ /regulamin/#faq 301
/opinie /#opinie 301
/opinie/ /#opinie 301
/aktualnosci /blog/ 301
/aktualnosci/ /blog/ 301
`);
w('_headers', `/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'inline-speculation-rules' https://connect.facebook.net https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://*.facebook.com https://*.facebook.net; font-src 'self'; connect-src 'self' https://*.facebook.com https://*.facebook.net https://challenges.cloudflare.com; frame-src 'self' https://www.google.com https://challenges.cloudflare.com; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'
/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/assets/img/*
  Cache-Control: public, max-age=2592000
/assets/js/*
  Cache-Control: public, max-age=0, must-revalidate
/assets/css/*
  Cache-Control: public, max-age=0, must-revalidate
`);
console.log('Zbudowano', R.PAGES.length + R.aktywneWpisy(DANE).length, 'stron + 404, sitemap.xml, robots.txt, manifest, _headers, _routes.json');
