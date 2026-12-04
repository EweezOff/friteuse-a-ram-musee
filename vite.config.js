import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { URL_SITE } from './src/partage.js';
import { minifierHtml } from './src/minifier-html.js';

const page = (fichier) => fileURLToPath(new URL(fichier, import.meta.url));

// La page 404 est servie par GitHub Pages à n'importe quelle profondeur d'URL
// (/friteuse-a-ram-musee/a/b/c) : ses ressources doivent avoir un chemin absolu.
export const CHEMIN_PUBLIC = new URL(URL_SITE).pathname;
export function urlRessource(fichier, { hostType, hostId }) {
  if (hostType === 'html' && hostId.endsWith('404.html')) return `${CHEMIN_PUBLIC}${fichier}`;
  return { relative: true };
}

export default defineConfig({
  // Chemins relatifs : le même dist/ marche sous /friteuse-a-ram-musee/ (Pages) et à la racine (Docker).
  base: './',
  build: {
    rollupOptions: {
      input: {
        accueil: page('index.html'),
        mentions: page('mentions-legales.html'),
        confidentialite: page('confidentialite.html'),
        introuvable: page('404.html'),
        aPropos: page('a-propos.html'),
        // Version anglaise, sous /en/ : mêmes pages, mêmes ressources partagées.
        accueilAnglais: page('en/index.html'),
        mentionsAnglaises: page('en/legal-notice.html'),
        confidentialiteAnglaise: page('en/privacy.html'),
        aProposAnglais: page('en/about.html'),
      },
    },
  },
  // Pages HTML minifiées sans perte (indentation, commentaires) : chaque Ko compte (dRAMe).
  plugins: [
    {
      name: 'minifier-html',
      transformIndexHtml: { order: 'post', handler: minifierHtml },
    },
  ],
  experimental: {
    renderBuiltUrl: urlRessource,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
    coverage: {
      provider: 'v8',
      // lcov.info est le format lu par SonarCloud (sonar.javascript.lcov.reportPaths)
      reporter: ['text', 'lcov'],
      reportsDirectory: 'coverage',
      include: ['src/**/*.js', 'vite.config.js'],
      // Remplace la liste par défaut de Vitest, qui écarte en silence tout vite.config.* :
      // seuls les fichiers de test restent hors du rapport, la configuration y entre.
      exclude: ['src/**/*.test.js'],
    },
  },
});
