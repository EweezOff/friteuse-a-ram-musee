// @vitest-environment jsdom
import { describe, it, expect, beforeAll } from 'vitest';
import { REUSSITES } from './reussites.js';

let creerCarte;
let afficherMusee;

// main.js s'affiche dès son import : le squelette de index.html doit exister avant.
beforeAll(async () => {
  document.body.innerHTML = `
    <span id="annee-debut"></span><span id="annee-fin"></span>
    <ol id="frise"></ol>`;
  ({ creerCarte, afficherMusee } = await import('./main.js'));
});

describe('main.js', () => {
  it('affiche toute la frise au chargement', () => {
    expect(document.querySelectorAll('#frise .carte')).toHaveLength(REUSSITES.length);
    expect(document.getElementById('annee-debut').textContent).toBe('2006');
    expect(document.getElementById('annee-fin').textContent).toBe('2046');
  });

  it('étiquette chaque carte selon l’année courante', () => {
    const carte = (annee) =>
      creerCarte(document, { annee, titre: 'T', domaine: 'D' }, 2026).querySelector('.carte__meta')
        .textContent;
    expect(carte(2012)).toBe('D · Réalisé');
    expect(carte(2026)).toBe('D · Cette année');
    expect(carte(2040)).toBe('D · Projection');
  });

  it('remplace la frise au lieu de l’empiler lors d’un nouvel affichage', () => {
    afficherMusee(document, [{ annee: 2015, titre: 'Seule', domaine: 'D' }], 2026);
    expect(document.querySelectorAll('#frise .carte')).toHaveLength(1);
  });

  it('affiche un titre malveillant comme du texte, sans l’interpréter', () => {
    const li = creerCarte(
      document,
      { annee: 2020, titre: '<img src=x onerror=alert(1)>', domaine: 'D' },
      2026,
    );
    expect(li.querySelector('img')).toBeNull();
    expect(li.querySelector('.carte__titre').textContent).toBe('<img src=x onerror=alert(1)>');
  });
});
