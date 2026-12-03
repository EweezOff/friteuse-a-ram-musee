// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { monterVisite } from './visite-ui.js';

const parcours = [1, 2, 3].map((n) => ({
  salle: { numero: n, titre: `Salle${n}` },
  oeuvre: { id: `o${n}`, titre: `Titre ${n}`, texte: `Texte ${n}` },
}));

let conteneur;
let visite;
const $ = (selecteur) => conteneur.querySelector(selecteur);
const touche = (key) => $('.visite__bouton--suivant').dispatchEvent(
  new KeyboardEvent('keydown', { key, bubbles: true }),
);

beforeEach(() => {
  document.body.innerHTML = '<div id="visite-contenu"></div>';
  conteneur = document.getElementById('visite-contenu');
  visite = monterVisite(document, conteneur, parcours);
});

describe('monterVisite', () => {
  it('affiche la première étape et son lien vers la salle', () => {
    expect($('.visite__etape').textContent).toBe('Étape 1 sur 3 · Salle 1 · Salle1');
    expect($('.visite__titre').textContent).toBe('Titre 1');
    expect($('.visite__texte').textContent).toBe('Texte 1');
    expect($('.visite__lien').getAttribute('href')).toBe('#oeuvre-o1');
  });

  it('annonce les changements aux lecteurs d’écran', () => {
    expect($('.visite__annonce').getAttribute('aria-live')).toBe('polite');
    expect($('.visite__annonce').getAttribute('aria-atomic')).toBe('true');
  });

  it('utilise de vrais boutons, aux flèches masquées des lecteurs d’écran', () => {
    for (const bouton of conteneur.querySelectorAll('button')) {
      expect(bouton.type).toBe('button');
      expect(bouton.querySelector('[aria-hidden="true"]').textContent).toMatch(/^[←→]$/);
    }
    expect($('.visite__bouton--precedent').textContent).toBe('← Précédent');
    expect($('.visite__bouton--suivant').textContent).toBe('Suivant →');
  });

  it('avance et recule avec les boutons', () => {
    $('.visite__bouton--suivant').click();
    $('.visite__bouton--suivant').click();
    expect(visite.index()).toBe(2);
    expect($('.visite__titre').textContent).toBe('Titre 3');
    $('.visite__bouton--precedent').click();
    expect(visite.index()).toBe(1);
  });

  it('reste dans les bornes et le signale sans retirer le focus', () => {
    const precedent = $('.visite__bouton--precedent');
    const suivant = $('.visite__bouton--suivant');
    expect(precedent.getAttribute('aria-disabled')).toBe('true');
    precedent.click();
    expect(visite.index()).toBe(0);

    suivant.focus();
    suivant.click();
    suivant.click();
    suivant.click();
    expect(visite.index()).toBe(2);
    expect(suivant.getAttribute('aria-disabled')).toBe('true');
    expect(precedent.getAttribute('aria-disabled')).toBe('false');
    expect(suivant.disabled).toBe(false);
    expect(document.activeElement).toBe(suivant);
  });

  it('se pilote aux flèches du clavier, en ignorant les autres touches', () => {
    touche('ArrowRight');
    expect(visite.index()).toBe(1);
    touche('ArrowLeft');
    expect(visite.index()).toBe(0);
    touche('Enter');
    expect(visite.index()).toBe(0);
  });

  it('se masque pour un parcours vide', () => {
    const vide = document.createElement('div');
    expect(monterVisite(document, vide, []).index()).toBe(0);
    expect(vide.hidden).toBe(true);
  });
});
