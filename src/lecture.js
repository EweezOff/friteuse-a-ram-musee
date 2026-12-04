// Lecture à voix haute des cartels de salle par la synthèse vocale du navigateur (speechSynthesis).
// Rien n'est envoyé : seules les voix installées sur l'appareil (localService) sont utilisées.
// Certains navigateurs proposent aussi des voix « en ligne », qui transmettraient le texte à un
// service distant : elles sont écartées, et sans voix locale le bouton le dit au lieu de lire.
// Rien n'est enregistré non plus, et rien ne démarre sans un clic.
import { el, texteCache } from './dom.js';
import { TEXTES } from './textes.js';

export function syntheseDisponible(fenetre) {
  return Boolean(fenetre.speechSynthesis) && typeof fenetre.SpeechSynthesisUtterance === 'function';
}

// Voix installée sur l'appareil pour la langue voulue ('fr-FR' → toute voix 'fr…'), ou null.
// On préfère la variante régionale exacte, puis la voix par défaut du système.
export function voixLocale(voix, langue) {
  const prefixe = langue.slice(0, 2);
  const locales = voix.filter((v) => v.localService && v.lang.replace('_', '-').startsWith(prefixe));
  return locales.find((v) => v.lang === langue) ?? locales.find((v) => v.default) ?? locales[0] ?? null;
}

// Ce que dit le cartel, dans l'ordre de lecture à l'écran : titre, période, texte.
export function texteDuCartel(entete) {
  return [...entete.querySelectorAll('.salle__titre, .salle__periode, .salle__cartel')]
    .map((noeud) => noeud.textContent)
    .join('. ');
}

// Ajoute un bouton « Écouter le cartel » à chaque salle. Bouton bascule (aria-pressed) : un
// second clic, la touche Échap ou le départ de la page arrêtent la lecture ; un seul cartel
// est lu à la fois. Sans synthèse vocale, aucun bouton n'apparaît. Renvoie les boutons.
export function monterLecture(doc, fenetre, t = TEXTES.fr) {
  if (!syntheseDisponible(fenetre)) return [];
  const synthese = fenetre.speechSynthesis;
  let enCours = null;

  const marquer = (bouton, actif) => bouton.setAttribute('aria-pressed', String(actif));
  const arreter = () => {
    if (enCours) marquer(enCours, false);
    enCours = null;
    synthese.cancel();
  };

  function lire(bouton, entete, etat) {
    const voix = voixLocale(synthese.getVoices(), t.lecture.langue);
    if (!voix) {
      etat.textContent = t.lecture.sansVoix;
      return;
    }
    etat.textContent = '';
    const enonce = new fenetre.SpeechSynthesisUtterance(texteDuCartel(entete));
    enonce.lang = voix.lang;
    enonce.voice = voix;
    // Fin naturelle ou erreur : le bouton revient à l'état « non pressé » s'il est toujours le bon.
    enonce.onend = () => {
      if (enCours === bouton) arreter();
    };
    enonce.onerror = enonce.onend;
    enCours = bouton;
    marquer(bouton, true);
    synthese.speak(enonce);
  }

  const boutons = [...doc.querySelectorAll('.salle__entete')].map((entete) => {
    const bouton = el(doc, 'button', 'lecture__bouton');
    bouton.type = 'button';
    marquer(bouton, false);
    const icone = el(doc, 'span', 'lecture__icone');
    icone.setAttribute('aria-hidden', 'true');
    // Le titre caché distingue les cinq boutons dans la liste des contrôles.
    bouton.append(icone, t.lecture.ecouter, texteCache(doc, t.precision(entete.querySelector('.salle__titre').textContent)));
    const etat = el(doc, 'span', 'lecture__etat');
    etat.setAttribute('aria-live', 'polite');
    bouton.addEventListener('click', () => {
      const relance = enCours !== bouton;
      arreter();
      if (relance) lire(bouton, entete, etat);
    });
    entete.querySelector('.salle__textes').append(bouton, etat);
    return bouton;
  });

  doc.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Escape' && enCours) arreter();
  });
  fenetre.addEventListener('pagehide', arreter);
  return boutons;
}
