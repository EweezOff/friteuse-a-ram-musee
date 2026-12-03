// Politique réseau du site, partagée par les tests unitaires et le test Chromium :
// une seule source de vérité pour « qui le navigateur du visiteur a-t-il le droit de contacter ».
import { URL_SITE } from './partage.js';

export const ID_SITE_UMAMI = '4fb233ce-367c-4636-938e-11e178a64a77';
export const HOTES_AUDIENCE = ['cloud.umami.is', 'gateway.umami.is'];

// Champs que le script Umami (version du 3 décembre 2026) place dans `payload`.
export const CHAMPS_ENVOI = [
  'website',
  'screen',
  'language',
  'title',
  'hostname',
  'url',
  'referrer',
  'tag',
  'id',
  'salt',
];

// 'site' : l'origine qui sert la page ; 'audience' : Umami ; 'interne' : schémas qui ne
// quittent pas le navigateur ; tout le reste est une fuite.
export function classerRequete(url, origineSite = new URL(URL_SITE).origin) {
  const cible = new URL(url);
  if (cible.origin === origineSite) return 'site';
  if (['data:', 'blob:', 'about:'].includes(cible.protocol)) return 'interne';
  if (cible.protocol === 'https:' && HOTES_AUDIENCE.includes(cible.hostname)) return 'audience';
  return 'interdite';
}

export function requetesInterdites(urls, origineSite) {
  return urls.filter((url) => classerRequete(url, origineSite) === 'interdite');
}

// Compare un envoi Umami à ce que la politique de confidentialité annonce.
// Renvoie la liste des écarts (vide si l'envoi est conforme).
export function ecartsEnvoi(corps, hoteAttendu = new URL(URL_SITE).hostname) {
  const payload = corps?.payload;
  if (!payload) return ['envoi sans payload'];
  const ecarts = Object.keys(payload)
    .filter((champ) => !CHAMPS_ENVOI.includes(champ))
    .map((champ) => `champ non annoncé : ${champ}`);
  if (payload.website !== ID_SITE_UMAMI) ecarts.push('identifiant de site inattendu');
  if (payload.hostname !== hoteAttendu) ecarts.push(`hôte inattendu : ${payload.hostname}`);
  if (/[?#]/.test(payload.url ?? '')) ecarts.push(`URL non tronquée : ${payload.url}`);
  return ecarts;
}
