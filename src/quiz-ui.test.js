// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { monterQuiz } from './quiz-ui.js';

const questions = [
  { oeuvre: 'a', question: 'Q1 ?', choix: ['x', 'y', 'z'], bonne: 1 },
  { oeuvre: 'b', question: 'Q2 ?', choix: ['x', 'y', 'z'], bonne: 0 },
  { oeuvre: 'a', question: 'Q3 ?', choix: ['x', 'y', 'z'], bonne: 2 },
];
const oeuvres = [
  { id: 'a', titre: 'Œuvre A' },
  { id: 'b', titre: 'Œuvre B' },
];

let conteneur;
let formulaire;
const corrections = () => [...conteneur.querySelectorAll('.quiz__correction')];
const cocher = (i, j) => {
  conteneur.querySelectorAll(`input[name="quiz-${i}"]`)[j].checked = true;
};
const valider = () => formulaire.requestSubmit(conteneur.querySelector('button[type="submit"]'));

beforeEach(() => {
  document.body.innerHTML = '<div id="quiz"></div>';
  conteneur = document.getElementById('quiz');
  formulaire = monterQuiz(document, conteneur, questions, oeuvres);
});

describe('monterQuiz', () => {
  it('pose chaque question dans un fieldset de boutons radio natifs', () => {
    const groupes = conteneur.querySelectorAll('fieldset');
    expect(groupes).toHaveLength(3);
    expect(groupes[0].querySelector('legend').textContent).toBe('1. Q1 ?');
    const radios = groupes[1].querySelectorAll('input[type="radio"]');
    expect([...radios].map((r) => r.name)).toEqual(['quiz-1', 'quiz-1', 'quiz-1']);
    expect(radios[2].closest('label').textContent).toBe(' z');
    expect(corrections().every((c) => c.hidden)).toBe(true);
    expect(conteneur.querySelector('.quiz__score').getAttribute('role')).toBe('status');
  });

  it('corrige localement, en texte explicite, avec un lien vers chaque œuvre', () => {
    cocher(0, 1);
    cocher(1, 2);
    valider();
    const [juste, fausse, vide] = corrections();
    expect(juste.hidden).toBe(false);
    expect(juste.textContent).toBe('✓ Bonne réponse. Revoir l’œuvre : Œuvre A');
    expect(juste.classList.contains('quiz__correction--juste')).toBe(true);
    expect(fausse.textContent).toBe('✗ Raté : la bonne réponse était « x ». Revoir l’œuvre : Œuvre B');
    expect(fausse.querySelector('a').getAttribute('href')).toBe('#oeuvre-b');
    expect(fausse.querySelector('.quiz__symbole').getAttribute('aria-hidden')).toBe('true');
    expect(vide.textContent).toMatch(/^✗ Sans réponse : la bonne réponse était « z »\. /);
    expect(vide.classList.contains('quiz__correction--fausse')).toBe(true);
    expect(conteneur.querySelector('.quiz__score').textContent).toMatch(/^Score : 1 sur 3\./);
  });

  it('« Recommencer » décoche tout et efface corrections et score', () => {
    cocher(0, 1);
    valider();
    formulaire.reset();
    expect(conteneur.querySelector('input:checked')).toBeNull();
    expect(corrections().every((c) => c.hidden)).toBe(true);
    expect(conteneur.querySelector('.quiz__score').textContent).toBe('');
    expect(conteneur.querySelector('button[type="reset"]').textContent).toBe('Recommencer');
  });

  it('remplace le contenu sans empiler au second montage', () => {
    monterQuiz(document, conteneur, questions, oeuvres);
    expect(conteneur.querySelectorAll('form')).toHaveLength(1);
  });
});
