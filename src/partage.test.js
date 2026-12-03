// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { URL_SITE, TEXTE_PARTAGE, liensDePartage, afficherPartage } from './partage.js';

const liens = liensDePartage(URL_SITE, TEXTE_PARTAGE);
const parLibelle = (debut) => new URL(liens.find((l) => l.libelle.includes(debut)).href);

describe('liensDePartage', () => {
  it('vise au moins deux réseaux, en liens d’intention HTTPS officiels', () => {
    expect(parLibelle('Bluesky').origin + parLibelle('Bluesky').pathname).toBe(
      'https://bsky.app/intent/compose',
    );
    expect(parLibelle('LinkedIn').origin + parLibelle('LinkedIn').pathname).toBe(
      'https://www.linkedin.com/sharing/share-offsite/',
    );
  });

  it('partage l’URL publique, correctement encodée', () => {
    expect(parLibelle('Bluesky').searchParams.get('text')).toBe(`${TEXTE_PARTAGE} ${URL_SITE}`);
    expect(parLibelle('LinkedIn').searchParams.get('url')).toBe(URL_SITE);
    expect(URL_SITE).toBe('https://eweezoff.github.io/friteuse-a-ram-musee/');
  });

  it('respecte la limite de 300 caractères d’un post Bluesky', () => {
    expect(parLibelle('Bluesky').searchParams.get('text').length).toBeLessThanOrEqual(300);
  });

  it('propose aussi le courriel, sans destinataire imposé', () => {
    const courriel = liens.find((l) => l.href.startsWith('mailto:')).href;
    expect(courriel).toBe(
      `mailto:?subject=${encodeURIComponent(TEXTE_PARTAGE)}&body=${encodeURIComponent(URL_SITE)}`,
    );
  });

  it('encode les caractères spéciaux au lieu de casser l’URL', () => {
    const [bluesky] = liensDePartage('https://a.b/?x=1&y=2', 'A & B #1');
    expect(new URL(bluesky.href).searchParams.get('text')).toBe('A & B #1 https://a.b/?x=1&y=2');
  });
});

describe('afficherPartage', () => {
  it('crée de simples liens, sans script, sans référent, sans empiler', () => {
    document.body.innerHTML = '<div id="partage"></div>';
    const conteneur = document.getElementById('partage');
    afficherPartage(document, conteneur, liens);
    afficherPartage(document, conteneur, liens);
    const a = [...conteneur.querySelectorAll('a')];
    expect(a).toHaveLength(3);
    expect(a.map((x) => x.textContent)).toEqual(liens.map((l) => l.libelle));
    expect(a.every((x) => x.rel === 'noreferrer' && !x.target)).toBe(true);
    expect(conteneur.querySelector('script, iframe')).toBeNull();
  });
});
