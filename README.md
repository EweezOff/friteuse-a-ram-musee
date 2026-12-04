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

Les textes des salles 1 à 4 décrivent des faits vérifiés, chacun avec sa source primaire
affichée dans la fiche de l'œuvre. L'aile 2046 expose quatre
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

## En ligne

- Site : https://eweezoff.github.io/friteuse-a-ram-musee/ (workflow `pages.yml`)
- Image : `ghcr.io/eweezoff/friteuse-a-ram-musee:latest` (workflow `docker.yml`)

Le build Vite utilise `base: './'` (chemins relatifs) : le même `dist/` fonctionne sous le
sous-chemin de GitHub Pages et à la racine du conteneur.

## Docker

> **Branche dRAMe.** Sur cette branche, l'image utilise `musee-httpd`, un serveur statique
> écrit pour le musée (`serveur/musee-httpd.c`) à la place de busybox. Elle est publiée sous
> `ghcr.io/eweezoff/friteuse-a-ram-musee:drame` par `.github/workflows/drame.yml`.
> `main` garde busybox et publie `:latest`.

L'image part de `scratch` et ne contient que deux choses : `musee-httpd` (9 376 octets,
sans libc ni shell, appels système Linux directs) et le site. Aucune image de base à
télécharger, aucun `npm` dans le Dockerfile : on copie `dist/` déjà construit, donc le
build fonctionne sans réseau.

```bash
npm run build
```

```bash
docker build --network=none -t friteuse-musee .
```

```bash
docker run --rm --read-only --cap-drop ALL -p 8080:8080 friteuse-musee
```

Mesures du 3 décembre 2026 (méthode dans `docs/rendus/mail-defi-drame.md`) : `docker history`
affiche **~86 Ko** (16,4 Ko de serveur + 69,6 Ko de site, espace disque arrondi aux blocs),
contre ~176 Ko avec busybox ; **16 738 octets compressés** contre 63 373 (−74 %) ; 12 Kio de
RAM au repos. Les pages HTML sont minifiées sans perte au build (`src/minifier-html.js`). Le serveur tourne en utilisateur `nobody` (65534) sur le port 8080.

### Le serveur `serveur/musee-httpd.c`

- **Chemins** : liste blanche `[A-Za-z0-9._-/]`, ni `//` ni segment commençant par `.`. Les
  `..`, fichiers cachés, encodages `%2e`, `\`, octet nul et UTF-8 trompeur sont refusés
  (400) avant tout accès au disque. Fichiers ouverts par `openat` sous `/www` avec
  `O_NOFOLLOW`, fichiers ordinaires seulement.
- **HTTP** : GET et HEAD (sinon 405), en-têtes limités à 4 Kio (431), un processus par
  connexion avec délais de 5 s, `Connection: close`. Content-Type explicites, `nosniff`,
  `Referrer-Policy: no-referrer` et une CSP qui n'autorise qu'Umami.
- **404 du musée** pour toute adresse inconnue ; `/friteuse-a-ram-musee/…` est un alias de
  la racine, pour que les chemins absolus de cette 404 marchent dans le conteneur.
- **Build** : `scripts/build-musee-httpd.sh` (Alpine épinglée par digest, gcc `-Os`,
  `-nostdlib`, sans build-id). La CI le recompile et exige un binaire identique à
  `docker/musee-httpd`, puis vérifie `docker/musee-httpd.sha256`.
- **Tests** : `npm run test:docker` lance un vrai conteneur. `serveur.spec.js` contient
  les exigences communes à tout serveur : utilisateur, lecture seule, 33 attaques de
  traversée, 2 000 chemins aléatoires, 404, navigateur. `musee-httpd.spec.js` ajoute les
  exigences strictes : aucune normalisation, en-têtes, méthodes, limites, client lent, CSP.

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
public/                 fichiers servis tels quels (favicon)
src/catalogue.js        les 5 salles et leurs œuvres (une « phare » par salle)
src/frise.js            logique pure : période, tri, filtre par domaine
src/rendu.js            rendu des salles et des cartes (textContent, jamais innerHTML)
src/navigation.js       navigation par salle (liens d'ancre, focus natif)
src/visite.js           logique pure de la visite guidée (parcours, déplacement borné)
src/visite-ui.js        interface de la visite : pastilles d'étape, boutons, flèches ← →, aria-live
src/scenographie.js     emblèmes SVG des salles et période en toutes lettres
src/quiz.js, quiz-ui.js quiz de sortie : questions étayées par le catalogue, correction locale
src/main.js             point d'entrée
src/*.test.js           un fichier de tests par module (jsdom pour le DOM)
src/style.css           styles, polices système uniquement
docker/, scripts/       serveur busybox httpd-only et son script de build
```

