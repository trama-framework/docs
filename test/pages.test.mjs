import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

// The pages of the documentation, which is written in English only.

const docs = fileURLToPath(new URL('../src/content/docs/', import.meta.url));

const pages = readdirSync(docs, { recursive: true })
  .map((name) => String(name).replaceAll('\\', '/'))
  .filter((name) => /\.mdx?$/.test(name))
  .sort();

test('there are pages', () => {
  assert.ok(pages.length > 0);
});

test('no page uses a long dash', () => {
  for (const name of pages) {
    assert.ok(!/[–—]/.test(readFileSync(`${docs}${name}`, 'utf8')), `${name} has a long dash.`);
  }
});

test('no page is in a folder of another language', () => {
  assert.deepEqual(pages.filter((name) => name.startsWith('pt-br/')), []);
});
