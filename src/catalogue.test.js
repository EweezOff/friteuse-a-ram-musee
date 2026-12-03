import { describe, it, expect } from 'vitest';
import { SALLES, toutesLesOeuvres } from './catalogue.js';
import { estDansPeriode } from './frise.js';

const oeuvres = toutesLesOeuvres(SALLES);

describe('catalogue', () => {
  it('compte 5 salles numérotées de 1 à 5', () => {
    expect(SALLES.map((s) => s.numero)).toEqual([1, 2, 3, 4, 5]);
  });

  it('a exactement une œuvre phare par salle', () => {
    for (const salle of SALLES) {
      expect(salle.oeuvres.filter((o) => o.phare)).toHaveLength(1);
    }
  });

  it('a des identifiants uniques et des œuvres complètes, dans la période', () => {
    expect(new Set(oeuvres.map((o) => o.id)).size).toBe(oeuvres.length);
    for (const o of oeuvres) {
      expect(o.id).toMatch(/^[a-z0-9-]+$/);
      expect(estDansPeriode(o.annee)).toBe(true);
      expect(o.titre.length).toBeGreaterThan(0);
      expect(o.texte.length).toBeGreaterThan(0);
      expect(o.domaine.length).toBeGreaterThan(0);
    }
  });

  it('réserve la fiction à l’aile 2046, où toutes les œuvres sont des fictions', () => {
    for (const salle of SALLES) {
      for (const o of salle.oeuvres) expect(Boolean(o.fiction)).toBe(Boolean(salle.fiction));
    }
    expect(SALLES.filter((s) => s.fiction).map((s) => s.titre)).toEqual(['Aile 2046']);
  });

  it('donne à l’aile 2046 quatre projections définitives, ancrées dans une tendance réelle', () => {
    const aile = SALLES.find((s) => s.fiction).oeuvres;
    expect(aile).toHaveLength(4);
    expect(aile.map((o) => o.domaine)).toEqual(expect.arrayContaining(['IA', 'Sécurité']));
    for (const o of aile) {
      expect(o.annee).toBeGreaterThanOrEqual(2027);
      expect(o.texte).not.toMatch(/provisoire/i);
      expect(o.texte).toContain('Tendance réelle\u00a0:');
    }
  });

  it('cite pour chaque fait réel son année dans le texte, et une source pour chaque œuvre', () => {
    for (const o of oeuvres) {
      if (!o.fiction) expect(o.texte, o.id).toContain(String(o.annee));
      expect(o.source, o.id).toMatch(/\S.{10,}/);
    }
  });

  it('aplatit les œuvres dans l’ordre des salles', () => {
    expect(oeuvres).toHaveLength(16);
    expect(oeuvres[0].id).toBe('aws');
    expect(oeuvres.at(-1).id).toBe('numerique-sobre');
  });
});
