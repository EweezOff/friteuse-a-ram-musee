// Point d'entrée des pages légales : styles et bouton d'opposition du pied de page.
import './style.css';
import { monterOpposition, stockageLocal } from './audience.js';

monterOpposition(document, document.getElementById('opposition-audience'), stockageLocal(window));
