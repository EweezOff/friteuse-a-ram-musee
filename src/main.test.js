// @vitest-environment jsdom
import { describe, it, expect, beforeAll } from 'vitest';
import { SALLES, toutesLesOeuvres } from './catalogue.js';

// main.js affiche le musée dès son import : le squelette de index.html doit exister avant.
beforeAll(async () => {
  document.body.innerHTML = `
    <span id="annee-debut"></span><span id="annee-fin"></span>
    <div id="salles"></div>`;
  await import('./main.js');
});

describe('main.js', () => {
  it('affiche les 5 salles et toutes leurs œuvres au chargement', () => {
    expect(document.querySelectorAll('#salles > section')).toHaveLength(SALLES.length);
    expect(document.querySelectorAll('#salles .carte')).toHaveLength(
      toutesLesOeuvres(SALLES).length,
    );
  });

  it('signale les fictions de l’aile 2046 par un badge', () => {
    expect(document.querySelectorAll('#salle-5 .badge')).toHaveLength(3);
    expect(document.querySelectorAll('#salle-1 .badge')).toHaveLength(0);
  });
});
