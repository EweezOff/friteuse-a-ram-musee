// Point d'entrée de la version française (index.html) : seuls ses textes sont téléchargés.
import './style.css';
import { SALLES } from './catalogue.js';
import { QUESTIONS } from './quiz.js';
import { TEXTES } from './textes.js';
import { ouvrirMusee } from './musee.js';

ouvrirMusee(document, window, { t: TEXTES.fr, salles: SALLES, questions: QUESTIONS });
