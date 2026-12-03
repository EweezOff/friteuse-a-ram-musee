import { ANNEE_DEBUT, ANNEE_FIN, construireFrise } from './frise.js';

// Création d'élément avec classe et texte : textContent uniquement, jamais d'innerHTML.
function el(doc, balise, classe, texte) {
  const noeud = doc.createElement(balise);
  if (classe) noeud.className = classe;
  if (texte !== undefined) noeud.textContent = texte;
  return noeud;
}

export function creerCarte(doc, oeuvre) {
  const li = el(doc, 'li', oeuvre.fiction ? 'carte carte--fiction' : 'carte');
  li.id = `oeuvre-${oeuvre.id}`;

  const entete = el(doc, 'p', 'carte__entete');
  const annee = el(doc, 'time', 'carte__annee', String(oeuvre.annee));
  annee.dateTime = String(oeuvre.annee);
  entete.append(annee, ` · ${oeuvre.domaine}`);
  if (oeuvre.fiction) entete.append(' ', el(doc, 'span', 'badge', 'fiction'));

  const point = el(doc, 'span', 'carte__point');
  point.setAttribute('aria-hidden', 'true');

  li.append(
    point,
    entete,
    el(doc, 'h3', 'carte__titre', oeuvre.titre),
    el(doc, 'p', 'carte__texte', oeuvre.texte),
  );
  return li;
}

export function creerSalle(doc, salle) {
  const section = el(doc, 'section', salle.fiction ? 'salle salle--fiction' : 'salle');
  section.id = `salle-${salle.numero}`;
  section.setAttribute('aria-labelledby', `titre-salle-${salle.numero}`);
  // Cible des liens #salle-n : focalisable pour que le navigateur y place le focus
  // après la navigation par ancre, sans entrer dans l'ordre de tabulation.
  section.tabIndex = -1;

  const titre = el(doc, 'h2', 'salle__titre', `Salle ${salle.numero} · ${salle.titre}`);
  titre.id = `titre-salle-${salle.numero}`;

  const liste = el(doc, 'ol', 'frise');
  liste.append(...construireFrise(salle.oeuvres).map((o) => creerCarte(doc, o)));

  section.append(titre, liste);
  return section;
}

export function afficherMusee(doc, salles) {
  doc.getElementById('annee-debut').textContent = ANNEE_DEBUT;
  doc.getElementById('annee-fin').textContent = ANNEE_FIN;
  doc.getElementById('salles').replaceChildren(...salles.map((s) => creerSalle(doc, s)));
}
