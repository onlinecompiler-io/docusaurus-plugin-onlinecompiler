'use strict';

const test = require('node:test');
const assert = require('node:assert');
const plugin = require('../src');

const validate = (options) => plugin.validateOptions({ options });

test('defaults', () => {
  assert.deepStrictEqual(validate({}), { id: 'default', key: '', theme: 'site', languages: {} });
});

test('the key is trimmed, the language map lower-cased and resolved', () => {
  const options = validate({ key: ' abc ', languages: { PY: 'python-3.14-pandas2', Cxx: 'cpp' } });
  assert.strictEqual(options.key, 'abc');
  assert.deepStrictEqual(options.languages, { py: 'python-3.14-pandas2', cxx: 'g++-15' });
});

test('a second instance keeps its id', () => {
  assert.strictEqual(validate({ id: 'other' }).id, 'other');
});

test('bad options fail the build with a clear message', () => {
  assert.throws(() => validate({ key: 5 }), /"key" must be a string/);
  assert.throws(() => validate({ theme: 'blue' }), /"theme" must be one of/);
  assert.throws(() => validate({ languages: [] }), /"languages" must map/);
  assert.throws(() => validate({ languages: { x: 'nope' } }), /no compiler "nope"/);
});

test('the plugin provides the CodeBlock wrapper', () => {
  const instance = plugin({}, validate({ key: 'abc' }));
  assert.strictEqual(instance.name, 'docusaurus-plugin-onlinecompiler');
  assert.match(instance.getThemePath(), /src[\\/]theme$/);
});
