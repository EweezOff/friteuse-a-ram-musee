// Filtre des œuvres par domaine. Un <select> natif (clavier et lecteurs d'écran sans effort),
// et une zone role="status" qui annonce le nombre de résultats à chaque changement.
import { filtrerParDomaine } from './frise.js';
import { toutesLesOeuvres } from './catalogue.js';
import { el } from './dom.js';
import { ancreOeuvre } from './fiche.js';
import { TEXTES } from './textes.js';

// [{ domaine, nombre }] triés dans l'ordre alphabétique de la langue (en français, « Sécurité »
// après « Science »).
export function domainesDisponibles(salles, langue = 'fr') {
  const comptes = new Map();
  for (const { domaine } of toutesLesOeuvres(salles)) {
    comptes.set(domaine, (comptes.get(domaine) ?? 0) + 1);
  }
  return [...comptes]
    .map(([domaine, nombre]) => ({ domaine, nombre }))
    .sort((a, b) => a.domaine.localeCompare(b.domaine, langue));
}

export function messageResultats(nombre, domaine, t = TEXTES.fr) {
  return t.filtre.message(nombre, domaine);
}

// Masque (attribut hidden) les cartes hors domaine, les salles vides et leur lien de navigation.
// Renvoie le nombre d'œuvres affichées.
export function appliquerFiltre(doc, salles, domaine) {
  const gardees = new Set(filtrerParDomaine(toutesLesOeuvres(salles), domaine).map((o) => o.id));
  for (const salle of salles) {
    let visibles = 0;
    for (const oeuvre of salle.oeuvres) {
      const garde = gardees.has(oeuvre.id);
      doc.getElementById(ancreOeuvre(oeuvre.id)).hidden = !garde;
      if (garde) visibles++;
    }
    doc.getElementById(`salle-${salle.numero}`).hidden = visibles === 0;
    const lien = doc.querySelector(`a[href="#salle-${salle.numero}"]`);
    if (lien) lien.closest('li').hidden = visibles === 0;
  }
  return gardees.size;
}

export function monterFiltre(doc, conteneur, salles, t = TEXTES.fr) {
  const formulaire = el(doc, 'form', 'filtre__formulaire');
  formulaire.setAttribute('role', 'search');
  formulaire.setAttribute('aria-label', t.filtre.formulaire);

  const libelle = el(doc, 'label', 'filtre__libelle', t.filtre.libelle);
  libelle.htmlFor = 'filtre-domaine';
  const choix = el(doc, 'select', 'filtre__choix');
  choix.id = 'filtre-domaine';
  const total = toutesLesOeuvres(salles).length;
  const tous = el(doc, 'option', '', t.filtre.tous(total));
  tous.value = '';
  choix.append(
    tous,
    ...domainesDisponibles(salles, t.langue).map(({ domaine, nombre }) => {
      const option = el(doc, 'option', '', `${domaine} (${nombre})`);
      option.value = domaine;
      return option;
    }),
  );

  // Vide au chargement : seule une action de l'internaute déclenche une annonce.
  const statut = el(doc, 'p', 'filtre__statut');
  statut.setAttribute('role', 'status');

  const filtrer = () => {
    statut.textContent = messageResultats(appliquerFiltre(doc, salles, choix.value), choix.value, t);
  };
  choix.addEventListener('change', filtrer);
  // Pas d'envoi de formulaire (Entrée dans le champ) : la page ne doit pas se recharger.
  formulaire.addEventListener('submit', (e) => e.preventDefault());

  formulaire.append(libelle, choix);
  conteneur.replaceChildren(formulaire, statut);

  return {
    afficherTout() {
      choix.value = '';
      filtrer();
    },
  };
}
