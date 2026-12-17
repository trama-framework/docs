import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { readStoryCase, readStoryTitle, storyFile } from '../src/lib/story.mjs';

const root = mkdtempSync(join(tmpdir(), 'trama-story-'));
mkdirSync(join(root, 'packages/trama/src/Screen/Gallery/Stories'), { recursive: true });
writeFileSync(
  join(root, storyFile('Sample')),
  [
    '<?php',
    'final class SampleStory extends Story',
    '{',
    "    public function title(): string",
    '    {',
    "        return 'Sample\\'s fields';",
    '    }',
    '',
    '    public function cases(): array',
    '    {',
    '        return [',
    "            StoryCase::field('One line', fn () => $this->field->text('name')),",
    "            StoryCase::field('A chain, with a comma, in a text', fn () => $this->field->text('company')",
    "                ->label('Acme, Ltd')",
    '                ->required()),',
    "            StoryCase::table('A list', fn () => [",
    "                $this->column->text('name'),",
    "                $this->column->text('state')->badge(fn (array $row): Color => Color::Success),",
    '            ], rows: []),',
    "            StoryCase::displaySkeleton('A record', fn (?City $city) => [",
    "                $this->display->value('City', $city?->name),",
    '            ]),',
    "            StoryCase::notification('A step', fn () => $this->nextStep->doNothing()->notify('Saved.')),",
    "            StoryCase::pageOver('Over', fn (NextStepFactory $nextStep): OpenInModal => $nextStep->openInModal(CityPage::class, city: 'lisbon')),",
    '        ];',
    '    }',
    '}',
  ].join('\n'),
);

test('the title is what title() returns', () => {
  assert.equal(readStoryTitle({ story: 'Sample', root }), "Sample's fields");
});

test('a case is its code, as a project writes it', () => {
  assert.equal(readStoryCase({ story: 'Sample', name: 'One line', root }), "$field->text('name')");
});

test('a chain keeps one level, and a comma inside a text is not its end', () => {
  assert.equal(
    readStoryCase({ story: 'Sample', name: 'A chain, with a comma, in a text', root }),
    "$field->text('company')\n    ->label('Acme, Ltd')\n    ->required()",
  );
});

test('a list ends at its closing bracket, and what follows it is not code of the case', () => {
  assert.equal(
    readStoryCase({ story: 'Sample', name: 'A list', root }),
    "[\n    $column->text('name'),\n    $column->text('state')->badge(fn (array $row): Color => Color::Success),\n]",
  );
});

test('the record a skeleton is called with is not shown', () => {
  assert.equal(readStoryCase({ story: 'Sample', name: 'A record', root }), "[\n    $display->value('City', $city?->name),\n]");
});

test('the factory of next steps is shown as a project names it', () => {
  assert.equal(readStoryCase({ story: 'Sample', name: 'A step', root }), "$nextStep->doNothing()->notify('Saved.')");
});

test('a case whose function receives a factory is the body of that function', () => {
  assert.equal(readStoryCase({ story: 'Sample', name: 'Over', root }), "$nextStep->openInModal(CityPage::class, city: 'lisbon')");
});

test('a case that does not exist stops with a message that names it', () => {
  assert.throws(() => readStoryCase({ story: 'Sample', name: 'Gone', from: '/components/x/', root }), /no case named "Gone"\. Referenced by the page "\/components\/x\/"/);
});

test('a story that does not exist stops', () => {
  assert.throws(() => readStoryTitle({ story: 'Missing', root }), /The story "Missing" does not exist/);
});
