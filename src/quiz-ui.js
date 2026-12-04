import { clsx } from 'clsx';
import { el } from './dom.js';
import { ancreOeuvre } from './fiche.js';
import { corriger, messageScore } from './quiz.js';
import { TEXTES } from './textes.js';

// Un groupe de boutons radio natifs par question : clavier (Tab, flèches) et lecteurs d'écran
// sans script supplémentaire. Le formulaire n'est jamais envoyé : la correction est locale.
function creerQuestion(doc, q, i) {
  const groupe = el(doc, 'fieldset', 'quiz__question');
  groupe.append(el(doc, 'legend', 'quiz__enonce', `${i + 1}. ${q.question}`));
  q.choix.forEach((texte, j) => {
    const etiquette = el(doc, 'label', 'quiz__choix');
    const radio = el(doc, 'input', '');
    radio.type = 'radio';
    radio.name = `quiz-${i}`;
    radio.value = String(j);
    etiquette.append(radio, ` ${texte}`);
    groupe.append(etiquette);
  });
  const correction = el(doc, 'p', 'quiz__correction');
  correction.hidden = true;
  groupe.append(correction);
  return groupe;
}

// La correction ne repose pas sur la couleur seule : texte explicite et symbole décoratif.
function afficherCorrection(doc, groupe, detail, oeuvre, t) {
  const { question, choisie, juste } = detail;
  const correction = groupe.querySelector('.quiz__correction');
  const symbole = el(doc, 'span', 'quiz__symbole', juste ? '✓' : '✗');
  symbole.setAttribute('aria-hidden', 'true');
  const verdict = juste ? t.quiz.bonne : t.quiz.fausse(choisie === null, question.choix[question.bonne]);
  const lien = el(doc, 'a', '', t.quiz.revoir(oeuvre.titre));
  lien.href = `#${ancreOeuvre(oeuvre.id)}`;
  correction.className = clsx('quiz__correction', { 'quiz__correction--juste': juste, 'quiz__correction--fausse': !juste });
  correction.replaceChildren(symbole, ` ${verdict}`, lien);
  correction.hidden = false;
}

// Monte le quiz dans `conteneur`. `oeuvres` : toutes les œuvres du musée, pour les liens
// de correction. Renvoie le formulaire.
export function monterQuiz(doc, conteneur, questions, oeuvres, t = TEXTES.fr) {
  const parId = new Map(oeuvres.map((o) => [o.id, o]));
  const formulaire = el(doc, 'form', 'quiz__formulaire');
  const groupes = questions.map((q, i) => creerQuestion(doc, q, i));

  const corrige = el(doc, 'button', 'quiz__bouton', t.quiz.corriger);
  corrige.type = 'submit';
  const recommence = el(doc, 'button', 'quiz__bouton quiz__bouton--secondaire', t.quiz.recommencer);
  recommence.type = 'reset';
  const commandes = el(doc, 'div', 'quiz__commandes');
  commandes.append(corrige, recommence);
  const score = el(doc, 'p', 'quiz__score');
  score.setAttribute('role', 'status');

  formulaire.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    const reponses = questions.map((_, i) => {
      const coche = formulaire.querySelector(`input[name="quiz-${i}"]:checked`);
      return coche ? Number(coche.value) : null;
    });
    const resultat = corriger(questions, reponses);
    resultat.details.forEach((detail, i) => {
      afficherCorrection(doc, groupes[i], detail, parId.get(detail.question.oeuvre), t);
    });
    score.textContent = messageScore(resultat.bonnes, resultat.total, t);
  });

  // Le bouton natif « reset » décoche tout ; on efface aussi corrections et score.
  formulaire.addEventListener('reset', () => {
    for (const groupe of groupes) groupe.querySelector('.quiz__correction').hidden = true;
    score.textContent = '';
  });

  formulaire.append(...groupes, commandes, score);
  conteneur.replaceChildren(formulaire);
  return formulaire;
}
