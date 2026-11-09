// A docs-only site the CI builds with the packed plugin; check-build.js reads the result.
module.exports = {
  title: 'Fixture',
  url: 'https://example.com',
  baseUrl: '/',
  presets: [['classic', { docs: { routeBasePath: '/', sidebarPath: false }, blog: false }]],
  plugins: [['docusaurus-plugin-onlinecompiler', { key: 'test-widget-key', languages: { py3: 'python-3.14' } }]],
};
