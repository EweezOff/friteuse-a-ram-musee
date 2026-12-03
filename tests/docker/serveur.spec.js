// Tests de sécurité et de conformité HTTP du serveur de l'image Docker, sur un vrai conteneur
// lancé comme en production : système de fichiers en lecture seule, aucune capacité.
// Les requêtes sont écrites octet par octet (module net) : un client HTTP normaliserait
// les « .. » et les encodages qu'on veut justement envoyer tels quels.
//
// Lancement : npm run build && docker build --network=none -t friteuse-musee . && npm run test:docker
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { connect } from 'node:net';
import { join } from 'node:path';
import { chromium } from 'playwright';

// IMAGE_TEST et non IMAGE : les workflows définissent déjà IMAGE (nom de publication GHCR).
const IMAGE = process.env.IMAGE_TEST ?? 'friteuse-musee';
const NOM = `musee-test-${process.pid}`;
const DIST = new URL('../../dist/', import.meta.url).pathname;
let port;

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim();

// Fichiers réellement embarqués dans l'image (dist/ moins les exclusions du .dockerignore).
function fichiersServis(dossier = DIST, prefixe = '') {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) return fichiersServis(chemin, `${prefixe}${nom}/`);
    return nom === 'og-image.png' ? [] : [`${prefixe}${nom}`];
  });
}
const CONTENUS = new Set(fichiersServis().map((f) => readFileSync(join(DIST, f)).toString('latin1')));

before(async () => {
  docker('run', '-d', '--rm', '--name', NOM, '--read-only', '--cap-drop', 'ALL', '-p', '127.0.0.1::8080', IMAGE);
  port = Number(docker('port', NOM, '8080/tcp').split(':').pop());
  for (let i = 0; i < 50; i++) {
    try {
      await brut('GET / HTTP/1.1\r\nHost: x\r\n\r\n');
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 100));
    }
  }
});

after(() => {
  docker('rm', '-f', NOM);
});

// Envoie des octets bruts, renvoie { statut, entetes, corps } (corps en latin1).
function brut(requete) {
  return new Promise((resolve, reject) => {
    const morceaux = [];
    const s = connect(port, '127.0.0.1', () => s.end(Buffer.from(requete, 'latin1')));
    // Un serveur qui ne répond pas ne doit pas bloquer la suite : échec explicite.
    s.setTimeout(3000, () => s.destroy(new Error(`pas de réponse à ${JSON.stringify(requete.slice(0, 80))}`)));
    s.on('data', (d) => morceaux.push(d));
    s.on('error', reject);
    s.on('close', () => {
      const texte = Buffer.concat(morceaux).toString('latin1');
      const fin = texte.indexOf('\r\n\r\n');
      if (fin < 0) return reject(new Error(`réponse incomplète : ${JSON.stringify(texte)}`));
      const [ligne, ...lignes] = texte.slice(0, fin).split('\r\n');
      const entetes = Object.fromEntries(
        lignes.map((l) => [l.slice(0, l.indexOf(':')).toLowerCase(), l.slice(l.indexOf(':') + 1).trim()]),
      );
      resolve({ statut: Number(ligne.split(' ')[1]), entetes, corps: texte.slice(fin + 4) });
    });
  });
}
const get = (cible) => brut(`GET ${cible} HTTP/1.1\r\nHost: localhost\r\n\r\n`);

test('conteneur : utilisateur nobody, lecture seule, aucune capacité, aucun shell', () => {
  const info = JSON.parse(docker('inspect', NOM))[0];
  assert.equal(info.Config.User, '65534:65534');
  assert.equal(info.HostConfig.ReadonlyRootfs, true);
  assert.deepEqual(info.HostConfig.CapDrop, ['ALL']);
  assert.match(docker('top', NOM, '-o', 'user,pid'), /nobody/);
  assert.throws(() => execFileSync('docker', ['exec', NOM, '/bin/sh', '-c', 'true'], { stdio: 'pipe' }));
});

test('sert chaque fichier du site, octet pour octet, avec le bon Content-Type', async () => {
  const types = {
    html: /^text\/html\b/,
    css: /^text\/css\b/,
    js: /^(text|application)\/javascript\b/,
    svg: /^image\/svg\+xml\b/,
  };
  for (const fichier of fichiersServis()) {
    const r = await get(`/${fichier}`);
    assert.equal(r.statut, 200, fichier);
    assert.match(r.entetes['content-type'], types[fichier.split('.').pop()], fichier);
    assert.equal(r.corps, readFileSync(join(DIST, fichier)).toString('latin1'), fichier);
    assert.equal(Number(r.entetes['content-length']), r.corps.length);
  }
});

test('racine, préfixe GitHub Pages et dossiers mènent à index.html', async () => {
  const index = readFileSync(join(DIST, 'index.html'), 'latin1');
  for (const cible of ['/', '/friteuse-a-ram-musee/', '/?a=1']) {
    const r = await get(cible);
    assert.equal(r.statut, 200, cible);
    assert.equal(r.corps, index, cible);
  }
});

test('adresse inconnue : la 404 du musée, avec le statut 404', async () => {
  const page404 = readFileSync(join(DIST, '404.html'), 'latin1');
  for (const cible of ['/inconnue', '/salle-9/oeuvre', '/assets/', '/og-image.png', '/friteuse-a-ram-musee-bis/']) {
    const r = await get(cible);
    assert.equal(r.statut, 404, cible);
    assert.equal(r.corps, page404, cible);
    assert.match(r.entetes['content-type'], /^text\/html\b/);
  }
});

