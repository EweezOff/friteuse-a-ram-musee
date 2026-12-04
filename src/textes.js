// Textes de l'interface, par langue. La langue d'une page est celle de son <html lang> : la
// version anglaise vit sous /en/, l'URL suffit, rien n'est mémorisé sur l'appareil.
export const URL_SITE = 'https://eweezoff.github.io/friteuse-a-ram-musee/';

// Chaque langue a la même forme (vérifié par textes.test.js). Une entrée est une chaîne, ou une
// fonction quand le texte dépend d'un nombre ou d'un titre : les accords restent écrits dans la
// langue elle-même plutôt que reconstruits par des règles communes, fausses d'une langue à l'autre.
// Les modules reçoivent ce dictionnaire en dernier paramètre, français par défaut.
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

export const TEXTES = {
  fr: {
    langue: 'fr',
    // Adresse publique de cette version : permaliens et liens de partage n'utilisent qu'elle.
    urlSite: URL_SITE,
    textePartage: 'Musée des réussites du numérique et de l’IA (2006-2046)',
    salle: (numero, titre) => `Salle ${numero} · ${titre}`,
    // Précision cachée qui distingue un libellé répété (« Fiche détaillée : AlphaGo »).
    precision: (titre) => ` : ${titre}`,
    badgeFiction: 'fiction',
    periode: (debut, fin) => (debut === fin ? `En ${debut}` : `De ${debut} à ${fin}`),
    fiche: {
      resume: 'Fiche détaillée',
      salle: 'Salle',
      annee: 'Année',
      domaine: 'Domaine',
      nature: 'Nature',
      fiction: 'projection fictive',
      reel: 'fait vérifié',
      source: 'Source',
      sources: 'Sources',
      lienPermanent: 'Lien permanent : ',
      partager: 'Partager cette œuvre :',
    },
    partage: { bluesky: 'Partager sur Bluesky', linkedin: 'Partager sur LinkedIn', courriel: 'Envoyer par courriel' },
    // En français, « affichée » s'accorde avec le nombre d'œuvres.
    filtre: {
      formulaire: 'Filtrer les œuvres',
      libelle: 'Domaine',
      tous: (total) => `Tous les domaines (${total})`,
      message(nombre, domaine) {
        const accord = nombre > 1 ? 's' : '';
        if (!domaine) return `${pluriel(nombre, 'œuvre')} affichée${accord}, tous domaines.`;
        return `${pluriel(nombre, 'œuvre')} du domaine ${domaine} affichée${accord}.`;
      },
    },
    visite: {
      etape: (index, total) => `Étape ${index + 1} sur ${total}`,
      etapes: 'Étapes de la visite',
      pastille: (index, salle) => `Étape ${index + 1} : salle ${salle.numero}, ${salle.titre}`,
      precedent: 'Précédent',
      suivant: 'Suivant',
      lien: 'Voir l’œuvre dans sa salle',
      fin: 'Fin de la visite. ',
      versQuiz: 'Testez vos souvenirs avec le quiz de sortie',
    },
    audience: {
      compte: { bouton: 'Ne pas être compté', etat: 'Vos visites sont comptées de façon anonyme.' },
      oppose: { bouton: 'Être de nouveau compté', etat: 'Vos visites ne sont plus comptées sur ce navigateur.' },
      // Le terme anglais est isolé pour être balisé lang="en" (RGAA 8.7).
      indisponible: [
        'Le stockage local de votre navigateur est bloqué : impossible d’y enregistrer votre opposition. Activez « ',
        'Do Not Track',
        ' » ou un bloqueur pour ne pas être compté.',
      ],
      echec: 'Votre choix n’a pas pu être enregistré (stockage local refusé).',
    },
    // Langue de la voix de synthèse ; sans voix installée, rien n'est lu ni envoyé.
    lecture: {
      langue: 'fr-FR',
      ecouter: 'Écouter le cartel',
      sansVoix: 'Aucune voix française n’est installée sur cet appareil : lecture impossible sans envoyer le texte en ligne.',
    },
    // Le score suit trois paliers : tout juste, au moins la moitié, moins de la moitié.
    quiz: {
      corriger: 'Voir mon score',
      recommencer: 'Recommencer',
      bonne: 'Bonne réponse. ',
      fausse: (sans, bonne) => `${sans ? 'Sans réponse' : 'Raté'} : la bonne réponse était « ${bonne} ». `,
      revoir: (titre) => `Revoir l’œuvre : ${titre}`,
      score(bonnes, total) {
        const score = `Score : ${bonnes} sur ${total}.`;
        if (bonnes === total) return `${score} Parfait, vous connaissez le musée par cœur.`;
        if (bonnes * 2 >= total) return `${score} Belle visite : revoyez les œuvres manquées.`;
        return `${score} Une nouvelle visite s’impose : chaque correction mène à son œuvre.`;
      },
    },
  },
  en: {
    langue: 'en',
    // La version anglaise vit sous /en/ : c'est elle qu'on partage depuis une page anglaise.
    urlSite: `${URL_SITE}en/`,
    textePartage: 'Museum of digital and AI achievements (2006-2046)',
    salle: (numero, titre) => `Room ${numero} · ${titre}`,
    // Sans espace avant les deux-points, à l'anglaise.
    precision: (titre) => `: ${titre}`,
    badgeFiction: 'fiction',
    periode: (debut, fin) => (debut === fin ? `In ${debut}` : `From ${debut} to ${fin}`),
    fiche: {
      resume: 'Details',
      salle: 'Room',
      annee: 'Year',
      domaine: 'Field',
      nature: 'Status',
      fiction: 'fictional projection',
      reel: 'verified fact',
      source: 'Source',
      sources: 'Sources',
      lienPermanent: 'Permanent link: ',
      partager: 'Share this exhibit:',
    },
    partage: { bluesky: 'Share on Bluesky', linkedin: 'Share on LinkedIn', courriel: 'Send by email' },
    // En anglais, seul le nom prend la marque du pluriel (« exhibits »).
    filtre: {
      formulaire: 'Filter the exhibits',
      libelle: 'Field',
      tous: (total) => `All fields (${total})`,
      message(nombre, domaine) {
        if (!domaine) return `${pluriel(nombre, 'exhibit')} shown, all fields.`;
        return `${pluriel(nombre, 'exhibit')} in ${domaine} shown.`;
      },
    },
    visite: {
      etape: (index, total) => `Step ${index + 1} of ${total}`,
      etapes: 'Tour steps',
      pastille: (index, salle) => `Step ${index + 1}: room ${salle.numero}, ${salle.titre}`,
      precedent: 'Previous',
      suivant: 'Next',
      lien: 'See the exhibit in its room',
      fin: 'End of the tour. ',
      versQuiz: 'Test your memory with the exit quiz',
    },
    audience: {
      compte: { bouton: 'Don’t count me', etat: 'Your visits are counted anonymously.' },
      oppose: { bouton: 'Count me again', etat: 'Your visits are no longer counted on this browser.' },
      // Même découpage qu'en français : le terme technique reste isolé dans son propre <span>.
      indisponible: [
        'Your browser’s local storage is blocked: your opt-out cannot be saved there. Turn on “',
        'Do Not Track',
        '” or use a blocker to stay uncounted.',
      ],
      echec: 'Your choice could not be saved (local storage refused).',
    },
    lecture: {
      langue: 'en-GB',
      ecouter: 'Listen to the room text',
      sansVoix: 'No English voice is installed on this device: it cannot read aloud without sending the text online.',
    },
    quiz: {
      corriger: 'Show my score',
      recommencer: 'Start over',
      bonne: 'Correct. ',
      fausse: (sans, bonne) => `${sans ? 'No answer' : 'Missed'}: the right answer was “${bonne}”. `,
      revoir: (titre) => `Revisit the exhibit: ${titre}`,
      score(bonnes, total) {
        const score = `Score: ${bonnes} out of ${total}.`;
        if (bonnes === total) return `${score} Perfect, you know the museum by heart.`;
        if (bonnes * 2 >= total) return `${score} Nice visit: revisit the exhibits you missed.`;
        return `${score} Time for another visit: each correction leads to its exhibit.`;
      },
    },
  },
};

// 'en' pour une page en anglais (lang="en", "en-GB"…), 'fr' sinon.
export function langueDe(doc) {
  return doc.documentElement.lang.startsWith('en') ? 'en' : 'fr';
}
