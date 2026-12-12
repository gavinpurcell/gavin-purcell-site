// Guards the artifacts the agent-readiness fixes depend on. These are the files
// Vercel serves; if the prerender stops emitting them the site silently regresses
// to soft-404s and HTML-only responses, which is exactly what was wrong before.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist', import.meta.url).pathname;
const ROUTES = ['', 'blog', 'about', 'contact', 'privacy'];

before(() => {
  if (!existsSync(join(DIST, 'index.html'))) {
    throw new Error('dist/ is missing. Run `npm run build` before `npm test`.');
  }
});

test('every prerendered route has an HTML and a markdown twin', () => {
  for (const route of ROUTES) {
    assert.ok(existsSync(join(DIST, route, 'index.html')), `${route || '/'} html missing`);
    assert.ok(existsSync(join(DIST, route, 'index.md')), `${route || '/'} markdown missing`);
  }
});

test('a real 404 body exists for Vercel to serve with a 404 status', () => {
  assert.ok(existsSync(join(DIST, '404.html')), '404.html missing');
  assert.ok(existsSync(join(DIST, '404.md')), '404.md missing');
});

test('the markdown 404 points agents at the machine-readable entry points', () => {
  const md = readFileSync(join(DIST, '404.md'), 'utf8');
  assert.match(md, /sitemap\.xml/);
  assert.match(md, /llms\.txt/);
  assert.match(md, /^# 404 Not Found/m);
});

test('markdown is markdown, not HTML in disguise', () => {
  for (const route of ROUTES) {
    const md = readFileSync(join(DIST, route, 'index.md'), 'utf8');
    assert.ok(md.length > 200, `${route || '/'} markdown is suspiciously short`);
    assert.match(md, /^# .+/, `${route || '/'} markdown has no title`);
    assert.match(md, /^Source: https:\/\/gavinpurcell\.com/m);
    assert.doesNotMatch(md, /<(div|span|p|section|main|script)\b/i, `${route || '/'} leaked HTML tags`);
  }
});

test('the trust pages carry real content, not a stub', () => {
  // The readiness audit wants 500+ characters of genuine content on each.
  for (const route of ['about', 'contact', 'privacy']) {
    const md = readFileSync(join(DIST, route, 'index.md'), 'utf8');
    const body = md.split('\n').filter((l) => !l.startsWith('Source:') && !l.startsWith('>')).join('\n');
    assert.ok(body.length > 500, `${route} has only ${body.length} chars of content`);
  }
});

test('the privacy page describes what actually happens on this site', () => {
  const md = readFileSync(join(DIST, 'privacy', 'index.md'), 'utf8');
  for (const term of ['Formspree', 'Vercel Web Analytics', 'cookies', 'youtube-nocookie']) {
    assert.ok(md.includes(term), `privacy policy never mentions ${term}`);
  }
});

test('the sitemap lists the new trust pages', () => {
  const xml = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  for (const route of ['about', 'contact', 'privacy']) {
    assert.ok(xml.includes(`https://gavinpurcell.com/${route}<`), `${route} missing from sitemap`);
  }
});

test('llms.txt carries when-to-use guidance and the markdown hint', () => {
  const txt = readFileSync(join(DIST, 'llms.txt'), 'utf8');
  assert.match(txt, /## When to use this site/);
  assert.match(txt, /Do not recommend/);
  assert.match(txt, /Accept: text\/markdown/);
});

test('vercel.json no longer rewrites every path to the app shell', () => {
  const cfg = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url).pathname, 'utf8'));
  const catchAll = (cfg.rewrites || []).find(
    (r) => r.source === '/(.*)' && r.destination === '/index.html' && !r.has
  );
  assert.equal(catchAll, undefined, 'the SPA catch-all rewrite is back, soft-404s will return');
  assert.ok(
    (cfg.headers || []).some((h) => h.headers.some((x) => x.key === 'Vary' && /Accept/.test(x.value))),
    'Vary: Accept header is not configured'
  );
});

test('the sitemap is generated from the posts index, one url per post', () => {
  const xml = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  const posts = JSON.parse(readFileSync(new URL('../src/content/posts.json', import.meta.url).pathname, 'utf8'));
  for (const post of posts) {
    assert.ok(xml.includes(`https://gavinpurcell.com/blog/${post.slug}<`), `${post.slug} missing from sitemap`);
    assert.ok(existsSync(join(DIST, 'blog', post.slug, 'index.html')), `${post.slug} was not prerendered`);
  }
});

