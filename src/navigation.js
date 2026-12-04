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

// « Vous êtes ici » : le lien de la salle visible porte aria-current="location", les autres non.
export function marquerSalleCourante(doc, id) {
  for (const lien of doc.querySelectorAll('#nav-salles a')) {
    if (lien.hash === `#${id}`) lien.setAttribute('aria-current', 'location');
    else lien.removeAttribute('aria-current');
  }
}

// Suit au défilement la salle qui traverse une bande située vers le tiers haut de l'écran.
// Sans IntersectionObserver, la navigation reste de simples liens : rien n'est marqué.
export function suivreSalleCourante(doc) {
  const Observateur = doc.defaultView.IntersectionObserver;
  if (!Observateur) return null;
  const observateur = new Observateur(
    (entrees) => {
      for (const entree of entrees) {
        if (entree.isIntersecting) marquerSalleCourante(doc, entree.target.id);
      }
    },
    { rootMargin: '-30% 0px -60% 0px' },
  );
  for (const salle of doc.querySelectorAll('#salles > section')) observateur.observe(salle);
  return observateur;
}
