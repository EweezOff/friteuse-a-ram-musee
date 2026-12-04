// Point d'entrée de la version anglaise (en/index.html). Le catalogue anglais importe le
// français pour ses sources : ce module commun est partagé entre les deux pages.
import './style.css';
import { SALLES_ANGLAISES } from './catalogue-en.js';
import { QUESTIONS_EN } from './quiz-en.js';
import { TEXTES } from './textes.js';
import { ouvrirMusee } from './musee.js';

ouvrirMusee(document, window, { t: TEXTES.en, salles: SALLES_ANGLAISES, questions: QUESTIONS_EN });
