// Garde-fous du défi « Conforme by design » : les pages et la documentation doivent dire
// exactement ce que fait le code. Une contradiction fait échouer la CI.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { CLE_OPPOSITION } from './audience.js';
import { URL_SITE } from './partage.js';
import { ID_SITE_UMAMI } from './reseau.js';
import { SALLES, toutesLesOeuvres } from './catalogue.js';

const lire = (fichier) => readFileSync(new URL(`../${fichier}`, import.meta.url), 'utf8');
const PAGES = [
  'index.html',
  'mentions-legales.html',
  'confidentialite.html',
  '404.html',
  'a-propos.html',
  'en/index.html',
  'en/legal-notice.html',
  'en/privacy.html',
  'en/about.html',
];
// Liens du pied de page vers les pages légales de la même langue. La 404 peut être servie à
// n'importe quelle profondeur : ses liens internes sont absolus.
const liensLegaux = (fichier) => {
  if (fichier.startsWith('en/')) return ['./about.html', './legal-notice.html', './privacy.html'];
  const racine = fichier === '404.html' ? new URL(URL_SITE).pathname : './';
  return [`${racine}a-propos.html`, `${racine}mentions-legales.html`, `${racine}confidentialite.html`];
};
const ID_SITE = ID_SITE_UMAMI;
const STATS = 'https://cloud.umami.is/share/gMPPSMbhRuIJoFBV';
const politique = lire('confidentialite.html');
const mentions = lire('mentions-legales.html');
const analyse = lire('docs/mesure-audience.md');

describe.each(PAGES)('%s', (fichier) => {
  const html = lire(fichier);

  it('charge Umami avec la configuration annoncée', () => {
    const balise = html.match(/<script[^>]*cloud\.umami\.is[^>]*>/s)[0];
    expect(balise).toContain(`data-website-id="${ID_SITE}"`);
    expect(balise).toContain('data-do-not-track="true"');
    expect(balise).toContain(`data-domains="${new URL(URL_SITE).hostname}"`);
    expect(balise).toContain('data-exclude-search="true"');
    expect(balise).toContain('data-exclude-hash="true"');
  });

  it('ne charge aucune autre ressource tierce (script, style, image, iframe)', () => {
    const sources = [...html.matchAll(/<(?:script|img|iframe)[^>]*\ssrc="([^"]+)"/g)].map(
      (m) => m[1],
    );
    // <link rel="alternate"> ne fait que désigner l'autre langue : le navigateur ne le charge pas.
    const feuilles = [...html.matchAll(/<link[^>]*>/g)]
      .map((m) => m[0])
      .filter((balise) => !balise.includes('rel="alternate"'))
      .map((balise) => /\shref="([^"]+)"/.exec(balise)[1]);
    const externes = [...sources, ...feuilles].filter((u) => /^(https?:)?\/\//.test(u));
    expect(externes).toEqual(['https://cloud.umami.is/script.js']);
    expect(html).not.toMatch(/<iframe/);
  });

  it('donne accès aux statistiques, à l’opposition, à la page « à propos » et aux pages légales', () => {
    expect(html).toContain(STATS);
    expect(html).toContain('id="opposition-audience"');
    for (const lien of liensLegaux(fichier)) expect(html).toContain(`href="${lien}"`);
    expect(html).toContain('<meta name="referrer" content="no-referrer" />');
  });
});

// Chaque page existe dans les deux langues : [français, anglais], chemins depuis la racine du site.
const PAIRES = [
  ['', 'en/'],
  ['mentions-legales.html', 'en/legal-notice.html'],
  ['confidentialite.html', 'en/privacy.html'],
  ['a-propos.html', 'en/about.html'],
];
const fichierDe = (chemin) => (chemin === '' || chemin.endsWith('/') ? `${chemin}index.html` : chemin);

