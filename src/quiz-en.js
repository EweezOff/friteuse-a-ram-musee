// Exit quiz in English: same questions, same right answers, translated words only. Each
// `preuve` is checked against the English exhibit text (quiz-en.test.js).
import { QUESTIONS } from './quiz.js';

const TRADUCTIONS = {
  iphone: {
    question: 'In which year does Steve Jobs unveil the first iPhone?',
    choix: ['2004', '2007', '2010'],
    preuve: '9 January 2007',
  },
  alexnet: {
    question: 'On what hardware was the AlexNet network trained in 2012?',
    choix: ['Two graphics cards', 'A national supercomputer', 'A mobile phone'],
    preuve: 'two graphics cards',
  },
  alphago: {
    question: 'At which game does AlphaGo beat Lee Sedol in March 2016?',
    choix: ['Chess', 'Poker', 'Go'],
    preuve: 'go players',
  },
  'nobel-alphafold': {
    question: 'Which 2024 Nobel Prize rewards protein structure prediction?',
    choix: ['Physics', 'Medicine', 'Chemistry'],
    preuve: 'Nobel Prize in Chemistry',
  },
  'lets-encrypt': {
    question: 'What has Let’s Encrypt issued for free since 2015?',
    choix: ['Domain names', 'HTTPS certificates', 'Passwords'],
    preuve: 'Free certificates',
  },
  rgpd: {
    question: 'Since when has the GDPR applied across the European Union?',
    choix: ['25 May 2018', '1 January 2016', '14 July 2020'],
    preuve: '25 May 2018',
  },
  'ia-de-poche': {
    question: 'Which of these exhibits is a fictional projection?',
    choix: ['ChatGPT (2022)', 'Passkeys (2022)', 'The offline pocket assistant (2032)'],
    preuve: 'Real trend',
  },
};

export const QUESTIONS_EN = QUESTIONS.map((q) => ({ ...q, ...TRADUCTIONS[q.oeuvre] }));
