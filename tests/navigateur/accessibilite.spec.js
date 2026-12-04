// Test Chromium d'accessibilité (RGAA 4.1 / WCAG 2.2 niveau AA), sur le site construit (dist/).
// axe-core audite chaque page ; les critères qu'il ne sait pas juger seul (lien d'évitement,
// focus visible à chaque tabulation, préférence de mouvement) sont vérifiés à la main.
// Hors ligne : le script Umami est bloqué, il n'affiche rien.
//
// Lancement : npm run build && npm run test:navigateur
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { URL_SITE } from '../../src/partage.js';
import { PAGES, servirDist } from './serveur.js';

const NORMES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const nom = (fichier) => fichier || 'accueil';
let navigateur;

before(async () => {
  navigateur = await chromium.launch();
});

after(async () => {
  await navigateur?.close();
});

async function ouvrir(fichier, options = {}) {
  const contexte = await navigateur.newContext({ locale: 'fr-FR', ...options });
  await servirDist(contexte);
  await contexte.route('https://cloud.umami.is/**', (route) => route.abort());
  const page = await contexte.newPage();
  await page.goto(`${URL_SITE}${fichier}`);
  return { contexte, page };
}

for (const fichier of PAGES) {
  test(`${nom(fichier)} : aucune violation axe (WCAG 2.2 A et AA, bonnes pratiques)`, async () => {
    const { contexte, page } = await ouvrir(fichier);
    const { violations } = await new AxeBuilder({ page }).withTags(NORMES).analyze();
    const resume = violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target).join(', ')}`);
    assert.deepEqual(resume, []);
    await contexte.close();
  });

  test(`${nom(fichier)} : chaque contraste de texte est mesuré, et conforme`, async () => {
    const { contexte, page } = await ouvrir(fichier);
    const { passes, incomplete } = await new AxeBuilder({ page })
      .withRules(['color-contrast'])
      .analyze();
    // axe classe « à vérifier » ce qu'il ne sait pas mesurer (fond masqué par un pseudo-
    // élément, image…). Seuls les caractères sans texte (tirets, flèches décoratives) sont admis.
    const nonMesures = incomplete
      .flatMap((r) => r.nodes)
      .filter((n) => !n.any.every((c) => c.data?.messageKey === 'nonBmp'))
      .map((n) => `${n.target} : ${n.any.map((c) => c.message).join(' ; ')}`);
    assert.deepEqual(nonMesures, []);
    assert.ok(passes.flatMap((r) => r.nodes).length > 5, 'des contrastes ont bien été mesurés');
    await contexte.close();
  });

  test(`${nom(fichier)} : langue, landmarks et lien d'évitement`, async () => {
    const { contexte, page } = await ouvrir(fichier);
    // La version anglaise vit sous /en/ : toute autre page, la 404 comprise, est en français.
    const langue = fichier.startsWith('en/') ? 'en' : 'fr';
    assert.equal(await page.getAttribute('html', 'lang'), langue);
    // Les expressions anglaises sont balisées (RGAA 8.7).
    const nonBalises = await page.evaluate(() => {
      const parcours = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const fautifs = [];
      while (parcours.nextNode()) {
        const texte = parcours.currentNode;
        if (/Do Not Track/.test(texte.data) && texte.parentElement.closest('[lang]').lang !== 'en') {
          fautifs.push(texte.data.trim());
        }
      }
      return fautifs;
    });
    assert.deepEqual(nonBalises, []);

    for (const role of ['banner', 'main', 'contentinfo']) {
      assert.equal(await page.getByRole(role).count(), 1, `un seul landmark ${role}`);
    }

    await page.keyboard.press('Tab');
    const lien = page.locator('.lien-evitement');
    assert.equal(await lien.evaluate((a) => a === document.activeElement), true, 'premier arrêt');
    const evitement = { fr: 'Aller au contenu', en: 'Skip to content' };
    assert.equal(await lien.textContent(), evitement[langue]);
    // Visible et non recouvert (par exemple par la barre de navigation collante).
    const recouvert = await lien.evaluate((a) => {
      const { x, y, width, height } = a.getBoundingClientRect();
      return document.elementFromPoint(x + width / 2, y + height / 2) !== a;
    });
    assert.equal(recouvert, false);
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'contenu');
    await contexte.close();
  });

  test(`${nom(fichier)} : focus visible à chaque tabulation`, async () => {
    const { contexte, page } = await ouvrir(fichier, { reducedMotion: 'reduce' });
    const vus = new Set();
    for (let i = 0; i < 200; i++) {
      await page.keyboard.press('Tab');
      const focus = await page.evaluate(() => {
        const el = document.activeElement;
        const style = getComputedStyle(el);
        return {
          cle: `${el.tagName}#${el.id}.${el.className}:${el.textContent.trim().slice(0, 30)}`,
          contour: style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) >= 2,
          corps: el === document.body,
        };
      });
      if (focus.corps || vus.has(focus.cle)) break; // fin du parcours (retour au début)
      vus.add(focus.cle);
      assert.ok(focus.contour, `contour de focus visible sur ${focus.cle}`);
    }
    assert.ok(vus.size >= 5, `parcours clavier trop court : ${vus.size} arrêts`);
    await contexte.close();
  });
}

