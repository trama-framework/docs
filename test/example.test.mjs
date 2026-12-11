import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { address } from '../src/lib/address.mjs';
import { frameworkPath, languageOf, readExample } from '../src/lib/example.mjs';

const root = mkdtempSync(join(tmpdir(), 'trama-docs-'));
mkdirSync(join(root, 'demo/routes'), { recursive: true });
writeFileSync(
  join(root, 'demo/routes/web.php'),
  [
    '<?php',
    '',
    'Route::get("/", fn () => "home");',
    '',
    'Route::group([], function () {',
    '    // docs:start panel',
    '    Route::get("/admin", fn () => "panel");',
    '    // docs:end panel',
    '});',
    '',
    '// docs:start open',
    'Route::get("/open", fn () => "never closed");',
    '',
  ].join('\n'),
);

test('a whole file is returned without its marker lines', () => {
  const text = readExample({ file: 'demo/routes/web.php', root });
  assert.ok(text.startsWith('<?php'));
  assert.ok(text.includes('Route::get("/admin"'));
  assert.ok(!text.includes('docs:'));
  assert.ok(!text.endsWith('\n'));
});

test('a part is returned without markers and without its indentation', () => {
  assert.equal(readExample({ file: 'demo/routes/web.php', part: 'panel', root }), 'Route::get("/admin", fn () => "panel");');
});

test('a file that does not exist stops with a message that names it and the page', () => {
  assert.throws(
    () => readExample({ file: 'demo/routes/api.php', from: '/guides/installation/', root }),
    /The file "demo\/routes\/api\.php" does not exist in the framework repository\. Referenced by the page "\/guides\/installation\/"/,
  );
});

test('a part that does not exist stops with a message that names it', () => {
  assert.throws(
    () => readExample({ file: 'demo/routes/web.php', part: 'missing', root }),
    /The part "missing" does not exist in "demo\/routes\/web\.php"/,
  );
});

test('a part that is never closed stops', () => {
  assert.throws(() => readExample({ file: 'demo/routes/web.php', part: 'open', root }), /has no "docs:end open"/);
});

test('a path outside the framework repository stops', () => {
  assert.throws(() => readExample({ file: '../secret.php', root }), /outside the framework repository/);
});

test('a framework repository that is not there stops', () => {
  assert.throws(() => readExample({ file: 'a.php', root: join(root, 'nowhere') }), /The framework repository was not found/);
});

test('the framework repository comes from FRAMEWORK_PATH, or sits next to this one', () => {
  assert.equal(frameworkPath({}, '/work/docs'), '/work/framework');
  assert.equal(frameworkPath({ FRAMEWORK_PATH: 'framework' }, '/work/docs'), '/work/docs/framework');
  assert.equal(frameworkPath({ FRAMEWORK_PATH: '/elsewhere' }, '/work/docs'), '/elsewhere');
});

test('the language comes from the name of the file', () => {
  assert.equal(languageOf('demo/app/Panels/AdminPanel.php'), 'php');
  assert.equal(languageOf('demo/resources/views/page.blade.php'), 'blade');
  assert.equal(languageOf('demo/composer.json'), 'json');
  assert.equal(languageOf('Makefile'), 'text');
});

test('an address from the root of the documentation gets the base path', () => {
  assert.equal(address('/guides/installation/', '/docs'), '/docs/guides/installation/');
  assert.equal(address('/guides/installation/', '/docs/'), '/docs/guides/installation/');
  assert.equal(address('/guides/installation/', '/'), '/guides/installation/');
  assert.equal(address('/', '/docs'), '/docs/');
  assert.throws(() => address('guides/installation/', '/docs'), /must start with/);
  assert.throws(() => address('https://example.org/', '/docs'), /must start with/);
});
