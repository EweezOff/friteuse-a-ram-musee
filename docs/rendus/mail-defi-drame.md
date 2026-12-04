# Brouillon · mail du défi « Le dRAMe de la pénurie »

> Brouillon à relire avant envoi : rien n'a été envoyé. Mesures relevées le 4 décembre 2026
> vers 7 h (Docker 29.9.3, pilote overlayfs ; mêmes tailles dans le run CI de la branche),
> après l'ajout de la version anglaise, de la page « à propos » et de `clsx`. Avant d'envoyer, vérifier que le dernier run du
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
- `/www` : le site construit par Vite, en français et en anglais (101 885 octets, 16 fichiers).
  Le JS et le CSS sont minifiés par Vite, et le HTML est minifié sans perte (indentation et
  commentaires retirés). L'image de partage pour les réseaux sociaux (16 Ko) n'entre pas dans
  l'image : elle n'est lue que sur GitHub Pages.

Le conteneur tourne en utilisateur `nobody` (65534) sur le port 8080, avec un système de
fichiers en lecture seule et sans aucune capacité.

### Taille mesurée, avant et après

| Mesure | Avant : busybox httpd (`:latest`) | Après : musee-httpd (`:drame`) |
| --- | --- | --- |
| `docker history`, toutes couches | 274,5 kB | **184,4 kB** |
| Couche serveur | 94,2 kB | 16,4 kB |
| Couches compressées (ce qu'on télécharge) | 82 490 octets | **35 862 octets** (−57 %) |
| Taille réelle du binaire serveur | 88 128 octets | 9 376 octets |
| Mémoire du serveur (RSS, au repos comme après des requêtes) | 124 Kio | **12 Kio** |

Méthode :

```bash
docker build --network=none -t friteuse-musee .
docker history friteuse-musee
mkdir image && docker save friteuse-musee | tar -x -C image   # couches compressées : image/blobs
docker run -d --rm --read-only --cap-drop ALL --name musee friteuse-musee
grep VmRSS /proc/$(docker inspect -f '{{.State.Pid}}' musee)/status   # mémoire du serveur
```

`docker history` compte l'espace disque de chaque couche, arrondi aux blocs du système de
fichiers : c'est pourquoi la couche du site (168 kB) dépasse son poids réel (101 885 octets).
Le serveur, lui, ne pèse que 2 450 octets compressés : le reste du téléchargement, c'est le
musée, identique dans les deux images. Pour la mémoire, nous lisons le RSS du processus :
`docker stats` affiche environ 0,8 Mio pour les deux conteneurs, car il compte aussi la
mémoire que le noyau attribue au conteneur, pas seulement celle du serveur. La taille compressée se lit aussi dans le manifeste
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
