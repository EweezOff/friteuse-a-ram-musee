#!/bin/sh
# Compile serveur/musee-httpd.c en binaire statique, sans libc, pour l'image Docker.
#
# Hors du Dockerfile, comme busybox avant lui : le build de l'image doit marcher sans réseau.
# Le binaire est versionné (docker/musee-httpd) avec sa somme SHA-256, vérifiée par la CI.
#
# Reproductible : image de build épinglée par digest, options fixes, aucun horodatage ni
# build-id dans le binaire. Deux exécutions donnent le même fichier, octet pour octet.
#
# Usage (Docker requis, réseau requis pour installer gcc) : sh scripts/build-musee-httpd.sh
# Derrière un proxy HTTPS qui intercepte le TLS : définir HTTPS_PROXY et
# EXTRA_CA_FILE=/chemin/vers/ca.crt (sans effet sur le binaire produit).
set -eu

# Alpine 3.24.4, la même image que pour busybox.
BUILD_IMAGE=alpine@sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf
OPTIONS="-Os -static -nostdlib -ffreestanding -fno-stack-protector -fno-asynchronous-unwind-tables \
-fno-unwind-tables -fno-ident -fno-pie -no-pie -ffunction-sections -fdata-sections \
-fcf-protection=none -Wall -Wextra -Werror -Wl,--gc-sections -Wl,--build-id=none \
-Wl,-z,noexecstack -Wl,-z,norelro -s"

RACINE=$(cd "$(dirname "$0")/.." && pwd)

set --
if [ -n "${HTTPS_PROXY:-}" ]; then
  set -- "$@" --network host -e HTTPS_PROXY="$HTTPS_PROXY" -e https_proxy="$HTTPS_PROXY"
fi
if [ -n "${EXTRA_CA_FILE:-}" ]; then
  set -- "$@" -v "$EXTRA_CA_FILE:/extra-ca.crt:ro"
fi

docker run --rm "$@" \
  -e OPTIONS="$OPTIONS" \
  -v "$RACINE/serveur:/src:ro" \
  -v "$RACINE/docker:/sortie" \
  "$BUILD_IMAGE" sh -euc '
    if [ -f /extra-ca.crt ]; then cat /extra-ca.crt >> /etc/ssl/certs/ca-certificates.crt; fi
    apk add --no-cache gcc binutils >/dev/null
    gcc --version | head -1
    # Chemin neutre : le dossier de build ne doit pas finir dans le binaire.
    mkdir -p /build && cp /src/musee-httpd.c /build/ && cd /build
    gcc $OPTIONS musee-httpd.c -o /sortie/musee-httpd
    chmod 0755 /sortie/musee-httpd
  '

cd "$RACINE/docker"
sha256sum musee-httpd > musee-httpd.sha256
cat musee-httpd.sha256
ls -l musee-httpd