describe.each(PAIRES)('versions française et anglaise de « %s »', (francais, anglais) => {
  const fr = lire(fichierDe(francais));
  const en = lire(fichierDe(anglais));
  const alternatives = (html) =>
    [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)" \/>/g)].map((m) => [m[1], m[2]]);

  it('déclarent leur langue sur <html>', () => {
    expect(fr).toMatch(/^<!doctype html>\s*<html lang="fr">/);
    expect(en).toMatch(/^<!doctype html>\s*<html lang="en">/);
  });

  it('s’annoncent l’une l’autre par hreflang, le français servant par défaut', () => {
    const attendu = [
      ['fr', `${URL_SITE}${francais}`],
      ['en', `${URL_SITE}${anglais}`],
      ['x-default', `${URL_SITE}${francais}`],
    ];
    expect(alternatives(fr)).toEqual(attendu);
    expect(alternatives(en)).toEqual(attendu);
  });

  it('proposent un sélecteur de langue : un lien étiqueté dans la langue de sa cible', () => {
    const versAnglais = new URL(anglais, URL_SITE).pathname.slice(new URL(URL_SITE).pathname.length);
    expect(fr).toContain('<nav class="langue" aria-label="Langue">');
    expect(fr).toContain(`<a href="./${versAnglais}" hreflang="en" lang="en">English</a>`);
    expect(en).toContain('<nav class="langue" aria-label="Language">');
    expect(en).toContain(`<a href="../${francais}" hreflang="fr" lang="fr">Français</a>`);
  });
});

describe('aperçu de partage (Open Graph)', () => {
  const accueil = lire('index.html');
  const meta = (propriete) =>
    accueil.match(new RegExp(`<meta\\s+property="${propriete}"\\s+content="([^"]+)"`))?.[1];

  it('décrit le musée, à son adresse publique', () => {
    expect(meta('og:url')).toBe(URL_SITE);
    expect(meta('og:type')).toBe('website');
    expect(meta('og:locale')).toBe('fr_FR');
    expect(meta('og:title')).toContain('Musée des réussites du numérique et de l');
    expect(meta('og:description').length).toBeLessThanOrEqual(200);
    expect(meta('og:image:alt')).toBeTruthy();
    expect(accueil).toContain('<meta name="twitter:card" content="summary_large_image" />');
  });

  it('utilise une image hébergée par le site, aux dimensions annoncées', () => {
    const image = meta('og:image');
    expect(image.startsWith(URL_SITE)).toBe(true);
    const png = readFileSync(new URL(`../public/${image.slice(URL_SITE.length)}`, import.meta.url));
    // En-tête PNG : largeur et hauteur aux octets 16 et 20 (big-endian).
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([
      Number(meta('og:image:width')),
      Number(meta('og:image:height')),
    ]);
    expect(png.length).toBeLessThan(50_000);
  });

  it('ne laisse pas l’image de partage alourdir l’image Docker', () => {
    expect(lire('.dockerignore')).toMatch(/^dist\/og-image\.png$/m);
  });
});

