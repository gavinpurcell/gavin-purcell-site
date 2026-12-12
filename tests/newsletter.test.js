import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { cleanBody, identifyIssue } from '../scripts/sync-beehiiv.mjs';

const data = new URL('../src/content/', import.meta.url);
const posts = JSON.parse(readFileSync(new URL('posts.json', data), 'utf8'));

test('feed items have stable identities and safely formed slugs, including same-day sends', () => {
  const sample = (slug) => '<title>Test</title><link>https://aiforhumans.beehiiv.com/p/' + slug +
    '</link><pubDate>Mon, 07 Dec 2026 15:00:00 +0000</pubDate>';
  const first = identifyIssue(sample('first'));
  const second = identifyIssue(sample('second'));
  assert.equal(first.date, second.date);
  assert.notEqual(first.sourceId, second.sourceId);
  assert.equal(identifyIssue(sample('third') + '<guid>newsletter-3</guid>').sourceId, 'newsletter-3');
  assert.throws(() => identifyIssue(sample('../bad-slug')));
});

test('the importer keeps links, strips unsafe attributes and defers embedded media', () => {
  const post = cleanBody('<a href="https://example.com/">source</a><a href="javascript:void(0)">invalid</a>' +
    '<img src="https://media.beehiiv.com/img.jpeg" onerror="alert()" alt="image"><iframe src="https://youtube.com/embed/12345678901"></iframe>');
  assert.doesNotMatch(post, /javascript:|onerror=/);
  assert.match(post, /href="https:\/\/example.com\//);
  assert.match(post, /youtube-nocookie/);
  assert.equal((post.match(/loading="lazy"/g) || []).length, 2);
});

test('all archived issues have distinct URLs, valid bodies, covers and deferred media', () => {
  const ids = posts.map((p) => p.sourceId).filter(Boolean);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(posts.map((p) => p.slug)).size, posts.length);
  assert.ok(posts.length >= 27);
  for (const post of posts) {
    const html = readFileSync(new URL('posts/' + post.slug + '.html', data), 'utf8');
    assert.ok(html.length >= 800, post.slug);
    if (post.featuredImage?.startsWith('/')) {
      assert.ok(existsSync(new URL('../public' + post.featuredImage, import.meta.url)), post.slug);
    }
    for (const [tag] of html.matchAll(/<(?:img|iframe)\b[^>]*>/g)) {
      assert.match(tag, /loading="lazy"/, post.slug);
      if (tag.startsWith('<iframe')) assert.match(tag, /www\.youtube-nocookie\.com\/embed\//, post.slug);
    }
  }
});
