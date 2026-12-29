// Run with: node --test src/lib/__tests__/checkoutFields.test.mts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addressProblem,
  areaProblem,
  fullNameLengthProblem,
  nameProblem,
  tidy
} from '../checkoutFields.ts';

test('ordinary details pass', () => {
  assert.equal(nameProblem('First Name', 'Sara Ali'), null);
  assert.equal(areaProblem('Barsha Heights'), null);
  assert.equal(addressProblem('Villa 12, St #4 (gate 2), Block A/3 - Fl. 1'), null);
  assert.equal(fullNameLengthProblem('Sara', 'Ali'), null);
});

test('the area CCAvenue refused says how long it is and what to remove', () => {
  assert.equal(
    areaProblem('Barsha Heights (Tecom), Al Thanyah First'),
    'Area is 40 characters. The limit is 30, please shorten it and put the rest in Address. ' +
      'Area cannot have brackets ( ) or commas (,). Please use only letters and spaces.'
  );
});

test('an apostrophe in the address is named, straight or curly', () => {
  for (const mark of ["'", '\u2019'])
    assert.equal(
      addressProblem(`Za${mark}abeel 2 St`),
      "Address cannot have apostrophes ('). Please use only letters, numbers, spaces and these signs: # , ( ) / . -"
    );
});

test('limits are inclusive', () => {
  assert.equal(areaProblem('a'.repeat(30)), null);
  assert.match(areaProblem('a'.repeat(31)) ?? '', /31 characters/);
  assert.equal(addressProblem('a'.repeat(150)), null);
  assert.match(addressProblem('a'.repeat(151)) ?? '', /151 characters/);
  assert.equal(fullNameLengthProblem('a'.repeat(29), 'b'.repeat(30)), null);
  assert.match(fullNameLengthProblem('a'.repeat(30), 'b'.repeat(30)) ?? '', /61/);
});

test('names: numbers, hyphens, other alphabets', () => {
  assert.match(nameProblem('First Name', 'Sara2') ?? '', /cannot have numbers/);
  assert.match(nameProblem('Last Name', 'Al-Ali') ?? '', /hyphens \(-\)/);
  for (const name of ['\u0633\u0627\u0631\u0629', '\u041e\u043b\u044c\u0433\u0430', 'Jos\u00e9'])
    assert.match(nameProblem('First Name', name) ?? '', /English letters/);
});

test('extra spaces are not the customer\u2019s problem', () => {
  assert.equal(tidy('  Al \u00a0 Barsha\n'), 'Al Barsha');
  assert.equal(areaProblem('  Al \u00a0 Barsha '), null);
});
