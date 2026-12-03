// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { el, texteCache } from './dom.js';

describe('el', () => {
  it('crée un élément avec classe et texte, sans interpréter le HTML', () => {
    const p = el(document, 'p', 'note', '<b>x</b>');
    expect(p.className).toBe('note');
    expect(p.textContent).toBe('<b>x</b>');
    expect(p.querySelector('b')).toBeNull();
  });

  it('laisse classe et texte vides si on ne les donne pas', () => {
    const div = el(document, 'div');
    expect(div.className).toBe('');
    expect(div.textContent).toBe('');
  });
});

describe('texteCache', () => {
  it('produit un texte réservé aux technologies d’assistance', () => {
    const span = texteCache(document, ' : AlphaGo');
    expect(span.className).toBe('visuellement-cache');
    expect(span.textContent).toBe(' : AlphaGo');
  });
});
