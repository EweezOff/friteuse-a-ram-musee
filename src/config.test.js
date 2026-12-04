import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import config, { urlRessource } from '../vite.config.js';
import { minifierHtml } from './minifier-html.js';

// Garde-fou : SonarCloud lit coverage/lcov.info, ce rapport ne doit jamais disparaître.
describe('vite.config.js', () => {
  it('produit un rapport de couverture LCOV avec le provider v8', () => {
    expect(config.test.coverage.provider).toBe('v8');
    expect(config.test.coverage.reporter).toContain('lcov');
  });

  it('mesure aussi sa propre configuration : seuls les tests sortent du rapport', () => {
    // Par défaut, Vitest écarte tout vite.config.* et SonarCloud le compte alors non couvert.
    expect(config.test.coverage.include).toContain('vite.config.js');
    expect(config.test.coverage.exclude).toEqual(['src/**/*.test.js']);
  });

  it('utilise des chemins relatifs, compatibles GitHub Pages et Docker', () => {
    expect(config.base).toBe('./');
  });

  it('construit les pages du site en français, dont la 404 et « à propos », et leur version anglaise', () => {
    const racine = fileURLToPath(new URL('../', import.meta.url));
    const pages = Object.values(config.build.rollupOptions.input).map((f) => f.slice(racine.length));
    expect(pages).toEqual([
      'index.html',
      'mentions-legales.html',
      'confidentialite.html',
      '404.html',
      'a-propos.html',
      'en/index.html',
      'en/legal-notice.html',
      'en/privacy.html',
      'en/about.html',
    ]);
  });

  it('donne des chemins absolus aux ressources de la 404, relatifs ailleurs', () => {
    expect(config.experimental.renderBuiltUrl).toBe(urlRessource);
    const html = (page) => ({ hostType: 'html', hostId: `/projet/${page}` });
    expect(urlRessource('assets/a.css', html('404.html'))).toBe('/friteuse-a-ram-musee/assets/a.css');
    expect(urlRessource('assets/a.css', html('index.html'))).toEqual({ relative: true });
    expect(urlRessource('assets/a.js', { hostType: 'js', hostId: 'assets/404.html.js' })).toEqual({
      relative: true,
    });
  });

  it('minifie les pages HTML construites, après les ajouts de Vite', () => {
    const [plugin] = config.plugins;
    expect(plugin.transformIndexHtml).toEqual({ order: 'post', handler: minifierHtml });
  });
});
