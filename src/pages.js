// Point d'entrée des pages légales et de la page 404, en français comme en anglais (la langue
// est celle de <html lang>) : styles et bouton d'opposition du pied de page.
import './style.css';
import { monterOpposition, stockageLocal } from './audience.js';
import { TEXTES, langueDe } from './textes.js';

monterOpposition(
  document,
  document.getElementById('opposition-audience'),
  stockageLocal(window),
  TEXTES[langueDe(document)],
);
