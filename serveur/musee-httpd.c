/*
 * musee-httpd : serveur HTTP statique minimal pour l'image Docker du musée.
 *
 * Sans libc (appels système directs, Linux x86_64), compilé en statique avec -Os.
 * Ne sert que GET et HEAD, en lecture seule, depuis /www, sur le port 8080.
 *
 * Sécurité, par construction plutôt que par filtrage a posteriori :
 *  - un chemin n'est accepté que s'il ne contient que [A-Za-z0-9._-/], sans « // » et
 *    sans segment commençant par « . » : « .. », fichiers cachés et encodages (%2e, \,
 *    octet nul, UTF-8 trompeur) sont refusés avant tout accès au disque ;
 *  - les fichiers sont ouverts par openat() relativement au seul dossier /www, avec
 *    O_NOFOLLOW, et seuls les fichiers ordinaires sont servis ;
 *  - aucun accès en écriture, aucun état partagé : un processus par connexion, avec des
 *    délais de lecture et d'écriture, en-têtes limités à 4 Kio.
 * L'utilisateur non privilégié (nobody) est imposé par le Dockerfile.
 */

typedef unsigned long taille;

/* ---- Appels système (ABI Linux x86_64) ---- */

#define SYS_READ 0
#define SYS_WRITE 1
#define SYS_CLOSE 3
#define SYS_FSTAT 5
#define SYS_RT_SIGACTION 13
#define SYS_SENDFILE 40
#define SYS_SOCKET 41
#define SYS_ACCEPT 43
#define SYS_SHUTDOWN 48
#define SYS_BIND 49
#define SYS_LISTEN 50
#define SYS_SETSOCKOPT 54
#define SYS_FORK 57
#define SYS_EXIT 60
#define SYS_OPENAT 257

static long appel5(long n, long a, long b, long c, long d, long e) {
  long r;
  register long r10 __asm__("r10") = d;
  register long r8 __asm__("r8") = e;
  __asm__ volatile("syscall"
                   : "=a"(r)
                   : "a"(n), "D"(a), "S"(b), "d"(c), "r"(r10), "r"(r8)
                   : "rcx", "r11", "memory");
  return r;
}

static long appel(long n, long a, long b, long c, long d) {
  return appel5(n, a, b, c, d, 0);
}

static void quitter(int code) {
  for (;;) appel(SYS_EXIT, code, 0, 0, 0);
}

/* gcc peut générer des appels à ces fonctions même en -ffreestanding. */
void *memset(void *d, int c, taille n) {
  unsigned char *p = d;
  while (n--) *p++ = (unsigned char)c;
  return d;
}
void *memcpy(void *d, const void *s, taille n) {
  unsigned char *p = d;
  const unsigned char *q = s;
  while (n--) *p++ = *q++;
  return d;
}

/* ---- Configuration ---- */

#define PORT 8080
#define RACINE "/www"
/* Préfixe de GitHub Pages : la page 404 utilise des liens absolus /friteuse-a-ram-musee/…,
   le serveur l'accepte donc comme alias de la racine. */
#define PREFIXE "/friteuse-a-ram-musee"
#define TAILLE_ENTETES 4096
#define CHEMIN_MAX 255
#define DELAI_SECONDES 5

#define O_RDONLY 0
#define O_DIRECTORY 0200000
#define O_NOFOLLOW 0400000
#define O_CLOEXEC 02000000
#define AT_FDCWD (-100)
#define S_IFMT 0170000
#define S_IFREG 0100000

struct etat_fichier { /* struct stat du noyau x86_64 */
  unsigned long dev, ino, nlink;
  unsigned int mode, uid, gid, pad;
  unsigned long rdev;
  long size, blksize, blocks;
  unsigned long atime, atime_ns, mtime, mtime_ns, ctime, ctime_ns;
  long reserve[3];
};

/* ---- Petites fonctions de chaînes ---- */

static taille longueur(const char *s) {
  taille n = 0;
  while (s[n]) n++;
  return n;
}

static int commence_par(const char *s, const char *debut) {
  while (*debut)
    if (*s++ != *debut++) return 0;
  return 1;
}

static int finit_par(const char *s, taille n, const char *fin) {
  taille m = longueur(fin);
  if (m > n) return 0;
  for (taille i = 0; i < m; i++)
    if (s[n - m + i] != fin[i]) return 0;
  return 1;
}

/* Tampon de réponse : les en-têtes sont écrits en un seul write(). */
static char sortie[1024];
static taille pos;

static void ajouter(const char *s) {
  while (*s && pos < sizeof(sortie)) sortie[pos++] = *s++;
}

