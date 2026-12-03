// @vitest-environment jsdom
import { describe, it, expect, beforeAll } from 'vitest';

beforeAll(async () => {
  document.body.innerHTML = '<div id="opposition-audience"></div>';
  await import('./pages.js');
});

describe('pages.js', () => {
  it('monte le bouton d’opposition dans le pied des pages légales', () => {
    expect(document.querySelector('#opposition-audience button').textContent).toBe(
      'Ne pas être compté',
    );
  });
});
