import type { LoadContext, Plugin } from '@docusaurus/types';

declare namespace pluginOnlineCompiler {
  interface Options {
    /** Your OnlineCompiler.io widget key. Without one, runnable code blocks show as plain code. */
    key?: string;
    /** The runners' colours: "site" (default) follows the site's light or dark mode. */
    theme?: 'site' | 'light' | 'dark' | 'auto';
    /** Extra code block languages, mapped to compiler ids: { py: 'python-3.14-pandas2' }. */
    languages?: Record<string, string>;
  }
}

declare function pluginOnlineCompiler(context: LoadContext, options: pluginOnlineCompiler.Options): Plugin;

export = pluginOnlineCompiler;
