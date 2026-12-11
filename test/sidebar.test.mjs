import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import { moved } from '../src/lib/redirects.mjs';
import { componentGroups } from '../src/lib/components.mjs';
import { areas, guideCategories, guideGroups } from '../src/lib/sidebar.mjs';

// The three areas of the documentation, each with its own sidebar, and the order inside them.

const docs = fileURLToPath(new URL('../src/content/docs/', import.meta.url));
const alphabetical = (titles) => [...titles].sort((one, other) => one.localeCompare(other, 'en', { sensitivity: 'base' }));

test('the areas are Components, Guides and Reference, in that order', () => {
  assert.deepEqual(areas.map(({ label }) => label), ['Components', 'Guides', 'Reference']);
});

test('the name of an area leads to the first page of its sidebar', () => {
  const [components, guides] = areas;
  assert.equal(components.link, `/${componentGroups(docs)[0].items[0].slug}/`);
  assert.equal(guides.link, `/${guideGroups(docs)[0].items[0].slug}/`);
  assert.equal(areas[2].link, '/reference/');
});

test('the home page belongs to no area and has no sidebar', () => {
  assert.match(readFileSync(`${docs}index.mdx`, 'utf8'), /^template: splash$/m);
});

test('the categories of the guides are in their order', () => {
  assert.deepEqual(guideCategories.map(({ label }) => label), ['Getting started', 'Data', 'Screens', 'Panel']);
  assert.deepEqual(guideGroups(docs).map(({ label }) => label), ['Getting started', 'Data', 'Screens', 'Panel']);
});

test('the guides of each category are in the alphabetical order of their titles', () => {
  for (const { label, items } of guideGroups(docs)) {
    const titles = items.map(({ title }) => title);
    assert.deepEqual(titles, alphabetical(titles), `The category ${label} is not in alphabetical order.`);
  }
});

test('every guide is in one category, and every guide a category names is a page', () => {
  const root = mkdtempSync(join(tmpdir(), 'trama-guides-'));
  mkdirSync(join(root, 'guides'));
  writeFileSync(join(root, 'guides/a.mdx'), '---\ntitle: A\n---\n');
  writeFileSync(join(root, 'guides/b.mdx'), '---\ntitle: B\n---\n');
  assert.throws(() => guideGroups(`${root}/`, [{ label: 'One', guides: ['a'] }]), /"guides\/b" is in no category/);
  assert.throws(() => guideGroups(`${root}/`, [{ label: 'One', guides: ['a', 'b', 'c'] }]), /"guides\/c", which is not a page/);
  assert.throws(
    () => guideGroups(`${root}/`, [{ label: 'One', guides: ['a', 'b'] }, { label: 'Two', guides: ['b'] }]),
    /"guides\/b" is in 2 categories/,
  );
});

test('every address the documentation had before leads to a page that exists', () => {
  for (const [from, to] of Object.entries(moved)) {
    const page = to.replace(/^\/|\/$/g, '');
    assert.ok(existsSync(`${docs}${page}.mdx`) || existsSync(`${docs}${page}.md`), `${from} leads to ${to}, which is not a page.`);
  }
});

test('there is no folder of tasks left', () => {
  assert.equal(existsSync(`${docs}tasks`), false);
});

test('the home page opens with the three areas, each with a line of what is in it', () => {
  const home = readFileSync(`${docs}index.mdx`, 'utf8');
  const body = home.replace(/^---[\s\S]*?---\s*/, '').replace(/^import .*$/gm, '').trim();
  assert.ok(body.startsWith('<AreaLinks />'), 'The home page does not start with <AreaLinks />.');
  const component = readFileSync(fileURLToPath(new URL('../src/components/AreaLinks.astro', import.meta.url)), 'utf8');
  assert.match(component, /areas\.map\(/, 'AreaLinks does not draw every area.');
  assert.deepEqual(areas.map(({ label }) => label), ['Components', 'Guides', 'Reference']);
  for (const { label, link, what } of areas) {
    assert.ok(link.startsWith('/') && link.endsWith('/'), `${label} has no link.`);
    assert.ok(typeof what === 'string' && what.length > 0, `${label} has no line of what is in it.`);
  }
});
