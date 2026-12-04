// Quiz de sortie : sept questions sur les œuvres. Logique pure, aucun stockage, aucun envoi :
// les réponses ne vivent que dans le formulaire de la page et disparaissent avec elle.
//
// Chaque question renvoie à son œuvre ; `preuve` est un extrait du texte de l'œuvre qui
// justifie la bonne réponse (vérifié par les tests : le quiz ne peut pas contredire le musée).
export const QUESTIONS = [
  {
    oeuvre: 'iphone',
    question: 'En quelle année Steve Jobs présente-t-il le premier iPhone ?',
    choix: ['2004', '2007', '2010'],
    bonne: 1,
    preuve: '9 janvier 2007',
  },
  {
    oeuvre: 'alexnet',
    question: 'Sur quel matériel le réseau AlexNet a-t-il été entraîné en 2012 ?',
    choix: ['Deux cartes graphiques', 'Un supercalculateur national', 'Un téléphone portable'],
    bonne: 0,
    preuve: 'deux cartes graphiques',
  },
  {
    oeuvre: 'alphago',
    question: 'À quel jeu AlphaGo bat-il Lee Sedol en mars 2016 ?',
    choix: ['Les échecs', 'Le poker', 'Le go'],
    bonne: 2,
    preuve: 'joueurs de go',
  },
  {
    oeuvre: 'nobel-alphafold',
    question: 'Quel prix Nobel 2024 récompense la prédiction de la structure des protéines ?',
    choix: ['Physique', 'Médecine', 'Chimie'],
    bonne: 2,
    preuve: 'prix Nobel de chimie',
  },
  {
    oeuvre: 'lets-encrypt',
    question: 'Que délivre gratuitement Let’s Encrypt depuis 2015 ?',
    choix: ['Des noms de domaine', 'Des certificats HTTPS', 'Des mots de passe'],
    bonne: 1,
    preuve: 'Certificats gratuits',
  },
  {
    oeuvre: 'rgpd',
    question: 'Depuis quand le RGPD s’applique-t-il dans toute l’Union européenne ?',
    choix: ['Le 25 mai 2018', 'Le 1er janvier 2016', 'Le 14 juillet 2020'],
    bonne: 0,
    preuve: '25 mai 2018',
  },
  {
    oeuvre: 'ia-de-poche',
    question: 'Laquelle de ces œuvres est une projection fictive ?',
    choix: ['ChatGPT (2022)', 'Les passkeys (2022)', 'L’assistant de poche hors ligne (2032)'],
    bonne: 2,
    preuve: 'Tendance réelle',
  },
];

// `reponses[i]` : index du choix retenu pour la question i, ou null sans réponse.
export function corriger(questions, reponses) {
  const details = questions.map((q, i) => {
    const choisie = reponses[i] ?? null;
    return { question: q, choisie, juste: choisie === q.bonne };
  });
  return { details, bonnes: details.filter((d) => d.juste).length, total: questions.length };
}

export function messageScore(bonnes, total) {
  const score = `Score : ${bonnes} sur ${total}.`;
  if (bonnes === total) return `${score} Parfait, vous connaissez le musée par cœur.`;
  if (bonnes * 2 >= total) return `${score} Belle visite : revoyez les œuvres manquées.`;
  return `${score} Une nouvelle visite s’impose : chaque correction mène à son œuvre.`;
}
