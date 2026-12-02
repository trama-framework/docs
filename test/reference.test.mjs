import assert from 'node:assert/strict';
import { test } from 'node:test';

import { firstSentence, groupOf, grouped, pageOf, paragraphs, readReference, slugOf } from '../src/lib/reference.mjs';

test('a class has an address from its name', () => {
  assert.equal(slugOf('Trama\\Screen\\Form\\TextField'), 'screen/form/text-field');
  assert.equal(pageOf('Trama\\Data\\Api\\Api'), '/reference/data/api/api/');
});

test('a class belongs to the part of the framework its namespace says', () => {
  assert.equal(groupOf('Trama\\Data\\Api'), 'Data / Api');
  assert.equal(groupOf('Trama'), 'Trama');
});

test('classes are grouped and sorted by name', () => {
  const groups = grouped([
    { name: 'Trama\\Data\\Ref', shortName: 'Ref', namespace: 'Trama\\Data' },
    { name: 'Trama\\Data\\Api\\Api', shortName: 'Api', namespace: 'Trama\\Data\\Api' },
    { name: 'Trama\\Data\\Meta', shortName: 'Meta', namespace: 'Trama\\Data' },
  ]);
  assert.deepEqual(
    groups.map(({ group, classes }) => [group, classes.map((one) => one.shortName)]),
    [
      ['Data', ['Meta', 'Ref']],
      ['Data / Api', ['Api']],
    ],
  );
});

test('a list shows the first sentence of a description', () => {
  assert.equal(firstSentence('One record, typed.\n\nA model is a final class.'), 'One record, typed.');
  assert.equal(firstSentence('What a list asks for: which records.'), 'What a list asks for.');
  assert.equal(firstSentence('No full stop'), 'No full stop');
});

test('a description is split into paragraphs at blank lines', () => {
  assert.deepEqual(paragraphs('First line\nof one.\n\nSecond.'), ['First line of one.', 'Second.']);
});

test('a reference that was not generated says how to generate it', () => {
  assert.throws(() => readReference('/nowhere/reference.json'), /docker compose up docs/);
});
