// Test Chromium du défi « Conforme by design » : on ouvre le site construit (dist/) comme s'il
// était servi par GitHub Pages, et on relève TOUTES les requêtes du navigateur.
// Seul Umami a le droit d'être contacté. Le vrai script Umami est chargé ; ses envois sont
// interceptés (réponse factice) pour ne pas fausser les statistiques publiques.
//
// Lancement : npm run build && npm run test:navigateur
// RAPPORT=chemin.json écrit les preuves (requêtes, envois) pour le dossier de conformité.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { chromium } from 'playwright';
import { URL_SITE } from '../../src/partage.js';
import { classerRequete, requetesInterdites, ecartsEnvoi } from '../../src/reseau.js';

const DIST = new URL('../../dist/', import.meta.url);
const ORIGINE = new URL(URL_SITE).origin;
const ENVOI = 'https://gateway.umami.is/api/send';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
};
const rapport = { date: new Date().toISOString(), scenarios: {} };
let navigateur;

before(async () => {
  // Dans un environnement à proxy obligatoire, Chromium doit passer par lui pour joindre Umami.
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
  navigateur = await chromium.launch({ proxy });
});

after(async () => {
  await navigateur?.close();
  if (process.env.RAPPORT) await writeFile(process.env.RAPPORT, JSON.stringify(rapport, null, 2));
});

// Contexte de navigation neuf : sert dist/ sous `origine`, intercepte les envois Umami et
// enregistre chaque requête émise.
async function ouvrirContexte({ origine = ORIGINE, prefixe = new URL(URL_SITE).pathname, initScript } = {}) {
  const contexte = await navigateur.newContext({ locale: 'fr-FR' });
  const requetes = [];
  const envois = [];
  contexte.on('request', (r) => requetes.push(r.url()));
  await contexte.route(`${origine}/**`, async (route) => {
    const chemin = new URL(route.request().url()).pathname.slice(prefixe.length) || 'index.html';
    try {
      const corps = await readFile(new URL(chemin, DIST));
      await route.fulfill({ body: corps, contentType: TYPES[extname(chemin)] });
    } catch {
      await route.fulfill({ status: 404, body: 'introuvable' });
    }
  });
  await contexte.route(ENVOI, async (route) => {
    envois.push(route.request().postDataJSON());
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
  if (initScript) await contexte.addInitScript(initScript);
  return { contexte, requetes, envois, page: await contexte.newPage() };
}

// Laisse au script Umami (chargé en `defer`) le temps de charger et d'envoyer.
async function visiter(page, url) {
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForLoadState('networkidle');
}

const hotes = (urls) => [...new Set(urls.map((u) => new URL(u).host))].sort((a, b) => a.localeCompare(b));

test('visite normale : seul Umami est contacté, aucun cookie, envoi conforme', async () => {
  const { contexte, requetes, envois, page } = await ouvrirContexte();
  for (const fichier of ['', 'mentions-legales.html', 'confidentialite.html']) {
    await visiter(page, `${URL_SITE}${fichier}`);
  }
  assert.deepEqual(requetesInterdites(requetes, ORIGINE), []);
  assert.ok(requetes.includes('https://cloud.umami.is/script.js'), 'script Umami chargé');
  assert.equal(envois.length, 3, 'une page vue envoyée par page');
  for (const envoi of envois) assert.deepEqual(ecartsEnvoi(envoi), []);
  assert.deepEqual(await contexte.cookies(), []);
  rapport.scenarios.visite = { hotes: hotes(requetes), envois };
  await contexte.close();
});

test('partage : aucun réseau social contacté tant qu’on ne clique pas', async () => {
  const { contexte, requetes, page } = await ouvrirContexte();
  await visiter(page, URL_SITE);
  const liens = await page.locator('#partage a').evaluateAll((as) => as.map((a) => a.href));
  assert.equal(liens.length, 3);
  const reseaux = liens.filter((l) => l.startsWith('https:')).map((l) => new URL(l).host);
  assert.deepEqual(reseaux, ['bsky.app', 'www.linkedin.com']);
  for (const hote of reseaux) {
    assert.ok(!requetes.some((u) => new URL(u).host === hote), `${hote} non contacté`);
  }
  assert.ok(requetes.every((u) => classerRequete(u, ORIGINE) !== 'interdite'));
  rapport.scenarios.partage = { liens, hotes: hotes(requetes) };
  await contexte.close();
});

test('opposition : « Ne pas être compté » coupe les envois, et se révoque', async () => {
  const { contexte, envois, page } = await ouvrirContexte();
  await visiter(page, URL_SITE);
  assert.equal(envois.length, 1);

  await page.getByRole('button', { name: 'Ne pas être compté' }).click();
  const cle = await page.evaluate(() => localStorage.getItem('umami.disabled'));
  assert.equal(cle, '1');
  await visiter(page, `${URL_SITE}confidentialite.html`);
  assert.equal(envois.length, 1, 'aucun envoi après opposition');
  assert.deepEqual(await contexte.cookies(), [], 'le choix n’est pas un cookie');

  await page.getByRole('button', { name: 'Être de nouveau compté' }).click();
  await visiter(page, URL_SITE);
  assert.equal(envois.length, 2, 'envoi repris après révocation');
  rapport.scenarios.opposition = { cle, envoisAvant: 1, envoisApresOpposition: 1, envoisApresRevocation: 2 };
  await contexte.close();
});

test('Do Not Track : aucun envoi', async () => {
  const { contexte, requetes, envois, page } = await ouvrirContexte({
    initScript: () => Object.defineProperty(Navigator.prototype, 'doNotTrack', { get: () => '1' }),
  });
  await visiter(page, URL_SITE);
  assert.ok(requetes.includes('https://cloud.umami.is/script.js'));
  assert.equal(envois.length, 0);
  rapport.scenarios.doNotTrack = { envois: envois.length };
  await contexte.close();
});

test('copie locale ou conteneur Docker : rien n’est compté (data-domains)', async () => {
  const origine = 'http://127.0.0.1:8080';
  const { contexte, requetes, envois, page } = await ouvrirContexte({ origine, prefixe: '/' });
  await visiter(page, `${origine}/`);
  assert.deepEqual(requetesInterdites(requetes, origine), []);
  assert.equal(envois.length, 0);
  rapport.scenarios.horsDomaine = { origine, envois: envois.length };
  await contexte.close();
});
