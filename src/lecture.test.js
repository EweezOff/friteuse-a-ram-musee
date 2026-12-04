// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { syntheseDisponible, voixLocale, texteDuCartel, monterLecture } from './lecture.js';
import { creerSalle } from './rendu.js';
import { SALLES } from './catalogue.js';
import { TEXTES } from './textes.js';

const voix = (lang, localService, extra = {}) => ({ lang, localService, name: `${lang}-${localService}`, ...extra });

// Doublure de speechSynthesis : retient les énoncés dits et les annulations.
function fausseFenetre(voixDisponibles) {
  const synthese = {
    dits: [],
    annulations: 0,
    getVoices: () => voixDisponibles,
    speak(enonce) {
      this.dits.push(enonce);
    },
    cancel() {
      this.annulations++;
    },
  };
  const ecouteurs = {};
  return {
    speechSynthesis: synthese,
    SpeechSynthesisUtterance: class {
      constructor(texte) {
        this.text = texte;
      }
    },
    addEventListener: (type, f) => (ecouteurs[type] = f),
    ecouteurs,
  };
}

describe('syntheseDisponible', () => {
  it('exige speechSynthesis et SpeechSynthesisUtterance', () => {
    expect(syntheseDisponible(fausseFenetre([]))).toBe(true);
    expect(syntheseDisponible({})).toBe(false);
    expect(syntheseDisponible({ speechSynthesis: {} })).toBe(false);
  });
});

describe('voixLocale', () => {
  it('écarte les voix en ligne, qui enverraient le texte à un service distant', () => {
    expect(voixLocale([voix('fr-FR', false)], 'fr-FR')).toBeNull();
  });

  it('préfère la variante exacte, puis la voix par défaut, puis toute voix de la langue', () => {
    const quebec = voix('fr-CA', true);
    const france = voix('fr-FR', true);
    const parDefaut = voix('fr_BE', true, { default: true });
    expect(voixLocale([quebec, france, parDefaut], 'fr-FR')).toBe(france);
    expect(voixLocale([quebec, parDefaut], 'fr-FR')).toBe(parDefaut);
    expect(voixLocale([quebec, voix('en-GB', true)], 'fr-FR')).toBe(quebec);
  });
});

describe('monterLecture', () => {
  beforeEach(() => {
    document.body.replaceChildren(...SALLES.slice(0, 2).map((s) => creerSalle(document, s)));
  });

  it('n’ajoute aucun bouton sans synthèse vocale', () => {
    expect(monterLecture(document, {})).toEqual([]);
    expect(document.querySelector('.lecture__bouton')).toBeNull();
  });

  it('lit le cartel de la salle avec une voix locale, et s’arrête au second clic', () => {
    const fenetre = fausseFenetre([voix('fr-FR', false), voix('fr-FR', true)]);
    const [premier] = monterLecture(document, fenetre);
    expect(premier.getAttribute('aria-pressed')).toBe('false');
    expect(premier.textContent).toBe('Écouter le cartel : Salle 1 · Le monde dans la poche');

    premier.click();
    const [enonce] = fenetre.speechSynthesis.dits;
    expect(enonce.voice.localService).toBe(true);
    expect(enonce.lang).toBe('fr-FR');
    expect(enonce.text).toBe(texteDuCartel(document.querySelector('#salle-1 .salle__entete')));
    expect(enonce.text).toMatch(/^Salle 1 · Le monde dans la poche\. De 2006 à 2008\. Trois années/);
    expect(premier.getAttribute('aria-pressed')).toBe('true');

    premier.click();
    expect(premier.getAttribute('aria-pressed')).toBe('false');
    expect(fenetre.speechSynthesis.dits).toHaveLength(1);
  });

  it('ne lit qu’un cartel à la fois et rend la main à la fin de la lecture', () => {
    const fenetre = fausseFenetre([voix('fr-FR', true)]);
    const [premier, second] = monterLecture(document, fenetre);
    premier.click();
    const [ancien] = fenetre.speechSynthesis.dits;
    second.click();
    expect(premier.getAttribute('aria-pressed')).toBe('false');
    expect(second.getAttribute('aria-pressed')).toBe('true');
    // La fin de l'énoncé annulé ne touche pas à la lecture en cours.
    ancien.onend();
    expect(second.getAttribute('aria-pressed')).toBe('true');
    fenetre.speechSynthesis.dits[1].onerror();
    expect(second.getAttribute('aria-pressed')).toBe('false');
  });

  it('s’arrête sur Échap et au départ de la page', () => {
    const fenetre = fausseFenetre([voix('fr-FR', true)]);
    const [premier] = monterLecture(document, fenetre);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(fenetre.speechSynthesis.annulations).toBe(0);
    premier.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(premier.getAttribute('aria-pressed')).toBe('true');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(premier.getAttribute('aria-pressed')).toBe('false');
    premier.click();
    fenetre.ecouteurs.pagehide();
    expect(premier.getAttribute('aria-pressed')).toBe('false');
  });

  it('prévient, sans rien lire, quand aucune voix locale n’est installée', () => {
    const fenetre = fausseFenetre([voix('en-GB', true), voix('fr-FR', false)]);
    const [premier] = monterLecture(document, fenetre);
    premier.click();
    expect(fenetre.speechSynthesis.dits).toHaveLength(0);
    expect(premier.getAttribute('aria-pressed')).toBe('false');
    const etat = premier.nextElementSibling;
    expect(etat.getAttribute('aria-live')).toBe('polite');
    expect(etat.textContent).toContain('Aucune voix française');
  });

  it('parle anglais sur la version anglaise', () => {
    const fenetre = fausseFenetre([voix('fr-FR', true), voix('en-US', true), voix('en-GB', true)]);
    const [premier] = monterLecture(document, fenetre, TEXTES.en);
    expect(premier.textContent).toContain('Listen to the room text');
    premier.click();
    expect(fenetre.speechSynthesis.dits[0].lang).toBe('en-GB');
  });
});
