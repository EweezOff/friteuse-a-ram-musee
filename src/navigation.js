// Navigation par salle : de simples liens d'ancre vers #salle-n. Les sections étant
// focalisables (tabindex=-1), le navigateur y déplace lui-même le focus, sans JS.
export function creerNavigation(doc, salles) {
  const liste = doc.createElement('ol');
  liste.className = 'nav-salles__liste';

  for (const salle of salles) {
    const lien = doc.createElement('a');
    lien.href = `#salle-${salle.numero}`;
    lien.textContent = `${salle.numero} · ${salle.titre}`;

    const li = doc.createElement('li');
    li.append(lien);
    liste.append(li);
  }
  return liste;
}

export function afficherNavigation(doc, salles) {
  doc.getElementById('nav-salles').replaceChildren(creerNavigation(doc, salles));
}
