// Exigences propres à notre serveur musee-httpd (serveur/musee-httpd.c), plus strictes que
// celles de serveur.spec.js qui valent aussi pour busybox : refus explicite de tout chemin
// douteux (400/404, jamais de normalisation), en-têtes de sécurité, méthodes et limites.
//
// Lancement : comme serveur.spec.js (npm run test:docker).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { docker, fichiersServis, lireDist, ATTAQUES, secret, lancerConteneur } from './conteneur.js';

const NOM = `musee-httpd-test-${process.pid}`;
let conteneur;

before(async () => {
  conteneur = await lancerConteneur(NOM);
});

after(() => conteneur.arreter());

test('image : notre serveur en point d’entrée, arrêt immédiat', () => {
  const info = JSON.parse(docker('inspect', NOM))[0];
  assert.deepEqual(info.Config.Entrypoint, ['/httpd']);
  assert.equal(info.Config.StopSignal, 'SIGKILL');
});

test('Content-Type exact, nosniff, CSP et absence de référent sur chaque réponse', async () => {
  const types = {
    html: 'text/html; charset=utf-8',
    css: 'text/css; charset=utf-8',
    js: 'text/javascript; charset=utf-8',
    svg: 'image/svg+xml',
  };
  for (const fichier of [...fichiersServis(), 'inconnue']) {
    const r = await conteneur.get(`/${fichier}`);
    const attendu = fichier === 'inconnue' ? types.html : types[fichier.split('.').pop()];
    assert.equal(r.entetes['content-type'], attendu, fichier);
    assert.equal(r.entetes['x-content-type-options'], 'nosniff');
    assert.equal(r.entetes['referrer-policy'], 'no-referrer');
    assert.match(r.entetes['content-security-policy'], /default-src 'self'/);
    assert.match(r.entetes['content-security-policy'], /frame-ancestors 'none'/);
    assert.equal(r.entetes.connection, 'close');
  }
});

test('préfixe GitHub Pages sans barre finale : index servi directement', async () => {
  const r = await conteneur.get('/friteuse-a-ram-musee');
  assert.equal(r.statut, 200);
  assert.equal(r.corps, lireDist('index.html'));
});

test('HEAD sans corps ; toute autre méthode : 405 avec Allow', async () => {
  const tete = await conteneur.brut('HEAD / HTTP/1.1\r\nHost: x\r\n\r\n');
  assert.equal(tete.statut, 200);
  assert.equal(tete.corps, '');
  assert.equal(Number(tete.entetes['content-length']), lireDist('index.html').length);
  for (const methode of ['POST', 'PUT', 'DELETE', 'OPTIONS', 'TRACE', 'PATCH', 'get', 'CONNECT']) {
    const r = await conteneur.brut(`${methode} / HTTP/1.1\r\nHost: x\r\nContent-Length: 0\r\n\r\n`);
    assert.equal(r.statut, 405, methode);
    assert.equal(r.entetes.allow, 'GET, HEAD');
  }
});

test('requêtes malformées : 400 ; en-têtes de plus de 4 Kio : 431 ; serveur intact', async () => {
  assert.equal((await conteneur.brut('GET /\r\n\r\n')).statut, 400);
  assert.equal((await conteneur.brut('GET / FTP/1.0\r\n\r\n')).statut, 400);
  assert.equal((await conteneur.brut('GET  HTTP/1.1\r\n\r\n')).statut, 400);
  assert.equal((await conteneur.brut(`GET / HTTP/1.1\r\nX: ${'a'.repeat(5000)}\r\n\r\n`)).statut, 431);
  assert.equal((await conteneur.get(`/${'a'.repeat(300)}`)).statut, 400);
  assert.equal((await conteneur.get('/')).statut, 200, 'toujours en service');
});

test('aucune normalisation : chaque attaque connue reçoit 400 ou 404', async () => {
  for (const cible of ATTAQUES) {
    const r = await conteneur.get(cible);
    assert.ok([400, 404].includes(r.statut), `${JSON.stringify(cible)} → ${r.statut}`);
    assert.equal(secret(r.corps), false, cible);
  }
});

test('connexions simultanées : un client lent ne bloque pas les autres', async (t) => {
  const { connect } = await import('node:net');
  // Client « slowloris » : ouvre une connexion et n'envoie rien.
  const lent = connect(conteneur.port, '127.0.0.1');
  t.after(() => lent.destroy());
  await new Promise((r) => lent.once('connect', r));
  const debut = Date.now();
  const reponses = await Promise.all(Array.from({ length: 20 }, () => conteneur.get('/')));
  assert.ok(reponses.every((r) => r.statut === 200));
  assert.ok(Date.now() - debut < 2000, 'réponses servies sans attendre le client lent');
});

test('navigateur : aucune violation de la politique de sécurité (CSP)', async (t) => {
  const navigateur = await chromium.launch();
  t.after(() => navigateur.close());
  const page = await navigateur.newPage();
  await page.route('https://cloud.umami.is/**', (route) => route.abort());
  const violations = [];
  page.on('console', (m) => {
    if (/Content Security Policy/i.test(m.text())) violations.push(m.text());
  });
  const base = `http://127.0.0.1:${conteneur.port}`;
  for (const chemin of ['/', '/mentions-legales.html', '/confidentialite.html', '/a/b/inconnue']) {
    await page.goto(`${base}${chemin}`);
  }
  await page.goto(`${base}/#oeuvre-alphago`);
  assert.equal(await page.locator('#oeuvre-alphago details').getAttribute('open'), '');
  assert.deepEqual(violations, []);
});
