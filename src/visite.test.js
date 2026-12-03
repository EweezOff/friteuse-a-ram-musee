import { describe, it, expect } from 'vitest';
import { construireParcours, deplacer, libelleEtape } from './visite.js';
import { SALLES } from './catalogue.js';

describe('construireParcours', () => {
  it('garde une étape par salle, sur son œuvre phare, dans l’ordre des salles', () => {
    const parcours = construireParcours(SALLES);
    expect(parcours.map((e) => e.salle.numero)).toEqual([1, 2, 3, 4, 5]);
    expect(parcours.map((e) => e.oeuvre.id)).toEqual([
      'iphone',
      'alphago',
      'alphafold2',
      'whatsapp-e2ee',
      'ia-de-poche',
    ]);
  });

  it('saute une salle sans œuvre phare', () => {
    const salles = [{ numero: 1, titre: 'Vide', oeuvres: [{ id: 'a', phare: false }] }];
    expect(construireParcours(salles)).toEqual([]);
  });
});

describe('deplacer', () => {
  it('avance et recule d’une étape', () => {
    expect(deplacer(0, 1, 5)).toBe(1);
    expect(deplacer(3, -1, 5)).toBe(2);
  });

  it('reste dans les bornes du parcours', () => {
    expect(deplacer(0, -1, 5)).toBe(0);
    expect(deplacer(4, 1, 5)).toBe(4);
  });

  it('renvoie 0 pour un parcours vide', () => {
    expect(deplacer(0, 1, 0)).toBe(0);
  });
});

describe('libelleEtape', () => {
  it('numérote à partir de 1', () => {
    expect(libelleEtape(0, 5)).toBe('Étape 1 sur 5');
  });
});
