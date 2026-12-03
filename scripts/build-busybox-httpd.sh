#!/bin/sh
# Compile une busybox statique ne contenant QUE l'applet httpd, pour l'image Docker.
#
# Pourquoi hors du Dockerfile : le build de l'image doit marcher sans réseau
# (docker build --network=none), alors que compiler busybox demande de télécharger
# ses sources et une chaîne de compilation. On compile donc ici, une fois, et on
# versionne le binaire produit (docker/busybox-httpd) avec sa somme SHA-256.
#
# Reproductible : version et somme SHA-256 des sources figées, image de build
# épinglée par digest, date de build fixe. Deux exécutions donnent le même binaire.
#
# Usage (Docker requis, réseau requis) : sh scripts/build-busybox-httpd.sh
# Derrière un proxy HTTPS qui intercepte le TLS : définir HTTPS_PROXY et
# EXTRA_CA_FILE=/chemin/vers/ca.crt (sans effet sur le binaire produit).
set -eu

BUSYBOX_VERSION=1.38.0
# Somme publiée sur https://busybox.net/downloads/busybox-1.38.0.tar.bz2.sha256
BUSYBOX_SHA256=34f9ea6ff8636f2c9241153b9114eefa9e65674a45318ae1ef95bb5f31c53bb2
# Alpine 3.24.4 (musl) : libc légère, idéale pour un binaire statique minuscule.
BUILD_IMAGE=alpine@sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf
# Date fixe injectée dans le binaire (1er janvier 2026) au lieu de l'heure du build.
SOURCE_DATE_EPOCH=1767225600

RACINE=$(cd "$(dirname "$0")/.." && pwd)
SORTIE="$RACINE/docker"
mkdir -p "$SORTIE"

# Options réseau facultatives (proxy d'entreprise) : rien n'est ajouté sans elles.
set --
if [ -n "${HTTPS_PROXY:-}" ]; then
  set -- "$@" --network host -e HTTPS_PROXY="$HTTPS_PROXY" -e https_proxy="$HTTPS_PROXY"
fi
if [ -n "${EXTRA_CA_FILE:-}" ]; then
  set -- "$@" -v "$EXTRA_CA_FILE:/extra-ca.crt:ro"
fi

docker run --rm "$@" \
  -e BUSYBOX_VERSION="$BUSYBOX_VERSION" \
  -e BUSYBOX_SHA256="$BUSYBOX_SHA256" \
  -e SOURCE_DATE_EPOCH="$SOURCE_DATE_EPOCH" \
  -e KCONFIG_NOTIMESTAMP=1 \
  -v "$SORTIE:/sortie" \
  "$BUILD_IMAGE" sh -euc '
    if [ -f /extra-ca.crt ]; then cat /extra-ca.crt >> /etc/ssl/certs/ca-certificates.crt; fi
    apk add --no-cache build-base linux-headers >/dev/null

    # Chemin neutre : le dossier de build ne doit pas finir dans le binaire.
    mkdir -p /build && cd /build
    wget -q "https://busybox.net/downloads/busybox-${BUSYBOX_VERSION}.tar.bz2"
    echo "${BUSYBOX_SHA256}  busybox-${BUSYBOX_VERSION}.tar.bz2" | sha256sum -c -
    tar xjf "busybox-${BUSYBOX_VERSION}.tar.bz2"
    cd "busybox-${BUSYBOX_VERSION}"

    # Tout désactivé, puis uniquement : binaire statique + applet httpd + pages d erreur
    # (la 404 du musée, déclarée dans docker/httpd.conf).
    # Le choix « shell » vaut ash par défaut : on force « aucun shell » (taille + surface d attaque).
    make allnoconfig >/dev/null
    sed -i \
      -e "s/^# CONFIG_STATIC is not set/CONFIG_STATIC=y/" \
      -e "s/^# CONFIG_HTTPD is not set/CONFIG_HTTPD=y/" \
      -e "s/^# CONFIG_FEATURE_HTTPD_ERROR_PAGES is not set/CONFIG_FEATURE_HTTPD_ERROR_PAGES=y/" \
      -e "s/^CONFIG_SH_IS_ASH=y/# CONFIG_SH_IS_ASH is not set/" \
      -e "s/^# CONFIG_SH_IS_NONE is not set/CONFIG_SH_IS_NONE=y/" \
      -e "s/^CONFIG_SHELL_ASH=y/# CONFIG_SHELL_ASH is not set/" \
      .config
    yes "" | make oldconfig >/dev/null

    # Garde-fou : la configuration finale ne doit activer que STATIC, HTTPD et ses pages d erreur.
    for interdit in CONFIG_SH_IS_ASH CONFIG_SHELL_ASH CONFIG_ASH CONFIG_HUSH; do
      if grep -q "^${interdit}=y" .config; then echo "ERREUR : ${interdit} actif" >&2; exit 1; fi
    done
    grep -q "^CONFIG_HTTPD=y" .config && grep -q "^CONFIG_STATIC=y" .config
    grep -q "^CONFIG_FEATURE_HTTPD_ERROR_PAGES=y" .config

    make -j"$(nproc)" >/dev/null
    strip --strip-all busybox_unstripped -o /sortie/busybox-httpd
    chmod 0755 /sortie/busybox-httpd
    cp .config /sortie/busybox-httpd.config
  '

cd "$SORTIE"
sha256sum busybox-httpd > busybox-httpd.sha256
cat busybox-httpd.sha256
ls -l busybox-httpd
