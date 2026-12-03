# Musée des réussites de l'Humanité (2006-2046)

Projet de la **Nuit de l'Info 2026** : un musée en ligne qui retrace quarante ans de
réussites de l'Humanité, de 2006 à 2046. Les entrées postérieures à l'année en cours sont
présentées comme des **projections**.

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

## En ligne

- Site : https://eweezoff.github.io/friteuse-a-ram-musee/ (workflow `pages.yml`)
- Image : `ghcr.io/eweezoff/friteuse-a-ram-musee:latest` (workflow `docker.yml`)

Le build Vite utilise `base: './'` (chemins relatifs) : le même `dist/` fonctionne sous le
sous-chemin de GitHub Pages et à la racine du conteneur.

## Docker

L'image part de `scratch` et ne contient que le binaire statique de busybox (`httpd`) et le
site. Aucun `npm` dans le Dockerfile : on copie `dist/` déjà construit, donc le build
fonctionne sans réseau.

```bash
npm run build
```

```bash
docker build --network=none -t friteuse-musee .
```

```bash
docker run --rm --read-only --cap-drop ALL -p 8080:8080 friteuse-musee
```

Mesures (busybox 1.38.0, épinglé par digest) : couches de **~1,28 Mo** décompressées
(1,25 Mo de busybox + 29 Ko de site), ~790 Ko compressées, **~400 Kio de RAM** au repos.
Le serveur tourne en utilisateur `nobody` (65534) sur le port 8080.
Avec le stockage containerd, `docker images` affiche ~2 Mo car il additionne les couches
compressées et décompressées ; `docker history` donne la taille réelle des couches.

## Structure

```
index.html          page d'accueil du musée
public/             fichiers servis tels quels (favicon)
src/frise.js        logique pure de la frise (période, tri, statut passé/futur)
src/frise.test.js   tests Vitest du module
src/reussites.js    catalogue des réussites
src/main.js         rendu DOM (textContent uniquement, pas d'innerHTML), testé sous jsdom
src/style.css       styles, polices système uniquement
```

## Défis suivis

- **Toyota TPS** : tests Vitest avec couverture LCOV (`coverage/lcov.info`, le format lu par
  SonarCloud), 100 % du code couvert sans aucune exclusion, commits petits et fréquents.
  Workflow `appeler-tps-challenge.yml` fourni par les organisateurs (ne jamais le modifier).
- **Conforme by design** : aucun traceur, aucun cookie, pas de Google Fonts ni d'embed tiers.
  Le navigateur ne contacte que le domaine du site ; tout est auto-hébergé.
- **Le dRAMe de la pénurie** : image `scratch` + busybox httpd d'environ 1,3 Mo, construite
  avec `--network=none` (en local comme en CI).

## Note sur `npm audit`

`npm audit` signale des failles modérées dans Vite 5 / esbuild et Vitest 2.1. Elles touchent
le serveur de développement et l'outillage de test, pas les fichiers de `dist/` qui seront
servis en production. Les versions sont imposées par le défi (Vitest `^2.1.0`) ; ne lancez
pas le serveur de dev sur un réseau non fiable.
