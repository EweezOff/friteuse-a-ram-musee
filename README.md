# Musée des réussites du numérique et de l'IA (2006-2046)

Projet de la **Nuit de l'Info 2026** (sujet : « le musée des réussites de l'Humanité,
2006-2046 »). Cinq salles retracent quarante ans de numérique :

| Salle | Thème | Œuvre phare (visite guidée) |
| ----- | ----- | --------------------------- |
| 1 | Le monde dans la poche | iPhone (2007) |
| 2 | L'éveil des machines | AlphaGo bat Lee Sedol (2016) |
| 3 | La science accélérée | AlphaFold 2 (2020) |
| 4 | La forteresse numérique | WhatsApp chiffré de bout en bout (2016) |
| 5 | Aile 2046 | projections **fictives**, badge « fiction » |

Chaque salle a son identité visuelle (couleur, emblème SVG dessiné à la main, cartel
d'entrée), la visite guidée montre sa progression et la visite se termine par un quiz de
sortie corrigé dans le navigateur, sans rien enregistrer.

Les textes des salles 1 à 4 décrivent des faits vérifiés, chacun avec ses sources primaires
en lien dans la fiche de l'œuvre. `npm run verifier:sources` (hors CI, il dépend du réseau)
contrôle que chaque URL répond et contient l'extrait qui étaye le cartel ; un PDF ou une page
mise en file d'attente (EUR-Lex répond parfois 202) est signalé « à relire à la main ». L'aile 2046 expose quatre
projections 2030-2046 (sécurité, IA, science, sobriété) : chaque texte se termine par la
« tendance réelle », vérifiée, dont il prolonge la courbe.

Site statique : **Vite 5** + **JavaScript vanilla**, testé avec **Vitest 2.1**.

## Démarrage

Prérequis : Node.js 20 ou plus récent.

```bash
npm ci
```

```bash
npm run dev
```

| Script             | Rôle                                                   |
| ------------------ | ------------------------------------------------------ |
| `npm run dev`      | serveur de développement Vite                          |
| `npm run build`    | build de production dans `dist/`                       |
| `npm run preview`  | sert le contenu de `dist/` en local                    |
| `npm test`         | lance les tests une fois (`vitest run`)                |
| `npm run coverage` | tests + couverture (texte et `coverage/lcov.info`)     |
| `npm run test:navigateur` | après `npm run build` : tests Chromium (réseau, accessibilité, performance) |
| `npm run verifier:sources` | en ligne : chaque source citée répond et dit ce qu'affirme le cartel |

## En ligne

- Site : https://eweezoff.github.io/friteuse-a-ram-musee/ (workflow `pages.yml`), en anglais
  sous `/en/` ; l'équipe, les défis et les choix techniques sur la page « à propos »
  (`a-propos.html`, `en/about.html`)
- Image : `ghcr.io/eweezoff/friteuse-a-ram-musee:latest` (workflow `docker.yml`)
- Rendus : `docs/rendus/` (présentation pour le dépôt national, neuf captures du site dans
  `docs/rendus/captures/`, brouillon du mail dRAMe) et `docs/dossier-conformite.pdf`

Le build Vite utilise `base: './'` (chemins relatifs) : le même `dist/` fonctionne sous le
sous-chemin de GitHub Pages et à la racine du conteneur.

## Docker

L'image part de `scratch` et ne contient que deux choses : un binaire busybox statique réduit
au seul applet `httpd`, et le site. Aucune image de base à télécharger, aucun `npm` dans le
Dockerfile : on copie `dist/` déjà construit, donc le build fonctionne sans réseau.

```bash
npm run build
```

```bash
docker build --network=none -t friteuse-musee .
```

```bash
docker run --rm --read-only --cap-drop ALL -p 8080:8080 friteuse-musee
```

Mesures du 4 décembre 2026 (détail et méthode dans `docs/rendus/mail-defi-drame.md`) :
`docker history` affiche **~275 Ko** (94,2 Ko de serveur + 168 Ko de site en deux langues +
12,3 Ko pour la 404, espace disque arrondi aux blocs) ; **80 Kio compressées** ; moins de 1 Mio de RAM
au repos. Les pages HTML sont minifiées sans perte au build (`src/minifier-html.js` :
indentation et commentaires retirés, valeurs d'attributs intactes), soit −12 % sur le HTML.
Variante plus légère avec notre propre serveur : tag `:drame`, voir `docs/rendus/mail-defi-drame.md`. Toute adresse inconnue reçoit la page 404 du musée (`docker/racine/httpd.conf`),
et le lien `/www/friteuse-a-ram-musee` fait marcher ses chemins absolus dans le conteneur.
`npm run test:docker` (exécuté en CI avant publication) attaque un vrai conteneur :
utilisateur, lecture seule, traversée de chemin, 2 000 chemins aléatoires, 404, navigateur. Le serveur tourne en utilisateur `nobody` (65534) sur le
port 8080, sans shell dans l'image. L'image de partage `og-image.png` est exclue du
contexte Docker (`.dockerignore`).

### Le serveur `docker/busybox-httpd`

Ce binaire est **versionné** et produit par `scripts/build-busybox-httpd.sh` (Docker et
réseau requis) :

```bash
sh scripts/build-busybox-httpd.sh
```

- busybox 1.38.0, archive vérifiée par SHA-256, compilée dans Alpine 3.24.4 (musl)
  épinglée par digest, en statique (*static-pie* : l'ASLR est conservée) ;
- configuration `allnoconfig` + `STATIC` + `HTTPD` uniquement (voir
  `docker/busybox-httpd.config`) ; le shell `ash`, activé par défaut, est forcé à « aucun »
  et un garde-fou fait échouer le build s'il revient ;
- **reproductible** : date de build fixe, deux exécutions donnent le même SHA-256
  (`docker/busybox-httpd.sha256`), vérifié par la CI avant chaque publication.

Pour monter de version : changer `BUSYBOX_VERSION` et `BUSYBOX_SHA256` dans le script,
relancer, committer les trois fichiers de `docker/`. Pas de `HEALTHCHECK` (il faudrait
embarquer `wget`) : la sonde HTTP est à faire côté orchestrateur.

## Structure

```
index.html              page du musée (en-tête, navigation, visite, salles)
a-propos.html           le projet : chiffres, défis relevés, choix techniques
en/                     version anglaise : accueil, legal-notice.html, privacy.html, about.html
public/                 fichiers servis tels quels (favicon)
src/catalogue.js        les 5 salles et leurs œuvres (une « phare » par salle)
src/frise.js            logique pure : période, tri, filtre par domaine
src/rendu.js            rendu des salles et des cartes (textContent, jamais innerHTML)
src/navigation.js       navigation par salle (liens d'ancre, focus natif)
src/visite.js           logique pure de la visite guidée (parcours, déplacement borné)
src/visite-ui.js        interface de la visite : pastilles d'étape, boutons, flèches ← →, aria-live
src/scenographie.js     emblèmes SVG des salles et période en toutes lettres
src/quiz.js, quiz-ui.js quiz de sortie : questions étayées par le catalogue, correction locale
src/textes.js           textes de l'interface en français et en anglais (même forme, testée)
src/catalogue-en.js     catalogue anglais : seuls les mots changent, faits et sources viennent du français
src/lecture.js          lecture à voix haute des cartels, voix locales seulement
src/musee.js            monte le musée dans une langue ; main.js et main-en.js en sont les points d'entrée
src/*.test.js           un fichier de tests par module (jsdom pour le DOM)
src/style.css           styles, polices système uniquement
docker/, scripts/       serveur busybox httpd-only et son script de build
```

Pour ajouter une œuvre, il suffit d'éditer `src/catalogue.js` : les tests vérifient qu'il y
a exactement une œuvre phare par salle, des identifiants uniques, des années dans la période
et que la fiction reste confinée à l'aile 2046.

## Deux langues

Le musée existe en français (racine du site) et en anglais (`/en/`). La langue vit dans
l'adresse : le sélecteur est un simple lien vers la même page dans l'autre langue, étiqueté
dans la langue de sa cible (`lang`, `hreflang`), qui garde l'ancre courante. Rien n'est
mémorisé sur l'appareil. Chaque page déclare son `<html lang>` et annonce sa version sœur par
`<link rel="alternate" hreflang>` (le français servant de `x-default`). Le catalogue anglais
reprend ids, années, sources et bonnes réponses du français : une œuvre ne peut pas dire autre
chose d'une langue à l'autre. La 404, unique sur GitHub Pages, porte un paragraphe anglais.

## Accessibilité

- Navigation par salle : les sections sont focalisables (`tabindex="-1"`), le navigateur y
  place le focus après un lien d'ancre ; la barre collante ne masque pas le titre.
- Visite guidée : boutons natifs (Tab, Entrée, Espace) et flèches ← → ; en bout de
  parcours les boutons passent en `aria-disabled` (le focus n'est jamais perdu) ; l'étape
  et le titre sont annoncés par une zone `aria-live` atomique.
- Lien d'évitement « Aller au contenu » en premier arrêt clavier ; landmarks uniques
  (`header`, `nav` nommée, `main`, `footer`) ; `lang="fr"` et termes anglais en `lang="en"`.
- Focus visible partout (une seule règle `:focus-visible`, contour doré contrasté sur le
  papier comme sur l'en-tête) ; défilement doux et transitions coupés sous
  `prefers-reduced-motion: reduce`.
- Lecture à voix haute des cartels de salle (`src/lecture.js`) : bouton bascule
  (`aria-pressed`) par salle, arrêt par un second clic ou Échap, un seul cartel à la fois.
  Seules les voix installées sur l'appareil sont utilisées (`localService`) : sans elles, le
  bouton le dit au lieu d'envoyer le texte à une voix « en ligne ». Sans `speechSynthesis`,
  aucun bouton n'apparaît.
- Contrastes WCAG AA : le texte doré utilise `--or-texte` (5,32:1), `--or` est réservé aux
  filets et contours (3:1 suffit).
- Vérifié automatiquement par `tests/navigateur/accessibilite.spec.js` (axe-core, WCAG 2.2 A
  et AA + bonnes pratiques, sur les sept pages, 404 et version anglaise comprises) : aucune violation, aucun contraste laissé
  « à vérifier » par axe, focus visible à chaque tabulation, lien d'évitement fonctionnel et
  non recouvert, préférence de mouvement respectée. axe-core n'est qu'une dépendance de
  développement : rien n'est ajouté au site publié.

## Performance

`tests/navigateur/performance.spec.js` fait échouer le build si le site s'alourdit :

| Contrôle | Budget | Mesure actuelle |
| --- | --- | --- |
| Script de l'accueil (gzip) | 12 000 o | 9 230 o |
| Feuille de style (gzip) | 3 500 o | 2 579 o |
| Chaque page HTML (gzip) | 4 500 o | 1 136 à ≈ 4 010 o (politique de confidentialité) |
| Tout ce que charge une page (gzip) | 23 000 o | ≈ 17 500 o (accueil), ≈ 21 000 o (accueil anglais, qui charge aussi le catalogue français pour ses sources) |
| LCP / FCP, mobile, processeur ralenti ×4 | 2 500 / 1 800 ms | ≈ 80 à 110 ms |
| Décalage de mise en page (CLS) | 0,1 | 0 |
| Temps de blocage total | 200 ms | ≈ 40 à 70 ms (accueil), 0 ailleurs |
| Éléments DOM | 1 400 | 800 (accueil) |

Les métriques sont celles des audits mobiles de Lighthouse, relevées par les API de
performance de Chromium, sans ajouter Lighthouse aux dépendances. Le réseau n'est pas
ralenti (les fichiers sont servis depuis `dist/`) : le poids gzip est contrôlé à part.

## Défis suivis

Toutes les pièces remises, défi par défi : `docs/rendus/LISEZMOI.md`.

- **Toyota TPS** : tests Vitest avec couverture LCOV (`coverage/lcov.info`, le format lu par
  SonarCloud), 100 % du code couvert sans aucune exclusion, commits petits et fréquents.
  Workflow `appeler-tps-challenge.yml` fourni par les organisateurs (ne jamais le modifier).
  Les arrêts réels de la nuit (dont un passage du gate au rouge, 12 minutes) et leurs
  corrections : `docs/rendus/journal-jidoka.md`.
- **Conforme by design** : aucun cookie, polices système, pas d'embed tiers. Seule ressource
  externe : la mesure d'audience Umami Cloud (sans cookie, exemptée de consentement, avec
  opposition en un clic) ; analyse détaillée dans `docs/mesure-audience.md`. Le workflow
  `conformite.yml` ouvre le site dans Chromium à chaque push et échoue si un autre domaine
  est contacté, si un envoi part malgré l'opposition, « Do Not Track » ou hors du domaine
  public, ou si un cookie apparaît (`tests/navigateur/reseau.spec.js`). Registre des
  traitements : `docs/registre-traitements.md` ; dossier de 4 pages pour le jury :
  `docs/dossier-conformite.pdf` (source HTML et `generer-pdf.sh` dans `docs/dossier/`).
- **Le dRAMe de la pénurie** : image `scratch` + busybox httpd-only d'environ 275 Ko selon `docker history` (80 Kio compressées) ; variante `:drame` à 184 Ko (35 Kio compressées) avec notre serveur C,
  construite avec `--network=none` (en local comme en CI).

## Note sur `npm audit`

`npm audit` signale des failles modérées dans Vite 5 / esbuild et Vitest 2.1. Elles touchent
le serveur de développement et l'outillage de test, pas les fichiers de `dist/` qui seront
servis en production. Les versions sont imposées par le défi (Vitest `^2.1.0`) ; ne lancez
pas le serveur de dev sur un réseau non fiable.

## Dépendance de production : `clsx`

Le site n'avait que des dépendances de développement. Le job « Supply chain » des
organisateurs attend au moins une dépendance de production, et l'organisateur l'a demandé
par écrit dans [Haingue/nuitdelinfo2026#108](https://github.com/Haingue/nuitdelinfo2026/issues/108).
Nous avons donc ajouté **une** dépendance réelle, et elle sert vraiment :
[`clsx`](https://github.com/lukeed/clsx) 2.1.1, version épinglée, licence MIT, sans aucune
dépendance transitive, `npm audit --omit=dev` : 0 vulnérabilité. Elle compose les classes
conditionnelles des cartes et des salles de fiction (`src/rendu.js`) et de la correction du
quiz (`src/quiz-ui.js`), qui étaient jusque-là des chaînes construites à la main.

Vite l'intègre au bundle : elle ne fait aucun appel réseau, ne charge rien et ne traite aucune donnée.
Coût mesuré : +385 octets sur le JavaScript du musée (environ 170 octets compressés).
