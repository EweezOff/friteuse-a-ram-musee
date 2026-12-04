import { deplacer, libelleEtape } from './visite.js';
import { el } from './dom.js';
import { creerEmbleme } from './scenographie.js';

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

// Progression visible : une pastille par étape, cliquable. L'étape courante porte
// aria-current="step" ; les étapes déjà vues sont marquées « faites » (visuel seulement).
function creerPastilles(doc, parcours, allerA) {
  const liste = el(doc, 'ol', 'visite__etapes');
  liste.setAttribute('aria-label', 'Étapes de la visite');
  const boutons = parcours.map(({ salle }, i) => {
    const bouton = el(doc, 'button', 'visite__pastille', String(salle.numero));
    bouton.type = 'button';
    bouton.setAttribute('aria-label', `Étape ${i + 1} : salle ${salle.numero}, ${salle.titre}`);
    bouton.addEventListener('click', () => allerA(i));
    const li = el(doc, 'li', '');
    li.append(bouton);
    liste.append(li);
    return bouton;
  });
  return { liste, boutons };
}

// Transition sobre : la scène glisse d'un rem dans le sens de la marche en apparaissant.
// Rien du tout si l'utilisateur réduit les animations, ou si l'on ne peut pas le savoir.
export function animerEntree(doc, scene, sens) {
  const reduit = doc.defaultView.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;
  if (reduit || !scene.animate) return;
  scene.animate(
    [
      { opacity: 0, transform: `translateX(${sens}rem)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 300, easing: 'ease-out' },
  );
}

// Monte la visite guidée dans `conteneur`. Boutons natifs (Tab, Entrée, Espace) et
// flèches ← → quand le focus est dans la visite. Chaque étape entre dans l'ambiance de sa
// salle (couleur, emblème, cartel) avec une transition coupée si l'on réduit les animations.
// Renvoie l'index courant (lecture).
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

  // Cartel de salle : emblème décoratif et texte d'introduction, hors de la région annoncée
  // pour que le lecteur d'écran n'annonce que l'étape et l'œuvre.
  const cartel = el(doc, 'div', 'visite__cartel');
  const scene = el(doc, 'div', 'visite__scene');

  const texte = el(doc, 'p', 'visite__texte');
  const lien = el(doc, 'a', 'visite__lien', 'Voir l’œuvre dans sa salle');
  // Dernière étape : la sortie du musée passe par le quiz.
  const fin = el(doc, 'p', 'visite__fin', 'Fin de la visite. ');
  const versQuiz = el(doc, 'a', '', 'Testez vos souvenirs avec le quiz de sortie');
  versQuiz.href = '#quiz';
  fin.append(versQuiz);

  const precedent = creerBouton(doc, 'Précédent', '←', 'precedent');
  const suivant = creerBouton(doc, 'Suivant', '→', 'suivant');
  const commandes = el(doc, 'div', 'visite__commandes');
  commandes.append(precedent, suivant);

  let index = 0;
  const pastilles = creerPastilles(doc, parcours, (i) => aller(i - index));

  function afficher() {
    const { salle, oeuvre } = parcours[index];
    scene.className = `visite__scene salle--theme-${salle.numero}`;
    const embleme = creerEmbleme(doc, salle.numero);
    cartel.replaceChildren(...(embleme ? [embleme] : []), el(doc, 'p', '', salle.cartel ?? ''));
    pastilles.boutons.forEach((bouton, i) => {
      if (i === index) bouton.setAttribute('aria-current', 'step');
      else bouton.removeAttribute('aria-current');
      bouton.classList.toggle('visite__pastille--faite', i < index);
    });
    etape.textContent = `${libelleEtape(index, parcours.length)} · Salle ${salle.numero} · ${salle.titre}`;
    titre.textContent = oeuvre.titre;
    texte.textContent = oeuvre.texte;
    lien.href = `#oeuvre-${oeuvre.id}`;
    // aria-disabled plutôt que disabled : le bouton garde le focus en bout de parcours.
    precedent.setAttribute('aria-disabled', String(index === 0));
    suivant.setAttribute('aria-disabled', String(index === parcours.length - 1));
    fin.hidden = index !== parcours.length - 1;
  }

  function aller(delta) {
    const cible = deplacer(index, delta, parcours.length);
    if (cible === index) return;
    const sens = Math.sign(cible - index);
    index = cible;
    afficher();
    animerEntree(doc, scene, sens);
  }

  precedent.addEventListener('click', () => aller(-1));
  suivant.addEventListener('click', () => aller(1));
  conteneur.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'ArrowLeft') aller(-1);
    else if (evenement.key === 'ArrowRight') aller(1);
  });

  scene.append(cartel, annonce, texte, lien, fin);
  conteneur.replaceChildren(pastilles.liste, scene, commandes);
  afficher();
  return { index: () => index };
}
