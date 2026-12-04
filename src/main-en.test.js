// @vitest-environment jsdom
import { describe, it, expect, beforeAll } from 'vitest';
import { URL_SITE } from './textes.js';

// La version anglaise réutilise tout le musée : on vérifie qu'aucun texte français n'y reste
// dans l'interface et que les adresses partagées pointent vers /en/.
beforeAll(async () => {
  document.documentElement.lang = 'en';
  document.body.innerHTML = `
    <nav class="langue"><a href="../" hreflang="fr" lang="fr">Français</a></nav>
    <nav id="nav-salles"></nav>
    <span id="annee-debut"></span><span id="annee-fin"></span>
    <div id="visite-contenu"></div>
    <div id="filtre"></div>
    <div id="salles"></div>
    <div id="quiz-contenu"></div>
    <div id="partage"></div>
    <div id="opposition-audience"></div>`;
  await import('./main-en.js');
});

describe('main-en.js', () => {
  it('fait suivre l’ancre courante au lien vers la version française', () => {
    location.hash = '#oeuvre-rgpd';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(document.querySelector('.langue a').hash).toBe('#oeuvre-rgpd');
    expect(document.querySelector('#oeuvre-rgpd details').open).toBe(true);
  });

  it('affiche les salles, la visite et le quiz en anglais', () => {
    expect(document.querySelector('#salle-1 h2').textContent).toBe('Room 1 · The world in your pocket');
    expect(document.querySelector('.visite__etape').textContent).toMatch(/^Step 1 of 5 · Room 1/);
    expect(document.querySelector('#filtre label').textContent).toBe('Field');
    expect(document.querySelector('#quiz-contenu legend').textContent).toMatch(/^1\. In which year/);
    expect(document.querySelector('#opposition-audience button').textContent).toBe('Don’t count me');
  });

  it('partage l’adresse publique de la version anglaise', () => {
    const anglaise = encodeURIComponent(`${URL_SITE}en/`);
    for (const lien of document.querySelectorAll('#partage a[href^="https"]')) {
      expect(lien.href).toContain(anglaise);
    }
    expect(document.querySelector('#oeuvre-aws .fiche__permalien a').textContent).toBe(`${URL_SITE}en/#oeuvre-aws`);
  });

  it('précise les libellés répétés à l’anglaise, sans espace avant les deux-points', () => {
    expect(document.querySelector('#oeuvre-aws summary').textContent).toBe(
      'Details: AWS launches, the cloud for everyone',
    );
    expect(document.querySelector('#oeuvre-aws .fiche__partage a').textContent).toBe(
      'Share on Bluesky: AWS launches, the cloud for everyone',
    );
  });

  it('n’affiche aucun libellé d’interface resté en français', () => {
    const texte = document.body.textContent;
    for (const mot of ['Salle', 'Étape', 'Fiche détaillée', 'Partager', 'Domaine', 'compté']) {
      expect(texte).not.toContain(mot);
    }
  });
});
