'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { isRunnable, runnerFor } = require('../src/runnable');

test('only blocks with the word runnable become runners', () => {
  assert.ok(isRunnable('runnable'));
  assert.ok(isRunnable('title="a.py" runnable lang=python-3.14'));
  assert.ok(!isRunnable(undefined));
  assert.ok(!isRunnable(''));
  assert.ok(!isRunnable('title="runnable.py"'));
  assert.ok(!isRunnable('notrunnable'));
});

test("the block's language picks the compiler", () => {
  const runner = runnerFor({ className: 'language-python', metastring: 'runnable', children: 'print(1)\n' });
  assert.deepStrictEqual(runner, { lang: 'python-3.14', code: 'print(1)' });
});

test('lang= picks another compiler', () => {
  for (const metastring of ['runnable lang=python-3.14-pandas2', 'runnable lang="python-3.14-pandas2"', "lang='python-3.14-pandas2' runnable"]) {
    const runner = runnerFor({ className: 'language-python', metastring, children: 'x' });
    assert.strictEqual(runner.lang, 'python-3.14-pandas2', metastring);
  }
});

test('a language OnlineCompiler.io does not run stays plain code', () => {
  assert.match(runnerFor({ className: 'language-text', metastring: 'runnable', children: 'x' }).error, /"text"/);
  assert.match(runnerFor({ metastring: 'runnable', children: 'x' }).error, /no language/);
  assert.match(runnerFor({ className: 'language-python', metastring: 'runnable lang=nope', children: 'x' }).error, /"nope"/);
});

test('code that is not plain text stays plain code', () => {
  assert.ok(runnerFor({ className: 'language-python', metastring: 'runnable', children: ['a', 'b'] }).error);
});

test("the site's language map applies", () => {
  const runner = runnerFor({ className: 'language-py', metastring: 'runnable', children: 'x' }, { py: 'python-3.14-pandas2' });
  assert.strictEqual(runner.lang, 'python-3.14-pandas2');
});