test('permalien d’œuvre : fiche ouverte, focus sur la carte, visible sous la barre collante', async () => {
  const { contexte, page } = await ouvrir('#oeuvre-alphago');
  const etat = await page.evaluate(() => {
    const carte = document.getElementById('oeuvre-alphago');
    const nav = document.querySelector('.nav-salles').getBoundingClientRect();
    return {
      ouverte: carte.querySelector('details.fiche').open,
      focus: document.activeElement === carte,
      sousLaBarre: carte.getBoundingClientRect().top >= nav.bottom - 1,
    };
  });
  assert.deepEqual(etat, { ouverte: true, focus: true, sousLaBarre: true });
  await contexte.close();
});

test('fiches détaillées ouvertes : aucune violation axe, contrastes conformes', async () => {
  const { contexte, page } = await ouvrir('');
  await page.evaluate(() => document.querySelectorAll('details.fiche').forEach((d) => (d.open = true)));
  const { violations } = await new AxeBuilder({ page }).withTags(NORMES).analyze();
  assert.deepEqual(violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target).join(', ')}`), []);
  // Un lien de partage par réseau et par œuvre, chacun au nom accessible unique.
  const noms = await page.locator('.fiche__partage a').evaluateAll((as) => as.map((a) => a.textContent));
  assert.equal(new Set(noms).size, noms.length);
  await contexte.close();
});

test('filtre par domaine : au clavier seul, résultat annoncé, rendu conforme', async () => {
  const { contexte, page } = await ouvrir('', { reducedMotion: 'reduce' });
  const choix = page.getByRole('combobox', { name: 'Domaine' });
  assert.equal(await page.getByRole('search', { name: 'Filtrer les œuvres' }).count(), 1);
  // Atteint par tabulation, puis choix au clavier (flèche bas : « Cloud », premier domaine).
  for (let i = 0; i < 40 && !(await choix.evaluate((c) => c === document.activeElement)); i++) {
    await page.keyboard.press('Tab');
  }
  await page.keyboard.press('ArrowDown');
  const statut = page.locator('#filtre').getByRole('status');
  assert.equal(await statut.textContent(), '1 œuvre du domaine Cloud affichée.');
  assert.equal(await page.locator('.carte:visible').count(), 1);
  const { violations } = await new AxeBuilder({ page }).withTags(NORMES).analyze();
  assert.deepEqual(violations.map((v) => v.id), []);
  await contexte.close();
});

test('404 : statut 404, page du musée stylée, liens absolus qui fonctionnent', async () => {
  const contexte = await navigateur.newContext({ locale: 'fr-FR' });
  await servirDist(contexte);
  await contexte.route('https://cloud.umami.is/**', (route) => route.abort());
  const page = await contexte.newPage();
  const reponse = await page.goto(`${URL_SITE}a/b/c/inconnue`);
  assert.equal(reponse.status(), 404);
  assert.equal(await page.locator('h1').textContent(), 'Salle introuvable');
  // Feuille de style chargée malgré la profondeur de l'URL.
  const fond = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  assert.equal(fond, 'rgb(251, 248, 242)');
  assert.equal(await page.locator('#opposition-audience button').count(), 1);
  await page.getByRole('link', { name: 'Salle 4 · La forteresse numérique' }).click();
  await page.waitForURL(`${URL_SITE}#salle-4`);
  assert.equal(await page.locator('#salle-4').count(), 1);
  await contexte.close();
});

