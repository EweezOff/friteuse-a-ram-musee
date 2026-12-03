// Logique pure de la frise chronologique du musée (aucun accès au DOM : testable sous Node).

export const ANNEE_DEBUT = 2006;
export const ANNEE_FIN = 2046;

export function estDansPeriode(annee) {
  return Number.isInteger(annee) && annee >= ANNEE_DEBUT && annee <= ANNEE_FIN;
}

// Copie triée : ne modifie jamais le tableau reçu.
export function trierParAnnee(oeuvres) {
  return [...oeuvres].sort((a, b) => a.annee - b.annee || a.titre.localeCompare(b.titre, 'fr'));
}

// Ne garde que les œuvres de la période du musée, triées.
export function construireFrise(oeuvres) {
  return trierParAnnee(oeuvres.filter((o) => estDansPeriode(o.annee)));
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
export function filtrerParDomaine(oeuvres, domaine) {
  const cible = normaliser(domaine);
  if (cible === '') return [...oeuvres];
  return oeuvres.filter((o) => normaliser(o.domaine) === cible);
}
