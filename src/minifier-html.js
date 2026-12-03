// Minification HTML sans perte de rendu, appliquée par Vite aux pages construites (dist/).
// En HTML, une suite de blancs se rend comme une seule espace : on remplace chaque suite
// contenant un saut de ligne par un seul saut de ligne (l'indentation disparaît), et on
// retire les commentaires. Les valeurs d'attributs entre guillemets ne sont jamais touchées.
// Les éléments où les blancs comptent (pre, textarea) ou qui contiennent du code en ligne
// (script, style non vides) sont refusés plutôt que risqués.
const SENSIBLE = /<(pre|textarea)\b|<style\b|<script\b[^>]*>[^<\s]/i;

export function minifierHtml(html) {
  if (SENSIBLE.test(html)) throw new Error('minifierHtml : élément sensible aux blancs');
  const sansCommentaires = html.replace(/<!--[\s\S]*?-->/g, '');
  let sortie = '';
  let dansBalise = false; // entre < et > : les guillemets y délimitent des attributs
  let guillemet = null; // guillemet ouvrant d'une valeur d'attribut en cours
  let blanc = ''; // suite de blancs en attente
  for (const car of sansCommentaires) {
    if (guillemet) {
      sortie += car;
      if (car === guillemet) guillemet = null;
    } else if (/\s/.test(car)) {
      blanc += car;
    } else {
      if (blanc) sortie += blanc.includes('\n') ? '\n' : blanc;
      blanc = '';
      sortie += car;
      if (car === '<') dansBalise = true;
      else if (car === '>') dansBalise = false;
      else if (dansBalise && (car === '"' || car === "'")) guillemet = car;
    }
  }
  return `${sortie.trim()}\n`;
}
