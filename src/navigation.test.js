// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  creerNavigation,
  afficherNavigation,
  marquerSalleCourante,
  suivreSalleCourante,
} from './navigation.js';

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

describe('salle courante (« vous êtes ici »)', () => {
  beforeEach(() => {
    afficherNavigation(document, salles);
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div id="salles"><section id="salle-1"></section><section id="salle-2"></section></div>',
    );
  });
  afterEach(() => vi.unstubAllGlobals());
  const courants = () =>
    [...document.querySelectorAll('#nav-salles a')].map((a) => a.getAttribute('aria-current'));

  it('marque un seul lien, celui de la salle visible', () => {
    marquerSalleCourante(document, 'salle-2');
    expect(courants()).toEqual([null, 'location']);
    marquerSalleCourante(document, 'salle-1');
    expect(courants()).toEqual(['location', null]);
  });

  it('observe chaque salle et marque celle qui entre dans la bande de lecture', () => {
    let rappel;
    const observees = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(f, options) {
          rappel = f;
          this.options = options;
        }
        observe(cible) {
          observees.push(cible.id);
        }
      },
    );
    const observateur = suivreSalleCourante(document);
    expect(observees).toEqual(['salle-1', 'salle-2']);
    expect(observateur.options.rootMargin).toBe('-30% 0px -60% 0px');
    rappel([
      { isIntersecting: false, target: document.getElementById('salle-1') },
      { isIntersecting: true, target: document.getElementById('salle-2') },
    ]);
    expect(courants()).toEqual([null, 'location']);
  });

  it('ne fait rien sans IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    expect(suivreSalleCourante(document)).toBeNull();
    expect(courants()).toEqual([null, null]);
  });
});
