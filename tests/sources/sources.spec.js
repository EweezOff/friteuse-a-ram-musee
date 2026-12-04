// Vérification en ligne des sources des fiches : chaque URL répond et contient sa preuve.
// Hors CI (dépend du réseau et des sites tiers) ; à relancer avant chaque rendu :
//   npm run verifier:sources
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SALLES, toutesLesOeuvres } from '../../src/catalogue.js';
import { verifierToutes } from '../../src/sources.js';

// Requête simple, qui s'annonce comme ce qu'elle est, sans cookie ; délai borné.
// EUR-Lex répond parfois 202 sans contenu (file d'attente anti-robots) : on revient, au plus
// cinq fois, après une pause croissante, puis la source est signalée « à relire à la main ».
async function recuperer(url) {
  for (let essai = 1; ; essai++) {
    const reponse = await fetch(url, {
      headers: { 'User-Agent': 'friteuse-a-ram-musee/verification-des-sources' },
      signal: AbortSignal.timeout(25_000),
    });
    if (reponse.status !== 202 || essai === 5) return reponse;
    await new Promise((fin) => setTimeout(fin, 3000 * essai));
  }
}

test('chaque source citée répond et dit bien ce que le cartel affirme', async () => {
  const resultats = await verifierToutes(toutesLesOeuvres(SALLES), recuperer);
  for (const r of resultats) {
    let etat = r.ok ? 'ok' : 'KO';
    if (r.aRevoir) etat = 'À RELIRE';
    console.log(`${etat.padEnd(8)} ${r.oeuvre.padEnd(16)} ${r.raison}  ${r.url}`);
  }
  assert.deepEqual(resultats.filter((r) => !r.ok), []);
});
