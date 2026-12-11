import { existsSync, readdirSync, readFileSync } from 'node:fs';

/**
 * The Components section of the sidebar. It is organised by piece, in the order the gallery has them:
 * Page, Table, Display, Form. Each piece is a folder of src/content/docs/components/, and inside a
 * piece the pages are in the alphabetical order of their titles, as the gallery lists its stories, so a
 * reader finds the same component under the same piece in both.
 */
export const pieces = [
  { label: 'Page', folder: 'page' },
  { label: 'Table', folder: 'table' },
  { label: 'Display', folder: 'display' },
  { label: 'Form', folder: 'form' },
];

/** The title in the front matter of a page. */
export function titleOf(text, file = 'a page') {
  const front = text.match(/^---\n([\s\S]*?)\n---/);
  const title = front?.[1].match(/^title:\s*(.+)$/m)?.[1].trim().replace(/^(['"])(.*)\1$/, '$2');
  if (!title) {
    throw new Error(`[components] ${file} has no title in its front matter.`);
  }
  return title;
}

/** Two titles in the order a person reads them: capitals and small letters alike. */
export function byTitle(one, other) {
  return one.title.localeCompare(other.title, 'en', { sensitivity: 'base' });
}

/**
 * The pieces that have pages, each with its pages in the alphabetical order of their titles:
 * [{ label, items: [{ slug, title }] }]. `docs` is the folder of the pages, ending with a slash.
 */
export function componentGroups(docs) {
  return pieces.flatMap(({ label, folder }) => {
    const path = `${docs}components/${folder}`;
    if (!existsSync(path)) return [];
    const items = readdirSync(path)
      .filter((name) => /\.mdx?$/.test(name))
      .map((name) => ({
        slug: `components/${folder}/${name.replace(/\.mdx?$/, '')}`,
        title: titleOf(readFileSync(`${path}/${name}`, 'utf8'), `components/${folder}/${name}`),
      }))
      .sort(byTitle);
    return items.length === 0 ? [] : [{ label, items }];
  });
}
