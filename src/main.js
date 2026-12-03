import './style.css';
import { SALLES } from './catalogue.js';
import { afficherMusee } from './rendu.js';
import { afficherNavigation } from './navigation.js';

afficherNavigation(document, SALLES);
afficherMusee(document, SALLES);
