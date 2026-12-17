import { existsSync, readdirSync, readFileSync } from 'node:fs';

import { byTitle, titleOf } from './components.mjs';

/**
 * The documentation is three areas, each with a sidebar of its own, chosen from the header: Components,
 * Guides and Reference, in this order. The introduction is the home page, outside them, with no sidebar.
 * `link` is the first page of the area: where its name in the header leads. `what` is the line the home
 * page writes under its name.
 */
export const areas = [
  {
    id: 'components',
    label: 'Components',
    link: '/components/page/a-block-that-failed/',
    what: 'Every component, by piece: what it draws, its methods, and its code.',
  },
  {
    id: 'guides',
    label: 'Guides',
    link: '/guides/installation/',
    what: 'One task each, from the start to a screen that works.',
  },
  {
    id: 'reference',
    label: 'Reference',
    link: '/reference/',
    what: 'Every public class and method, read from the code.',
  },
];

/**
 * The categories of the guides, in this order. Each names the files of its guides, in
 * src/content/docs/guides/; inside a category the guides are in the alphabetical order of their titles.
 * A guide that is in no category, or in two, stops the build: it would be missing from the sidebar.
 */
export const guideCategories = [
  { label: 'Getting started', guides: ['demo', 'installation'] },
  { label: 'Data', guides: ['api-contract', 'debug-panel', 'login', 'writes'] },
  { label: 'Screens', guides: ['action', 'dashboard', 'form', 'list-page'] },
  { label: 'Panel', guides: ['menu', 'middleware', 'plugin', 'theme'] },
];

/**
 * The categories of the guides with their pages: [{ label, items: [{ slug, title }] }]. `docs` is the
 * folder of the pages, ending with a slash.
 */
export function guideGroups(docs, categories = guideCategories) {
  const folder = `${docs}guides`;
  if (!existsSync(folder)) return [];

  const files = readdirSync(folder)
    .filter((name) => /\.mdx?$/.test(name))
    .map((name) => ({ name: name.replace(/\.mdx?$/, ''), file: name }));
  const named = categories.flatMap(({ guides }) => guides);

  for (const { name } of files) {
    const times = named.filter((one) => one === name).length;
    if (times !== 1) {
      throw new Error(
        `[guides] The guide "guides/${name}" is in ${times === 0 ? 'no category' : `${times} categories`}. ` +
          'Name it in one category of guideCategories, in src/lib/sidebar.mjs.',
      );
    }
  }
  for (const name of named) {
    if (!files.some((one) => one.name === name)) {
      throw new Error(`[guides] The category of guides names "guides/${name}", which is not a page.`);
    }
  }

  return categories.map(({ label, guides }) => ({
    label,
    items: guides
      .map((name) => {
        const { file } = files.find((one) => one.name === name);
        return { slug: `guides/${name}`, title: titleOf(readFileSync(`${folder}/${file}`, 'utf8'), `guides/${file}`) };
      })
      .sort(byTitle),
  }));
}
