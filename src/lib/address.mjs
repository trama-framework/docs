/**
 * The address of a page of the documentation, with the base path the site is published under.
 * `path` is written from the root of the documentation, such as "/guides/installation/",
 * so the same link works at "/" and at "/docs/".
 */
export function address(path, base = '/') {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) {
    throw new Error(`[address] The address of a page must start with "/". Got "${path}".`);
  }
  return base.replace(/\/+$/, '') + path;
}
