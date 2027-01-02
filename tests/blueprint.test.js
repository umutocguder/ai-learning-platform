/**
 * Created by 11Hopem
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('the package author is 11Hopem', () => assert.equal(JSON.parse(readFileSync('package.json', 'utf8')).author, '11Hopem'));

test('the logo and the favicon are the same drawing', () => {
  const logo = readFileSync('assets/images/logo.svg', 'utf8');
  assert.equal(readFileSync('public/logo.svg', 'utf8'), logo);
  assert.equal(readFileSync('public/favicon.svg', 'utf8'), logo);
});
