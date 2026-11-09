'use strict';

const path = require('path');
const { compilerFor } = require('./languages');

const NAME = 'docusaurus-plugin-onlinecompiler';
const THEMES = ['site', 'light', 'dark', 'auto'];

/**
 * Turns code blocks marked `runnable` (```python runnable) into editors readers can run, using the
 * OnlineCompiler.io widget. Code blocks without the word stay as they are.
 */
function pluginOnlineCompiler(context, options) {
  if (!options.key) {
    console.warn(
      `[${NAME}] No widget key, so runnable code blocks show as plain code. Create a free one at ` +
        'https://api.onlinecompiler.io/compilers/widgets/ and set it as the plugin\'s "key" option.',
    );
  }
  return {
    name: NAME,
    getThemePath() {
      return path.join(__dirname, 'theme');
    },
    async contentLoaded({ actions }) {
      actions.setGlobalData({ key: options.key, theme: options.theme, languages: options.languages });
    },
  };
}

pluginOnlineCompiler.validateOptions = ({ options = {} }) => {
  const fail = (message) => {
    throw new Error(`[${NAME}] ${message}`);
  };
  const { key = '', theme = 'site', languages = {} } = options;
  if (typeof key !== 'string') fail('"key" must be a string: your widget key.');
  if (!THEMES.includes(theme)) fail(`"theme" must be one of ${THEMES.join(', ')}.`);
  if (typeof languages !== 'object' || languages === null || Array.isArray(languages)) {
    fail('"languages" must map code block languages to compiler ids, such as { py: "python-3.14" }.');
  }
  const normalized = {};
  for (const [name, id] of Object.entries(languages)) {
    if (!compilerFor(id)) fail(`"languages": OnlineCompiler.io has no compiler "${id}" (for "${name}").`);
    normalized[name.trim().toLowerCase()] = compilerFor(id);
  }
  // Docusaurus leaves the instance id to a plugin that checks its own options.
  return { id: 'default', ...options, key: key.trim(), theme, languages: normalized };
};

module.exports = pluginOnlineCompiler;
