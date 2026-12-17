import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { frameworkPath } from './example.mjs';

/**
 * The code of a case of a story of the gallery, read from the framework repository when the site is
 * built, the way the gallery shows it under the case: `fn () => $this->field->text('name')` is shown as
 * `$field->text('name')`. A story or a case that does not exist throws, and that stops the build.
 *
 * The gallery draws each case from that same code, and its pictures are compared in the browser tests,
 * so the code shown on a page is code that runs.
 */

const stories = 'packages/trama/src/Screen/Gallery/Stories';

// What a story reaches through $this, and the name a project gives it: the same list the gallery uses.
const factories = ['field', 'column', 'display', 'block', 'emptyState', 'nextStep'];

/** The path of a story, from the root of the framework repository: "Avatar" is AvatarStory.php. */
export function storyFile(story) {
  return `${stories}/${story}Story.php`;
}

/** The title of a story: what its title() returns, the name the gallery shows. */
export function readStoryTitle({ story, from, root = frameworkPath() }) {
  const source = readStory({ story, from, root });
  const found = source.match(/function title\(\): string\s*\{\s*return '((?:[^'\\]|\\.)*)';/);
  if (!found) {
    throw new Error(`[story] The story "${story}" has no title() that returns a text.${where(from)}`);
  }
  return unquote(found[1]);
}

/** The code of the case named `name` of the story `story`. */
export function readStoryCase({ story, name, from, root = frameworkPath() }) {
  const source = readStory({ story, from, root });
  const quoted = `'${name.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;
  const at = source.indexOf(`StoryCase::`);
  const named = at === -1 ? -1 : source.indexOf(quoted, at);

  if (named === -1) {
    throw new Error(`[story] The story "${story}" has no case named "${name}".${where(from)}`);
  }

  const arrow = source.slice(named).match(/fn \((?:\??[\\\w]+ \$\w+)?\)(?:: [\\\w|<>]+)? => /);
  if (!arrow) {
    throw new Error(`[story] The case "${name}" of the story "${story}" has no function.${where(from)}`);
  }

  const start = named + arrow.index + arrow[0].length;
  const expression = source.slice(start, endOf(source, start));

  return indentFromZero(
    factories.reduce((code, factory) => code.replaceAll(`$this->${factory}`, `$${factory}`), expression.trimEnd()),
  );
}

function readStory({ story, from, root }) {
  const path = resolve(root, storyFile(story));
  if (!existsSync(root)) {
    throw new Error(`[story] The framework repository was not found at "${root}".${where(from)}`);
  }
  if (!existsSync(path)) {
    throw new Error(`[story] The story "${story}" does not exist: "${storyFile(story)}" is not in the framework repository.${where(from)}`);
  }
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

/**
 * Where the expression that starts at `start` ends: at a comma or a closing bracket that is not its
 * own, outside every text.
 */
function endOf(source, start) {
  let depth = 0;
  for (let index = start; index < source.length; index++) {
    const char = source[index];
    if (char === "'" || char === '"') {
      index = endOfText(source, index);
      continue;
    }
    if (char === '(' || char === '[' || char === '{') depth++;
    if (char === ')' || char === ']' || char === '}') {
      if (depth === 0) return index;
      depth--;
    }
    if (char === ',' && depth === 0) return index;
  }
  return source.length;
}

function endOfText(source, start) {
  const quote = source[start];
  for (let index = start + 1; index < source.length; index++) {
    if (source[index] === '\\') {
      index++;
      continue;
    }
    if (source[index] === quote) return index;
  }
  return source.length;
}

/**
 * The first line stays as it is. A chain continues one level deeper than the line it started on, so
 * that level is kept; a list ends with its closing bracket at the level it started on.
 */
function indentFromZero(code) {
  const lines = code.split('\n');
  const rest = lines.slice(1).filter((line) => line.trim() !== '');
  if (rest.length === 0) return code;

  let indent = Math.min(...rest.map((line) => line.length - line.trimStart().length));
  const last = lines[lines.length - 1].trimStart();
  if (!last.startsWith(']') && !last.startsWith(')')) indent = Math.max(0, indent - 4);

  return [lines[0], ...lines.slice(1).map((line) => line.slice(Math.min(indent, line.length - line.trimStart().length)))].join('\n');
}

function unquote(text) {
  return text.replaceAll("\\'", "'").replaceAll('\\\\', '\\');
}

function where(from) {
  return from ? ` Referenced by the page "${from}".` : '';
}