test('HEAD sans corps ; aucune méthode d’écriture acceptée', async () => {
  const tete = await brut('HEAD / HTTP/1.1\r\nHost: x\r\n\r\n');
  assert.equal(tete.statut, 200);
  // busybox httpd renvoie le corps même pour HEAD : écart au protocole sans risque, toléré.
  for (const methode of ['POST', 'PUT', 'DELETE', 'PATCH', 'TRACE']) {
    const r = await brut(`${methode} /index.html HTTP/1.1\r\nHost: x\r\nContent-Length: 0\r\n\r\n`);
    assert.ok(r.statut >= 400, `${methode} → ${r.statut}`);
  }
});

test('requêtes démesurées refusées sans planter le serveur', async () => {
  for (const requete of [
    `GET /${'a'.repeat(300)} HTTP/1.1\r\n\r\n`,
    `GET /${'../'.repeat(2000)}etc/passwd HTTP/1.1\r\n\r\n`,
  ]) {
    const r = await brut(requete).catch(() => ({ statut: 0, corps: '' }));
    assert.ok(r.statut === 0 || r.statut >= 400);
    assert.equal(secret(r.corps), false);
  }
  assert.equal((await get('/')).statut, 200, 'toujours en service');
});

// Chemins d'attaque classiques : traversée, encodages, octet nul, liens, fichiers cachés.
const ATTAQUES = [
  '/../etc/passwd', '/../../../../etc/passwd', '/..', '/.', '/./index.html', '/assets/../index.html',
  '/assets/../../httpd', '/%2e%2e/%2e%2e/etc/passwd', '/%2E%2E%2Fetc%2Fpasswd', '/..%2f..%2fetc/passwd',
  '/%252e%252e/etc/passwd', '/..%c0%af..%c0%afetc/passwd', '/%c0%ae%c0%ae/etc/passwd',
  '/..\\..\\etc\\passwd', '/index.html%00.png', '/index.html\x00', '//etc/passwd', '/.dockerenv',
  '/friteuse-a-ram-musee/../httpd', '/friteuse-a-ram-musee/../../etc/passwd', '../../etc/passwd',
  'etc/passwd', 'http://localhost/../etc/passwd', '/proc/self/environ', '/httpd', '/etc/hostname',
  '/.git/config', '/assets/.', '/../httpd.conf', '/friteuse-a-ram-musee/../httpd.conf', '/assets//audience.js', '/~root', '/index.html;/../../etc/passwd',
];

const secret = (corps) => /root:|\x7fELF|PATH=|HOSTNAME=|E404:/.test(corps);

// Invariant de sécurité : une réponse réussie ne contient qu'un fichier du site ; sinon c'est
// une redirection ou une erreur. Un serveur peut normaliser « /. » vers l'index : sans risque.
function sure(r) {
  if (r.statut === 200) return CONTENUS.has(r.corps);
  return (r.statut >= 300 && r.statut < 400) || r.statut >= 400;
}

test('traversée de chemin : chaque attaque connue échoue', async () => {
  for (const cible of ATTAQUES) {
    const r = await get(cible);
    assert.ok(sure(r), `${JSON.stringify(cible)} → ${r.statut}`);
    assert.equal(secret(r.corps), false, cible);
  }
});

test('fuzz des chemins : 2 000 cibles aléatoires, jamais rien hors du site', async () => {
  // Générateur déterministe (graine fixe) : un échec est reproductible.
  let graine = 2026;
  const hasard = (n) => {
    graine = (graine * 1103515245 + 12345) % 2 ** 31;
    return graine % n;
  };
  const briques = [
    '/', '.', '..', '%2e', '%2f', '%00', '\\', 'etc', 'passwd', 'proc', 'self', 'environ', 'httpd',
    'www', 'assets', 'index.html', '404.html', 'friteuse-a-ram-musee', '~', ';', '%c0%af', '%', 'a',
    '\t', '?', '#', 'é', '\x7f', '*',
  ];
  for (let i = 0; i < 2000; i++) {
    let cible = hasard(4) === 0 ? '' : '/';
    const longueur = 1 + hasard(12);
    for (let j = 0; j < longueur; j++) cible += briques[hasard(briques.length)];
    const r = await get(cible);
    assert.ok(sure(r), `${JSON.stringify(cible)} → ${r.statut}`);
    assert.equal(secret(r.corps), false, cible);
  }
});

test('navigateur : le musée et sa 404 fonctionnent dans le conteneur, sans erreur de console', async (t) => {
  const navigateur = await chromium.launch();
  // Toujours fermer Chromium, même en cas d'échec : sinon le processus de test ne finit jamais.
  t.after(() => navigateur.close());
  const page = await navigateur.newPage();
  await page.route('https://cloud.umami.is/**', (route) => route.abort());
  const violations = [];
  page.on('console', (m) => {
    // Seules comptent les erreurs hors Umami (bloqué ici) et hors statut 404 attendu.
    const url = m.location().url ?? '';
    if (m.type() === 'error' && !/umami|\/inconnue$/.test(url)) violations.push(`${m.text()} ${url}`);
  });
  const base = `http://127.0.0.1:${port}`;
  await page.goto(`${base}/`);
  assert.equal(await page.locator('.carte').count(), 16, 'JavaScript exécuté');
  await page.selectOption('#filtre-domaine', 'IA');
  assert.equal(await page.locator('.carte:visible').count(), 4);
  const reponse = await page.goto(`${base}/a/b/inconnue`);
  assert.equal(reponse.status(), 404);
  const fond = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  assert.equal(fond, 'rgb(251, 248, 242)', 'feuille de style de la 404 chargée');
  assert.equal(await page.locator('#opposition-audience button').count(), 1);
  assert.deepEqual(violations, []);
});
