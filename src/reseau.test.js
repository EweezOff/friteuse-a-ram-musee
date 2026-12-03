import { describe, it, expect } from 'vitest';
import {
  ID_SITE_UMAMI,
  classerRequete,
  requetesInterdites,
  ecartsEnvoi,
} from './reseau.js';

const SITE = 'https://eweezoff.github.io/friteuse-a-ram-musee/';

describe('classerRequete', () => {
  it('reconnaît le site, Umami et les schémas internes', () => {
    expect(classerRequete(`${SITE}assets/index.js`)).toBe('site');
    expect(classerRequete('https://cloud.umami.is/script.js')).toBe('audience');
    expect(classerRequete('https://gateway.umami.is/api/send')).toBe('audience');
    expect(classerRequete('data:image/svg+xml,<svg/>')).toBe('interne');
  });

  it('refuse tout autre domaine, et Umami hors HTTPS', () => {
    expect(classerRequete('https://bsky.app/intent/compose')).toBe('interdite');
    expect(classerRequete('https://fonts.googleapis.com/css')).toBe('interdite');
    expect(classerRequete('http://cloud.umami.is/script.js')).toBe('interdite');
    expect(classerRequete('https://umami.is.evil.example/')).toBe('interdite');
  });

  it('accepte une autre origine de site (copie locale, Docker)', () => {
    expect(classerRequete('http://127.0.0.1:8080/index.html', 'http://127.0.0.1:8080')).toBe('site');
    expect(classerRequete(`${SITE}index.html`, 'http://127.0.0.1:8080')).toBe('interdite');
  });
});

describe('requetesInterdites', () => {
  it('ne garde que les fuites', () => {
    const urls = [SITE, 'https://cloud.umami.is/script.js', 'https://www.linkedin.com/'];
    expect(requetesInterdites(urls)).toEqual(['https://www.linkedin.com/']);
  });
});

describe('ecartsEnvoi', () => {
  const envoi = (payload) => ({ type: 'event', payload });
  const conforme = {
    website: ID_SITE_UMAMI,
    screen: '1280x720',
    language: 'fr-FR',
    title: 'Musée',
    hostname: 'eweezoff.github.io',
    url: '/friteuse-a-ram-musee/',
    referrer: '',
  };

  it('ne signale rien pour un envoi conforme', () => {
    expect(ecartsEnvoi(envoi(conforme))).toEqual([]);
  });

  it('signale un envoi vide', () => {
    expect(ecartsEnvoi(null)).toEqual(['envoi sans payload']);
    expect(ecartsEnvoi({})).toEqual(['envoi sans payload']);
  });

  it('signale chaque écart avec la politique annoncée', () => {
    const fautif = {
      ...conforme,
      website: 'autre',
      hostname: 'localhost',
      url: '/?q=1',
      data: { email: 'x' },
    };
    expect(ecartsEnvoi(envoi(fautif))).toEqual([
      'champ non annoncé : data',
      'identifiant de site inattendu',
      'hôte inattendu : localhost',
      'URL non tronquée : /?q=1',
    ]);
  });

  it('tolère une URL absente', () => {
    const { url, ...sansUrl } = conforme;
    expect(ecartsEnvoi(envoi(sansUrl))).toEqual([]);
  });
});
