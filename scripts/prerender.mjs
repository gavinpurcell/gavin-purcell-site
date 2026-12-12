// Snapshot each sitemap route as HTML and Markdown. Every React route starts
// from the same Vite shell, even after the homepage has been written to disk.
import { films } from '../src/content/films.js';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { domToMarkdownSource } from './dom-to-markdown.js';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

// Locally: prefer bundled Chrome, or installed Chrome if downloads were skipped.
// On Vercel: puppeteer-core + @sparticuz/chromium (a Chromium built to run
// in Amazon Linux build/lambda containers, where puppeteer's own download
// either isn't cached or can't launch for lack of system libraries).
async function launchBrowser() {
  if (process.env.VERCEL) {
    const [{ default: chromium }, { default: puppeteerCore }] = await Promise.all([
      import('@sparticuz/chromium'),
      import('puppeteer-core'),
    ]);
    return puppeteerCore.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: true,
    });
  }
  const { default: puppeteer } = await import('puppeteer');
  const configured = process.env.PUPPETEER_EXECUTABLE_PATH || existsSync(await puppeteer.executablePath());
  return puppeteer.launch({ headless: true, channel: configured ? undefined : 'chrome' });
}

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const shell = readFileSync(join(DIST, 'index.html'));

const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const routes = [...sitemap.matchAll(/<loc>https:\/\/gavinpurcell\.com([^<]*)<\/loc>/g)]
  .map((m) => m[1] || '/')
  .filter((p) => !/\.(txt|xml|html)$/.test(p));

if (routes.length === 0) {
  console.error('prerender: no routes found in sitemap.xml');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.xml': 'application/xml', '.txt': 'text/plain', '.ico': 'image/x-icon',
};

// Static guides keep their original HTML, but get the same Markdown conversion.
const staticRoutes = new Set(routes.filter((route) =>
  existsSync(new URL(`../public${route}/index.html`, import.meta.url))
));

const server = createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (!staticRoutes.has(url) && (routes.includes(url) || url === '/__not_found__')) {
    res.writeHead(200, { 'content-type': MIME['.html'] });
    res.end(shell);
    return;
  }
  const file = staticRoutes.has(url) ? join(DIST, url, 'index.html') : join(DIST, url);
  if (!existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await launchBrowser();
try {
  const page = await browser.newPage();
  // Only local app code and styles are needed. Keep the build independent of
  // external servers and never record canvas visibility flags without pixels.
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const local = req.url().startsWith(origin + '/');
    const needed = ['document', 'script', 'stylesheet'].includes(req.resourceType());
    return local && needed && !req.url().includes('/_vercel/') ? req.continue() : req.abort();
  });

  async function visit(route) {
    await page.goto(origin + route, { waitUntil: 'domcontentloaded', timeout: 30000 });
    // Navigation and the footer mount before route chunks. A shell with those
    // two elements but no article body should fail the build, never ship.
    const content = route.startsWith('/blog/') ? '.blog-post-content[aria-busy="false"]' : '#main h1';
    const meta = route === '/__not_found__'
      ? 'meta[name="robots"][content="noindex"]'
      : `link[rel="canonical"][href="https://gavinpurcell.com${route}"]`;
    await page.waitForSelector(content, { timeout: 10000 });
    await page.waitForSelector(meta, { timeout: 10000 });
    await page.evaluate(() => {
      document.querySelectorAll('script[src*="/_vercel/insights"]').forEach((el) => el.remove());
      // A browser merges adjacent text nodes when it parses serialized HTML.
      // Preserve React's boundaries (for example the year in the footer)
      // so hydration can attach to the existing DOM without replacing it.
      const root = document.getElementById('root');
      if (!root) return;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.nextSibling?.nodeType === Node.TEXT_NODE) node.after(document.createComment(' '));
      }
    });
  }

  const markdownByRoute = new Map();

  for (const route of routes) {
    await visit(route);
    const html = await page.content();
    const outDir = route === '/' ? DIST : join(DIST, route);
    mkdirSync(outDir, { recursive: true });
    if (!staticRoutes.has(route)) {
      writeFileSync(join(outDir, 'index.html'), html);
    }
    // Markdown twin, served to agents that send Accept: text/markdown.
    const md = await page.evaluate(domToMarkdownSource(), `https://gavinpurcell.com${route}`);
    writeFileSync(join(outDir, 'index.md'), md);
    markdownByRoute.set(route, md);
    console.log(`prerendered ${route} (${(html.length / 1024).toFixed(0)}KB html, ${(md.length / 1024).toFixed(1)}KB md)`);
  }

  // llms-full.txt: the main pages as one markdown file, built from the same
  // markdown twins the pages serve. It used to be a hand-written summary and
  // went stale within a month; generated, it cannot disagree with the site.
  const posts = JSON.parse(readFileSync(new URL('../src/content/posts.json', import.meta.url), 'utf8'));
  const strip = (html) => html.replace(/<[^>]+>/g, '').trim();
  const fullText = [
    '# Gavin Purcell: full text of gavinpurcell.com',
    '> The main pages of gavinpurcell.com as one Markdown file, generated from the live pages at build time. For the short guide, see https://gavinpurcell.com/llms.txt',
    ...['/', '/about', '/speaking', '/work', ...films.map((film) => `/${film.slug}`), '/contact']
      .filter((route) => markdownByRoute.has(route))
      .map((route) => `---\n\n${markdownByRoute.get(route).trim()}`),
    '---',
    '# Writing',
    '> Every post is available in full as Markdown at its URL plus /index.md.',
    posts
      .map((p) => `- [${p.title}](https://gavinpurcell.com/blog/${p.slug}) (${p.date.slice(0, 10)}): ${strip(p.excerpt)}`)
      .join('\n'),
    '',
  ].join('\n\n');
  writeFileSync(join(DIST, 'llms-full.txt'), fullText);
  console.log(`wrote llms-full.txt (${(fullText.length / 1024).toFixed(0)}KB)`);

  // A real 404 body. Vercel serves dist/404.html with an HTTP 404 status for any
  // path that does not match a file, which is what replaces the old SPA rewrite
  // that answered 200 for literally every URL.
  await visit('/__not_found__');
  writeFileSync(join(DIST, '404.html'), await page.content());
  // Markdown 404 that points agents at the machine-readable entry points, so a
  // probe that misses still learns how the site is laid out.
  writeFileSync(
    join(DIST, '404.md'),
    [
      '# 404 Not Found',
      '> That path does not exist on gavinpurcell.com.',
      'This URL is not a page on this site. Nothing was moved or removed here, the path simply never existed.',
      '## Where to go instead',
      '- Sitemap: https://gavinpurcell.com/sitemap.xml',
      '- Guide for AI systems and agents: https://gavinpurcell.com/llms.txt',
      '- Full text of the main pages: https://gavinpurcell.com/llms-full.txt',
      '- Homepage: https://gavinpurcell.com/',
      '- Writing: https://gavinpurcell.com/blog',
      '- About: https://gavinpurcell.com/about',
      '- Contact: https://gavinpurcell.com/contact',
      '',
    ].join('\n\n')
  );
  console.log('wrote 404.html + 404.md');
} finally {
  await browser.close();
  server.close();
}
