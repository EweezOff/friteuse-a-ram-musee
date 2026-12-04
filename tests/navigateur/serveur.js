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
// La dernière est une adresse inconnue, à deux niveaux de profondeur : la 404 du musée.
export const PAGES = [
  '',
  'mentions-legales.html',
  'confidentialite.html',
  'en/',
  'en/legal-notice.html',
  'en/privacy.html',
  'a-propos.html',
  'en/about.html',
  'salle-9/oeuvre-perdue',
];

export async function servirDist(
  contexte,
  { origine = ORIGINE_SITE, prefixe = new URL(URL_SITE).pathname } = {},
) {
  await contexte.route(`${origine}/**`, async (route) => {
    // Comme GitHub Pages, une adresse de dossier (/, en/) sert son index.html.
    const brut = new URL(route.request().url()).pathname.slice(prefixe.length);
    const chemin = brut === '' || brut.endsWith('/') ? `${brut}index.html` : brut;
    try {
      const corps = await readFile(new URL(chemin, DIST));
      await route.fulfill({ body: corps, contentType: TYPES[extname(chemin)] });
    } catch {
      // Comme GitHub Pages : la 404 du site, avec le statut 404.
      const page404 = await readFile(new URL('404.html', DIST));
      await route.fulfill({ status: 404, body: page404, contentType: TYPES['.html'] });
    }
  });
}

// Le proxy n'est utile que pour joindre Umami depuis un environnement à proxy obligatoire.
export function optionsLancement() {
  return process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {};
}
