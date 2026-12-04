// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SALLES, toutesLesOeuvres } from './catalogue.js';
import { URL_SITE } from './partage.js';
import {
  ancreOeuvre,
  urlOeuvre,
  idDepuisHash,
  texteDePartage,
  creerFiche,
  ouvrirFicheDepuisHash,
} from './fiche.js';

const salle = { numero: 3, titre: 'Confiance' };
const oeuvre = { id: 'https-pour-tous', annee: 2016, domaine: 'Sécurité', titre: 'HTTPS pour tous', texte: 'T.' };

describe('permaliens', () => {
  it('forme l’ancre et l’URL publique de l’œuvre', () => {
    expect(ancreOeuvre('alphago')).toBe('oeuvre-alphago');
    expect(urlOeuvre('alphago')).toBe(`${URL_SITE}#oeuvre-alphago`);
    expect(urlOeuvre('a', 'https://x.test/')).toBe('https://x.test/#oeuvre-a');
  });

  it('ne reconnaît que les fragments d’œuvre bien formés', () => {
    expect(idDepuisHash('#oeuvre-alphago')).toBe('alphago');
    expect(idDepuisHash('#salle-2')).toBeNull();
    expect(idDepuisHash('#oeuvre-<img>')).toBeNull();
    expect(idDepuisHash('')).toBeNull();
    expect(idDepuisHash(undefined)).toBeNull();
  });

  it('chaque œuvre du catalogue a un identifiant utilisable en permalien', () => {
    for (const o of toutesLesOeuvres(SALLES)) {
      expect(idDepuisHash(`#${ancreOeuvre(o.id)}`)).toBe(o.id);
    }
  });

  it('le texte partagé tient dans un post Bluesky pour chaque œuvre', () => {
    for (const o of toutesLesOeuvres(SALLES)) {
      expect(`${texteDePartage(o)} ${urlOeuvre(o.id)}`.length).toBeLessThanOrEqual(300);
    }
    expect(texteDePartage({ ...oeuvre, fiction: true })).toMatch(/^HTTPS pour tous \(2016, fiction\) · /);
  });
});

describe('creerFiche', () => {
  const fiche = creerFiche(document, oeuvre, salle);

  it('est un <details> fermé, au résumé distinct pour chaque œuvre', () => {
    expect(fiche.tagName).toBe('DETAILS');
    expect(fiche.open).toBe(false);
    expect(fiche.querySelector('summary').textContent).toBe('Fiche détaillée : HTTPS pour tous');
    expect(fiche.querySelector('summary .visuellement-cache').textContent).toBe(' : HTTPS pour tous');
  });

  it('décrit salle, année, domaine et nature', () => {
    const termes = [...fiche.querySelectorAll('dt')].map((d) => d.textContent);
    const valeurs = [...fiche.querySelectorAll('dd')].map((d) => d.textContent);
    expect(termes).toEqual(['Salle', 'Année', 'Domaine', 'Nature']);
    expect(valeurs).toEqual(['3 · Confiance', '2016', 'Sécurité', 'fait vérifié']);
    const une = [{ titre: 'Règlement (UE) 2016/679', url: 'https://eur-lex.europa.eu/x', preuve: 'p' }];
    const sourcee = creerFiche(document, { ...oeuvre, sources: une }, salle);
    expect(sourcee.querySelector('dt:last-of-type').textContent).toBe('Source');
    const lien = sourcee.querySelector('dd:last-of-type li a');
    expect(lien.textContent).toBe('Règlement (UE) 2016/679');
    expect(lien.getAttribute('href')).toBe('https://eur-lex.europa.eu/x');
    const deux = creerFiche(document, { ...oeuvre, sources: [...une, { ...une[0], titre: 'Autre' }] }, salle);
    expect(deux.querySelector('dt:last-of-type').textContent).toBe('Sources');
    expect(deux.querySelectorAll('.fiche__sources li')).toHaveLength(2);
    expect(creerFiche(document, { ...oeuvre, sources: [] }, salle).querySelector('.fiche__sources')).toBeNull();
    const fiction = creerFiche(document, { ...oeuvre, fiction: true }, salle);
    expect(fiction.querySelectorAll('dd')[3].textContent).toBe('projection fictive');
  });

  it('donne le permalien : ancre locale, adresse publique affichée', () => {
    const lien = fiche.querySelector('.fiche__permalien a');
    expect(lien.getAttribute('href')).toBe('#oeuvre-https-pour-tous');
    expect(lien.textContent).toBe(`${URL_SITE}#oeuvre-https-pour-tous`);
  });

  it('partage l’œuvre elle-même, avec des libellés distincts', () => {
    const liens = [...fiche.querySelectorAll('.fiche__partage a')];
    expect(liens).toHaveLength(3);
    const linkedin = new URL(liens.find((a) => a.href.includes('linkedin')).href);
    expect(linkedin.searchParams.get('url')).toBe(urlOeuvre(oeuvre.id));
    expect(liens.every((a) => a.textContent.endsWith(' : HTTPS pour tous'))).toBe(true);
    expect(liens.every((a) => a.rel === 'noreferrer')).toBe(true);
  });

  it('affiche un titre malveillant comme du texte', () => {
    const piege = creerFiche(document, { ...oeuvre, titre: '<img src=x onerror=alert(1)>' }, salle);
    expect(piege.querySelector('img')).toBeNull();
  });
});

describe('ouvrirFicheDepuisHash', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    const section = document.createElement('section');
    const li = document.createElement('li');
    li.id = 'oeuvre-https-pour-tous';
    li.tabIndex = -1;
    li.append(creerFiche(document, oeuvre, salle));
    section.append(li);
    document.body.append(section);
  });

  it('ouvre la fiche visée et place le focus sur la carte', () => {
    const reveler = vi.fn();
    expect(ouvrirFicheDepuisHash(document, '#oeuvre-https-pour-tous', reveler)).toBe(true);
    expect(document.querySelector('details').open).toBe(true);
    expect(document.activeElement.id).toBe('oeuvre-https-pour-tous');
    expect(reveler).not.toHaveBeenCalled();
  });

  it('révèle d’abord une œuvre masquée par le filtre', () => {
    document.querySelector('section').hidden = true;
    const reveler = vi.fn(() => {
      document.querySelector('section').hidden = false;
    });
    expect(ouvrirFicheDepuisHash(document, '#oeuvre-https-pour-tous', reveler)).toBe(true);
    expect(reveler).toHaveBeenCalledOnce();
    expect(document.activeElement.id).toBe('oeuvre-https-pour-tous');
  });

  it('ouvre quand même la fiche si rien ne sait révéler l’œuvre', () => {
    document.querySelector('section').hidden = true;
    expect(ouvrirFicheDepuisHash(document, '#oeuvre-https-pour-tous')).toBe(true);
    expect(document.querySelector('details').open).toBe(true);
  });

  it('ignore les fragments inconnus ou étrangers aux œuvres', () => {
    expect(ouvrirFicheDepuisHash(document, '#oeuvre-inconnue')).toBe(false);
    expect(ouvrirFicheDepuisHash(document, '#salle-1')).toBe(false);
    expect(ouvrirFicheDepuisHash(document, '')).toBe(false);
    expect(document.querySelector('details').open).toBe(false);
  });
});
