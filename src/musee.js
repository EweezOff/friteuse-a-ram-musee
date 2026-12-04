// Monte tout le musée dans le squelette de index.html (ou en/index.html), dans la langue de
// `version` : { t, salles, questions }. Chaque langue a son point d'entrée (main.js, main-en.js),
// pour qu'une page ne télécharge que ses propres textes.
import { toutesLesOeuvres } from './catalogue.js';
import { afficherMusee } from './rendu.js';
import { afficherNavigation, suivreSalleCourante } from './navigation.js';
import { construireParcours } from './visite.js';
import { monterVisite } from './visite-ui.js';
import { monterOpposition, stockageLocal } from './audience.js';
import { liensDePartage, afficherPartage } from './partage.js';
import { ouvrirFicheDepuisHash } from './fiche.js';
import { monterFiltre } from './filtre.js';
import { monterQuiz } from './quiz-ui.js';
import { monterLecture } from './lecture.js';

export function ouvrirMusee(doc, fenetre, { t, salles, questions }) {
  const zone = (id) => doc.getElementById(id);
  afficherNavigation(doc, salles);
  afficherMusee(doc, salles, t);
  suivreSalleCourante(doc);
  monterLecture(doc, fenetre, t);
  const filtre = monterFiltre(doc, zone('filtre'), salles, t);
  monterVisite(doc, zone('visite-contenu'), construireParcours(salles), t);
  monterQuiz(doc, zone('quiz-contenu'), questions, toutesLesOeuvres(salles), t);
  monterOpposition(doc, zone('opposition-audience'), stockageLocal(fenetre), t);
  afficherPartage(doc, zone('partage'), liensDePartage(t.urlSite, t.textePartage, t));

  // Permalien #oeuvre-<id> : à l'arrivée sur la page comme lors d'un clic sur un lien interne.
  // Une œuvre masquée par le filtre est d'abord révélée (filtre remis à « Tous les domaines »).
  // Le lien vers l'autre langue garde l'ancre courante : on y retrouve la même salle ou œuvre.
  const autreLangue = doc.querySelector('.langue a');
  const suivreAncre = () => {
    ouvrirFicheDepuisHash(doc, fenetre.location.hash, filtre.afficherTout);
    if (autreLangue) autreLangue.hash = fenetre.location.hash;
  };
  suivreAncre();
  fenetre.addEventListener('hashchange', suivreAncre);
}
