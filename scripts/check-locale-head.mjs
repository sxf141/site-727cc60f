import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { parse } = createRequire(import.meta.url)('next/dist/compiled/node-html-parser');
const config = JSON.parse(readFileSync('lib/site-config.json', 'utf8'));
for (const { code, ogLocale, routes } of config.locales) {
  for (const route of routes) {
    const path = `/${[code, ...route.path.split('/').filter(Boolean)].join('/')}/`;
    assert.equal(route.language, code, path);
    const copy = JSON.parse(readFileSync(`content/${route.contentKey}.json`, 'utf8'));
    const doc = parse(readFileSync(`dist${path}index.html`, 'utf8'));
    function one(selector) {
      const elements = doc.querySelectorAll(selector);
      assert.equal(elements.length, 1, `${path}: ${selector}`);
      return elements[0];
    }
    const meta = selector => one(`head meta[${selector}]`).getAttribute('content');
    assert.equal(one('html').getAttribute('lang'), code);
    assert.equal(one('title'), one('head title'));
    assert.equal(one('title').getAttribute('lang'), code);
    assert.equal(one('title').text, copy.title);
    assert.equal(copy.title, route.title);
    assert.equal(meta('name="description"'), copy.description);
    assert.equal(meta('property="og:locale"'), ogLocale);
    const canonical = one('head link[rel="canonical"]').getAttribute('href');
    assert.equal(new URL(canonical).pathname, path);
    assert.equal(meta('property="og:url"'), canonical);
    for (const field of ['title', 'description']) {
      assert.equal(meta(`property="og:${field}"`), copy[field]);
      assert.equal(meta(`name="twitter:${field}"`), copy[field]);
    }
    console.log(path, code, ogLocale, copy.title);
  }
}