describe('anonymat et conservation des courriels (décision de l’éditeur)', () => {
  const registre = lire('docs/registre-traitements.md');
  const dossier = lire('docs/dossier/dossier-conformite.html');

  it('n’affirme nulle part une identité cachée, puisque le contact est nominatif', () => {
    for (const texte of [mentions, politique, registre, dossier]) {
      expect(texte).not.toMatch(/identité[^.]{0,40}n['’]est pas publiée|identité non publiée/i);
    }
    expect(registre).toContain('nominative');
    expect(dossier).toContain('nominative');
    expect(mentions).toContain('sous réserve d\'avoir communiqué leurs');
  });

  it('annonce partout la même conservation : au plus un an après la réponse', () => {
    expect(politique).toMatch(/supprimés au plus tard un an après notre\s+réponse/);
    expect(registre).toContain('suppression au plus tard un an après la réponse');
    expect(dossier).toContain('jusqu\'à un an après la réponse');
  });
});

describe('page 404', () => {
  const page = lire('404.html');

  it('renvoie vers chaque salle du musée, sous son vrai titre', () => {
    const liens = [...page.matchAll(/<a href="([^"]+#salle-\d)">([^<]+)<\/a>/g)];
    expect(liens.map(([, href, texte]) => [href, texte])).toEqual(
      SALLES.map((s) => [`${new URL(URL_SITE).pathname}#salle-${s.numero}`, `Salle ${s.numero} · ${s.titre}`]),
    );
  });

  it('n’est pas indexée et n’a aucun lien relatif qui casserait en profondeur', () => {
    expect(page).toContain('<meta name="robots" content="noindex" />');
    const relatifs = [...page.matchAll(/\shref="([^"]+)"/g)]
      .map((m) => m[1])
      .filter((u) => !/^(https:\/\/|\/|#)/.test(u));
    expect(relatifs).toEqual([]);
  });
});

describe('politique de confidentialité', () => {
  it('nomme les deux domaines Umami réellement contactés', () => {
    expect(politique).toContain('cloud.umami.is');
    expect(politique).toContain('gateway.umami.is');
  });

  it('cite la clé de stockage réellement écrite par le bouton d’opposition', () => {
    expect(politique).toContain(`<code>${CLE_OPPOSITION}</code>`);
  });

  it('identifie le sous-traitant, l’hébergeur et la durée de conservation', () => {
    expect(politique).toContain('Umami Software, Inc., 28 Geary St, Suite 650 #243');
    expect(politique).toContain('GitHub, Inc.');
    expect(politique).toMatch(/<dd>6 mois\.<\/dd>/);
    expect(politique).toContain(STATS);
  });

  it('n’affirme pas l’absence de traceur alors qu’une mesure d’audience existe', () => {
    for (const texte of [politique, mentions, lire('index.html'), lire('README.md')]) {
      expect(texte).not.toMatch(/aucun traceur|aucune ressource tierce/i);
    }
  });
});

describe('mentions légales', () => {
  it('cite l’article en vigueur de la LCEN, pas l’ancienne numérotation', () => {
    expect(mentions).toContain('article 1-1, II');
    expect(mentions).not.toMatch(/article 6, III/);
  });

  it('donne l’adresse complète de l’hébergeur et le nom de l’équipe', () => {
    expect(mentions).toContain('88 Colin P. Kelly Jr. Street');
    expect(mentions).toContain('San Francisco, CA 94107');
    expect(mentions).toContain('« Friteuse à RAM »');
    expect(mentions).toContain(URL_SITE);
  });
});

describe('analyse docs/mesure-audience.md', () => {
  it('reste alignée sur le site (identifiant, conservation, opposition)', () => {
    expect(analyse).toContain(ID_SITE);
    expect(analyse).toContain('6 mois');
    expect(analyse).toContain(CLE_OPPOSITION);
    expect(analyse).toContain(STATS);
  });
});

describe('origine des catégories affichées dans les statistiques', () => {
  it('explique que le pays vient de l’adresse IP, dans la politique comme dans l’analyse', () => {
    expect(politique).toMatch(/Umami en déduit le pays/);
    expect(analyse).toMatch(/dont il déduit le pays/);
  });
});

describe('description de l’envoi (constatée par tests/navigateur/reseau.spec.js)', () => {
  it('parle de l’adresse complète de la page, pas du seul chemin', () => {
    expect(politique).toContain('adresse complète de la page (sans paramètres ni ancre)');
    expect(analyse).toContain('adresse complète de la page (sans paramètres ni ancre)');
  });
});

describe('registre docs/registre-traitements.md', () => {
  const registre = lire('docs/registre-traitements.md');

  it('reprend les faits annoncés par la politique de confidentialité', () => {
    for (const fait of ['6 mois', STATS, CLE_OPPOSITION, 'Umami Software, Inc., 28 Geary St, Suite 650 #243']) {
      expect(registre).toContain(fait);
      expect(politique).toContain(fait);
    }
    expect(registre).toContain('88 Colin P. Kelly Jr. Street');
    expect(mentions).toContain('88 Colin P. Kelly Jr. Street');
  });

  it('décrit la lecture audio comme le fait le code : voix installées seulement, rien envoyé', () => {
    const code = lire('src/lecture.js');
    expect(code).toContain('v.localService');
    expect(registre).toContain('`localService`');
    expect(politique).toContain('une voix installée sur votre appareil');
    expect(lire('en/privacy.html')).toContain('a voice installed on your device');
  });

  it('déclare le traitement des issues, que la politique annonce aussi', () => {
    expect(registre).toContain('Réponse aux demandes');
    expect(politique).toContain('pseudonyme GitHub');
  });
});

describe('dossier PDF (source docs/dossier/dossier-conformite.html)', () => {
  const dossier = lire('docs/dossier/dossier-conformite.html');

  it('cite le site, les statistiques et la configuration réelle', () => {
    for (const fait of [URL_SITE, STATS, ID_SITE_UMAMI, CLE_OPPOSITION, 'gateway.umami.is', '6 mois']) {
      expect(dossier).toContain(fait);
    }
  });

  it('reprend le sous-traitant, l’hébergeur et l’article LCEN des pages légales', () => {
    expect(dossier).toContain('Umami Software, Inc., 28 Geary St, Suite 650 #243');
    expect(dossier).toContain('88 Colin P. Kelly Jr. Street');
    expect(dossier).toContain('article 1-1, II');
  });

  it('décrit les liens de partage effectivement générés', () => {
    expect(dossier).toContain('https://bsky.app/intent/compose?text=');
    expect(dossier).toContain('https://www.linkedin.com/sharing/share-offsite/?url=');
  });

  it('ne fige pas un nombre de tests qui deviendrait faux', () => {
    expect(dossier).not.toMatch(/\d+ tests unitaires/);
  });
});

describe('quiz de sortie : rien de collecté, et les documents le disent', () => {
  const quiz = lire('src/quiz-ui.js') + lire('src/quiz.js');
  it('n’écrit ni cookie ni stockage, et n’envoie rien', () => {
    expect(quiz).not.toMatch(/localStorage|sessionStorage|document\.cookie|fetch\(|sendBeacon|XMLHttpRequest|indexedDB/);
  });

  it('est décrit dans la politique, le registre et le dossier PDF', () => {
    expect(politique).toContain('Le <strong>quiz de sortie</strong> est corrigé dans votre navigateur');
    expect(lire('docs/registre-traitements.md')).toContain('**Quiz de sortie**');
    expect(lire('docs/dossier/dossier-conformite.html')).toContain('quiz de sortie est corrigé dans le navigateur');
    expect(politique).not.toContain('aucun formulaire.');
  });
});

describe('contact RGPD de l’éditeur', () => {
  const CONTACT = 'ewenn.besnier@viacesi.fr';
  const LIEN = `<a href="mailto:${CONTACT}">${CONTACT}</a>`;
  const registre = lire('docs/registre-traitements.md');
  const dossier = lire('docs/dossier/dossier-conformite.html');

  it('est cliquable dans les mentions légales et la politique (rubrique responsable et droits)', () => {
    expect(mentions).toContain(LIEN);
    expect(politique.split(LIEN)).toHaveLength(3);
  });

  it('figure au registre et dans le dossier PDF', () => {
    expect(registre).toContain(CONTACT);
    expect(dossier).toContain(LIEN);
  });

  it('annonce partout la même durée de conservation et le même délai de réponse', () => {
    expect(politique).toContain('supprimés au plus tard un an après notre réponse');
    expect(registre).toContain('suppression au plus tard un an après la réponse');
    for (const texte of [politique, registre, dossier]) expect(texte).toContain('12, 3');
  });

  it('nomme le même hébergeur de messagerie dans la politique et le registre', () => {
    expect(politique).toContain('hébergée chez Microsoft');
    expect(registre).toContain('viacesi-fr.mail.protection.outlook.com');
  });
});

describe('anonymat LCEN (art. 1-1, II) : énoncé sans être revendiqué', () => {
  const dossier = lire('docs/dossier/dossier-conformite.html');

  it('les mentions posent la condition légale sans affirmer qu’elle est remplie', () => {
    expect(mentions).toContain('sous réserve d\'avoir communiqué leurs');
    expect(mentions).not.toMatch(/qui ont communiqué/);
    expect(mentions).not.toMatch(/identité n'est pas publiée/);
  });

  it('le dossier explique honnêtement la condition et le choix d’un projet étudiant', () => {
    expect(dossier).toContain('nous ne pouvons pas affirmer que GitHub détient');
    expect(dossier).toContain('choix assumé');
    expect(dossier).toContain('projet étudiant');
  });
});

describe('pages « à propos »', () => {
  const oeuvres = toutesLesOeuvres(SALLES);
  const sources = oeuvres.flatMap((o) => o.sources).length;
  const fictions = oeuvres.filter((o) => o.fiction).length;

  it('donnent les chiffres du catalogue, en français comme en anglais', () => {
    const fr = lire('a-propos.html');
    const en = lire('en/about.html');
    expect(fr).toContain(`${SALLES.length} salles et ${oeuvres.length} œuvres`);
    expect(fr).toContain(`dont ${fictions} fictions`);
    expect(fr).toContain(`${sources} sources primaires`);
    expect(en).toContain(`${SALLES.length} rooms and ${oeuvres.length} exhibits`);
    expect(en).toContain(`including ${fictions} labelled fictions`);
    expect(en).toContain(`${sources} primary sources`);
  });
});
