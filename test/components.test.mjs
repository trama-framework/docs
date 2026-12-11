import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import { byTitle, componentGroups, pieces, titleOf } from '../src/lib/components.mjs';

// The Components section: one group for each piece, in the order of the gallery, and inside a group
// the pages in the alphabetical order of their titles.

const docs = fileURLToPath(new URL('../src/content/docs/', import.meta.url));

test('the pieces are Page, Table, Display and Form, in that order', () => {
  assert.deepEqual(pieces.map(({ label }) => label), ['Page', 'Table', 'Display', 'Form']);
});

test('every group of the sidebar is in the alphabetical order of its titles', () => {
  const groups = componentGroups(docs);
  assert.ok(groups.length > 0, 'The Components section has no page.');
  for (const { label, items } of groups) {
    const titles = items.map(({ title }) => title);
    const sorted = [...titles].sort((one, other) => one.localeCompare(other, 'en', { sensitivity: 'base' }));
    assert.deepEqual(titles, sorted, `The group ${label} is not in alphabetical order.`);
  }
});

test('the groups of the sidebar keep the order of the pieces', () => {
  const labels = componentGroups(docs).map(({ label }) => label);
  assert.deepEqual(labels, pieces.map(({ label }) => label).filter((label) => labels.includes(label)));
});

test('pages are sorted by title, not by the name of their file', () => {
  const root = mkdtempSync(join(tmpdir(), 'trama-components-'));
  mkdirSync(join(root, 'components/form'), { recursive: true });
  writeFileSync(join(root, 'components/form/a.mdx'), '---\ntitle: Toggle buttons\n---\n');
  writeFileSync(join(root, 'components/form/z.mdx'), '---\ntitle: checkbox and radio\n---\n');
  writeFileSync(join(root, 'components/form/m.mdx'), '---\ntitle: "Select"\n---\n');
  const [form] = componentGroups(`${root}/`);
  assert.equal(form.label, 'Form');
  assert.deepEqual(form.items.map(({ title }) => title), ['checkbox and radio', 'Select', 'Toggle buttons']);
});

test('a page without a title stops', () => {
  assert.throws(() => titleOf('---\ndescription: none\n---\n', 'x.mdx'), /x\.mdx has no title/);
  assert.equal(byTitle({ title: 'a' }, { title: 'B' }) < 0, true);
});
