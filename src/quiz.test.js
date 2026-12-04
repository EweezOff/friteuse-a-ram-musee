import { describe, it, expect } from 'vitest';
import { SALLES, toutesLesOeuvres } from './catalogue.js';
import { QUESTIONS, corriger, messageScore } from './quiz.js';

const oeuvres = new Map(toutesLesOeuvres(SALLES).map((o) => [o.id, o]));

describe('questions du quiz', () => {
  it('portent chacune sur une œuvre du musée, avec trois choix et une bonne réponse', () => {
    expect(QUESTIONS).toHaveLength(7);
    for (const q of QUESTIONS) {
      expect(oeuvres.has(q.oeuvre), q.oeuvre).toBe(true);
      expect(q.choix).toHaveLength(3);
      expect(new Set(q.choix).size).toBe(3);
      expect(q.choix[q.bonne]).toBeDefined();
    }
  });

  it('ne contredisent jamais le musée : la bonne réponse est étayée par le texte de l’œuvre', () => {
    for (const q of QUESTIONS) {
      const texte = `${oeuvres.get(q.oeuvre).titre} ${oeuvres.get(q.oeuvre).texte}`.toLowerCase();
      expect(texte, q.oeuvre).toContain(q.preuve.toLowerCase());
    }
    // La question sur la fiction désigne bien la seule œuvre fictive proposée.
    const fiction = QUESTIONS.find((q) => q.oeuvre === 'ia-de-poche');
    expect(oeuvres.get('ia-de-poche').fiction).toBe(true);
    expect(fiction.choix[fiction.bonne]).toContain('2032');
  });

  it('variant la position de la bonne réponse', () => {
    expect(new Set(QUESTIONS.map((q) => q.bonne))).toEqual(new Set([0, 1, 2]));
  });
});

describe('corriger', () => {
  const qs = [
    { choix: ['a', 'b'], bonne: 0 },
    { choix: ['a', 'b'], bonne: 1 },
    { choix: ['a', 'b'], bonne: 1 },
  ];

  it('compte les bonnes réponses ; une question sans réponse est fausse', () => {
    const r = corriger(qs, [0, 0]);
    expect(r.bonnes).toBe(1);
    expect(r.total).toBe(3);
    expect(r.details.map((d) => [d.choisie, d.juste])).toEqual([
      [0, true],
      [0, false],
      [null, false],
    ]);
  });
});

describe('messageScore', () => {
  it('adapte le message au score', () => {
    expect(messageScore(7, 7)).toBe('Score : 7 sur 7. Parfait, vous connaissez le musée par cœur.');
    expect(messageScore(4, 7)).toMatch(/^Score : 4 sur 7\. Belle visite/);
    expect(messageScore(3, 6)).toMatch(/Belle visite/);
    expect(messageScore(3, 7)).toMatch(/^Score : 3 sur 7\. Une nouvelle visite/);
  });
});
