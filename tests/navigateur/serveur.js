// Sert dist/ dans un contexte Playwright, à l'adresse publique du site (GitHub Pages) ou à
// une autre origine, sans démarrer de serveur : chaque requête vers l'origine est interceptée.
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { URL_SITE } from '../../src/partage.js';

const DIST = new URL('../../dist/', import.meta.url);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
};

export const ORIGINE_SITE = new URL(URL_SITE).origin;
export const PAGES = ['', 'mentions-legales.html', 'confidentialite.html'];

export async function servirDist(
  contexte,
  { origine = ORIGINE_SITE, prefixe = new URL(URL_SITE).pathname } = {},
) {
  await contexte.route(`${origine}/**`, async (route) => {
    const chemin = new URL(route.request().url()).pathname.slice(prefixe.length) || 'index.html';
    try {
      const corps = await readFile(new URL(chemin, DIST));
      await route.fulfill({ body: corps, contentType: TYPES[extname(chemin)] });
    } catch {
      await route.fulfill({ status: 404, body: 'introuvable' });
    }
  });
}

// Le proxy n'est utile que pour joindre Umami depuis un environnement à proxy obligatoire.
export function optionsLancement() {
  return process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {};
}
