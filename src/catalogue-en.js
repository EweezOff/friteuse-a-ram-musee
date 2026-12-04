// English version of the museum. Only the words are translated: ids, years, flagship and
// fiction flags, and source links come from the French catalogue, so both languages always
// show the same exhibits with the same verified sources (see catalogue-en.test.js).
import { SALLES } from './catalogue.js';

// Domaines dont le nom change en anglais ; Cloud, Mobile, Open source et Science restent tels quels.
const DOMAINES = { IA: 'AI', Sécurité: 'Security', 'Vie privée': 'Privacy', Numérique: 'Digital' };

// Titre et cartel d'entrée de chaque salle, par numéro de salle.
const SALLES_EN = {
  1: {
    titre: 'The world in your pocket',
    cartel:
      'Three years are enough to lay the foundations of today’s digital world: computing power is rented, the phone becomes a pocket computer, code is shared.',
  },
  2: {
    titre: 'Machines awaken',
    cartel:
      'Long sidelined, neural networks learn to see, then to play, then to converse. Ten years separate AlexNet from ChatGPT.',
  },
  3: {
    titre: 'Science at full speed',
    cartel:
      'AI becomes a scientific instrument: a biology problem open for half a century gives way in 2020, and the Nobel Prize crowns it four years later.',
  },
  4: {
    titre: 'The digital fortress',
    cartel:
      'Encryption by default, rights over personal data, the announced end of the password: the digital world learns to protect the people who use it.',
  },
  5: {
    titre: 'Wing 2046',
    cartel:
      'A wing of anticipation: each exhibit is an openly declared fiction, labelled as such and anchored in a real, dated and sourced trend.',
  },
};

