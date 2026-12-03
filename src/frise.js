// Logique pure de la frise chronologique du musée (aucun accès au DOM : testable sous Node).

export const ANNEE_DEBUT = 2006;
export const ANNEE_FIN = 2046;

export function estDansPeriode(annee) {
  return Number.isInteger(annee) && annee >= ANNEE_DEBUT && annee <= ANNEE_FIN;
}

// L'année courante est injectée pour garder la fonction pure et testable.
export function statutTemporel(annee, anneeCourante) {
  if (annee < anneeCourante) return 'passe';
  if (annee > anneeCourante) return 'futur';
  return 'present';
}

// Copie triée : ne modifie jamais le tableau reçu.
export function trierParAnnee(reussites) {
  return [...reussites].sort((a, b) => a.annee - b.annee || a.titre.localeCompare(b.titre, 'fr'));
}

// Ne garde que les réussites de la période du musée, triées.
export function construireFrise(reussites) {
  return trierParAnnee(reussites.filter((r) => estDansPeriode(r.annee)));
}

// Minuscules sans accents ni espaces superflus : « Énergie » et « energie » deviennent égaux.
function normaliser(texte) {
  return String(texte ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

// Filtre vide (ou absent) = tout le catalogue ; toujours une nouvelle liste.
export function filtrerParDomaine(reussites, domaine) {
  const cible = normaliser(domaine);
  if (cible === '') return [...reussites];
  return reussites.filter((r) => normaliser(r.domaine) === cible);
}
