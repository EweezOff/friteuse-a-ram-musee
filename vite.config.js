import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const page = (fichier) => fileURLToPath(new URL(fichier, import.meta.url));

export default defineConfig({
  // Chemins relatifs : le même dist/ marche sous /friteuse-a-ram-musee/ (Pages) et à la racine (Docker).
  base: './',
  build: {
    rollupOptions: {
      input: {
        accueil: page('index.html'),
        mentions: page('mentions-legales.html'),
        confidentialite: page('confidentialite.html'),
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
    coverage: {
      provider: 'v8',
      // lcov.info est le format lu par SonarCloud (sonar.javascript.lcov.reportPaths)
      reporter: ['text', 'lcov'],
      reportsDirectory: 'coverage',
      include: ['src/**/*.js'],
    },
  },
});
