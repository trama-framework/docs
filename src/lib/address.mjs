/**
 * The address of a page of the documentation, with the base path the site is published under
 * and the folder of the language of the page that links to it.
 * `path` is written from the root of the documentation, such as "/tasks/installation/",
 * so the same link works at "/", at "/docs/" and at "/docs/pt-br/".
 * `locale` is the folder of a language, such as "pt-br". English has none.
 */
export function address(path, base = '/', locale = undefined) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) {
    throw new Error(`[address] The address of a page must start with "/". Got "${path}".`);
  }
  return trimmed(base) + folder(locale) + path;
}

/**
 * The address of the same page in another language.
 * `pathname` is the address of the page being read, with the base path.
 * `locales` are the folders of every language that has one, such as ["pt-br"].
 */
export function translated(pathname, base = '/', locale = undefined, locales = []) {
  const start = trimmed(base);
  let path = pathname.startsWith(start) ? pathname.substring(start.length) : pathname;
  for (const name of locales) {
    if (path === `/${name}` || path.startsWith(`/${name}/`)) {
      path = path.substring(name.length + 1) || '/';
      break;
    }
  }
  return start + folder(locale) + path;
}

function trimmed(base) {
  return base.replace(/\/+$/, '');
}

function folder(locale) {
  return locale && locale !== 'root' ? `/${locale}` : '';
}
