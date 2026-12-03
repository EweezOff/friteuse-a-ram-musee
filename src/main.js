import './style.css';
import { ANNEE_DEBUT, ANNEE_FIN, construireFrise, statutTemporel } from './frise.js';
import { REUSSITES } from './reussites.js';

const LIBELLES = { passe: 'Réalisé', present: 'Cette année', futur: 'Projection' };

function creerCarte(reussite, anneeCourante) {
  const statut = statutTemporel(reussite.annee, anneeCourante);

  const li = document.createElement('li');
  li.className = `carte carte--${statut}`;

  const annee = document.createElement('time');
  annee.className = 'carte__annee';
  annee.dateTime = String(reussite.annee);
  annee.textContent = reussite.annee;

  const titre = document.createElement('h3');
  titre.className = 'carte__titre';
  titre.textContent = reussite.titre;

  const meta = document.createElement('p');
  meta.className = 'carte__meta';
  meta.textContent = `${reussite.domaine} · ${LIBELLES[statut]}`;

  li.append(annee, titre, meta);
  return li;
}

const anneeCourante = new Date().getFullYear();
document.getElementById('annee-debut').textContent = ANNEE_DEBUT;
document.getElementById('annee-fin').textContent = ANNEE_FIN;
document
  .getElementById('frise')
  .append(...construireFrise(REUSSITES).map((r) => creerCarte(r, anneeCourante)));
