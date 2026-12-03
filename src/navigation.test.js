// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { creerNavigation, afficherNavigation } from './navigation.js';

const salles = [
  { numero: 1, titre: 'Le monde dans la poche', oeuvres: [] },
  { numero: 2, titre: 'L’éveil des machines', oeuvres: [] },
];

beforeEach(() => {
  document.body.innerHTML = '<nav id="nav-salles"></nav>';
});

describe('creerNavigation', () => {
  it('crée un lien d’ancre par salle, dans l’ordre', () => {
    const liens = [...creerNavigation(document, salles).querySelectorAll('a')];
    expect(liens.map((a) => a.getAttribute('href'))).toEqual(['#salle-1', '#salle-2']);
    expect(liens[0].textContent).toBe('1 · Le monde dans la poche');
  });
});

describe('afficherNavigation', () => {
  it('remplit le conteneur sans empiler au second affichage', () => {
    afficherNavigation(document, salles);
    afficherNavigation(document, salles);
    expect(document.querySelectorAll('#nav-salles a')).toHaveLength(2);
  });
});
