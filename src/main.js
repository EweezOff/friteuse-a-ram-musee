import './style.css';
import { SALLES, toutesLesOeuvres } from './catalogue.js';
import { afficherMusee } from './rendu.js';
import { afficherNavigation, suivreSalleCourante } from './navigation.js';
import { construireParcours } from './visite.js';
import { monterVisite } from './visite-ui.js';
import { monterOpposition, stockageLocal } from './audience.js';
import { URL_SITE, TEXTE_PARTAGE, liensDePartage, afficherPartage } from './partage.js';
import { ouvrirFicheDepuisHash } from './fiche.js';
import { monterFiltre } from './filtre.js';
import { QUESTIONS } from './quiz.js';
import { monterQuiz } from './quiz-ui.js';

afficherNavigation(document, SALLES);
afficherMusee(document, SALLES);
suivreSalleCourante(document);
const filtre = monterFiltre(document, document.getElementById('filtre'), SALLES);
monterVisite(document, document.getElementById('visite-contenu'), construireParcours(SALLES));
monterQuiz(document, document.getElementById('quiz-contenu'), QUESTIONS, toutesLesOeuvres(SALLES));
monterOpposition(document, document.getElementById('opposition-audience'), stockageLocal(window));
afficherPartage(document, document.getElementById('partage'), liensDePartage(URL_SITE, TEXTE_PARTAGE));

// Permalien #oeuvre-<id> : à l'arrivée sur la page comme lors d'un clic sur un lien interne.
// Une œuvre masquée par le filtre est d'abord révélée (filtre remis à « Tous les domaines »).
const ouvrirFiche = () => ouvrirFicheDepuisHash(document, location.hash, filtre.afficherTout);
ouvrirFiche();
window.addEventListener('hashchange', ouvrirFiche);
