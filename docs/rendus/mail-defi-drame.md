# Brouillon · mail du défi « Le dRAMe de la pénurie »

> Brouillon à relire avant envoi : rien n'a été envoyé. Mesures relevées le 3 décembre 2026
> (Docker 29.9.3, stockage containerd), après l'ajout de la page 404 dans le conteneur.

**À :** ndi@axithem.fr
**Objet :** [Nuit de l'Info 2026] Défi dRAMe de la pénurie · équipe Friteuse à RAM

---

Bonjour,

Voici la participation de l'équipe « Friteuse à RAM » au défi « Le dRAMe de la pénurie ».

**Image :** `ghcr.io/eweezoff/friteuse-a-ram-musee:latest`
(https://github.com/EweezOff/friteuse-a-ram-musee/pkgs/container/friteuse-a-ram-musee)
**Dépôt :** https://github.com/EweezOff/friteuse-a-ram-musee (Dockerfile à la racine)
**Site servi :** le Musée des réussites du numérique et de l'IA, aussi en ligne sur
https://eweezoff.github.io/friteuse-a-ram-musee/

### Ce que contient l'image

L'image part de `scratch` : aucune image de base, donc rien à télécharger. Elle contient,
en trois couches :

- `/httpd` : busybox statique compilé avec le seul applet `httpd`, sans shell (88 128 octets).
  Il est produit par `scripts/build-busybox-httpd.sh` et son empreinte SHA-256 est versionnée
  et vérifiée par la CI.
- `/www` : le site construit par Vite (44 623 octets, 9 fichiers).
- `/httpd.conf` (une ligne : la page 404 du musée pour toute adresse inconnue) et le lien
  `/www/friteuse-a-ram-musee`, pour que les chemins absolus de cette 404 marchent aussi.

Le serveur tourne en utilisateur `nobody` (65534) sur le port 8080 et accepte un système de
fichiers en lecture seule.

### Taille mesurée

| Mesure | Résultat |
| --- | --- |
| `docker history` (serveur + site + configuration) | 94,2 kB + 81,9 kB + 12,3 kB = **188,4 kB** |
| Couches compressées, c'est-à-dire ce qu'on télécharge | 48 810 + 14 802 + 272 = **63 884 octets** (62 Kio) |
| Contenu réel des fichiers | 88 128 + 44 623 + 113 = 132 864 octets |
| Mémoire au repos (`docker stats`) | 752 Kio |

Méthode :

```bash
docker build --network=none -t friteuse-musee .
docker history friteuse-musee
```

Avec le stockage containerd, `docker history` compte l'espace disque de chaque couche,
arrondi aux blocs du système de fichiers. C'est pourquoi le total dépasse le poids réel des
fichiers. La taille compressée se lit dans le manifeste publié :

```bash
docker buildx imagetools inspect --raw ghcr.io/eweezoff/friteuse-a-ram-musee:latest
```

### Vérification hors ligne

Le build Docker ne fait aucun accès réseau : `FROM scratch`, puis deux `COPY`. Le site doit
d'abord être construit une fois (`npm ci` est la seule étape qui a besoin d'Internet) :

```bash
git clone https://github.com/EweezOff/friteuse-a-ram-musee.git
cd friteuse-a-ram-musee
npm ci --ignore-scripts
npm run build
```

Ensuite, réseau coupé :

```bash
(cd docker && sha256sum -c busybox-httpd.sha256)
docker build --network=none --no-cache -t friteuse-musee .
docker run --rm --read-only --cap-drop ALL -p 8080:8080 friteuse-musee
```

Le musée répond alors sur http://localhost:8080/. Les tests de sécurité du conteneur
(traversée de chemin, 2 000 chemins aléatoires, utilisateur, lecture seule, 404) se lancent
avec `npm run test:docker`. La mesure d'audience (Umami) ne compte
que le domaine public : une copie locale ou un conteneur n'envoie aucune statistique.

Bonne fin de Nuit, et merci pour le défi !

L'équipe « Friteuse à RAM »
