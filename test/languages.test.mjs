import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import { address, translated } from '../src/lib/address.mjs';

// The documentation is written in English, at the root, and in Brazilian Portuguese, under pt-br.
// These tests fail when the two languages stop being the same documentation.

const docs = fileURLToPath(new URL('../src/content/docs/', import.meta.url));
const portuguese = 'pt-br';

function pagesOf(folder) {
  return readdirSync(folder, { recursive: true })
    .map((name) => String(name).replaceAll('\\', '/'))
    .filter((name) => /\.mdx?$/.test(name))
    .sort();
}

const english = pagesOf(docs).filter((name) => !name.startsWith(`${portuguese}/`));
const translatedPages = pagesOf(`${docs}${portuguese}`);

/** What a page shows that is never translated: its examples and its pictures, in order. */
function shared(text) {
  const examples = [...text.matchAll(/<Example\s[^>]*>/g)].map((match) => match[0].replace(/\s+/g, ' '));
  const pictures = [...text.matchAll(/\]\((?:\.\.\/)+(assets\/[^)]+)\)/g)].map((match) => match[1]);
  return { examples, pictures };
}

test('there are pages to compare', () => {
  assert.ok(english.length > 0);
});

test('every page in English has its page in Portuguese', () => {
  const missing = english.filter((name) => !translatedPages.includes(name));
  assert.deepEqual(missing, [], `Write these under src/content/docs/${portuguese}/: ${missing.join(', ')}`);
});

test('every page in Portuguese has its page in English', () => {
  const missing = translatedPages.filter((name) => !english.includes(name));
  assert.deepEqual(missing, [], `These exist only under src/content/docs/${portuguese}/: ${missing.join(', ')}`);
});

test('a page shows the same examples and the same pictures in both languages', () => {
  for (const name of english.filter((page) => translatedPages.includes(page))) {
    const here = shared(readFileSync(`${docs}${name}`, 'utf8'));
    const there = shared(readFileSync(`${docs}${portuguese}/${name}`, 'utf8'));
    assert.deepEqual(there.examples, here.examples, `The examples of ${name} differ between the languages.`);
    assert.deepEqual(there.pictures, here.pictures, `The pictures of ${name} differ between the languages.`);
  }
});

test('no page uses a long dash', () => {
  for (const name of [...english, ...translatedPages.map((page) => `${portuguese}/${page}`)]) {
    assert.ok(!/[\u2013\u2014]/.test(readFileSync(`${docs}${name}`, 'utf8')), `${name} has a long dash.`);
  }
});

test('a link gets the folder of the language of the page it is on', () => {
  assert.equal(address('/tasks/theme/', '/docs', 'pt-br'), '/docs/pt-br/tasks/theme/');
  assert.equal(address('/tasks/theme/', '/', 'pt-br'), '/pt-br/tasks/theme/');
  assert.equal(address('/', '/docs/', 'pt-br'), '/docs/pt-br/');
  assert.equal(address('/tasks/theme/', '/docs', undefined), '/docs/tasks/theme/');
  assert.equal(address('/tasks/theme/', '/docs', 'root'), '/docs/tasks/theme/');
});

test('the same page in another language keeps its path', () => {
  const locales = ['pt-br'];
  assert.equal(translated('/tasks/theme/', '/', 'pt-br', locales), '/pt-br/tasks/theme/');
  assert.equal(translated('/pt-br/tasks/theme/', '/', 'root', locales), '/tasks/theme/');
  assert.equal(translated('/pt-br/tasks/theme/', '/', 'pt-br', locales), '/pt-br/tasks/theme/');
  assert.equal(translated('/', '/', 'pt-br', locales), '/pt-br/');
  assert.equal(translated('/pt-br/', '/', 'root', locales), '/');
  assert.equal(translated('/docs/tasks/theme/', '/docs', 'pt-br', locales), '/docs/pt-br/tasks/theme/');
  assert.equal(translated('/docs/pt-br/tasks/theme/', '/docs/', 'root', locales), '/docs/tasks/theme/');
  assert.equal(translated('/docs/', '/docs', 'pt-br', locales), '/docs/pt-br/');
  assert.equal(translated('/docs/pt-br/', '/docs', 'root', locales), '/docs/');
  assert.equal(translated('/docs/pt-br', '/docs', 'root', locales), '/docs/');
  assert.equal(translated('/docs/404.html', '/docs', 'pt-br', locales), '/docs/pt-br/404.html');
});
