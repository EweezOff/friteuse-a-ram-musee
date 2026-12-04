// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { creerCarte, creerSalle, afficherMusee } from './rendu.js';

const oeuvre = { id: 'x', annee: 2016, domaine: 'IA', titre: 'Titre', texte: 'Texte.' };
const salle = { numero: 2, titre: 'Éveil' };

describe('creerCarte', () => {
  it('affiche année, domaine, titre et texte, avec une ancre stable', () => {
    const li = creerCarte(document, oeuvre, salle);
    expect(li.id).toBe('oeuvre-x');
    expect(li.querySelector('time').dateTime).toBe('2016');
    expect(li.querySelector('.carte__entete').textContent).toBe('2016 · IA');
    expect(li.querySelector('.carte__titre').textContent).toBe('Titre');
    expect(li.querySelector('.carte__texte').textContent).toBe('Texte.');
    expect(li.querySelector('.badge')).toBeNull();
  });

  it('est la cible focalisable du permalien et porte sa fiche détaillée', () => {
    const li = creerCarte(document, oeuvre, salle);
    expect(li.tabIndex).toBe(-1);
    expect(li.lastElementChild.matches('details.fiche')).toBe(true);
    expect(li.querySelector('dd').textContent).toBe('2 · Éveil');
  });

  it('ajoute le badge « fiction » aux œuvres de fiction', () => {
    const li = creerCarte(document, { ...oeuvre, fiction: true }, salle);
    expect(li.classList.contains('carte--fiction')).toBe(true);
    expect(li.querySelector('.badge').textContent).toBe('fiction');
  });

  it('affiche un texte malveillant comme du texte, sans l’interpréter', () => {
    const piege = '<img src=x onerror=alert(1)>';
    const li = creerCarte(document, { ...oeuvre, titre: piege, texte: piege }, salle);
    expect(li.querySelector('img')).toBeNull();
    expect(li.querySelector('.carte__titre').textContent).toBe(piege);
  });
});

describe('creerSalle', () => {
  it('crée une section titrée, ciblable, aux œuvres triées par année', () => {
    const section = creerSalle(document, {
      numero: 2,
      titre: 'Éveil',
      oeuvres: [
        { ...oeuvre, id: 'b', annee: 2022 },
        { ...oeuvre, id: 'a', annee: 2012 },
      ],
    });
    expect(section.id).toBe('salle-2');
    expect(section.getAttribute('aria-labelledby')).toBe('titre-salle-2');
    expect(section.tabIndex).toBe(-1);
    expect(section.querySelector('h2').textContent).toBe('Salle 2 · Éveil');
    expect([...section.querySelectorAll('.carte')].map((c) => c.id)).toEqual([
      'oeuvre-a',
      'oeuvre-b',
    ]);
    expect(section.classList.contains('salle--fiction')).toBe(false);
    expect(section.classList.contains('salle--theme-2')).toBe(true);
  });

  it('ouvre la salle sur un cartel : emblème décoratif, titre, période et introduction', () => {
    const section = creerSalle(document, {
      numero: 2,
      titre: 'Éveil',
      cartel: 'Les machines apprennent.',
      oeuvres: [{ ...oeuvre, annee: 2012 }],
    });
    const entete = section.firstElementChild;
    expect(entete.tagName).toBe('HEADER');
    expect(entete.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
    expect(entete.querySelector('.salle__periode').textContent).toBe('En 2012');
    expect(entete.querySelector('.salle__cartel').textContent).toBe('Les machines apprennent.');
  });

  it('se passe d’emblème, de période et de cartel quand ils manquent', () => {
    const section = creerSalle(document, { numero: 9, titre: 'Réserve', oeuvres: [] });
    expect(section.querySelector('svg, .salle__periode, .salle__cartel')).toBeNull();
    expect(section.querySelector('h2').textContent).toBe('Salle 9 · Réserve');
  });

  it('marque la salle de fiction', () => {
    const section = creerSalle(document, { numero: 5, titre: 'Aile', fiction: true, oeuvres: [] });
    expect(section.classList.contains('salle--fiction')).toBe(true);
  });
});

describe('afficherMusee', () => {
  beforeEach(() => {
    document.body.innerHTML =
      '<span id="annee-debut"></span><span id="annee-fin"></span><div id="salles"></div>';
  });

  it('affiche la période et toutes les salles, sans empiler au second affichage', () => {
    const salles = [
      { numero: 1, titre: 'A', oeuvres: [oeuvre] },
      { numero: 2, titre: 'B', oeuvres: [] },
    ];
    afficherMusee(document, salles);
    afficherMusee(document, salles);
    expect(document.getElementById('annee-debut').textContent).toBe('2006');
    expect(document.getElementById('annee-fin').textContent).toBe('2046');
    expect(document.querySelectorAll('#salles > section')).toHaveLength(2);
  });
});

describe('point de frise', () => {
  it('est un élément décoratif masqué aux technologies d’assistance', () => {
    const doc = document.implementation.createHTMLDocument('');
    const li = creerCarte(doc, { id: 'x', annee: 2016, domaine: 'IA', titre: 'T', texte: 'X.' }, salle);
    const point = li.firstElementChild;
    expect(point.className).toBe('carte__point');
    expect(point.getAttribute('aria-hidden')).toBe('true');
    expect(point.textContent).toBe('');
  });
});
