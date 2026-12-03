// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import {
  CLE_OPPOSITION,
  stockageLocal,
  estOppose,
  definirOpposition,
  monterOpposition,
} from './audience.js';

let conteneur;
const $ = (s) => conteneur.querySelector(s);

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '<div id="opposition"></div>';
  conteneur = document.getElementById('opposition');
});

describe('stockageLocal', () => {
  it('renvoie le localStorage de la fenêtre', () => {
    expect(stockageLocal(window)).toBe(localStorage);
  });

  it('renvoie null si le stockage est absent ou bloqué', () => {
    expect(stockageLocal({})).toBeNull();
    const bloque = Object.defineProperty({}, 'localStorage', {
      get() {
        throw new Error('SecurityError');
      },
    });
    expect(stockageLocal(bloque)).toBeNull();
  });
});

describe('definirOpposition / estOppose', () => {
  it('écrit la clé lue par Umami, puis la supprime pour revenir en arrière', () => {
    expect(estOppose(localStorage)).toBe(false);
    definirOpposition(localStorage, true);
    expect(localStorage.getItem(CLE_OPPOSITION)).toBe('1');
    expect(estOppose(localStorage)).toBe(true);
    definirOpposition(localStorage, false);
    expect(localStorage.getItem(CLE_OPPOSITION)).toBeNull();
  });

  it('utilise exactement la clé reconnue par le script Umami', () => {
    expect(CLE_OPPOSITION).toBe('umami.disabled');
  });
});

describe('monterOpposition', () => {
  it('propose « Ne pas être compté » avec un vrai bouton et une annonce polie', () => {
    monterOpposition(document, conteneur, localStorage);
    expect($('button').type).toBe('button');
    expect($('button').textContent).toBe('Ne pas être compté');
    expect($('.opposition__etat').getAttribute('aria-live')).toBe('polite');
    expect($('.opposition__etat').textContent).toMatch(/comptées de façon anonyme/);
  });

  it('bascule l’opposition dans les deux sens', () => {
    monterOpposition(document, conteneur, localStorage);
    $('button').click();
    expect(localStorage.getItem(CLE_OPPOSITION)).toBe('1');
    expect($('button').textContent).toBe('Être de nouveau compté');
    expect($('.opposition__etat').textContent).toMatch(/ne sont plus comptées/);
    $('button').click();
    expect(localStorage.getItem(CLE_OPPOSITION)).toBeNull();
  });

  it('reflète une opposition déjà enregistrée', () => {
    localStorage.setItem(CLE_OPPOSITION, '1');
    monterOpposition(document, conteneur, localStorage);
    expect($('button').textContent).toBe('Être de nouveau compté');
  });

  it('le dit honnêtement quand le stockage est indisponible', () => {
    monterOpposition(document, conteneur, null);
    expect($('button')).toBeNull();
    expect($('.opposition__etat').textContent).toMatch(/stockage local .* bloqué/);
    expect($('.opposition__etat [lang="en"]').textContent).toBe('Do Not Track');
  });

  it('signale un échec d’écriture au lieu de prétendre avoir enregistré', () => {
    const refuse = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {},
    };
    monterOpposition(document, conteneur, refuse);
    $('button').click();
    expect($('.opposition__etat').textContent).toMatch(/n’a pas pu être enregistré/);
    expect($('button').textContent).toBe('Ne pas être compté');
  });
});