static void ajouter_nombre(long n) {
  char chiffres[24];
  int i = 0;
  if (n == 0) chiffres[i++] = '0';
  while (n > 0) {
    chiffres[i++] = (char)('0' + n % 10);
    n /= 10;
  }
  while (i > 0 && pos < sizeof(sortie)) sortie[pos++] = chiffres[--i];
}

/* ---- Réponses ---- */

static const char *type_contenu(const char *chemin, taille n) {
  if (finit_par(chemin, n, ".html")) return "text/html; charset=utf-8";
  if (finit_par(chemin, n, ".css")) return "text/css; charset=utf-8";
  if (finit_par(chemin, n, ".js")) return "text/javascript; charset=utf-8";
  if (finit_par(chemin, n, ".svg")) return "image/svg+xml";
  if (finit_par(chemin, n, ".png")) return "image/png";
  if (finit_par(chemin, n, ".txt")) return "text/plain; charset=utf-8";
  if (finit_par(chemin, n, ".json")) return "application/json";
  return "application/octet-stream";
}

static void entetes(int statut, const char *raison, const char *type, long taille_corps) {
  pos = 0;
  ajouter("HTTP/1.1 ");
  ajouter_nombre(statut);
  ajouter(" ");
  ajouter(raison);
  ajouter("\r\nContent-Type: ");
  ajouter(type);
  ajouter("\r\nContent-Length: ");
  ajouter_nombre(taille_corps);
  ajouter("\r\nX-Content-Type-Options: nosniff\r\n"
          "Referrer-Policy: no-referrer\r\n"
          "Content-Security-Policy: default-src 'self'; script-src 'self' https://cloud.umami.is; "
          "connect-src 'self' https://cloud.umami.is https://gateway.umami.is; "
          "img-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; "
          "form-action 'none'\r\n");
  if (statut == 405) ajouter("Allow: GET, HEAD\r\n");
  ajouter("Connection: close\r\n\r\n");
}

static void ecrire_tout(int c, const char *s, taille n) {
  while (n > 0) {
    long r = appel(SYS_WRITE, c, (long)s, (long)n, 0);
    if (r <= 0) quitter(0);
    s += r;
    n -= (taille)r;
  }
}

static void terminer(int c) {
  appel(SYS_SHUTDOWN, c, 1 /* SHUT_WR */, 0, 0);
  appel(SYS_CLOSE, c, 0, 0, 0);
  quitter(0);
}

static void erreur(int c, int statut, const char *raison) {
  entetes(statut, raison, "text/plain; charset=utf-8", (long)longueur(raison) + 1);
  ajouter(raison);
  ajouter("\n");
  ecrire_tout(c, sortie, pos);
  terminer(c);
}

/* Ouvre un fichier ordinaire sous la racine ; -1 sinon (absent, dossier, lien…). */
static int ouvrir(int racine, const char *relatif, long *taille_fichier) {
  int fd = (int)appel(SYS_OPENAT, racine, (long)relatif, O_RDONLY | O_NOFOLLOW | O_CLOEXEC, 0);
  if (fd < 0) return -1;
  struct etat_fichier e;
  if (appel(SYS_FSTAT, fd, (long)&e, 0, 0) < 0 || (e.mode & S_IFMT) != S_IFREG) {
    appel(SYS_CLOSE, fd, 0, 0, 0);
    return -1;
  }
  *taille_fichier = e.size;
  return fd;
}

