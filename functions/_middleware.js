import DANE from '../public/assets/js/dane.js';
import NPR from '../public/assets/js/render.js';
import { kvGet } from '../lib/serwer.js';
// SSR treści zapisanych w panelu: do statycznego HTML (zawsze zawierającego treść początkową) wstrzykujemy aktualne dane z KV,
// więc Google widzi zmiany bez JavaScriptu. Odczyt KV ma limit czasu — po przekroczeniu serwujemy HTML z wartościami początkowymi.
// Wpisy bloga dodane w panelu nie mają plików statycznych: ich strona powstaje tu, na bazie powłoki /blog/.
async function dane(env) {
  if (!env.TRESCI) return DANE;
  let raw; try { raw = await kvGet(env, 'tresci'); } catch (e) { return null; }
  return raw ? NPR.merge(DANE, JSON.parse(raw)) : DANE;
}
function wstrzyknij(html, d, k, post) {
  return html.replace(/<!--NP:HEAD-->[\s\S]*?<!--\/NP:HEAD-->/, () => '<!--NP:HEAD-->' + NPR.renderHead(d, k, undefined, post) + '<!--/NP:HEAD-->')
    .replace(/<!--NP:BODY-->[\s\S]*?<!--\/NP:BODY-->/, () => '<!--NP:BODY-->' + NPR.renderBody(d, k, { post }) + '<!--/NP:BODY-->')
    .replace(/<body class="np-p-[a-z0-9-]+"/, '<body class="np-p-' + k + '"');
}
export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.pathname.startsWith('/api/') || url.pathname.startsWith('/assets/')) return context.next();
  try {
    if (url.pathname === '/sitemap.xml') {
      const d = await dane(env); if (!d) return context.next();
      return new Response(NPR.sitemap(d, undefined, NPR.today()), { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
    }
    const blogPost = /^\/blog\/([a-z0-9-]+)\/?(?:index\.html)?$/.exec(url.pathname);
    if (blogPost) {
      const d = await dane(env); if (!d) return context.next();
      const post = NPR.findPost(d, blogPost[1]);
      if (!post) { // wpis nie istnieje, został wstrzymany albo jest zaplanowany na później
        const nf = await env.ASSETS.fetch(new URL('/404.html', url));
        return new Response(await nf.text(), { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' } });
      }
      const shell = await env.ASSETS.fetch(new URL('/blog/', url));
      if (!shell.ok) return context.next();
      return new Response(wstrzyknij(await shell.text(), d, 'blog-post', post), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' } });
    }
    const pfm = /^\/portfolio\/([a-z0-9-]+)\/?(?:index\.html)?$/.exec(url.pathname);
    if (pfm && env.TRESCI) { // kategorie portfolio dodane / usunięte / przemianowane w panelu
      const d = await dane(env);
      if (d && d !== DANE) {
        const pg = NPR.pageByPath(url.pathname, d);
        if (!pg) {
          const nf = await env.ASSETS.fetch(new URL('/404.html', url));
          return new Response(await nf.text(), { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' } });
        }
        const shell = await env.ASSETS.fetch(new URL('/portfolio/', url));
        if (shell.ok) return new Response(wstrzyknij(await shell.text(), d, pg.k), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' } });
      }
    }
    const res = await context.next();
    if (!(res.headers.get('Content-Type') || '').includes('text/html')) return res;
    const page = NPR.pageByPath(url.pathname, DANE);
    if (!page || !env.TRESCI) return res;
    const d = await dane(env); if (!d || d === DANE) return res;
    const html = wstrzyknij(await res.text(), d, page.k);
    const h = new Headers(res.headers); h.set('Cache-Control', 'no-cache'); h.delete('Content-Length'); h.delete('ETag');
    return new Response(html, { status: res.status, headers: h });
  } catch (e) { return context.next(); }
}