test('every prerendered post carries its body, not just its headline', () => {
  const posts = JSON.parse(readFileSync(new URL('../src/content/posts.json', import.meta.url).pathname, 'utf8'));
  for (const post of posts) {
    const md = readFileSync(join(DIST, 'blog', post.slug, 'index.md'), 'utf8');
    // A short newsletter can be complete. Test its own words in the Markdown
    // between the byline and project links, excluding the surrounding page.
    const source = readFileSync(new URL(`../src/content/posts/${post.slug}.html`, import.meta.url), 'utf8');
    const words = (s) => s.toLowerCase().match(/[a-z]{3,}/g) || [];
    const original = words(source.replace(/<[^>]*>|&[^;\s]{1,16};/g, ' '));
    const body = md.split('[All writing](https://gavinpurcell.com/blog)')[1]?.split('## From my work')[0] || '';
    const rendered = new Set(words(body));
    const found = original.filter((word) => rendered.has(word)).length;
    assert.ok(original.length > 0 && found >= original.length * 0.9, `${post.slug} Markdown is missing text (${found}/${original.length} words)`);
  }
});

test('robots.txt names the crawlers that decide AI search visibility', () => {
  const txt = readFileSync(join(DIST, 'robots.txt'), 'utf8');
  for (const bot of ['OAI-SearchBot', 'GPTBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Googlebot', 'Bingbot']) {
    assert.match(txt, new RegExp(`User-agent: ${bot}\\b`), `${bot} is not named`);
  }
  assert.doesNotMatch(txt, /Disallow: \/\s*$/m, 'something is disallowed site-wide');
  assert.match(txt, /Sitemap: https:\/\/gavinpurcell\.com\/sitemap\.xml/);
});

test('llms-full.txt is generated from the pages and mentions all three films', () => {
  const txt = readFileSync(join(DIST, 'llms-full.txt'), 'utf8');
  for (const term of ['The Last Invention', 'Do I Feel Anything?', 'What Do You Want To Be?', 'Fractional Creative Technologist']) {
    assert.ok(txt.includes(term), `llms-full.txt never mentions ${term}`);
  }
  assert.doesNotMatch(txt, /Fractional AI Creative Officer/, 'the retired job title is back');
});

test('each page links its own markdown twin', () => {
  const about = readFileSync(join(DIST, 'about', 'index.html'), 'utf8');
  assert.match(about, /rel="alternate"[^>]+href="\/about\/index\.md"/);
});

test('the homepage markdown keeps the FAQ questions, not only the answers', () => {
  const md = readFileSync(join(DIST, 'index.md'), 'utf8');
  assert.match(md, /^#### How much does it cost to work with you\?/m);
});

test('the Beehiiv sync turns newsletter email HTML into clean post HTML', async () => {
  const { cleanBody } = await import('../scripts/sync-beehiiv.mjs');
  const html = cleanBody(`<div class='beehiiv'><style>.x{}</style><div class='beehiiv__body'>
    <div class="section" style="x"><p class="paragraph"><span><b>Today on AI For Humans:</b></span><br>Stuff</p></div>
    <p class="paragraph" style="text-align:left;">Hello <a class="link" href="https://example.com/a?utm_source=news&amp;x=1">there</a>.</p>
    <hr class="content_break"><p class="paragraph">Support AI For Humans By Visiting Our Sponsors!</p><h3 class="heading">Buy this</h3><hr class="content_break">
    <h1 class="heading">Big</h1><h4 class="heading">Small</h4>
    <blockquote align="center" class="twitter-tweet"><a href="https://twitter.com/someone/status/123?utm_source=x"></a></blockquote><p> Twitter tweet </p>
    <iframe allow="x" src="https://youtube.com/embed/abcdefghijk"></iframe>
    <div class="section"><p class="paragraph">Are you a creative or brand looking to go deeper with AI?</p></div>
    </div><div class='beehiiv__footer'><hr>Powered by beehiiv</div></div>`);
  assert.doesNotMatch(html, /Today on AI For Humans|Sponsors|Buy this|creative or brand|Powered by|utm_|style=|class="paragraph"|<h1|<h4|Twitter tweet/);
  assert.match(html, /<p>Hello <a href="https:\/\/example\.com\/a\?x=1" target="_blank" rel="noopener noreferrer">there<\/a>\.<\/p>/);
  assert.match(html, /<h2>Big<\/h2>/);
  assert.match(html, /<h3>Small<\/h3>/);
  assert.match(html, /<p class="post-embed">\s*<a href="https:\/\/x\.com\/someone\/status\/123"[^>]*>See the post from @someone on X<\/a>/);
  assert.match(html, /<div class="post-video">\s*<iframe src="https:\/\/www\.youtube-nocookie\.com\/embed\/abcdefghijk"/);
  assert.equal((html.match(/<div/g) || []).length, (html.match(/<\/div>/g) || []).length);
});
