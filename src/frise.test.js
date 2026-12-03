import { describe, it, expect } from 'vitest';
import {
  ANNEE_DEBUT,
  ANNEE_FIN,
  estDansPeriode,
  trierParAnnee,
  construireFrise,
  filtrerParDomaine,
} from './frise.js';
import { SALLES, toutesLesOeuvres } from './catalogue.js';

describe('estDansPeriode', () => {
  it('accepte les bornes 2006 et 2046', () => {
    expect(estDansPeriode(ANNEE_DEBUT)).toBe(true);
    expect(estDansPeriode(ANNEE_FIN)).toBe(true);
  });

  it('refuse ce qui sort de la période ou n’est pas une année entière', () => {
    expect(estDansPeriode(2005)).toBe(false);
    expect(estDansPeriode(2047)).toBe(false);
    expect(estDansPeriode(2020.5)).toBe(false);
    expect(estDansPeriode('2020')).toBe(false);
  });
});

describe('trierParAnnee', () => {
  it('trie par année puis par titre, sans muter l’entrée', () => {
    const entree = [
      { annee: 2020, titre: 'B' },
      { annee: 2012, titre: 'Z' },
      { annee: 2020, titre: 'A' },
    ];
    const copie = structuredClone(entree);

    expect(trierParAnnee(entree).map((r) => `${r.annee}${r.titre}`)).toEqual([
      '2012Z',
      '2020A',
      '2020B',
    ]);
    expect(entree).toEqual(copie);
  });
});

describe('construireFrise', () => {
  it('écarte les années hors période', () => {
    const frise = construireFrise([
      { annee: 1969, titre: 'Hors sujet' },
      { annee: 2015, titre: 'Dedans' },
    ]);
    expect(frise).toHaveLength(1);
    expect(frise[0].titre).toBe('Dedans');
  });

  it('garde toutes les œuvres du catalogue (données valides)', () => {
    const oeuvres = toutesLesOeuvres(SALLES);
    expect(construireFrise(oeuvres)).toHaveLength(oeuvres.length);
  });
});

describe('filtrerParDomaine', () => {
  const catalogue = [
    { annee: 2022, titre: 'Fusion', domaine: 'Énergie' },
    { annee: 2034, titre: 'Réseau', domaine: 'Énergie' },
    { annee: 2012, titre: 'Higgs', domaine: 'Physique' },
  ];

  it('ignore la casse, les accents et les espaces autour', () => {
    for (const saisie of ['energie', 'ÉNERGIE', '  Energie ', 'énergie']) {
      expect(filtrerParDomaine(catalogue, saisie).map((r) => r.titre)).toEqual(['Fusion', 'Réseau']);
    }
  });

  it('renvoie tout le catalogue pour un filtre vide ou absent, dans une nouvelle liste', () => {
    for (const vide of ['', '   ', undefined, null]) {
      const resultat = filtrerParDomaine(catalogue, vide);
      expect(resultat).toEqual(catalogue);
      expect(resultat).not.toBe(catalogue);
    }
  });

  it('compare le domaine entier, pas un morceau', () => {
    expect(filtrerParDomaine(catalogue, 'phys')).toEqual([]);
    expect(filtrerParDomaine(catalogue, 'Biologie')).toEqual([]);
  });

  it('fonctionne sur le vrai catalogue', () => {
    expect(filtrerParDomaine(toutesLesOeuvres(SALLES), 'securite')).toHaveLength(4);
  });
});
