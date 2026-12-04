// Catalogue du musée, organisé en salles. Chaque salle a exactement une œuvre « phare »,
// étape de la visite guidée, et un cartel d'introduction. Les œuvres de l'aile 2046 sont des fictions.
export const SALLES = [
  {
    numero: 1,
    titre: 'Le monde dans la poche',
    cartel:
      'Trois années suffisent pour poser les fondations du numérique d’aujourd’hui : le calcul se loue, le téléphone devient un ordinateur de poche, le code se partage.',
    oeuvres: [
      {
        id: 'aws',
        annee: 2006,
        domaine: 'Cloud',
        titre: 'Lancement d’AWS, le cloud pour tous',
        texte:
          'En mars 2006, Amazon ouvre S3, un stockage en ligne facturé à l’usage, puis EC2 en août, des serveurs loués à l’heure. Plus besoin d’acheter des machines pour lancer un service : la puissance de calcul se loue à la demande.',
        source: 'Annonces d’Amazon Web Services : S3 (mars 2006) et EC2 (août 2006)',
      },
      {
        id: 'iphone',
        annee: 2007,
        domaine: 'Mobile',
        phare: true,
        titre: 'iPhone, le smartphone moderne',
        texte:
          'Présenté par Steve Jobs le 9 janvier 2007 et vendu aux États-Unis à partir du 29 juin, l’iPhone réunit téléphone, baladeur et vrai navigateur web derrière un écran tactile multipoint. L’App Store, ouvert en 2008, achève de fixer le modèle du smartphone.',
        source: 'Keynote de Steve Jobs au Macworld, 9 janvier 2007 ; communiqués d’Apple',
      },
      {
        id: 'github',
        annee: 2008,
        domaine: 'Open source',
        titre: 'GitHub, l’open source collaboratif',
        texte:
          'Ouvert au public en avril 2008, GitHub héberge des dépôts Git, l’outil de gestion de versions créé par Linus Torvalds en 2005. Copier n’importe quel projet public, le modifier puis proposer ses changements à ses auteurs devient l’affaire de quelques clics.',
        source: 'Blog officiel de GitHub, avril 2008',
      },
    ],
  },
  {
    numero: 2,
    titre: 'L’éveil des machines',
    cartel:
      'Longtemps marginaux, les réseaux de neurones apprennent à voir, puis à jouer, puis à converser. Dix ans séparent AlexNet de ChatGPT.',
    oeuvres: [
      {
        id: 'alexnet',
        annee: 2012,
        domaine: 'IA',
        titre: 'AlexNet relance l’apprentissage profond',
        texte:
          'En 2012, le réseau de neurones d’Alex Krizhevsky, Ilya Sutskever et Geoffrey Hinton remporte le concours de reconnaissance d’images ImageNet avec 15,3 % d’erreur (top-5), contre 26,2 % pour le deuxième. Entraîné sur deux cartes graphiques, il lance l’essor des réseaux profonds.',
        source: 'Krizhevsky, Sutskever et Hinton, « ImageNet Classification with Deep Convolutional Neural Networks », NeurIPS 2012',
      },
      {
        id: 'alphago',
        annee: 2016,
        domaine: 'IA',
        phare: true,
        titre: 'AlphaGo bat Lee Sedol',
        texte:
          'En mars 2016 à Séoul, le programme AlphaGo de DeepMind bat Lee Sedol, l’un des meilleurs joueurs de go au monde, 4 parties à 1. Son 37ᵉ coup de la deuxième partie, que les experts jugeaient improbable, est resté célèbre.',
        source: 'DeepMind, match AlphaGo – Lee Sedol, Séoul, 9-15 mars 2016',
      },
      {
        id: 'chatgpt',
        annee: 2022,
        domaine: 'IA',
        titre: 'ChatGPT',
        texte:
          'Le 30 novembre 2022, OpenAI ouvre au public ChatGPT, un assistant conversationnel fondé sur un grand modèle de langage. Il dépasse le million d’utilisateurs en cinq jours et fait entrer l’IA générative dans le quotidien.',
        source: 'OpenAI, « Introducing ChatGPT », 30 novembre 2022 ; message de Sam Altman, 5 décembre 2022',
      },
    ],
  },
  {
    numero: 3,
    titre: 'La science accélérée',
    cartel:
      'L’IA devient un instrument scientifique : un problème de biologie ouvert depuis un demi-siècle cède en 2020, et le prix Nobel le consacre quatre ans plus tard.',
    oeuvres: [
      {
        id: 'alphafold2',
        annee: 2020,
        domaine: 'Science',
        phare: true,
        titre: 'AlphaFold 2 résout le repliement des protéines',
        texte:
          'Au concours CASP14, fin 2020, AlphaFold 2 (DeepMind) prédit la forme 3D de protéines à partir de leur seule séquence, avec une précision proche des mesures expérimentales. Un problème ouvert depuis un demi-siècle est considéré comme largement résolu.',
        source: 'Résultats officiels de CASP14 (fin 2020) ; Jumper et al., Nature, 2021',
      },
      {
        id: 'nobel-alphafold',
        annee: 2024,
        domaine: 'Science',
        titre: 'Prix Nobel de chimie pour AlphaFold',
        texte:
          'Le prix Nobel de chimie 2024 récompense pour moitié Demis Hassabis et John Jumper (Google DeepMind) pour la prédiction de la structure des protéines avec AlphaFold, et pour l’autre moitié David Baker pour la conception de protéines par ordinateur.',
        source: 'Académie royale des sciences de Suède, annonce du 9 octobre 2024',
      },
    ],
  },
  {
    numero: 4,
    titre: 'La forteresse numérique',
    cartel:
      'Chiffrement par défaut, droit des données, fin annoncée du mot de passe : le numérique apprend à protéger celles et ceux qui l’utilisent.',
    oeuvres: [
      {
        id: 'lets-encrypt',
        annee: 2015,
        domaine: 'Sécurité',
        titre: 'Let’s Encrypt, le HTTPS gratuit pour tous',
        texte:
          'Portée par l’association à but non lucratif ISRG, l’autorité de certification Let’s Encrypt délivre son premier certificat en septembre 2015 et ouvre sa bêta publique en décembre. Certificats gratuits et renouvellement automatisé (protocole ACME) : le HTTPS devient la norme du web.',
        source: 'Blog de Let’s Encrypt, septembre et décembre 2015',
      },
      {
        id: 'whatsapp-e2ee',
        annee: 2016,
        domaine: 'Sécurité',
        phare: true,
        titre: 'WhatsApp chiffre de bout en bout plus d’un milliard d’utilisateurs',
        texte:
          'Le 5 avril 2016, WhatsApp annonce que tous les messages, appels et fichiers échangés sur son application sont chiffrés de bout en bout grâce au protocole Signal. Seuls l’expéditeur et le destinataire peuvent les lire, pas même WhatsApp.',
        source: 'Blog de WhatsApp, 5 avril 2016 ; livre blanc sur le chiffrement de WhatsApp',
      },
      {
        id: 'rgpd',
        annee: 2018,
        domaine: 'Vie privée',
        titre: 'Le RGPD',
        texte:
          'Adopté en 2016, le Règlement général sur la protection des données s’applique dans toute l’Union européenne depuis le 25 mai 2018 : consentement, droits d’accès et d’effacement, notification des fuites. Les amendes peuvent atteindre 20 millions d’euros ou 4 % du chiffre d’affaires mondial.',
        source: 'Règlement (UE) 2016/679, articles 33, 83 et 99',
      },
      {
        id: 'passkeys',
        annee: 2022,
        domaine: 'Sécurité',
        titre: 'Passkeys, vers la fin du mot de passe',
        texte:
          'Le 5 mai 2022, Apple, Google et Microsoft s’engagent à généraliser les passkeys, fondées sur les standards FIDO et WebAuthn. La clé privée ne quitte pas l’appareil et chaque clé est liée au site qui l’a créée : rien à retenir, rien à se faire dérober par hameçonnage.',
        source: 'Annonce commune de l’Alliance FIDO, Apple, Google et Microsoft, 5 mai 2022',
      },
    ],
  },
  {
    numero: 5,
    titre: 'Aile 2046',
    cartel:
      'Aile d’anticipation : chaque œuvre est une fiction assumée, signalée comme telle et ancrée dans une tendance réelle, datée et sourcée.',
    fiction: true,
    oeuvres: [
      {
        id: 'post-quantique',
        annee: 2030,
        domaine: 'Sécurité',
        fiction: true,
        titre: 'Le web passe au post-quantique',
        texte:
          'La quasi-totalité des connexions HTTPS échangent leurs clés avec un algorithme résistant aux ordinateurs quantiques : un message intercepté et stocké aujourd’hui ne pourra pas être déchiffré demain. Tendance réelle : le NIST a normalisé ML-KEM en août 2024 et Chrome l’utilise par défaut depuis sa version 131, fin 2024.',
        source: 'NIST, norme FIPS 203 (13 août 2024) ; notes de version de Chrome 131',
      },
      {
        id: 'ia-de-poche',
        annee: 2032,
        domaine: 'IA',
        fiction: true,
        phare: true,
        titre: 'L’assistant de poche hors ligne',
        texte:
          'Un assistant d’IA capable de résumer, traduire et répondre tient entièrement dans le téléphone et fonctionne sans connexion : les questions et les documents ne quittent plus l’appareil. Tendance réelle : dès 2024, des modèles de langage compacts tournent sur les puces des smartphones récents.',
        source: 'Gemini Nano sur Pixel (fin 2023) ; Apple Intelligence (2024)',
      },
      {
        id: 'medicament-ia',
        annee: 2039,
        domaine: 'Science',
        fiction: true,
        titre: 'Des médicaments conçus avec l’IA, prescrits au quotidien',
        texte:
          'Les premiers traitements dont la cible et la molécule ont été proposées par une IA sont prescrits couramment ; la phase de découverte, qui prenait des années, se compte en mois. Tendance réelle : dans les années 2020, des molécules conçues avec l’aide de l’IA entrent en essais cliniques et AlphaFold prédit la structure de plus de 200 millions de protéines.',
        source: 'Base AlphaFold DB (EMBL-EBI et Google DeepMind), juillet 2022',
      },
      {
        id: 'numerique-sobre',
        annee: 2046,
        domaine: 'Numérique',
        fiction: true,
        titre: 'Le numérique sobre devient la norme',
        texte:
          'Téléphones réparables pendant dix ans, sites légers, centres de données alimentés par une électricité bas-carbone : l’empreinte environnementale devient un critère de qualité aussi visible que la vitesse. Tendance réelle : depuis le 20 juin 2025, l’Union européenne impose que les pièces détachées des smartphones restent disponibles sept ans après la fin de leur commercialisation.',
        source: 'Règlement (UE) 2023/1670 sur l’écoconception des smartphones et tablettes',
      },
    ],
  },
];

// Toutes les œuvres, dans l'ordre des salles.
export function toutesLesOeuvres(salles) {
  return salles.flatMap((salle) => salle.oeuvres);
}
