'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { LANGUAGES, compilerFor } = require('../src/languages');

test('every compiler OnlineCompiler.io runs is listed', () => {
  assert.strictEqual(Object.keys(LANGUAGES).length, 55);
});

test('short names, ids and aliases resolve to compiler ids', () => {
  assert.strictEqual(compilerFor('python'), 'python-3.14');
  assert.strictEqual(compilerFor('python-3.15'), 'python-3.15');
  assert.strictEqual(compilerFor('cpp23'), 'g++-15-cpp23');
  assert.strictEqual(compilerFor('c++23'), 'g++-15-cpp23');
  assert.strictEqual(compilerFor('py'), 'python-3.14');
  assert.strictEqual(compilerFor('CPP'), 'g++-15');
  assert.strictEqual(compilerFor('c++'), 'g++-15');
  assert.strictEqual(compilerFor('js'), 'nodejs-24');
  assert.strictEqual(compilerFor('sql'), 'sqlite-3');
  assert.strictEqual(compilerFor('python-3.14-pandas2'), 'python-3.14-pandas2');
});

test('unknown names and inherited object keys resolve to null', () => {
  assert.strictEqual(compilerFor('brainfuck'), null);
  assert.strictEqual(compilerFor('constructor'), null);
  assert.strictEqual(compilerFor(''), null);
  assert.strictEqual(compilerFor(undefined), null);
});

test("the site's own names come first", () => {
  assert.strictEqual(compilerFor('python', { python: 'python-3.14-pandas2' }), 'python-3.14-pandas2');
  assert.strictEqual(compilerFor('x', { x: 'not-a-compiler' }), null);
});