test('prefers-reduced-motion : défilement doux et transitions coupés', async () => {
  const mesurer = async (reducedMotion) => {
    const { contexte, page } = await ouvrir('', { reducedMotion });
    const mesure = await page.evaluate(() => ({
      defilement: getComputedStyle(document.documentElement).scrollBehavior,
      transition: getComputedStyle(document.querySelector('.nav-salles a')).transitionDuration,
    }));
    await contexte.close();
    return mesure;
  };
  const normal = await mesurer('no-preference');
  const reduit = await mesurer('reduce');
  assert.equal(normal.defilement, 'smooth');
  assert.notEqual(normal.transition, '0s');
  assert.equal(reduit.defilement, 'auto');
  assert.ok(Number.parseFloat(reduit.transition) < 0.001, `transition : ${reduit.transition}`);
});

test('visite guidée : pastilles d’étape, ambiance de salle, transition seulement sans réduction', async () => {
  const parcourir = async (reducedMotion) => {
    const { contexte, page } = await ouvrir('', { reducedMotion });
    await page.getByRole('button', { name: 'Étape 4 : salle 4, La forteresse numérique' }).click();
    // Seule compte l'animation de script (Web Animations) : sous « reduce », la règle globale
    // réduit déjà toute transition CSS à 0,01 ms.
    const animations = await page
      .locator('.visite__scene')
      .evaluate((s) => s.getAnimations().filter((a) => a.constructor === Animation).length);
    // Mesures une fois la scène arrivée : en plein fondu, l'opacité baisse le contraste et la
    // couleur d'accent n'a pas encore sa valeur finale (même une transition de 0,01 ms).
    await page.locator('.visite__scene').evaluate((s) => Promise.all(s.getAnimations().map((a) => a.finished)));
    const etat = {
      animations,
      courante: await page.locator('[aria-current="step"]').getAttribute('aria-label'),
      titre: await page.locator('.visite__titre').textContent(),
      accent: await page.locator('.visite__scene').evaluate((s) => getComputedStyle(s).borderLeftColor),
    };
    const { violations } = await new AxeBuilder({ page }).include('#visite').withTags(NORMES).analyze();
    etat.violations = violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target).join(', ')}`);
    await contexte.close();
    return etat;
  };
  const normal = await parcourir('no-preference');
  const reduit = await parcourir('reduce');
  assert.equal(normal.animations, 1);
  assert.equal(reduit.animations, 0);
  for (const etat of [normal, reduit]) {
    assert.equal(etat.courante, 'Étape 4 : salle 4, La forteresse numérique');
    assert.match(etat.titre, /WhatsApp/);
    assert.equal(etat.accent, 'rgb(166, 27, 27)', 'couleur de la salle 4');
    assert.deepEqual(etat.violations, []);
  }
});

test('quiz de sortie : au clavier, corrigé sur place, sans requête ni stockage, rendu conforme', async () => {
  const { contexte, page } = await ouvrir('', { reducedMotion: 'reduce' });
  const requetes = [];
  page.on('request', (r) => requetes.push(r.url()));
  // Première question au clavier : focus sur le premier choix, flèche bas = deuxième choix.
  await page.locator('input[name="quiz-0"]').first().focus();
  await page.keyboard.press('ArrowDown');
  await page.getByRole('button', { name: 'Voir mon score' }).press('Enter');
  const statut = page.locator('.quiz__score');
  assert.match(await statut.textContent(), /^Score : 1 sur 7\./);
  assert.equal(await statut.getAttribute('role'), 'status');
  assert.equal(await page.locator('.quiz__correction:visible').count(), 7);
  const { violations } = await new AxeBuilder({ page }).include('#quiz').withTags(NORMES).analyze();
  assert.deepEqual(violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target).join(', ')}`), []);
  // Une correction mène à son œuvre, fiche ouverte.
  await page.getByRole('link', { name: 'Revoir l’œuvre : AlphaGo bat Lee Sedol' }).click();
  await page.waitForFunction(() => document.querySelector('#oeuvre-alphago details').open);
  assert.deepEqual(requetes, [], 'aucune requête déclenchée par le quiz');
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
  assert.equal((await contexte.cookies()).length, 0);
  await contexte.close();
});

