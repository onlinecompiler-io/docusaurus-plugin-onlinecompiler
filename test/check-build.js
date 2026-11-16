'use strict';

// Checks the fixture site's built page: run after `npm run build` in test/fixture.
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, 'fixture/build/index.html'), 'utf8');
const runners = [...html.matchAll(/<div class="runcode onlinecompiler-runner"([^>]*)><pre>([\s\S]*?)<\/pre><a data-credit="" href="https:\/\/onlinecompiler\.io\/">Runs on OnlineCompiler\.io<\/a><\/div>/g)];
const attr = (attrs, name) => (new RegExp(`${name}="?([^" >]+)`).exec(attrs) || [])[1];
const ENTITIES = { lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'", amp: '&' };
const text = (html) => html.replace(/&(lt|gt|quot|#39|#x27|amp);/g, (_, name) => ENTITIES[name]).replace(/^\n/, '');

assert.deepStrictEqual(runners.map((r) => attr(r[1], 'data-lang')), ['python-3.14', 'g++-15', 'python-3.14-pandas2']);
assert.ok(runners.every((r) => attr(r[1], 'data-key') === 'test-widget-key'), 'every runner has the key');
assert.strictEqual(text(runners[0][2]), 'print("hello")');
assert.strictEqual(text(runners[1][2]), '#include <iostream>\nint main() { std::cout << "a & b" << 1 << 2; }');
assert.ok(!/<iostream>/.test(runners[1][2]), 'code is escaped in the HTML');
assert.ok(html.includes('plain'), 'the plain block is still on the page');
assert.ok(html.includes('not a language'), 'a block in an unknown language stays as code');
assert.ok(html.includes('documenting the syntax'), 'a runnable block shown inside another block stays as code');
assert.ok(!html.includes('src="https://onlinecompiler.io/widget.js"'), 'the widget script is added by the browser, not the build');
console.log(`ok: ${runners.length} runners`);
