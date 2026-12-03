import { describe, it, expect } from 'vitest';
import { minifierHtml } from './minifier-html.js';

describe('minifierHtml', () => {
  it('retire indentation et commentaires', () => {
    const html = '<!doctype html>\n<html>\n  <!-- note\n sur deux lignes -->\n  <body>\n    <p>A</p>\n  </body>\n</html>\n';
    expect(minifierHtml(html)).toBe('<!doctype html>\n<html>\n<body>\n<p>A</p>\n</body>\n</html>\n');
  });

  it('garde le sens du texte : un saut de ligne vaut une espace', () => {
    expect(minifierHtml('<p>un\n      deux  trois</p>')).toBe('<p>un\ndeux  trois</p>\n');
  });

  it('ne touche jamais aux valeurs d’attributs', () => {
    const html = `<meta content="a\n   b" />\n  <a title='x  \n y'>z</a>`;
    expect(minifierHtml(html)).toBe(`<meta content="a\n   b" />\n<a title='x  \n y'>z</a>\n`);
  });

  it('les apostrophes du texte n’ouvrent pas de faux attribut', () => {
    const html = "<p>l'IA\n   et l'humain</p>\n   <a title=\"l'œuvre\n  x\">y</a>";
    expect(minifierHtml(html)).toBe("<p>l'IA\net l'humain</p>\n<a title=\"l'œuvre\n  x\">y</a>\n");
  });

  it('refuse les éléments sensibles aux blancs ou à du code en ligne', () => {
    for (const html of ['<pre>a\n  b</pre>', '<textarea></textarea>', '<style>p{}</style>', '<script>alert(1)</script>']) {
      expect(() => minifierHtml(html)).toThrow(/sensible/);
    }
    expect(() => minifierHtml('<script defer src="x.js"></script>')).not.toThrow();
  });
});
