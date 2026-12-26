// Turns the Markdown in docs/guides and site/pages into pages, fills in the
// shared header, footer and maker, and writes sitemap.xml and robots.txt.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SITE_URL } from './config.js';
import { footer, header, linkNotice, maker, themeHead } from './layout.js';
import { loadPages } from './pages.js';

const root = resolve(import.meta.dirname, '..');

const homeMaker = () => maker({
  h1: 'A UPI pay button for your link in bio.',
  lede: 'Make one https link and put it on Linktree, your Instagram bio or WhatsApp. When someone taps it, their UPI app opens with your UPI ID and amount already filled in.',
  example: { pa: 'asha@okaxis', pn: 'Asha Rao', am: '250', tn: 'Coffee for the stream' },
  notice: linkNotice(),
});

const PARTS = { theme: themeHead, header, footer, maker: homeMaker, site: () => SITE_URL };

// The theme script has to run before the first paint, so it can't be a module that
// Vite bundles. Name it after its contents, so an old copy is never served from a cache.
const themeJs = readFileSync(resolve(root, 'src/theme.js'), 'utf8');
const themeFile = `assets/theme-${createHash('sha256').update(themeJs).digest('hex').slice(0, 8)}.js`;

/** Fill in <!-- @name --> comments, %SITE_URL% and %THEME_JS%. */
export const fillIn = (html, { dev = false } = {}) => html
  .replace(/<!-- @(\w+) -->/g, (_, name) => {
    if (!PARTS[name]) throw new Error(`Unknown page part "${name}"`);
    return PARTS[name]();
  })
  .replaceAll('%SITE_URL%', SITE_URL)
  .replaceAll('%THEME_JS%', dev ? '/src/theme.js' : `/${themeFile}`);

const fileFor = (path) => resolve(root, `.${path}`, 'index.html');

export function tap2upiSite() {
  const pages = loadPages();
  const byFile = new Map(pages.map((p) => [fileFor(p.path), p]));
  for (const file of byFile.keys()) {
    if (existsSync(file)) throw new Error(`${file} exists on disk and is also made from Markdown`);
  }

  return {
    name: 'tap2upi-site',

    config: () => ({
      build: {
        rollupOptions: {
          input: [resolve(root, 'index.html'), resolve(root, 'pay/index.html'), resolve(root, 'tests/browser/index.html'), ...byFile.keys()],
        },
      },
    }),

    // Pages made from Markdown don't exist on disk, so hand Vite their HTML.
    resolveId: (id) => (byFile.has(id) ? id : null),
    load: (id) => (byFile.has(id) ? byFile.get(id).render() : null),

    transformIndexHtml: { order: 'pre', handler: (html, ctx) => fillIn(html, { dev: Boolean(ctx.server) }) },

    generateBundle() {
      this.emitFile({ type: 'asset', fileName: themeFile, source: themeJs });
      const urls = ['/', ...pages.filter((p) => !p.noindex).map((p) => p.path)];
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n')}\n</urlset>\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
      });
    },

    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const [path, query = ''] = req.url.split('?');
        let decoded = path;
        try { decoded = decodeURIComponent(path); } catch { /* leave it */ }
        // Short links like /asha@okaxis/250 open the pay page, as nginx does in production.
        if (/^\/[a-z0-9][^/@]*@[^/@]+(\/[\d.]+)?\/?$/i.test(decoded) || decoded === '/pay') {
          req.url = `/pay/index.html${query ? `?${query}` : ''}`;
          return next();
        }
        const page = byFile.get(fileFor(path.replace(/\/$/, '') || '/'));
        if (!page) return next();
        res.setHeader('Content-Type', 'text/html');
        res.end(await server.transformIndexHtml(req.url, page.render()));
      });
    },
  };
}
