// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { monterVisite, animerEntree } from './visite-ui.js';

const parcours = [1, 2, 3].map((n) => ({
  salle: { numero: n, titre: `Salle${n}`, cartel: `Cartel ${n}` },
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
    for (const bouton of conteneur.querySelectorAll('.visite__bouton')) {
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

describe('progression et ambiance de salle', () => {
  const pastilles = () => [...conteneur.querySelectorAll('.visite__pastille')];

  it('montre une pastille par étape, la courante marquée aria-current="step"', () => {
    expect(pastilles().map((p) => p.textContent)).toEqual(['1', '2', '3']);
    expect(pastilles()[1].getAttribute('aria-label')).toBe('Étape 2 : salle 2, Salle2');
    expect($('.visite__etapes').getAttribute('aria-label')).toBe('Étapes de la visite');
    $('.visite__bouton--suivant').click();
    expect(pastilles().map((p) => p.getAttribute('aria-current'))).toEqual([null, 'step', null]);
    expect(pastilles()[0].classList.contains('visite__pastille--faite')).toBe(true);
    expect(pastilles()[2].classList.contains('visite__pastille--faite')).toBe(false);
  });

  it('propose le quiz de sortie à la dernière étape seulement', () => {
    expect($('.visite__fin').hidden).toBe(true);
    pastilles()[2].click();
    expect($('.visite__fin').hidden).toBe(false);
    expect($('.visite__fin a').getAttribute('href')).toBe('#quiz');
    expect($('.visite__fin').textContent).toBe('Fin de la visite. Testez vos souvenirs avec le quiz de sortie');
  });

  it('saute directement à une étape par sa pastille', () => {
    pastilles()[2].click();
    expect(visite.index()).toBe(2);
    expect($('.visite__titre').textContent).toBe('Titre 3');
    pastilles()[2].click();
    expect(visite.index()).toBe(2);
  });

  it('habille chaque étape aux couleurs, à l’emblème et au cartel de sa salle', () => {
    expect($('.visite__scene').className).toBe('visite__scene salle--theme-1');
    expect($('.visite__cartel svg').getAttribute('aria-hidden')).toBe('true');
    expect($('.visite__cartel p').textContent).toBe('Cartel 1');
    expect($('.visite__annonce .visite__cartel')).toBeNull();
    $('.visite__bouton--suivant').click();
    expect($('.visite__scene').className).toBe('visite__scene salle--theme-2');
    expect($('.visite__cartel p').textContent).toBe('Cartel 2');
  });

  it('se passe d’emblème et de cartel pour une salle qui n’en a pas', () => {
    const autre = document.createElement('div');
    monterVisite(document, autre, [{ salle: { numero: 42, titre: 'X' }, oeuvre: parcours[0].oeuvre }]);
    expect(autre.querySelector('.visite__cartel svg')).toBeNull();
    expect(autre.querySelector('.visite__cartel p').textContent).toBe('');
  });
});

describe('animerEntree', () => {
  afterEach(() => vi.unstubAllGlobals());
  const scene = () => ({ animate: vi.fn() });
  const vue = (reduit) => ({ defaultView: { matchMedia: () => ({ matches: reduit }) } });

  it('fait glisser la scène dans le sens de la marche', () => {
    const s = scene();
    animerEntree(vue(false), s, -1);
    expect(s.animate).toHaveBeenCalledOnce();
    expect(s.animate.mock.calls[0][0][0]).toEqual({ opacity: 0, transform: 'translateX(-1rem)' });
  });

  it('ne bouge pas si l’utilisateur réduit les animations ou si on ne peut pas le savoir', () => {
    const s = scene();
    animerEntree(vue(true), s, 1);
    animerEntree({ defaultView: {} }, s, 1);
    expect(s.animate).not.toHaveBeenCalled();
    expect(() => animerEntree(vue(false), {}, 1)).not.toThrow();
  });

  it('est appelée à chaque changement d’étape', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const animate = vi.fn();
    HTMLElement.prototype.animate = animate;
    $('.visite__bouton--suivant').click();
    delete HTMLElement.prototype.animate;
    expect(animate).toHaveBeenCalledOnce();
  });
});
