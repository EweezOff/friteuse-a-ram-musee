// Outils communs aux tests du conteneur : lancement comme en production, requêtes HTTP
// écrites octet par octet (module net) — un client HTTP normaliserait les « .. » et les
// encodages qu'on veut justement envoyer tels quels.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { connect } from 'node:net';
import { join } from 'node:path';

// IMAGE_TEST et non IMAGE : les workflows définissent déjà IMAGE (nom de publication GHCR).
export const IMAGE = process.env.IMAGE_TEST ?? 'friteuse-musee';
export const DIST = new URL('../../dist/', import.meta.url).pathname;

export const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim();

// Fichiers réellement embarqués dans l'image (dist/ moins les exclusions du .dockerignore).
export function fichiersServis(dossier = DIST, prefixe = '') {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) return fichiersServis(chemin, `${prefixe}${nom}/`);
    return nom === 'og-image.png' ? [] : [`${prefixe}${nom}`];
  });
}
export const lireDist = (fichier) => readFileSync(join(DIST, fichier)).toString('latin1');
export const CONTENUS = new Set(fichiersServis().map(lireDist));

// Chemins d'attaque classiques : traversée, encodages, octet nul, liens, fichiers cachés.
export const ATTAQUES = [
  '/../etc/passwd', '/../../../../etc/passwd', '/..', '/.', '/./index.html', '/assets/../index.html',
  '/assets/../../httpd', '/%2e%2e/%2e%2e/etc/passwd', '/%2E%2E%2Fetc%2Fpasswd', '/..%2f..%2fetc/passwd',
  '/%252e%252e/etc/passwd', '/..%c0%af..%c0%afetc/passwd', '/%c0%ae%c0%ae/etc/passwd',
  '/..\\..\\etc\\passwd', '/index.html%00.png', '/index.html\x00', '//etc/passwd', '/.dockerenv',
  '/friteuse-a-ram-musee/../httpd', '/friteuse-a-ram-musee/../../etc/passwd', '../../etc/passwd',
  'etc/passwd', 'http://localhost/../etc/passwd', '/proc/self/environ', '/httpd', '/etc/hostname',
  '/.git/config', '/assets/.', '/../httpd.conf', '/friteuse-a-ram-musee/../httpd.conf', '/assets//audience.js', '/~root', '/index.html;/../../etc/passwd',
];

export const secret = (corps) => /root:|\x7fELF|PATH=|HOSTNAME=|E404:/.test(corps);

// Démarre un conteneur de l'image (lecture seule, aucune capacité, port local aléatoire)
// et attend qu'il réponde.
export async function lancerConteneur(nom) {
  docker('run', '-d', '--rm', '--name', nom, '--read-only', '--cap-drop', 'ALL', '-p', '127.0.0.1::8080', IMAGE);
  const port = Number(docker('port', nom, '8080/tcp').split(':').pop());
  const brut = (requete) => envoyer(port, requete);
  for (let i = 0; i < 50; i++) {
    try {
      await brut('GET / HTTP/1.1\r\nHost: x\r\n\r\n');
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  return {
    port,
    brut,
    get: (cible) => brut(`GET ${cible} HTTP/1.1\r\nHost: localhost\r\n\r\n`),
    arreter: () => docker('rm', '-f', nom),
  };
}

// Envoie des octets bruts, renvoie { statut, entetes, corps } (corps en latin1).
function envoyer(port, requete) {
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
