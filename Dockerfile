# Le dRAMe de la pénurie : image minimale, construite sans Internet.
# Prérequis : `npm run build` a produit dist/ (aucun npm dans l'image).
# Test hors ligne : docker build --network=none -t musee .

# Aucune image de base à télécharger : tout vient du dépôt.
FROM scratch
# busybox statique réduite au seul applet httpd (88 Ko, aucun shell).
# Produite par scripts/build-busybox-httpd.sh, intégrité : docker/busybox-httpd.sha256.
COPY docker/busybox-httpd /httpd
COPY dist/ /www/
# Une seule couche pour deux petits fichiers (chaque couche coûte au moins un bloc) :
# /httpd.conf déclare la 404 du musée, et le lien /www/friteuse-a-ram-musee -> /www fait
# marcher les chemins absolus de GitHub Pages (/friteuse-a-ram-musee/assets/…) de la 404.
COPY docker/racine/ /

# Utilisateur non privilégié (nobody) : pas de root, port > 1024.
USER 65534:65534
EXPOSE 8080
ENTRYPOINT ["/httpd", "-f", "-p", "8080", "-h", "/www", "-c", "/httpd.conf"]
