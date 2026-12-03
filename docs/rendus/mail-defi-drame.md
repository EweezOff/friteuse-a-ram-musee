# Brouillon · mail du défi « Le dRAMe de la pénurie »

> Brouillon à relire avant envoi : rien n'a été envoyé. Mesures relevées le 3 décembre 2026
> sur le commit `5f86a2c` (Docker 29.9.3, stockage containerd).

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

L'image part de `scratch` : aucune image de base, donc rien à télécharger. Elle ne contient
que deux fichiers ou dossiers, en deux couches :

- `/httpd` : busybox statique compilé avec le seul applet `httpd`, sans shell (88 128 octets).
  Il est produit par `scripts/build-busybox-httpd.sh` et son empreinte SHA-256 est versionnée
  et vérifiée par la CI.
- `/www` : le site construit par Vite (44 623 octets, 9 fichiers).

Le serveur tourne en utilisateur `nobody` (65534) sur le port 8080 et accepte un système de
fichiers en lecture seule.

### Taille mesurée

| Mesure | Résultat |
| --- | --- |
| `docker history` (couche serveur + couche site) | 94,2 kB + 81,9 kB = **176 kB** |
| Couches compressées sur GHCR, c'est-à-dire ce qu'on télécharge | 48 551 + 14 809 = **63 360 octets** (62 Kio) |
| Contenu réel des fichiers | 88 128 + 44 623 = 132 751 octets |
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

Le musée répond alors sur http://localhost:8080/. La mesure d'audience (Umami) ne compte
que le domaine public : une copie locale ou un conteneur n'envoie aucune statistique.

Bonne fin de Nuit, et merci pour le défi !

L'équipe « Friteuse à RAM »
