# Le dRAMe de la pénurie : image minimale, construite sans Internet.
# Prérequis : `npm run build` a produit dist/ (aucun npm dans l'image).
# Test hors ligne : docker build --network=none -t musee .

# Aucune image de base à télécharger : tout vient du dépôt.
FROM scratch
# Serveur statique écrit pour le musée (serveur/musee-httpd.c) : ~9 Ko, sans libc ni shell.
# Produit par scripts/build-musee-httpd.sh, intégrité : docker/musee-httpd.sha256.
COPY docker/musee-httpd /httpd
COPY dist/ /www/

# Utilisateur non privilégié (nobody) : pas de root, port > 1024.
USER 65534:65534
EXPOSE 8080
# Aucun état à sauvegarder : arrêt immédiat (le processus 1 n'a pas de gestionnaire de SIGTERM).
STOPSIGNAL SIGKILL
ENTRYPOINT ["/httpd"]
