// Création d'élément avec classe et texte : textContent uniquement, jamais d'innerHTML.
export function el(doc, balise, classe, texte) {
  const noeud = doc.createElement(balise);
  if (classe) noeud.className = classe;
  if (texte !== undefined) noeud.textContent = texte;
  return noeud;
}

// Texte lu par les lecteurs d'écran mais invisible à l'écran (précise un libellé répété).
export function texteCache(doc, texte) {
  return el(doc, 'span', 'visuellement-cache', texte);
}
