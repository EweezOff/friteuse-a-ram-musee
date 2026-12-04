// @vitest-environment jsdom
import { describe, it, expect, beforeAll } from 'vitest';
import { SALLES, toutesLesOeuvres } from './catalogue.js';

// main.js affiche le musée dès son import : le squelette de index.html doit exister avant.
beforeAll(async () => {
  document.body.innerHTML = `
    <nav id="nav-salles"></nav>
    <span id="annee-debut"></span><span id="annee-fin"></span>
    <div id="visite-contenu"></div>
    <div id="filtre"></div>
    <div id="salles"></div>
    <div id="quiz-contenu"></div>
    <div id="partage"></div>
    <div id="opposition-audience"></div>`;
  // Arrivée par un permalien d'œuvre.
  history.replaceState(null, '', '#oeuvre-alphago');
  await import('./main.js');
});

describe('main.js', () => {
  it('affiche les 5 salles et toutes leurs œuvres au chargement', () => {
    expect(document.querySelectorAll('#salles > section')).toHaveLength(SALLES.length);
    expect(document.querySelectorAll('#salles .carte')).toHaveLength(
      toutesLesOeuvres(SALLES).length,
    );
  });

  it('propose un lien de navigation vers chaque salle affichée', () => {
    const cibles = [...document.querySelectorAll('#nav-salles a')].map((a) => a.hash.slice(1));
    expect(cibles).toHaveLength(SALLES.length);
    for (const id of cibles) expect(document.getElementById(id)).not.toBeNull();
  });

  it('monte le quiz de sortie, dont chaque correction mène à une œuvre affichée', () => {
    expect(document.querySelectorAll('#quiz-contenu fieldset')).toHaveLength(7);
    document.querySelector('#quiz-contenu form').requestSubmit();
    for (const lien of document.querySelectorAll('.quiz__correction a')) {
      expect(document.getElementById(lien.hash.slice(1))).not.toBeNull();
    }
  });

  it('démarre la visite guidée sur l’œuvre phare de la salle 1', () => {
    expect(document.querySelector('.visite__titre').textContent).toBe(
      'iPhone, le smartphone moderne',
    );
    expect(document.querySelector('.visite__etape').textContent).toMatch(/^Étape 1 sur 5/);
  });

  it('chaque étape de la visite pointe vers une œuvre affichée', () => {
    const suivant = document.querySelector('.visite__bouton--suivant');
    for (let i = 0; i < 5; i++) {
      const cible = document.querySelector('.visite__lien').hash.slice(1);
      expect(document.getElementById(cible)).not.toBeNull();
      suivant.click();
    }
  });

  it('propose de ne pas être compté par la mesure d’audience', () => {
    expect(document.querySelector('#opposition-audience button').textContent).toBe(
      'Ne pas être compté',
    );
  });

  it('affiche les liens de partage vers l’URL publique', () => {
    const liens = [...document.querySelectorAll('#partage a')];
    expect(liens.length).toBeGreaterThanOrEqual(3);
    expect(liens.every((a) => a.href.includes(encodeURIComponent('eweezoff.github.io')))).toBe(true);
  });

  it('signale les fictions de l’aile 2046 par un badge', () => {
    expect(document.querySelectorAll('#salle-5 .badge')).toHaveLength(4);
    expect(document.querySelectorAll('#salle-1 .badge')).toHaveLength(0);
  });

  it('ouvre la fiche de l’œuvre visée par le permalien d’arrivée', () => {
    expect(document.querySelector('#oeuvre-alphago details').open).toBe(true);
    expect(document.activeElement.id).toBe('oeuvre-alphago');
  });

  it('ouvre la fiche visée quand le fragment change', () => {
    location.hash = '#oeuvre-chatgpt';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(document.querySelector('#oeuvre-chatgpt details').open).toBe(true);
    expect(document.activeElement.id).toBe('oeuvre-chatgpt');
  });

  it('révèle l’œuvre visée par un permalien même si le filtre la masquait', () => {
    const choix = document.getElementById('filtre-domaine');
    choix.value = 'Cloud';
    choix.dispatchEvent(new Event('change'));
    expect(document.getElementById('oeuvre-passkeys').hidden).toBe(true);
    location.hash = '#oeuvre-passkeys';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(document.getElementById('oeuvre-passkeys').hidden).toBe(false);
    expect(choix.value).toBe('');
    expect(document.activeElement.id).toBe('oeuvre-passkeys');
  });
});
