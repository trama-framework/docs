import { address } from './address.mjs';

/**
 * Addresses the documentation had before, and where each one is now. The guides were under /tasks/ and
 * are under /guides/; three of them became parts of the pages of their components. Columns and sections
 * became the grid, and Text value became Text. Each address keeps
 * answering, with a page that sends the browser on.
 */

const guides = ['api-contract', 'dashboard', 'debug-panel', 'demo', 'installation', 'list-page', 'login', 'menu', 'middleware', 'plugin', 'theme'];

export const moved = {
  ...Object.fromEntries(guides.map((name) => [`/tasks/${name}/`, `/guides/${name}/`])),
  '/tasks/filters/': '/components/table/table-filters/',
  '/tasks/paginate-and-sort/': '/components/table/pagination-and-sort/',
  '/tasks/select-options/': '/components/form/select/',
  '/components/page/columns-and-sections/': '/components/page/grid/',
  '/components/display/text-value/': '/components/display/text/',
};

/**
 * The redirects of Astro: from the old address to the new one. Astro places the old address under the
 * base path the site is published under, and leaves the new one as it is written, so the new one gets it.
 */
export function redirectsUnder(base = '/') {
  return Object.fromEntries(Object.entries(moved).map(([from, to]) => [from.replace(/\/$/, ''), address(to, base)]));
}
