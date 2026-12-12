import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { films } from '../src/content/films.js';

const ORIGIN = 'https://gavinpurcell.com';
const dist = (file) => new URL('../dist/' + file.replace(/^\//, ''), import.meta.url);
const read = (file) => readFileSync(dist(file), 'utf8');
const posts = JSON.parse(readFileSync(new URL('../src/content/posts.json', import.meta.url), 'utf8'));

// Inspect the generated head, including duplicate tags a first-match check misses.
function headTags(file) {
  const head = read(file).split('</head>')[0];
  return [...head.matchAll(/<(?:link|meta)\b(?:[^">]|"[^"]*")*>/gi)].map(([tag]) =>
    Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]))
  );
}

test('every sitemap URL has one canonical, one matching social card and one Markdown alternative', () => {
  const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  assert.ok(urls.includes(ORIGIN + '/vhs-prompt-recipe'));
  const homeTitle = headTags('index.html').find((tag) => tag.property === 'og:title').content;
  for (const url of urls) {
    const dir = new URL(url).pathname.replace(/\/$/, '');
    const tags = headTags(dir + '/index.html');
    const meta = (key) => {
      const values = tags.filter((tag) => (tag.name || tag.property) === key);
      assert.equal(values.length, 1, `${url} must have one ${key}`);
      assert.ok(values[0].content?.trim(), `${url} has an empty ${key}`);
      return values[0].content;
    };

    assert.deepEqual(tags.filter((tag) => tag.rel === 'canonical').map((tag) => tag.href), [url]);
    const markdown = tags.filter((tag) => tag.rel === 'alternate' && tag.type === 'text/markdown');
    assert.deepEqual(markdown.map((tag) => tag.href), [dir + '/index.md']);
    assert.ok(read(markdown[0].href).includes('Source: ' + url + '\n'), url);
    meta('description');
    assert.equal(meta('og:url'), url);
    assert.equal(meta('twitter:card'), 'summary_large_image');
    for (const key of ['title', 'description', 'url', 'image']) {
      assert.equal(meta('twitter:' + key), meta('og:' + key), `${url} mismatched ${key}`);
    }
    if (dir) assert.notEqual(meta('og:title'), homeTitle, url);
    const image = new URL(meta('og:image'));
    if (image.origin === ORIGIN) assert.ok(existsSync(dist(image.pathname)), `${url} missing ${image.pathname}`);
  }
});

test('post and film shares use the correct cover art', () => {
  const cards = [
    ...posts.map((post) => [`blog/${post.slug}`, post.featuredImage || '/og-signal.jpg']),
    ...films.map((film) => [film.slug, film.image]),
  ];
  for (const [dir, image] of cards) {
    const tags = headTags(dir + '/index.html');
    const art = tags.find((tag) => tag.property === 'og:image');
    assert.equal(art?.content, new URL(image, ORIGIN).href, dir);
  }
});

test('404 does not advertise a valid homepage or its Markdown', () => {
  const tags = headTags('404.html');
  assert.ok(tags.some((tag) => tag.name === 'robots' && tag.content === 'noindex'));
  assert.ok(!tags.some((tag) => tag.rel === 'canonical' || tag.type === 'text/markdown' || tag.property === 'og:url'));
});

test('posts contain one complete article and no copied navigation or footer in the text', () => {
  for (const { slug } of posts) {
    const file = `blog/${slug}/index`;
    const html = read(file + '.html');
    const article = html.match(/<article\b[^>]*id="main"[^>]*>([\s\S]*?)<\/article>/)?.[1];
    assert.ok(article?.includes('class="blog-post-content"'), slug);
    assert.equal(html.match(/id="main"/g)?.length, 1, slug);
    assert.doesNotMatch(article, /class="(?:skip-link|footer-grid|nav-container)"/, slug);
    assert.doesNotMatch(read(file + '.md'), /Skip to content|For AI agents|AndThen partnerships/, slug);
  }
});

test('Markdown retains credentials, project details, contact links and the guide table', () => {
  const home = read('index.md');
  const work = read('work/index.md');
  const guide = read('vhs-prompt-recipe/index.md');
  assert.match(home, /The Tonight Show Starring Jimmy Fallon/);
  assert.match(home, /Vox Media and G4/);
  assert.match(home, /mailto:gavin@gavinpurcell\.com/);
  for (const field of ['Role', 'Stack', 'Status']) assert.ok(work.includes(`**${field}**`));
  assert.match(work, /\]\(https:\/\/kingoftheprompts\.com\//);
  assert.match(work, /\]\(https:\/\/github\.com\/gavinpurcell\/the-fishbowl\)/);
  assert.match(guide, /\| Word count per beat \|/);
  assert.match(guide, /HARD CUT/);
  const full = read('llms-full.txt');
  assert.ok(full.includes(`Source: ${ORIGIN}/speaking\n`));
  for (const film of films) {
    assert.ok(full.includes(`Source: ${ORIGIN}/${film.slug}\n`));
    assert.ok(read(film.slug + '/index.md').includes(film.id), `${film.slug} has no watch link`);
  }
});
