import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { films } from '../src/content/films.js';
import { relatedWork } from '../src/content/related.js';

const posts = JSON.parse(readFileSync(new URL('../src/content/posts.json', import.meta.url)));
const read = (slug) => readFileSync(new URL('../dist/' + (slug ? slug + '/' : '') + 'index.html', import.meta.url), 'utf8');

test('every article arrives complete, linked to a real project or service, with its own contact path', () => {
  for (const post of posts) {
    const html = read('blog/' + post.slug);
    assert.ok(html.includes('data-post-slug="' + post.slug + '"'));
    assert.match(html, /class="blog-post-content" aria-busy="false"/);
    assert.match(html, /class="related-work"[\s\S]*href="\/contact"/);
    const [url] = relatedWork(post.slug);
    const [slug, hash] = url.slice(1).split('#');
    assert.ok(html.includes('href="' + url + '"'), post.slug);
    const target = read(slug);
    if (hash) assert.ok(target.includes('id="' + hash + '"'), url);
  }
});

test('each film has its own player and VideoObject in the initial response', () => {
  for (const film of films) {
    const html = read(film.slug);
    const embeds = [...html.matchAll(/<iframe[^>]+src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(embeds, ['https://www.youtube-nocookie.com/embed/' + film.id]);
    const graph = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]+?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const video = graph.find((obj) => obj['@type'] === 'VideoObject');
    assert.equal(video?.embedUrl, embeds[0]);
    assert.equal(video.contentUrl, undefined);
    assert.ok(html.includes('id="chapters"'));
    assert.ok(html.includes('id="transcript"'));
    assert.match(html, /class="film-transcript"[\s\S]{12000,}<\/details>/);
  }
});

test('native contact fallback and speaking inquiry links are ready before JavaScript runs', () => {
  for (const slug of ['', 'contact']) {
    const form = read(slug).match(/<form[^>]+class="intake-form"[^>]*>/)?.[0];
    assert.match(form, /method="post"/i);
    assert.match(form, /action="https:\/\/formspree.io\//);
  }
  assert.match(read('speaking'), /href="\/contact\?interest=speaking"/);
  assert.match(read(''), /href="\/speaking"/);
});

test('the cowboy short follows Imogen on both pages and loads the full film only on request', () => {
  const story = '/blog/my-weird-singing-ai-heads-taught-me-the-most-important-ai-skill';
  const film = '/films/a-fistful-of-vowels.mp4';
  for (const [slug, lead] of [['', 'imogen'], ['work', 'thelastinvention']]) {
    const html = read(slug);
    const cards = [...html.matchAll(/<article id="([^"]+)" class="(?:study|plate\b[^"]*)"[^>]*>[\s\S]*?<\/article>/g)];
    assert.deepEqual(cards.map((card) => card[1]), [
      lead, 'singing-cowboy-heads', 'kingoftheprompts', 'figmoss', 'fishbowl', 'andthen',
    ]);
    const card = cards[1][0];
    assert.ok(card.includes('href="' + story + '"'));
    assert.ok(card.includes('href="' + film + '"'));
    assert.ok(card.includes('Hear them sing'));
    assert.match(card, /<video[^>]*src="\/loops\/cowboys.mp4"[^>]*preload="none"/i);
    assert.ok(!html.includes('src="' + film + '"'));
  }
  assert.ok(read('').includes('href="/#singing-cowboy-heads"'));
  assert.equal(relatedWork(story.slice('/blog/'.length))[0], '/work#singing-cowboy-heads');
});
