// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { SALLES } from './catalogue.js';
import { EMBLEMES, creerEmbleme, periodeSalle } from './scenographie.js';

describe('creerEmbleme', () => {
  it('dessine un emblème SVG décoratif pour chaque salle du catalogue', () => {
    for (const salle of SALLES) {
      const svg = creerEmbleme(document, salle.numero);
      expect(svg.namespaceURI).toBe('http://www.w3.org/2000/svg');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.getAttribute('stroke')).toBe('currentColor');
      expect(svg.children).toHaveLength(EMBLEMES[salle.numero].length);
    }
  });

  it('reste léger : moins de 600 octets de balisage par emblème', () => {
    for (const salle of SALLES) {
      expect(creerEmbleme(document, salle.numero).outerHTML.length).toBeLessThan(600);
    }
  });

  it('ne dessine rien pour une salle inconnue', () => {
    expect(creerEmbleme(document, 99)).toBeNull();
  });
});

describe('periodeSalle', () => {
  const o = (annee) => ({ annee });
  it('écrit la période en toutes lettres', () => {
    expect(periodeSalle({ oeuvres: [o(2008), o(2006), o(2007)] })).toBe('De 2006 à 2008');
    expect(periodeSalle({ oeuvres: [o(2018)] })).toBe('En 2018');
    expect(periodeSalle({ oeuvres: [] })).toBeNull();
  });

  it('donne à chaque salle du musée une période et un cartel d’introduction', () => {
    expect(SALLES.map((s) => periodeSalle(s))).toEqual([
      'De 2006 à 2008',
      'De 2012 à 2022',
      'De 2020 à 2024',
      'De 2015 à 2022',
      'De 2030 à 2046',
    ]);
    for (const salle of SALLES) expect(salle.cartel.length).toBeGreaterThan(60);
  });
});
