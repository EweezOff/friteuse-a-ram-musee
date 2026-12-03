#!/bin/sh
# Régénère public/og-image.png (1200 × 630), l'image de partage Open Graph, depuis
# docs/og/og-image.html. Hors ligne, avec le Chromium de Playwright (devDependency).
# L'image est hébergée par le site lui-même : aucune ressource tierce.
set -eu
cd "$(dirname "$0")/../.."

node --input-type=module <<'JS'
import { chromium } from 'playwright';

const navigateur = await chromium.launch();
const page = await navigateur.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(new URL('docs/og/og-image.html', `file://${process.cwd()}/`).href);
await page.screenshot({ path: 'public/og-image.png' });
await navigateur.close();
JS
# Palette réduite : quelques couleurs suffisent, l'image passe de ~100 Ko à ~20 Ko.
if command -v convert >/dev/null; then
  convert public/og-image.png -strip -colors 48 PNG8:public/og-image.png
fi
ls -l public/og-image.png
