# Brouillon · mail du défi « Le dRAMe de la pénurie »

> Brouillon à relire avant envoi : rien n'a été envoyé. Mesures relevées le 4 décembre 2026
> (Docker 29.9.3, stockage containerd). Avant d'envoyer, vérifier que le dernier run du
> workflow « Image dRAMe » de la branche est vert et que le tag `:drame` existe sur GHCR.

**À :** ndi@axithem.fr
**Objet :** [Nuit de l'Info 2026] Défi dRAMe de la pénurie · équipe Friteuse à RAM

---

Bonjour,

Voici la participation de l'équipe « Friteuse à RAM » au défi « Le dRAMe de la pénurie ».

**Image :** `ghcr.io/eweezoff/friteuse-a-ram-musee:drame`
(https://github.com/EweezOff/friteuse-a-ram-musee/pkgs/container/friteuse-a-ram-musee)
**Dockerfile :** https://github.com/EweezOff/friteuse-a-ram-musee/blob/claude/dreamy-thompson-g06ov7/Dockerfile
**Serveur :** https://github.com/EweezOff/friteuse-a-ram-musee/blob/claude/dreamy-thompson-g06ov7/serveur/musee-httpd.c
**Site servi :** le Musée des réussites du numérique et de l'IA, aussi en ligne sur
https://eweezoff.github.io/friteuse-a-ram-musee/

### Ce que contient l'image

L'image part de `scratch` : aucune image de base, donc rien à télécharger. Deux couches :

- `/httpd` : **musee-httpd**, un serveur statique que nous avons écrit en C pour le musée
  (9 376 octets). Il n'utilise pas de libc : il fait ses appels système Linux directement,
  et il n'y a pas de shell. Il ne sert que GET et HEAD, en lecture seule, et refuse tout
  chemin hors d'une liste blanche de caractères, donc `..`, les encodages et les fichiers
  cachés. Il ouvre les fichiers par `openat` sous `/www` avec `O_NOFOLLOW`. Il envoie des
  Content-Type explicites, `nosniff` et une CSP, et sert la page 404 du musée.
- `/www` : le site construit par Vite (52 380 octets, 9 fichiers). Le JS et le CSS sont
  minifiés par Vite, et le HTML est minifié sans perte (indentation et commentaires retirés).

Le conteneur tourne en utilisateur `nobody` (65534) sur le port 8080, avec un système de
fichiers en lecture seule et sans aucune capacité.

### Taille mesurée, avant et après

| Mesure | Avant : busybox httpd (`:latest`) | Après : musee-httpd (`:drame`) |
| --- | --- | --- |
| `docker history`, toutes couches | 188,4 kB | **98,3 kB** |
| Couche serveur | 94,2 kB | 16,4 kB |
| Couches compressées (ce qu'on télécharge) | 68 012 octets | **21 381 octets** (−69 %) |
| Taille réelle du binaire serveur | 88 128 octets | 9 376 octets |
| Mémoire au repos (`docker stats`, RSS) | 752 Kio | 12 Kio |

Méthode :

```bash
docker build --network=none -t friteuse-musee .
docker history friteuse-musee
mkdir image && docker save friteuse-musee | tar -x -C image   # couches compressées : image/blobs
```

Avec le stockage containerd, `docker history` compte l'espace disque de chaque couche,
arrondi aux blocs du système de fichiers. C'est pourquoi la couche du site (81,9 kB) dépasse
son poids réel (52 380 octets). Le serveur, lui, ne pèse que 2 451 octets compressés : le
reste du téléchargement, c'est le musée. La taille compressée se lit aussi dans le manifeste
publié :

```bash
docker buildx imagetools inspect --raw ghcr.io/eweezoff/friteuse-a-ram-musee:drame
```

### Vérification hors ligne

Le build Docker ne fait aucun accès réseau : `FROM scratch`, puis deux `COPY`. Le site doit
d'abord être construit une fois (`npm ci` est la seule étape qui a besoin d'Internet) :

```bash
git clone -b claude/dreamy-thompson-g06ov7 https://github.com/EweezOff/friteuse-a-ram-musee.git
cd friteuse-a-ram-musee
npm ci --ignore-scripts
npm run build
```

Ensuite, réseau coupé :

```bash
(cd docker && sha256sum -c musee-httpd.sha256)
docker build --network=none --no-cache -t friteuse-musee .
docker run --rm --read-only --cap-drop ALL -p 8080:8080 friteuse-musee
```

Le musée répond alors sur http://localhost:8080/.

`npm run test:docker` lance 17 tests sur un vrai conteneur : utilisateur, lecture seule,
33 attaques de traversée de chemin, 2 000 chemins aléatoires, méthodes, limites, client
lent, et visite dans Chromium sous la CSP. Le binaire est reproductible :
`scripts/build-musee-httpd.sh` le recompile dans une image Alpine épinglée, et la CI exige
qu'il soit identique, octet pour octet, à celui du dépôt.

### Variante

L'image `ghcr.io/eweezoff/friteuse-a-ram-musee:latest`, construite depuis `main`, sert le
même site avec un busybox statique réduit au seul applet `httpd` (88 Ko). Elle passe les
mêmes tests de sécurité génériques.

Bonne fin de Nuit, et merci pour le défi !

L'équipe « Friteuse à RAM »
