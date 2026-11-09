'use strict';

const { compilerFor } = require('./languages');

const FLAG = /(?:^|\s)runnable(?=\s|$)/;
const LANG = /(?:^|\s)lang=(?:"([^"]*)"|'([^']*)'|(\S+))/;

/** Whether a code block's meta string (what follows its language) asks for a runner. */
function isRunnable(metastring) {
  return typeof metastring === 'string' && FLAG.test(metastring);
}

/**
 * What a runnable code block runs, from its props: { lang, code }, or { error } saying why it stays
 * plain code. The language is the block's own ("```python runnable") unless lang= names another.
 */
function runnerFor({ className, metastring, children }, languages = {}) {
  const fenceLanguage = (/(?:^|\s)language-(\S+)/.exec(className || '') || [])[1] || '';
  const asked = LANG.exec(metastring || '');
  const name = asked ? asked[1] || asked[2] || asked[3] || '' : fenceLanguage;
  const lang = compilerFor(name, languages);
  if (!lang) {
    return { error: name ? `OnlineCompiler.io doesn't run "${name}"` : 'the code block has no language' };
  }
  if (typeof children !== 'string') return { error: 'its code is not plain text' };
  return { lang, code: children.replace(/\n$/, '') };
}

module.exports = { isRunnable, runnerFor };
