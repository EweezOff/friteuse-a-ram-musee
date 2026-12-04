import { describe, it, expect } from 'vitest';
import { SALLES, toutesLesOeuvres } from './catalogue.js';
import { SALLES_ANGLAISES, TRADUCTIONS } from './catalogue-en.js';

const fr = toutesLesOeuvres(SALLES);
const en = toutesLesOeuvres(SALLES_ANGLAISES);

describe('catalogue anglais', () => {
  it('traduit chaque salle et chaque œuvre, sans traduction orpheline', () => {
    expect(Object.keys(TRADUCTIONS.salles).map(Number)).toEqual(SALLES.map((s) => s.numero));
    expect(Object.keys(TRADUCTIONS.oeuvres).sort()).toEqual(fr.map((o) => o.id).sort());
    for (const o of fr) expect(TRADUCTIONS.oeuvres[o.id].sources, o.id).toHaveLength(o.sources.length);
  });

  it('montre les mêmes œuvres, dans le même ordre, avec les mêmes faits et les mêmes sources', () => {
    expect(en.map((o) => o.id)).toEqual(fr.map((o) => o.id));
    en.forEach((o, i) => {
      const { annee, phare, fiction, sources } = fr[i];
      expect({ annee: o.annee, phare: o.phare, fiction: o.fiction }).toEqual({ annee, phare, fiction });
      expect(o.sources.map((s) => [s.url, s.preuve])).toEqual(sources.map((s) => [s.url, s.preuve]));
      expect(o.texte).not.toBe(fr[i].texte);
    });
  });

  it('cite l’année de chaque fait réel et ancre chaque fiction dans une tendance réelle', () => {
    for (const o of en) {
      if (o.fiction) expect(o.texte, o.id).toContain('Real trend:');
      else expect(o.texte, o.id).toContain(String(o.annee));
    }
  });

  it('traduit les domaines et garde ceux qui se disent pareil en anglais', () => {
    expect([...new Set(en.map((o) => o.domaine))].sort()).toEqual([
      'AI',
      'Cloud',
      'Digital',
      'Mobile',
      'Open source',
      'Privacy',
      'Science',
      'Security',
    ]);
  });

  it('écrit en anglais, sans espace insécable de la typographie française', () => {
    for (const texte of [...SALLES_ANGLAISES.flatMap((s) => [s.titre, s.cartel]), ...en.map((o) => o.texte)]) {
      expect(texte).not.toMatch(/ [:;?!]/);
    }
  });
});
