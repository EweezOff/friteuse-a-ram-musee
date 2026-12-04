// Budget de performance, vérifié à chaque build (CI « Conformité réseau ») :
// 1. poids : chaque fichier du site, compressé gzip comme le sert GitHub Pages, sous son plafond ;
// 2. métriques de chargement mesurées dans Chromium sur mobile, processeur ralenti 4 fois
//    (réglage des audits mobiles de Lighthouse), avec les seuils « bons » des Core Web Vitals.
// Ce n'est pas Lighthouse lui-même (une dépendance lourde de plus) : ce sont ses métriques
// principales, relevées par les API de performance du navigateur.
//
// Lancement : npm run build && npm run test:navigateur
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';
import { URL_SITE } from '../../src/partage.js';
import { PAGES, servirDist } from './serveur.js';

const DIST = new URL('../../dist/', import.meta.url).pathname;

// Plafonds en octets gzip, par type de fichier. Marge d'environ 30 % sur l'existant : un
// ajout raisonnable passe, une bibliothèque embarquée par mégarde échoue.
// Le HTML le plus lourd est la politique de confidentialité, qui grossit avec chaque fonction à
// documenter (langue, lecture audio) : son plafond suit le texte légal, pas l'inverse.
const BUDGET_GZIP = { '.js': 12_000, '.css': 3_500, '.html': 4_500, '.svg': 1_000, '.png': 20_000 };
// Tout ce qu'une page charge depuis le site (HTML, CSS, JS), compressé. L'accueil anglais
// charge aussi le catalogue français, dont il reprend années et sources pour ne jamais s'en
// écarter : environ 21 Ko, contre 17,5 Ko pour l'accueil français.
const BUDGET_PAGE = 23_000;
const SEUILS = { lcp: 2500, fcp: 1800, cls: 0.1, blocage: 200, elements: 1400 };

function fichiers(dossier) {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    return statSync(chemin).isDirectory() ? fichiers(chemin) : [chemin];
  });
}
const gzip = (chemin) => gzipSync(readFileSync(chemin), { level: 9 }).length;

test('poids : chaque fichier du site sous son plafond gzip', () => {
  const depassements = [];
  for (const chemin of fichiers(DIST)) {
    const plafond = BUDGET_GZIP[extname(chemin)];
    assert.ok(plafond, `type de fichier sans budget : ${chemin}`);
    if (gzip(chemin) > plafond) depassements.push(`${chemin} : ${gzip(chemin)} > ${plafond}`);
  }
  assert.deepEqual(depassements, []);
});

let navigateur;
before(async () => {
  navigateur = await chromium.launch();
});
after(async () => {
  await navigateur?.close();
});

// Charge une page comme un mobile au processeur ralenti et relève les métriques de chargement.
async function mesurer(chemin) {
  const contexte = await navigateur.newContext({ viewport: { width: 412, height: 823 }, isMobile: true });
  await servirDist(contexte);
  await contexte.route('https://cloud.umami.is/**', (route) => route.abort());
  const page = await contexte.newPage();
  const cdp = await contexte.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    const m = { lcp: 0, cls: 0, longues: [] };
    globalThis.__mesures = m;
    const observer = (type, f) => new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({ type, buffered: true });
    observer('largest-contentful-paint', (e) => (m.lcp = e.startTime));
    observer('layout-shift', (e) => (m.cls += e.hadRecentInput ? 0 : e.value));
    observer('longtask', (e) => m.longues.push(e.duration));
  });
  const octets = [];
  page.on('response', async (r) => {
    if (r.url().startsWith(URL_SITE)) octets.push(gzipSync(await r.body(), { level: 9 }).length);
  });
  await page.goto(`${URL_SITE}${chemin}`, { waitUntil: 'load' });
  // Laisse passer les dernières peintures et tâches longues avant le relevé.
  await page.waitForTimeout(300);
  const mesures = await page.evaluate(() => ({
    ...globalThis.__mesures,
    fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? Infinity,
    elements: document.getElementsByTagName('*').length,
  }));
  await contexte.close();
  // Temps de blocage total, comme Lighthouse : ce qui dépasse 50 ms dans chaque tâche longue.
  const blocage = mesures.longues.reduce((total, d) => total + Math.max(0, d - 50), 0);
  return { ...mesures, blocage, poids: octets.reduce((a, b) => a + b, 0) };
}

for (const chemin of PAGES) {
  test(`${chemin || 'accueil'} : Core Web Vitals « bons » sur mobile lent, poids sous budget`, async () => {
    const m = await mesurer(chemin);
    const ecarts = Object.entries(SEUILS)
      .filter(([cle, seuil]) => !(m[cle] < seuil))
      .map(([cle, seuil]) => `${cle} : ${m[cle]} ≥ ${seuil}`);
    assert.deepEqual(ecarts, []);
    assert.ok(m.poids > 0 && m.poids < BUDGET_PAGE, `poids de la page : ${m.poids} octets gzip`);
  });
}
