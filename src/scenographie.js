// Scénographie des salles : un emblème SVG dessiné à la main pour chacune, tracé en
// currentColor pour prendre la couleur d'accent de la salle (définie en CSS, .salle--theme-n).
// Aucune image externe : chaque emblème pèse quelques centaines d'octets dans le script.
import { TEXTES } from './textes.js';

const SVG = 'http://www.w3.org/2000/svg';

// Chaque emblème est une liste de formes [balise, attributs], sur une grille de 48 × 48.
export const EMBLEMES = {
  // Le monde dans la poche : un téléphone et un nuage.
  1: [
    ['rect', { x: 7, y: 12, width: 18, height: 30, rx: 3 }],
    ['path', { d: 'M13 37h6' }],
    ['path', { d: 'M29 22h11a5 5 0 0 0 0-10a7 7 0 0 0-13 1a4.5 4.5 0 0 0 2 9z' }],
  ],
  // L'éveil des machines : un petit réseau de neurones à trois couches.
  2: [
    ['path', { d: 'M13 14l8-4M13 14l8 10M13 14l8 14M13 34l8-24M13 34l8-10M13 34l8 4M27 10l8 14M27 24h8M27 38l8-14' }],
    ['circle', { cx: 10, cy: 14, r: 3.5 }],
    ['circle', { cx: 10, cy: 34, r: 3.5 }],
    ['circle', { cx: 24, cy: 10, r: 3.5 }],
    ['circle', { cx: 24, cy: 24, r: 3.5 }],
    ['circle', { cx: 24, cy: 38, r: 3.5 }],
    ['circle', { cx: 38, cy: 24, r: 3.5 }],
  ],
  // La science accélérée : une double hélice.
  3: [
    ['path', { d: 'M14 6c0 9 20 9 20 18s-20 9-20 18' }],
    ['path', { d: 'M34 6c0 9-20 9-20 18s20 9 20 18' }],
    ['path', { d: 'M17 8h14M17 24h14M17 40h14' }],
  ],
  // La forteresse numérique : un bouclier frappé d'une serrure.
  4: [
    ['path', { d: 'M24 5l15 6v11c0 10-6.5 17-15 21c-8.5-4-15-11-15-21V11z' }],
    ['circle', { cx: 24, cy: 20, r: 4 }],
    ['path', { d: 'M24 24v8' }],
  ],
  // Aile 2046 : un soleil qui se lève sur l'horizon.
  5: [
    ['path', { d: 'M4 34h40' }],
    ['path', { d: 'M14 34a10 10 0 0 1 20 0' }],
    ['path', { d: 'M24 18v-6M13 23l-4-4M35 23l4-4M9 30H4M39 30h5' }],
    ['path', { d: 'M12 40h24', 'stroke-dasharray': '3 4' }],
  ],
};

// Emblème décoratif de la salle : masqué aux technologies d'assistance (le titre suffit).
// Renvoie null pour une salle sans emblème.
export function creerEmbleme(doc, numero) {
  const formes = EMBLEMES[numero];
  if (!formes) return null;
  const svg = doc.createElementNS(SVG, 'svg');
  const attributs = {
    class: 'salle__embleme',
    viewBox: '0 0 48 48',
    width: 48,
    height: 48,
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 2.5,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
    focusable: 'false',
  };
  for (const [nom, valeur] of Object.entries(attributs)) svg.setAttribute(nom, String(valeur));
  for (const [balise, attrs] of formes) {
    const forme = doc.createElementNS(SVG, balise);
    for (const [nom, valeur] of Object.entries(attrs)) forme.setAttribute(nom, String(valeur));
    svg.append(forme);
  }
  return svg;
}

// Période couverte par une salle, en toutes lettres pour la synthèse vocale (pas de flèche).
export function periodeSalle(salle, t = TEXTES.fr) {
  if (salle.oeuvres.length === 0) return null;
  const annees = salle.oeuvres.map((o) => o.annee);
  const debut = Math.min(...annees);
  const fin = Math.max(...annees);
  return t.periode(debut, fin);
}
