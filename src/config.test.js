import { describe, it, expect } from 'vitest';
import config from '../vite.config.js';

// Garde-fou : SonarCloud lit coverage/lcov.info, ce rapport ne doit jamais disparaître.
describe('vite.config.js', () => {
  it('produit un rapport de couverture LCOV avec le provider v8', () => {
    expect(config.test.coverage.provider).toBe('v8');
    expect(config.test.coverage.reporter).toContain('lcov');
  });

  it('utilise des chemins relatifs, compatibles GitHub Pages et Docker', () => {
    expect(config.base).toBe('./');
  });

  it('construit les trois pages du site', () => {
    const pages = Object.values(config.build.rollupOptions.input).map((f) => f.split('/').pop());
    expect(pages).toEqual(['index.html', 'mentions-legales.html', 'confidentialite.html']);
  });
});
