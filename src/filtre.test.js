// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { SALLES } from './catalogue.js';
import { afficherMusee } from './rendu.js';
import { afficherNavigation } from './navigation.js';
import { domainesDisponibles, messageResultats, appliquerFiltre, monterFiltre } from './filtre.js';

const visibles = () => [...document.querySelectorAll('.carte:not([hidden])')].map((c) => c.id);
const sallesVisibles = () => [...document.querySelectorAll('.salle:not([hidden])')].map((s) => s.id);

beforeEach(() => {
  document.body.innerHTML = `
    <nav id="nav-salles"></nav>
    <span id="annee-debut"></span><span id="annee-fin"></span>
    <div id="filtre"></div><div id="salles"></div>`;
  afficherNavigation(document, SALLES);
  afficherMusee(document, SALLES);
});

describe('domainesDisponibles', () => {
  it('compte les œuvres de chaque domaine, dans l’ordre alphabétique français', () => {
    const domaines = domainesDisponibles(SALLES);
    expect(domaines.map((d) => d.domaine)).toEqual([
      'Cloud', 'IA', 'Mobile', 'Numérique', 'Open source', 'Science', 'Sécurité', 'Vie privée',
    ]);
    expect(domaines.find((d) => d.domaine === 'IA').nombre).toBe(4);
    expect(domaines.reduce((s, d) => s + d.nombre, 0)).toBe(16);
  });
});

describe('messageResultats', () => {
  it('accorde au singulier et au pluriel, avec ou sans domaine', () => {
    expect(messageResultats(16, '')).toBe('16 œuvres affichées, tous domaines.');
    expect(messageResultats(4, 'IA')).toBe('4 œuvres du domaine IA affichées.');
    expect(messageResultats(1, 'Cloud')).toBe('1 œuvre du domaine Cloud affichée.');
    expect(messageResultats(1, undefined)).toBe('1 œuvre affichée, tous domaines.');
  });
});

describe('appliquerFiltre', () => {
  it('ne garde que les œuvres du domaine, masque salles vides et liens de navigation', () => {
    expect(appliquerFiltre(document, SALLES, 'Cloud')).toBe(1);
    expect(visibles()).toEqual(['oeuvre-aws']);
    expect(sallesVisibles()).toEqual(['salle-1']);
    const liens = [...document.querySelectorAll('#nav-salles li:not([hidden]) a')];
    expect(liens.map((a) => a.hash)).toEqual(['#salle-1']);
  });

  it('accepte la saisie sans accent ni majuscule (filtrerParDomaine)', () => {
    expect(appliquerFiltre(document, SALLES, 'securite')).toBe(4);
  });

  it('le filtre vide rétablit tout', () => {
    appliquerFiltre(document, SALLES, 'IA');
    expect(appliquerFiltre(document, SALLES, '')).toBe(16);
    expect(visibles()).toHaveLength(16);
    expect(document.querySelectorAll('[hidden]')).toHaveLength(0);
  });

  it('fonctionne sans barre de navigation (pages sans nav)', () => {
    document.getElementById('nav-salles').replaceChildren();
    expect(appliquerFiltre(document, SALLES, 'IA')).toBe(4);
  });
});

describe('monterFiltre', () => {
  let controle;
  beforeEach(() => {
    controle = monterFiltre(document, document.getElementById('filtre'), SALLES);
  });

  const choisir = (valeur) => {
    const choix = document.getElementById('filtre-domaine');
    choix.value = valeur;
    choix.dispatchEvent(new Event('change'));
  };
  const statut = () => document.querySelector('[role="status"]');

  it('propose un champ de recherche étiqueté, avec le compte par domaine', () => {
    const formulaire = document.querySelector('form');
    expect(formulaire.getAttribute('role')).toBe('search');
    expect(document.querySelector('label').htmlFor).toBe('filtre-domaine');
    const options = [...document.querySelectorAll('option')].map((o) => o.textContent);
    expect(options[0]).toBe('Tous les domaines (16)');
    expect(options).toContain('IA (4)');
    expect(options).toHaveLength(9);
  });

  it('n’annonce rien au chargement, puis annonce chaque résultat', () => {
    expect(statut().textContent).toBe('');
    choisir('Science');
    expect(statut().textContent).toBe('3 œuvres du domaine Science affichées.');
    expect(visibles()).toHaveLength(3);
    choisir('');
    expect(statut().textContent).toBe('16 œuvres affichées, tous domaines.');
  });

  it('afficherTout remet le filtre à zéro (permalien vers une œuvre masquée)', () => {
    choisir('Mobile');
    controle.afficherTout();
    expect(document.getElementById('filtre-domaine').value).toBe('');
    expect(visibles()).toHaveLength(16);
  });

  it('n’envoie jamais le formulaire', () => {
    const envoi = new Event('submit', { cancelable: true });
    document.querySelector('form').dispatchEvent(envoi);
    expect(envoi.defaultPrevented).toBe(true);
  });
});
