import { describe, it, expect } from 'vitest';
import { SALLES, toutesLesOeuvres } from './catalogue.js';
import { retirerBalises, retirerBloc, texteDePage, verifierSource, verifierToutes } from './sources.js';

const page = (corps, statut = 200) => ({ ok: statut < 400, status: statut, text: async () => corps });

describe('retirerBloc', () => {
  it('retire chaque bloc, quelle que soit la casse de la balise', () => {
    expect(retirerBloc('a<script>x</script>b<SCRIPT src="y"></SCRIPT>c', 'script')).toBe('a b c');
  });

  it('retire tout le reste de la page après un bloc jamais refermé', () => {
    expect(retirerBloc('début<style>p{}', 'style')).toBe('début ');
  });

  it('reste linéaire sur une page géante sans balise fermante', () => {
    const page = `${'<script>'.repeat(20_000)}fin`;
    expect(retirerBloc(page, 'script')).toBe(' ');
  });
});

describe('retirerBalises', () => {
  it('remplace chaque balise par une espace et garde un « < » jamais refermé', () => {
    expect(retirerBalises('<p>a<b>b</b></p> 1 < 2')).toBe(' a b   1 < 2');
  });

  it('reste linéaire sur une page géante de « < » ouvrants', () => {
    const page = '<'.repeat(50_000);
    expect(retirerBalises(page)).toBe(page);
  });
});

describe('texteDePage', () => {
  it('ne garde que le texte lisible, entités décodées et espaces réduits', () => {
    const html =
      '<head><style>p{}</style><script>var x="preuve";</script></head>' +
      '<p>Let&rsquo;s&nbsp;Encrypt &amp; co&#46; &#x41;B <b>gras</b> &inconnue;</p>';
    expect(texteDePage(html)).toBe('Let’s Encrypt & co. AB gras &inconnue;');
  });
});

describe('verifierSource', () => {
  const source = { url: 'https://x.test/a', preuve: 'Officially Live' };

  it('valide une page qui répond et contient la preuve, sans tenir compte de la casse', async () => {
    const r = await verifierSource(source, async () => page('<h1>GitHub is officially live</h1>'));
    expect(r).toEqual({ url: 'https://x.test/a', ok: true, raison: 'preuve trouvée' });
  });

  it('refuse une page sans la preuve, en erreur ou injoignable', async () => {
    expect((await verifierSource(source, async () => page('<p>autre</p>'))).raison).toBe(
      'preuve absente : « Officially Live »',
    );
    expect(await verifierSource(source, async () => page('', 404))).toMatchObject({ ok: false, raison: 'statut 404' });
    const panne = async () => {
      throw new Error('délai dépassé');
    };
    expect((await verifierSource(source, panne)).raison).toBe('injoignable : délai dépassé');
  });

  it('signale à relire une réponse différée (202) sans contourner la file du site', async () => {
    const r = await verifierSource(source, async () => page('', 202));
    expect(r).toEqual({
      url: 'https://x.test/a',
      ok: true,
      aRevoir: true,
      raison: 'réponse différée (202) : preuve à relire à la main',
    });
  });

  it('ne contrôle que l’accès pour une source sans preuve (PDF)', async () => {
    const r = await verifierSource({ url: 'https://x.test/a.pdf', preuve: null }, async () => page('%PDF'));
    expect(r).toMatchObject({ ok: true, raison: 'répond (preuve lue à la main)' });
  });
});

describe('verifierToutes', () => {
  it('vérifie chaque source de chaque œuvre, dans l’ordre, une à la fois', async () => {
    const appels = [];
    const oeuvres = [
      { id: 'a', sources: [{ url: 'u1', preuve: 'x' }, { url: 'u2', preuve: 'y' }] },
      { id: 'b', sources: [{ url: 'u3', preuve: 'z' }] },
    ];
    const r = await verifierToutes(oeuvres, async (url) => {
      appels.push(url);
      return page('x y');
    });
    expect(appels).toEqual(['u1', 'u2', 'u3']);
    expect(r.map((x) => [x.oeuvre, x.ok])).toEqual([
      ['a', true],
      ['a', true],
      ['b', false],
    ]);
  });
});

describe('sources du catalogue', () => {
  it('chaque œuvre cite au moins une source HTTPS, titrée, avec une preuve (sauf PDF)', () => {
    for (const o of toutesLesOeuvres(SALLES)) {
      expect(o.sources.length, o.id).toBeGreaterThan(0);
      for (const s of o.sources) {
        expect(new URL(s.url).protocol, s.url).toBe('https:');
        expect(s.titre.length).toBeGreaterThan(10);
        if (s.preuve === null) expect(s.url).toMatch(/\.pdf$/);
        else expect(s.preuve.length).toBeGreaterThan(3);
      }
    }
  });
});
