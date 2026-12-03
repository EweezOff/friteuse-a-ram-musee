import './style.css';
import { SALLES } from './catalogue.js';
import { afficherMusee } from './rendu.js';
import { afficherNavigation } from './navigation.js';
import { construireParcours } from './visite.js';
import { monterVisite } from './visite-ui.js';
import { monterOpposition, stockageLocal } from './audience.js';
import { URL_SITE, TEXTE_PARTAGE, liensDePartage, afficherPartage } from './partage.js';
import { ouvrirFicheDepuisHash } from './fiche.js';

afficherNavigation(document, SALLES);
afficherMusee(document, SALLES);
monterVisite(document, document.getElementById('visite-contenu'), construireParcours(SALLES));
monterOpposition(document, document.getElementById('opposition-audience'), stockageLocal(window));
afficherPartage(document, document.getElementById('partage'), liensDePartage(URL_SITE, TEXTE_PARTAGE));

// Permalien #oeuvre-<id> : à l'arrivée sur la page comme lors d'un clic sur un lien interne.
const ouvrirFiche = () => ouvrirFicheDepuisHash(document, location.hash);
ouvrirFiche();
window.addEventListener('hashchange', ouvrirFiche);
