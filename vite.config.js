import { defineConfig } from 'vite';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
    coverage: {
      provider: 'v8',
      // lcov.info est le format lu par SonarCloud (sonar.javascript.lcov.reportPaths)
      reporter: ['text', 'lcov'],
      reportsDirectory: 'coverage',
      include: ['src/**/*.js'],
      exclude: ['src/**/*.test.js', 'src/main.js'],
    },
  },
});
