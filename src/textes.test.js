import { describe, it, expect } from 'vitest';
import { JSDOM } from 'jsdom';
import { TEXTES, URL_SITE, langueDe } from './textes.js';

// Liste « a.b.c » de toutes les clés, pour comparer la forme des deux dictionnaires.
const cles = (objet, prefixe = '') =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    typeof valeur === 'object' ? cles(valeur, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

describe('TEXTES', () => {
  it('a exactement les mêmes clés en français et en anglais', () => {
    expect(cles(TEXTES.en)).toEqual(cles(TEXTES.fr));
  });

  it('place la version anglaise sous /en/ de l’adresse publique', () => {
    expect(TEXTES.fr.urlSite).toBe(URL_SITE);
    expect(TEXTES.en.urlSite).toBe(`${URL_SITE}en/`);
  });

  it('accorde les messages du filtre en anglais', () => {
    const { message } = TEXTES.en.filtre;
    expect(message(1, '')).toBe('1 exhibit shown, all fields.');
    expect(message(3, 'Security')).toBe('3 exhibits in Security shown.');
    expect(TEXTES.en.filtre.tous(16)).toBe('All fields (16)');
  });

  it('formule salles, périodes et étapes en anglais', () => {
    const en = TEXTES.en;
    expect(en.salle(2, 'Machines awaken')).toBe('Room 2 · Machines awaken');
    expect(en.periode(2018, 2018)).toBe('In 2018');
    expect(en.periode(2006, 2008)).toBe('From 2006 to 2008');
    expect(en.visite.etape(0, 5)).toBe('Step 1 of 5');
    expect(en.visite.pastille(1, { numero: 2, titre: 'Machines awaken' })).toBe(
      'Step 2: room 2, Machines awaken',
    );
  });

  it('corrige le quiz en anglais, score compris', () => {
    const { quiz } = TEXTES.en;
    expect(quiz.fausse(true, '2007')).toBe('No answer: the right answer was “2007”. ');
    expect(quiz.fausse(false, '2007')).toBe('Missed: the right answer was “2007”. ');
    expect(quiz.revoir('AlphaGo')).toBe('Revisit the exhibit: AlphaGo');
    expect(quiz.score(7, 7)).toBe('Score: 7 out of 7. Perfect, you know the museum by heart.');
    expect(quiz.score(4, 7)).toBe('Score: 4 out of 7. Nice visit: revisit the exhibits you missed.');
    expect(quiz.score(1, 7)).toBe('Score: 1 out of 7. Time for another visit: each correction leads to its exhibit.');
  });
});

describe('langueDe', () => {
  const page = (lang) => new JSDOM(`<!doctype html><html lang="${lang}"></html>`).window.document;

  it('lit la langue de la page dans <html lang>', () => {
    expect(langueDe(page('en'))).toBe('en');
    expect(langueDe(page('en-GB'))).toBe('en');
    expect(langueDe(page('fr'))).toBe('fr');
    expect(langueDe(page(''))).toBe('fr');
  });
});
