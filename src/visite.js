// Logique pure de la visite guidée : une étape par salle, sur son œuvre phare.
import { TEXTES } from './textes.js';

export function construireParcours(salles) {
  return salles
    .map((salle) => ({ salle, oeuvre: salle.oeuvres.find((o) => o.phare) }))
    .filter((etape) => etape.oeuvre !== undefined);
}

// Déplacement borné : on ne sort jamais du parcours (pas de boucle).
export function deplacer(index, delta, total) {
  if (total <= 0) return 0;
  return Math.min(Math.max(index + delta, 0), total - 1);
}

export function libelleEtape(index, total, t = TEXTES.fr) {
  return t.visite.etape(index, total);
}
