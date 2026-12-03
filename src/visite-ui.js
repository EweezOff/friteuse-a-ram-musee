import { deplacer, libelleEtape } from './visite.js';

function el(doc, balise, classe, texte) {
  const noeud = doc.createElement(balise);
  if (classe) noeud.className = classe;
  if (texte !== undefined) noeud.textContent = texte;
  return noeud;
}

// La flèche est décorative : masquée aux lecteurs d'écran, qui ne lisent que le libellé.
function creerBouton(doc, libelle, fleche, direction) {
  const bouton = el(doc, 'button', `visite__bouton visite__bouton--${direction}`);
  bouton.type = 'button';
  const icone = el(doc, 'span', '', fleche);
  icone.setAttribute('aria-hidden', 'true');
  if (direction === 'precedent') bouton.append(icone, ` ${libelle}`);
  else bouton.append(`${libelle} `, icone);
  return bouton;
}

// Monte la visite guidée dans `conteneur`. Boutons natifs (Tab, Entrée, Espace) et
// flèches ← → quand le focus est dans la visite. Renvoie l'index courant (lecture).
export function monterVisite(doc, conteneur, parcours) {
  if (parcours.length === 0) {
    conteneur.hidden = true;
    return { index: () => 0 };
  }

  // Annonce atomique : le lecteur d'écran lit l'étape et le titre à chaque changement.
  const annonce = el(doc, 'div', 'visite__annonce');
  annonce.setAttribute('aria-live', 'polite');
  annonce.setAttribute('aria-atomic', 'true');
  const etape = el(doc, 'p', 'visite__etape');
  const titre = el(doc, 'h3', 'visite__titre');
  annonce.append(etape, titre);

  const texte = el(doc, 'p', 'visite__texte');
  const lien = el(doc, 'a', 'visite__lien', 'Voir l’œuvre dans sa salle');

  const precedent = creerBouton(doc, 'Précédent', '←', 'precedent');
  const suivant = creerBouton(doc, 'Suivant', '→', 'suivant');
  const commandes = el(doc, 'div', 'visite__commandes');
  commandes.append(precedent, suivant);

  let index = 0;

  function afficher() {
    const { salle, oeuvre } = parcours[index];
    etape.textContent = `${libelleEtape(index, parcours.length)} · Salle ${salle.numero} · ${salle.titre}`;
    titre.textContent = oeuvre.titre;
    texte.textContent = oeuvre.texte;
    lien.href = `#oeuvre-${oeuvre.id}`;
    // aria-disabled plutôt que disabled : le bouton garde le focus en bout de parcours.
    precedent.setAttribute('aria-disabled', String(index === 0));
    suivant.setAttribute('aria-disabled', String(index === parcours.length - 1));
  }

  function aller(delta) {
    const cible = deplacer(index, delta, parcours.length);
    if (cible === index) return;
    index = cible;
    afficher();
  }

  precedent.addEventListener('click', () => aller(-1));
  suivant.addEventListener('click', () => aller(1));
  conteneur.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'ArrowLeft') aller(-1);
    else if (evenement.key === 'ArrowRight') aller(1);
  });

  conteneur.replaceChildren(annonce, texte, lien, commandes);
  afficher();
  return { index: () => index };
}