// `sources` : one title per source of the French exhibit, in the same order.
const OEUVRES_EN = {
  aws: {
    titre: 'AWS launches, the cloud for everyone',
    texte:
      'In March 2006, Amazon opens S3, online storage billed by usage, then EC2 in August, servers rented by the hour. No need to buy machines to launch a service any more: computing power is rented on demand.',
    sources: ['Amazon S3 announcement, 13 March 2006', 'Amazon EC2 (beta) announcement, 24 August 2006'],
  },
  iphone: {
    titre: 'iPhone, the modern smartphone',
    texte:
      'Unveiled by Steve Jobs on 9 January 2007 and on sale in the United States from 29 June, the iPhone combines a phone, a music player and a real web browser behind a multi-touch screen. The App Store, opened in 2008, completes the smartphone model.',
    sources: [
      'Apple press release, 9 January 2007',
      'Apple press release, 28 June 2007: on sale',
      'Apple press release, 10 July 2008: the App Store opens',
    ],
  },
  github: {
    titre: 'GitHub, collaborative open source',
    texte:
      'Open to the public in April 2008, GitHub hosts Git repositories, the version control tool created by Linus Torvalds in 2005. Copying any public project, changing it and offering the changes back to its authors becomes a matter of a few clicks.',
    sources: ['GitHub blog, “We Launched”, 10 April 2008', 'Pro Git, “A Short History of Git”'],
  },
  alexnet: {
    titre: 'AlexNet revives deep learning',
    texte:
      'In 2012, the neural network of Alex Krizhevsky, Ilya Sutskever and Geoffrey Hinton wins the ImageNet image recognition contest with a 15.3% error rate (top-5), against 26.2% for the runner-up. Trained on two graphics cards, it sparks the rise of deep networks.',
    sources: ['Krizhevsky, Sutskever and Hinton, NeurIPS 2012 (paper, PDF)'],
  },
  alphago: {
    titre: 'AlphaGo beats Lee Sedol',
    texte:
      'In March 2016 in Seoul, DeepMind’s AlphaGo program beats Lee Sedol, one of the best go players in the world, 4 games to 1. Its move 37 in the second game, which experts deemed unlikely, has become famous.',
    sources: ['Google DeepMind, AlphaGo page'],
  },
  chatgpt: {
    titre: 'ChatGPT',
    texte:
      'On 30 November 2022, OpenAI opens ChatGPT to the public, a conversational assistant built on a large language model. It passes one million users in five days and brings generative AI into everyday life.',
    sources: ['OpenAI, “Introducing ChatGPT”, 30 November 2022', 'Post by Sam Altman, 5 December 2022'],
  },
  alphafold2: {
    titre: 'AlphaFold 2 solves protein folding',
    texte:
      'At the CASP14 assessment, in late 2020, AlphaFold 2 (DeepMind) predicts the 3D shape of proteins from their sequence alone, with an accuracy close to experimental measurements. A problem open for half a century is considered largely solved.',
    sources: ['Google DeepMind, blog post of 30 November 2020', 'Jumper et al., Nature, 2021'],
  },
  'nobel-alphafold': {
    titre: 'Nobel Prize in Chemistry for AlphaFold',
    texte:
      'The 2024 Nobel Prize in Chemistry goes one half to Demis Hassabis and John Jumper (Google DeepMind) for protein structure prediction with AlphaFold, and the other half to David Baker for computational protein design.',
    sources: ['Press release of the Royal Swedish Academy of Sciences, 9 October 2024'],
  },
  'lets-encrypt': {
    titre: 'Let’s Encrypt, free HTTPS for everyone',
    texte:
      'Run by the non-profit ISRG, the Let’s Encrypt certificate authority issues its first certificate in September 2015 and opens its public beta in December. Free certificates and automated renewal (the ACME protocol): HTTPS becomes the norm on the web.',
    sources: ['Let’s Encrypt blog, 14 September 2015: first certificate', 'Let’s Encrypt blog, 3 December 2015: public beta'],
  },
  'whatsapp-e2ee': {
    titre: 'WhatsApp encrypts end to end for over a billion users',
    texte:
      'On 5 April 2016, WhatsApp announces that all messages, calls and files exchanged in its app are end-to-end encrypted with the Signal protocol. Only the sender and the recipient can read them, not even WhatsApp.',
    sources: ['WhatsApp blog, 5 April 2016', 'Signal blog, 5 April 2016'],
  },
  rgpd: {
    titre: 'The GDPR',
    texte:
      'Adopted in 2016, the General Data Protection Regulation has applied across the European Union since 25 May 2018: consent, rights of access and erasure, breach notification. Fines can reach 20 million euros or 4% of worldwide turnover.',
    sources: ['Regulation (EU) 2016/679, official text on EUR-Lex (in French)'],
  },
  passkeys: {
    titre: 'Passkeys, towards the end of the password',
    texte:
      'On 5 May 2022, Apple, Google and Microsoft commit to rolling out passkeys, built on the FIDO and WebAuthn standards. The private key never leaves the device and each key is bound to the site that created it: nothing to remember, nothing to lose to phishing.',
    sources: ['FIDO Alliance press release, 5 May 2022'],
  },
  'post-quantique': {
    titre: 'The web goes post-quantum',
    texte:
      'Almost every HTTPS connection exchanges its keys with an algorithm that resists quantum computers: a message intercepted and stored today cannot be decrypted tomorrow. Real trend: NIST standardised ML-KEM in August 2024 and Chrome has used it by default since version 131, in late 2024.',
    sources: ['NIST, FIPS 203 standard (ML-KEM), 13 August 2024', 'Google security blog, September 2024: ML-KEM in Chrome 131'],
  },
  'ia-de-poche': {
    titre: 'The offline pocket assistant',
    texte:
      'An AI assistant able to summarise, translate and answer fits entirely in the phone and works without a connection: questions and documents no longer leave the device. Real trend: since late 2023, compact language models have been running on the chips of recent smartphones.',
    sources: ['Google blog, December 2023: Gemini Nano on Pixel 8 Pro', 'Apple press release, 10 June 2024: Apple Intelligence'],
  },
  'medicament-ia': {
    titre: 'Medicines designed with AI, prescribed every day',
    texte:
      'The first treatments whose target and molecule were proposed by an AI are routinely prescribed; the discovery phase, which used to take years, is counted in months. Real trend: in the 2020s, molecules designed with the help of AI enter clinical trials and AlphaFold predicts the structure of over 200 million proteins.',
    sources: [
      'EMBL-EBI, 28 July 2022: over 200 million structures',
      'Springer Nature, 3 June 2025: phase IIa trial of an AI-designed drug',
    ],
  },
  'numerique-sobre': {
    titre: 'Sustainable digital becomes the norm',
    texte:
      'Phones repairable for ten years, lightweight websites, data centres powered by low-carbon electricity: the environmental footprint becomes a quality criterion as visible as speed. Real trend: since 20 June 2025, the European Union has required smartphone spare parts to remain available for seven years after the end of sales.',
    sources: ['Regulation (EU) 2023/1670, official text on EUR-Lex (in French)'],
  },
};

// Œuvre anglaise : tout vient de l'œuvre française, sauf les mots. Chaque source garde son
// adresse et sa preuve (vérifiées par npm run verifier:sources) et ne change que de titre.
const traduireOeuvre = (oeuvre) => {
  const { titre, texte, sources } = OEUVRES_EN[oeuvre.id];
  return {
    ...oeuvre,
    titre,
    texte,
    domaine: DOMAINES[oeuvre.domaine] ?? oeuvre.domaine,
    sources: oeuvre.sources.map((source, i) => ({ ...source, titre: sources[i] })),
  };
};

// Même ordre, mêmes numéros et mêmes ancres que le musée français : un permalien #oeuvre-id ou
// #salle-n reste valable d'une langue à l'autre, seul le préfixe /en/ change.
export const SALLES_ANGLAISES = SALLES.map((salle) => ({
  ...salle,
  ...SALLES_EN[salle.numero],
  oeuvres: salle.oeuvres.map(traduireOeuvre),
}));

// Exposé pour le test de parité : rien n'est oublié, rien n'est en trop.
export const TRADUCTIONS = { salles: SALLES_EN, oeuvres: OEUVRES_EN };
