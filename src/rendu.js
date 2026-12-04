import { clsx } from 'clsx';
import { ANNEE_DEBUT, ANNEE_FIN, construireFrise } from './frise.js';
import { el } from './dom.js';
import { ancreOeuvre, creerFiche } from './fiche.js';
import { creerEmbleme, periodeSalle } from './scenographie.js';
import { TEXTES } from './textes.js';

export function creerCarte(doc, oeuvre, salle, t = TEXTES.fr) {
  const li = el(doc, 'li', clsx('carte', { 'carte--fiction': oeuvre.fiction }));
  li.id = ancreOeuvre(oeuvre.id);
  // Cible d'un permalien : focalisable par le script, hors de l'ordre de tabulation.
  li.tabIndex = -1;

  const entete = el(doc, 'p', 'carte__entete');
  const annee = el(doc, 'time', 'carte__annee', String(oeuvre.annee));
  annee.dateTime = String(oeuvre.annee);
  entete.append(annee, ` · ${oeuvre.domaine}`);
  if (oeuvre.fiction) entete.append(' ', el(doc, 'span', 'badge', t.badgeFiction));

  const point = el(doc, 'span', 'carte__point');
  point.setAttribute('aria-hidden', 'true');

  li.append(
    point,
    entete,
    el(doc, 'h3', 'carte__titre', oeuvre.titre),
    el(doc, 'p', 'carte__texte', oeuvre.texte),
    creerFiche(doc, oeuvre, salle, t),
  );
  return li;
}

export function creerSalle(doc, salle, t = TEXTES.fr) {
  const classes = clsx('salle', `salle--theme-${salle.numero}`, { 'salle--fiction': salle.fiction });
  const section = el(doc, 'section', classes);
  section.id = `salle-${salle.numero}`;
  section.setAttribute('aria-labelledby', `titre-salle-${salle.numero}`);
  // Cible des liens #salle-n : focalisable pour que le navigateur y place le focus
  // après la navigation par ancre, sans entrer dans l'ordre de tabulation.
  section.tabIndex = -1;

  const titre = el(doc, 'h2', 'salle__titre', t.salle(salle.numero, salle.titre));
  titre.id = `titre-salle-${salle.numero}`;

  // Cartel d'entrée de salle, comme au musée : emblème, titre, période et texte d'introduction.
  const textes = el(doc, 'div', 'salle__textes');
  textes.append(titre);
  const periode = periodeSalle(salle, t);
  if (periode) textes.append(el(doc, 'p', 'salle__periode', periode));
  if (salle.cartel) textes.append(el(doc, 'p', 'salle__cartel', salle.cartel));
  const entete = el(doc, 'header', 'salle__entete');
  const embleme = creerEmbleme(doc, salle.numero);
  if (embleme) entete.append(embleme);
  entete.append(textes);

  const liste = el(doc, 'ol', 'frise');
  liste.append(...construireFrise(salle.oeuvres).map((o) => creerCarte(doc, o, salle, t)));

  section.append(entete, liste);
  return section;
}

export function afficherMusee(doc, salles, t = TEXTES.fr) {
  doc.getElementById('annee-debut').textContent = ANNEE_DEBUT;
  doc.getElementById('annee-fin').textContent = ANNEE_FIN;
  doc.getElementById('salles').replaceChildren(...salles.map((s) => creerSalle(doc, s, t)));
}