test('reflow (WCAG 1.4.10) : aucune page ne défile horizontalement à 320 px de large', async () => {
  for (const fichier of PAGES) {
    const { contexte, page } = await ouvrir(fichier, { viewport: { width: 320, height: 640 } });
    // Fiches ouvertes et quiz corrigé : le contenu le plus large que la page puisse montrer.
    await page.evaluate(() => {
      document.querySelectorAll('details').forEach((d) => (d.open = true));
      document.querySelector('.quiz__formulaire')?.requestSubmit();
    });
    // La barre de navigation des salles défile seule, par conception : elle est exclue.
    const debord = await page.evaluate(() =>
      [...document.querySelectorAll('body *')]
        .filter((e) => !e.closest('.nav-salles') && e.getBoundingClientRect().right > innerWidth + 1)
        .map((e) => e.className || e.tagName),
    );
    assert.deepEqual(debord, [], nom(fichier));
    await contexte.close();
  }
});

test('navigation « vous êtes ici » : la salle lue est marquée aria-current, rendu conforme', async () => {
  const { contexte, page } = await ouvrir('', { reducedMotion: 'reduce' });
  await page.locator('#salle-3 .salle__entete').evaluate((e) => e.scrollIntoView({ block: 'start' }));
  const courant = page.locator('#nav-salles a[aria-current="location"]');
  await courant.waitFor();
  assert.equal(await courant.count(), 1);
  assert.equal(await courant.getAttribute('href'), '#salle-3');
  const { violations } = await new AxeBuilder({ page }).include('#nav-salles').withTags(NORMES).analyze();
  assert.deepEqual(violations.map((v) => v.id), []);
  await contexte.close();
});

// Chromium sans voix installée (CI) : la lecture doit prévenir sans rien lire. Avec une voix
// locale simulée, elle lit et bascule. Dans les deux cas, aucune requête ne quitte la page.
test('lecture audio des cartels : bouton bascule nommé, voix locale seulement, rien envoyé', async () => {
  for (const voixInstallees of [[], [{ lang: 'fr-FR', localService: true, name: 'locale' }]]) {
    const { contexte, page } = await ouvrir('');
    await page.evaluate((voix) => {
      globalThis.__dits = [];
      speechSynthesis.getVoices = () => voix;
      speechSynthesis.speak = (enonce) => globalThis.__dits.push(enonce.text);
      // Un vrai énoncé n'accepte qu'une vraie SpeechSynthesisVoice : on simule les deux.
      globalThis.SpeechSynthesisUtterance = class {
        constructor(texte) {
          this.text = texte;
        }
      };
    }, voixInstallees);
    const requetes = [];
    page.on('request', (r) => requetes.push(r.url()));
    const bouton = page.getByRole('button', { name: /^Écouter le cartel : Salle 2/ });
    assert.equal(await bouton.getAttribute('aria-pressed'), 'false');
    await bouton.click();
    const dits = await page.evaluate(() => globalThis.__dits);
    if (voixInstallees.length) {
      assert.match(dits[0], /^Salle 2 · L’éveil des machines\./);
      assert.equal(await bouton.getAttribute('aria-pressed'), 'true');
      await page.keyboard.press('Escape');
      assert.equal(await bouton.getAttribute('aria-pressed'), 'false');
    } else {
      assert.deepEqual(dits, []);
      assert.match(await page.locator('#salle-2 .lecture__etat').textContent(), /Aucune voix française/);
    }
    assert.deepEqual(requetes, []);
    const { violations } = await new AxeBuilder({ page }).include('#salle-2').withTags(NORMES).analyze();
    assert.deepEqual(violations.map((v) => v.id), []);
    await contexte.close();
  }
});

// Le sélecteur de langue est un lien : au clavier, il mène à la même œuvre dans l'autre langue,
// fiche ouverte et focalisée, dans une page qui déclare sa langue.
test('sélecteur de langue : même œuvre dans l’autre langue, au clavier, sans rien mémoriser', async () => {
  const { contexte, page } = await ouvrir('#oeuvre-passkeys');
  const lien = page.getByRole('link', { name: 'English' });
  assert.equal(await lien.getAttribute('hreflang'), 'en');
  await lien.focus();
  await page.keyboard.press('Enter');
  await page.waitForURL(`${URL_SITE}en/#oeuvre-passkeys`);
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.equal(await page.locator('#oeuvre-passkeys details').getAttribute('open'), '');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'oeuvre-passkeys');
  assert.match(await page.locator('#oeuvre-passkeys h3').textContent(), /^Passkeys, towards the end/);
  // Retour en français par le lien symétrique, toujours sur la même œuvre.
  await page.getByRole('link', { name: 'Français' }).click();
  await page.waitForURL(`${URL_SITE}#oeuvre-passkeys`);
  assert.equal(await page.getAttribute('html', 'lang'), 'fr');
  assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]), [0, 0, '']);
  await contexte.close();
});
