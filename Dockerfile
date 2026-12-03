# Le dRAMe de la pénurie : image minimale, construite sans Internet.
# Prérequis : `npm run build` a produit dist/ (aucun npm dans l'image).
# Test hors ligne : docker build --network=none -t musee .

# Base épinglée par digest : build reproductible, pas de surprise de supply chain.
FROM busybox:1.38.0-musl@sha256:80e38f9a1b39188b8bdb28879178edb322a4402b081a9aedda1924609decd6f6 AS busybox

FROM scratch
# Un seul binaire statique (httpd + wget pour le healthcheck), rien d'autre.
COPY --from=busybox /bin/busybox /busybox
COPY dist/ /www/

# Utilisateur non privilégié (nobody) : pas de root, port > 1024.
USER 65534:65534
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD ["/busybox", "wget", "-q", "--spider", "http://127.0.0.1:8080/"]
ENTRYPOINT ["/busybox", "httpd", "-f", "-p", "8080", "-h", "/www"]
