import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * The reference of the public classes of Trama. It is not written here: it is generated from the code
 * of the framework, by the `reference` container, into src/generated/reference.json, every time the
 * site is served or built with docker compose. This file reads it and says where each class is shown.
 */

// Read from the folder the site is built in: this file is bundled, so its own address says nothing.
const generated = resolve(process.cwd(), 'src/generated/reference.json');

/** Every public class, as the framework described it. Stops when the file was not generated. */
export function readReference(file = generated) {
  if (!existsSync(file)) {
    throw new Error(
      `[reference] ${file} does not exist. It is generated from the code of the framework: ` +
        'serve the site with "docker compose up docs" or build it with "docker compose run --rm build".',
    );
  }
  return JSON.parse(readFileSync(file, 'utf8')).classes;
}

/** The address of the page of a class, from the root of the documentation: Trama\Data\Api\Api is at /reference/data/api/api/. */
export function pageOf(name) {
  return `/reference/${slugOf(name)}/`;
}

/** Trama\Screen\Form\TextField is "screen/form/text-field". */
export function slugOf(name) {
  return name
    .replace(/^Trama\\/, '')
    .split('\\')
    .map((part) => part.replace(/(?<=[a-z0-9])(?=[A-Z])/g, '-').toLowerCase())
    .join('/');
}

/** The part of the framework a class belongs to, as a title: Trama\Data\Api is "Data / Api". */
export function groupOf(namespace) {
  return namespace.replace(/^Trama\\?/, '').split('\\').filter(Boolean).join(' / ') || 'Trama';
}

/** The classes in groups, in the order of their names: [{ group, classes }]. */
export function grouped(classes) {
  const groups = new Map();
  for (const one of classes) {
    const group = groupOf(one.namespace);
    groups.set(group, [...(groups.get(group) ?? []), one]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([group, list]) => ({ group, classes: list.sort((a, b) => a.shortName.localeCompare(b.shortName)) }));
}

/** The first sentence of a description, for a list of classes. */
export function firstSentence(description) {
  const text = description.replace(/\s+/g, ' ').trim();
  const end = text.search(/[.:](\s|$)/);
  return end === -1 ? text : text.slice(0, end + 1).replace(/:$/, '.');
}

/** A description as paragraphs: a blank line separates two. */
export function paragraphs(description) {
  return description
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}
