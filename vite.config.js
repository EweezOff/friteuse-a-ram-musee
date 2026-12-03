import { defineConfig } from 'vite';

export default defineConfig({
  // Chemins relatifs : le même dist/ marche sous /friteuse-a-ram-musee/ (Pages) et à la racine (Docker).
  base: './',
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
