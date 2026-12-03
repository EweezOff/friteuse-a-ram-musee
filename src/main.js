import './style.css';
import { ANNEE_DEBUT, ANNEE_FIN, construireFrise, statutTemporel } from './frise.js';
import { REUSSITES } from './reussites.js';

export const LIBELLES = { passe: 'Réalisé', present: 'Cette année', futur: 'Projection' };

// textContent uniquement : une donnée ne peut jamais être interprétée comme du HTML.
export function creerCarte(doc, reussite, anneeCourante) {
  const statut = statutTemporel(reussite.annee, anneeCourante);

  const li = doc.createElement('li');
  li.className = `carte carte--${statut}`;

  const annee = doc.createElement('time');
  annee.className = 'carte__annee';
  annee.dateTime = String(reussite.annee);
  annee.textContent = reussite.annee;

  const titre = doc.createElement('h3');
  titre.className = 'carte__titre';
  titre.textContent = reussite.titre;

  const meta = doc.createElement('p');
  meta.className = 'carte__meta';
  meta.textContent = `${reussite.domaine} · ${LIBELLES[statut]}`;

  li.append(annee, titre, meta);
  return li;
}

export function afficherMusee(doc, reussites, anneeCourante) {
  doc.getElementById('annee-debut').textContent = ANNEE_DEBUT;
  doc.getElementById('annee-fin').textContent = ANNEE_FIN;
  doc
    .getElementById('frise')
    .replaceChildren(...construireFrise(reussites).map((r) => creerCarte(doc, r, anneeCourante)));
}

afficherMusee(document, REUSSITES, new Date().getFullYear());