/* Liste blanche : voir l'en-tête du fichier. Renvoie 1 si le chemin est sûr. */
static int chemin_sur(const char *p, taille n) {
  if (n == 0 || n > CHEMIN_MAX || p[0] != '/') return 0;
  for (taille i = 0; i < n; i++) {
    char ch = p[i];
    int permis = (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') ||
                 (ch >= '0' && ch <= '9') || ch == '.' || ch == '_' || ch == '-' || ch == '/';
    if (!permis) return 0;
    if (ch == '/' && i + 1 < n && (p[i + 1] == '/' || p[i + 1] == '.')) return 0;
  }
  return 1;
}

static void servir(int c, int racine) {
  static char req[TAILLE_ENTETES];
  taille lu = 0;
  int complet = 0;

  /* Lit tous les en-têtes : fermer avec des données non lues ferait envoyer un RST. */
  while (!complet) {
    if (lu == sizeof(req)) erreur(c, 431, "Request Header Fields Too Large");
    long r = appel(SYS_READ, c, (long)(req + lu), (long)(sizeof(req) - lu), 0);
    if (r <= 0) terminer(c);
    lu += (taille)r;
    for (taille i = 3; i < lu && !complet; i++)
      complet = req[i - 3] == '\r' && req[i - 2] == '\n' && req[i - 1] == '\r' && req[i] == '\n';
  }

  int tete = 0;
  taille i;
  if (commence_par(req, "GET ")) i = 4;
  else if (commence_par(req, "HEAD ")) i = 5, tete = 1;
  else erreur(c, 405, "Method Not Allowed");

  /* Cible : jusqu'au premier espace ; la requête (?…) n'est pas utilisée. */
  char *chemin = req + i;
  taille n = 0;
  while (i + n < lu && chemin[n] != ' ' && chemin[n] != '?') n++;
  taille fin = n;
  while (i + fin < lu && chemin[fin] != ' ') fin++;
  if (i + fin >= lu || !commence_par(chemin + fin, " HTTP/1.")) erreur(c, 400, "Bad Request");

  /* Alias du préfixe GitHub Pages. */
  taille lp = longueur(PREFIXE);
  if (n >= lp && commence_par(chemin, PREFIXE) && (n == lp || chemin[lp] == '/')) {
    chemin += lp;
    n -= lp;
    if (n == 0) chemin = "/", n = 1;
  }
  if (!chemin_sur(chemin, n)) erreur(c, 400, "Bad Request");

  /* Chemin relatif à la racine, avec index.html pour un dossier. */
  char relatif[CHEMIN_MAX + 16];
  taille m = n - 1;
  memcpy(relatif, chemin + 1, m);
  if (m == 0 || relatif[m - 1] == '/') {
    memcpy(relatif + m, "index.html", 10);
    m += 10;
  }
  relatif[m] = 0;

  long taille_fichier = 0;
  int statut = 200;
  int fd = ouvrir(racine, relatif, &taille_fichier);
  if (fd < 0) {
    statut = 404;
    memcpy(relatif, "404.html", 9);
    m = 8;
    fd = ouvrir(racine, relatif, &taille_fichier);
    if (fd < 0) erreur(c, 404, "Not Found");
  }

  entetes(statut, statut == 200 ? "OK" : "Not Found", type_contenu(relatif, m), taille_fichier);
  ecrire_tout(c, sortie, pos);
  if (!tete) {
    while (taille_fichier > 0) {
      long r = appel(SYS_SENDFILE, c, fd, 0, taille_fichier);
      if (r <= 0) quitter(0);
      taille_fichier -= r;
    }
  }
  terminer(c);
}

/* ---- Boucle principale ---- */

struct adresse_ipv4 {
  unsigned short famille, port;
  unsigned int ip;
  unsigned char zero[8];
};
struct delai {
  long secondes, microsecondes;
};
struct action_signal {
  long gestion;
  unsigned long options, restauration, masque;
};

#define SOL_SOCKET 1
#define SO_REUSEADDR 2
#define SO_RCVTIMEO 20
#define SO_SNDTIMEO 21

int principal(void) {
  /* Fils terminés récoltés par le noyau : pas de zombies. */
  struct action_signal ignorer = {1 /* SIG_IGN */, 0, 0, 0};
  appel(SYS_RT_SIGACTION, 17 /* SIGCHLD */, (long)&ignorer, 0, 8);

  int racine = (int)appel(SYS_OPENAT, AT_FDCWD, (long)RACINE, O_RDONLY | O_DIRECTORY | O_CLOEXEC, 0);
  if (racine < 0) return 1;

  int s = (int)appel(SYS_SOCKET, 2 /* AF_INET */, 1 /* SOCK_STREAM */, 0, 0);
  int un = 1;
  appel5(SYS_SETSOCKOPT, s, SOL_SOCKET, SO_REUSEADDR, (long)&un, sizeof(un));
  struct adresse_ipv4 adr = {2, (unsigned short)((PORT >> 8) | ((PORT & 0xff) << 8)), 0, {0}};
  if (s < 0 || appel(SYS_BIND, s, (long)&adr, sizeof(adr), 0) < 0 ||
      appel(SYS_LISTEN, s, 64, 0, 0) < 0)
    return 2;

  for (;;) {
    int c = (int)appel(SYS_ACCEPT, s, 0, 0, 0);
    if (c < 0) continue;
    long pid = appel(SYS_FORK, 0, 0, 0, 0);
    if (pid == 0) {
      appel(SYS_CLOSE, s, 0, 0, 0);
      struct delai d = {DELAI_SECONDES, 0};
      appel5(SYS_SETSOCKOPT, c, SOL_SOCKET, SO_RCVTIMEO, (long)&d, sizeof(d));
      appel5(SYS_SETSOCKOPT, c, SOL_SOCKET, SO_SNDTIMEO, (long)&d, sizeof(d));
      servir(c, racine);
    }
    appel(SYS_CLOSE, c, 0, 0, 0); /* parent, ou fork impossible : connexion refusée */
  }
}

__asm__(".global _start\n"
        "_start:\n"
        "  xor %ebp, %ebp\n"
        "  and $-16, %rsp\n"
        "  call principal\n"
        "  mov %eax, %edi\n"
        "  mov $60, %eax\n"
        "  syscall\n");
