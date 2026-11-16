import React, { useEffect, useRef } from 'react';
import CodeBlock from '@theme-init/CodeBlock';
import { usePluginData } from '@docusaurus/useGlobalData';
import { useColorMode } from '@docusaurus/theme-common';
import { isRunnable, runnerFor } from '../../runnable';

const WIDGET_URL = 'https://onlinecompiler.io/widget.js';
const warned = new Set();

function warnOnce(message) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[docusaurus-plugin-onlinecompiler] ${message}`);
}

// The widget script, added once on the first page with a runner. It starts every runner on the page
// and those added later as readers move between pages, so pages without runners never load it.
function loadWidget() {
  if (window.OnlineCompilerWidget || document.querySelector(`script[src="${WIDGET_URL}"]`)) return;
  const script = document.createElement('script');
  script.src = WIDGET_URL;
  script.async = true;
  document.head.appendChild(script);
}

function Runner({ options, lang, code }) {
  const host = useRef(null);
  const { colorMode } = useColorMode();
  const theme = options.theme === 'site' ? colorMode : options.theme;

  useEffect(loadWidget, []);
  // Set after rendering, so the server's HTML (made before the reader's light or dark mode is known)
  // never disagrees with the page; the widget restyles itself when the attribute changes.
  useEffect(() => {
    host.current.setAttribute('data-theme', theme);
  }, [theme]);

  // The widget draws the editor in its own shadow root on this element. The <pre> stays in the page
  // as text, so the code shows before the script loads and search engines index it.
  return React.createElement(
    'div',
    {
      ref: host,
      className: 'runcode onlinecompiler-runner',
      'data-key': options.key,
      'data-lang': lang,
      style: { marginBottom: 'var(--ifm-leading)' },
    },
    React.createElement('pre', null, code),
    // The widget's credit line as a plain link in the page, so search engines see who runs the editor; the
    // widget shows it in its footer (https://onlinecompiler.io/docs/widget, data-credit).
    React.createElement('a', { 'data-credit': '', href: 'https://onlinecompiler.io/' }, 'Runs on OnlineCompiler.io'),
  );
}

export default function CodeBlockWithRunner(props) {
  const options = usePluginData('docusaurus-plugin-onlinecompiler');
  if (!isRunnable(props.metastring)) return React.createElement(CodeBlock, props);

  const runner = runnerFor(props, options.languages);
  if (runner.error || !options.key) {
    warnOnce(
      runner.error
        ? `A runnable code block shows as plain code: ${runner.error}.`
        : 'Runnable code blocks show as plain code until the plugin has a widget key (the "key" option).',
    );
    return React.createElement(CodeBlock, props);
  }
  return React.createElement(Runner, { options, lang: runner.lang, code: runner.code });
}
