import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { loadPages } from '../site/pages.js';
import { fillIn } from '../site/plugin.js';

const file = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const pages = [
  { path: '/', html: fillIn(file('index.html')) },
  { path: '/pay', html: fillIn(file('pay/index.html')) },
  ...loadPages().map((p) => ({ ...p, html: fillIn(p.render()) })),
];
const paths = new Set(pages.map((p) => p.path));

test('every page has its own title, description and one h1', () => {
  const seen = new Set();
  for (const { path, html } of pages) {
    const title = html.match(/<title>(.+?)<\/title>/)[1];
    assert.ok(!seen.has(title), `${path}: ${title}`);
    seen.add(title);
    assert.match(html, /<meta name="description" content="[^"]{20,}"/, path);
    if (path !== '/pay') assert.equal(html.match(/<h1/g)?.length, 1, path);
  }
});

test('links between pages lead somewhere', () => {
  for (const { path, html } of pages) {
    for (const [, href] of html.matchAll(/href="(\/[^"]*)"/g)) {
      const [to, hash] = href.split('#');
      if (to.startsWith('/assets/')) continue;
      if (paths.has(to)) {
        if (hash && !hash.includes('=')) {
          const target = pages.find((p) => p.path === to);
          assert.ok(target.html.includes(`id="${hash}"`), `${path} → ${href}`);
        }
      } else {
        assert.ok(existsSync(new URL(`..${to}`, import.meta.url)) || existsSync(new URL(`../public${to}`, import.meta.url)), `${path} → ${href}`);
      }
    }
  }
});

test('nothing is left unfilled, and no page has an inline script or style', () => {
  for (const { path, html } of pages) {
    assert.doesNotMatch(html, /\{\{|%[A-Z_]+%|<!-- @|undefined/, path);
    assert.doesNotMatch(html.replace(/<script type="application\/ld\+json">/g, ''), /<script>|<style|\sstyle="|\son\w+="/, path);
  }
});

test('guides say when they were checked and list their sources', () => {
  for (const { path, html, guide } of pages) {
    if (!guide) continue;
    assert.match(html, /Last checked <time/, path);
    assert.match(html, /<h2 id="sources">/, path);
  }
});
