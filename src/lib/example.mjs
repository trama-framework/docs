import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, isAbsolute, relative, resolve } from 'node:path';

/**
 * Examples of the documentation are files of the framework repository, read when the site is built.
 * A reference to a file, or to a part of a file, that does not exist throws, and that stops the build.
 *
 * A part is a stretch of a file between two marker lines, written as comments in the file:
 *
 *     // docs:start routes
 *     Route::group([], AdminPanel::routes());
 *     // docs:end routes
 *
 * Marker lines are never shown, in a part or in a whole file.
 */

const marker = /\bdocs:(start|end)\s+([A-Za-z0-9_-]+)/;

const languages = {
  '.php': 'php',
  '.json': 'json',
  '.js': 'js',
  '.mjs': 'js',
  '.ts': 'ts',
  '.css': 'css',
  '.html': 'html',
  '.yml': 'yaml',
  '.yaml': 'yaml',
  '.sh': 'sh',
  '.md': 'md',
  '.xml': 'xml',
  '.env': 'dotenv',
};

/** Where the framework repository is: FRAMEWORK_PATH, or ../framework next to this repository. */
export function frameworkPath(env = process.env, cwd = process.cwd()) {
  return resolve(cwd, env.FRAMEWORK_PATH || '../framework');
}

export function languageOf(file) {
  if (file.endsWith('.blade.php')) return 'blade';
  return languages[extname(file)] ?? 'text';
}

/**
 * The text of `file` (a path from the root of the framework repository), or of its part `part`.
 * `from` names the page that asked, for the message.
 */
export function readExample({ file, part, from, root = frameworkPath() }) {
  const where = from ? ` Referenced by the page "${from}".` : '';
  const hint = ` The framework repository is read from "${root}" (set FRAMEWORK_PATH to change it).`;

  if (typeof file !== 'string' || file === '') {
    throw new Error(`[example] An example needs a file.${where}`);
  }

  const path = resolve(root, file);
  const inside = relative(root, path);
  if (isAbsolute(file) || inside.startsWith('..') || isAbsolute(inside)) {
    throw new Error(`[example] "${file}" is outside the framework repository.${where}${hint}`);
  }

  if (!existsSync(root)) {
    throw new Error(`[example] The framework repository was not found.${where}${hint}`);
  }
  if (!existsSync(path) || !statSync(path).isFile()) {
    throw new Error(`[example] The file "${file}" does not exist in the framework repository.${where}${hint}`);
  }

  const lines = readFileSync(path, 'utf8').replace(/\r\n/g, '\n').split('\n');

  if (part === undefined) {
    return trimBlankEdges(lines.filter((line) => !marker.test(line))).join('\n');
  }

  const taken = [];
  let open = false;
  let found = false;
  for (const line of lines) {
    const match = line.match(marker);
    if (match) {
      if (match[2] === part) {
        if (match[1] === 'start') {
          if (found) {
            throw new Error(`[example] The part "${part}" starts more than once in "${file}".${where}`);
          }
          open = true;
          found = true;
        } else {
          open = false;
        }
      }
      continue;
    }
    if (open) taken.push(line);
  }

  if (!found) {
    throw new Error(
      `[example] The part "${part}" does not exist in "${file}". ` +
        `A part is marked in the file with the comments "docs:start ${part}" and "docs:end ${part}".${where}${hint}`,
    );
  }
  if (open) {
    throw new Error(`[example] The part "${part}" of "${file}" has no "docs:end ${part}".${where}`);
  }

  return dedent(trimBlankEdges(taken)).join('\n');
}

function trimBlankEdges(lines) {
  let start = 0;
  let end = lines.length;
  while (start < end && lines[start].trim() === '') start++;
  while (end > start && lines[end - 1].trim() === '') end--;
  return lines.filter((_, index) => index >= start && index < end);
}

function dedent(lines) {
  const indents = lines.filter((line) => line.trim() !== '').map((line) => line.match(/^[ \t]*/)[0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((line) => line.substring(cut));
}