Pour ajouter une œuvre, il suffit d'éditer `src/catalogue.js` : les tests vérifient qu'il y
a exactement une œuvre phare par salle, des identifiants uniques, des années dans la période
et que la fiction reste confinée à l'aile 2046.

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
- Contrastes WCAG AA : le texte doré utilise `--or-texte` (5,32:1), `--or` est réservé aux
  filets et contours (3:1 suffit).
- Vérifié automatiquement par `tests/navigateur/accessibilite.spec.js` (axe-core, WCAG 2.2 A
  et AA + bonnes pratiques, sur les quatre pages, 404 comprise) : aucune violation, aucun contraste laissé
  « à vérifier » par axe, focus visible à chaque tabulation, lien d'évitement fonctionnel et
  non recouvert, préférence de mouvement respectée. axe-core n'est qu'une dépendance de
  développement : rien n'est ajouté au site publié.

## Performance

`tests/navigateur/performance.spec.js` fait échouer le build si le site s'alourdit :

| Contrôle | Budget | Mesure actuelle |
| --- | --- | --- |
| Script de l'accueil (gzip) | 12 000 o | 9 230 o |
| Feuille de style (gzip) | 3 500 o | 2 579 o |
| Chaque page HTML (gzip) | 4 000 o | 1 136 à 3 561 o |
| Tout ce que charge une page (gzip) | 18 000 o | 14 380 o (accueil) |
| LCP / FCP, mobile, processeur ralenti ×4 | 2 500 / 1 800 ms | ≈ 80 à 110 ms |
| Décalage de mise en page (CLS) | 0,1 | 0 |
| Temps de blocage total | 200 ms | ≈ 40 à 70 ms (accueil), 0 ailleurs |
| Éléments DOM | 1 400 | 800 (accueil) |

Les métriques sont celles des audits mobiles de Lighthouse, relevées par les API de
performance de Chromium, sans ajouter Lighthouse aux dépendances. Le réseau n'est pas
ralenti (les fichiers sont servis depuis `dist/`) : le poids gzip est contrôlé à part.

## Défis suivis

- **Toyota TPS** : tests Vitest avec couverture LCOV (`coverage/lcov.info`, le format lu par
  SonarCloud), 100 % du code couvert sans aucune exclusion, commits petits et fréquents.
  Workflow `appeler-tps-challenge.yml` fourni par les organisateurs (ne jamais le modifier).
- **Conforme by design** : aucun cookie, polices système, pas d'embed tiers. Seule ressource
  externe : la mesure d'audience Umami Cloud (sans cookie, exemptée de consentement, avec
  opposition en un clic) ; analyse détaillée dans `docs/mesure-audience.md`. Le workflow
  `conformite.yml` ouvre le site dans Chromium à chaque push et échoue si un autre domaine
  est contacté, si un envoi part malgré l'opposition, « Do Not Track » ou hors du domaine
  public, ou si un cookie apparaît (`tests/navigateur/reseau.spec.js`). Registre des
  traitements : `docs/registre-traitements.md` ; dossier de 4 pages pour le jury :
  `docs/dossier-conformite.pdf` (source HTML et `generer-pdf.sh` dans `docs/dossier/`).
- **Le dRAMe de la pénurie** : image `scratch` + busybox httpd-only d'environ 176 Ko selon `docker history` (62 Kio compressées) ; variante `:drame` à 86 Ko avec notre serveur C,
  construite avec `--network=none` (en local comme en CI).

## Note sur `npm audit`

`npm audit` signale des failles modérées dans Vite 5 / esbuild et Vitest 2.1. Elles touchent
le serveur de développement et l'outillage de test, pas les fichiers de `dist/` qui seront
servis en production. Les versions sont imposées par le défi (Vitest `^2.1.0`) ; ne lancez
pas le serveur de dev sur un réseau non fiable.
