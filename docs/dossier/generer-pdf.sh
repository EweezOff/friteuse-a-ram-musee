#!/bin/sh
# Régénère la capture du pied de page et docs/dossier-conformite.pdf (4 pages maximum).
# Prérequis : npm ci && npm run build. Fonctionne hors ligne : Umami est bloqué pour la capture.
set -eu
cd "$(dirname "$0")/../.."

node --input-type=module <<'JS'
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { chromium } from 'playwright';

const SITE = 'https://eweezoff.github.io/friteuse-a-ram-musee/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const navigateur = await chromium.launch();
const page = await navigateur.newPage({ viewport: { width: 420, height: 900 }, deviceScaleFactor: 2, locale: 'fr-FR' });
await page.route('https://cloud.umami.is/**', (r) => r.abort());
await page.route(`${SITE}**`, async (route) => {
  const chemin = new URL(route.request().url()).pathname.replace('/friteuse-a-ram-musee/', '') || 'index.html';
  await route.fulfill({ body: await readFile(`dist/${chemin}`), contentType: TYPES[extname(chemin)] });
});
await page.goto(SITE);
await page.locator('footer.pied').screenshot({ path: 'docs/dossier/pied.png' });

await page.goto(new URL('docs/dossier/dossier-conformite.html', `file://${process.cwd()}/`).href);
const pdf = await page.pdf({ path: 'docs/dossier-conformite.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
await navigateur.close();

const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
console.log(`docs/dossier-conformite.pdf : ${pages} page(s)`);
if (pages > 4) process.exit(1);
JS
