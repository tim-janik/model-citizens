/* tinytown: shows one part of the Model Citizens town on the Linux console.
   No X, no browser, no libraries. The server draws, this program only puts dots on the screen.

     gcc -O2 -o tinytown tinytown.c
     ./tinytown 192.168.1.10 -p -2 -s 0 -n S10 -i 10.2

   Run with --help for options and keys. */
#define _GNU_SOURCE
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <unistd.h>
#include <getopt.h>
#include <fcntl.h>
#include <signal.h>
#include <errno.h>
#include <poll.h>
#include <time.h>
#include <sys/time.h>
#include <termios.h>
#include <netdb.h>
#include <sys/ioctl.h>
#include <sys/mman.h>
#include <sys/socket.h>
#include <sys/stat.h>
#include <sys/sysmacros.h>
#include <linux/fb.h>
#include <linux/kd.h>
#include <linux/vt.h>

static uint8_t *fb, *inbuf; static size_t fblen, incap;
static int W, H, K, sw, sh, stride, bpp, ro, go, bo, rl, gl, bl, tty = -1, quit;
static uint16_t *pic; static uint8_t *dirty;   /* dirty: rows, or dots with -a */
static int smooth;
static struct termios told; static int tset;
static volatile sig_atomic_t away, back;       /* another console is on the screen, ours has returned */

static void stop(int s) { (void)s; quit = 1; }
static void restore(void) {
  if (tset) tcsetattr(0, TCSANOW, &told);
  if (tty >= 0) { struct vt_mode m = {0}; ioctl(tty, VT_SETMODE, &m); ioctl(tty, KDSETMODE, KD_TEXT); if (write(tty, "\033[?25h\033[2J\033[H", 13) < 0) {} }
}
static void crash(int s) { restore(); signal(s, SIG_DFL); raise(s); }
/* Linux only leaves a graphics console, like with Ctrl+Alt+F2, if its program agrees */
static void leave(int s) { (void)s; away = 1; ioctl(tty, VT_RELDISP, 1); }
static void enter(int s) { (void)s; ioctl(tty, VT_RELDISP, VT_ACKACQ); back = 1; away = 0; }
static void hold(int how) { sigset_t u; sigemptyset(&u); sigaddset(&u, SIGUSR1); sigaddset(&u, SIGUSR2); sigprocmask(how, &u, NULL); }
static void console(void) {
  struct vt_mode m = {.mode = VT_PROCESS, .relsig = SIGUSR1, .acqsig = SIGUSR2}; struct vt_stat v; struct stat st;
  if ((tty = open("/dev/tty", O_RDWR)) < 0) return;
  hold(SIG_BLOCK); signal(SIGUSR1, leave); signal(SIGUSR2, enter); ioctl(tty, VT_SETMODE, &m);
  if (!ioctl(tty, VT_GETSTATE, &v) && !fstat(0, &st) && major(st.st_rdev) == 4 && minor(st.st_rdev) != v.v_active) away = 1;
  hold(SIG_UNBLOCK);
  if (write(tty, "\033[9;0]\033[?25l", 12) < 0) {}
}
static void nolink(const char *host) {         /* a frozen picture would look like a locked up machine */
  char b[300];
  if (tty < 0) return;
  snprintf(b, sizeof b, "\033[2J\033[HNO LINK. The server %s isn't answering. Trying again...\r\n", host);
  ioctl(tty, KDSETMODE, KD_TEXT); if (write(tty, b, strlen(b)) < 0) {}
}
static uint32_t pack(uint32_t r, uint32_t g, uint32_t b) { return (r >> (8 - rl)) << ro | (g >> (8 - gl)) << go | (b >> (8 - bl)) << bo; }
static uint32_t conv(uint16_t v) {
  uint32_t r = v >> 11 & 31, g = v >> 5 & 63, b = v & 31;
  r = r << 3 | r >> 2; g = g << 2 | g >> 4; b = b << 3 | b >> 2;
  return pack(r, g, b);
}
/* Scale2x or Scale3x: cut the corners of a dot in the colour of its neighbours. s and t: dots per row in p and o */
static void grow(const uint16_t *p, int s, uint16_t *o, int t) {
  uint16_t a = p[-s - 1], b = p[-s], c = p[1 - s], d = p[-1], e = *p, f = p[1], g = p[s - 1], h = p[s], i = p[s + 1];
  int x, y, db, bf, hd, fh, k = K - 1;
  for (y = 0; y < K; y++) for (x = 0; x < K; x++) o[y * t + x] = e;
  if (b == h || d == f) return;
  db = d == b; bf = b == f; hd = h == d; fh = f == h;
  if (db) o[0] = d;
  if (bf) o[k] = f;
  if (hd) o[k * t] = d;
  if (fh) o[k * t + k] = f;
  if (K == 2) return;
  if ((db && e != c) || (bf && e != a)) o[1] = b;
  if ((hd && e != a) || (db && e != g)) o[t] = d;
  if ((bf && e != i) || (fh && e != c)) o[t + 2] = f;
  if ((fh && e != g) || (hd && e != i)) o[2 * t + 1] = h;
}
/* Grow a dot twice, to K*K times its size, and shrink that to K x K with the average colours */
static void soften(int x, int y, uint32_t *out) {
  uint16_t n[25], m[81], q[9]; const uint16_t *p = n + 12; int i, j, u, v, k = K * K;
  for (j = 0; j < 5; j++) for (i = 0; i < 5; i++) {
    int a = x + i - 2, b = y + j - 2;
    n[j * 5 + i] = pic[(b < 0 ? 0 : b < H ? b : H - 1) * W + (a < 0 ? 0 : a < W ? a : W - 1)];
  }
  for (j = -1; j < 2; j++) for (i = -1; i < 2; i++) if (p[j * 5 + i] != *p) goto edge;
  for (i = 0; i < k; i++) out[i] = conv(*p);
  return;
edge:
  for (j = 0; j < 3; j++) for (i = 0; i < 3; i++) grow(p + (j - 1) * 5 + i - 1, 5, m + (j * 9 + i) * K, 9);
  for (v = 0; v < K; v++) for (u = 0; u < K; u++, out++) {
    uint32_t r = 0, g = 0, b = 0;
    grow(m + (K + v) * 9 + K + u, 9, q, K);
    for (i = 1; i < k && q[i] == q[0]; i++) {}
    if (i == k) { *out = conv(q[0]); continue; }
    for (i = 0; i < k; i++) { uint32_t w = q[i], a = w >> 11, c = w >> 5 & 63, d = w & 31; r += a << 3 | a >> 2; g += c << 2 | c >> 4; b += d << 3 | d >> 2; }
    *out = pack(r / k, g / k, b / k);
  }
}
static void blitsmooth(void) {
  uint32_t o[9]; int x, y, u, v;
  hold(SIG_BLOCK);
  if (back) { back = 0; memset(dirty, 1, (size_t)W * H); }
  for (y = 0; y < H && !away; y++) for (x = 0; x < W; x++) {
    int top = sh - (H - y) * K;
    if (!dirty[y * W + x]) continue;
    dirty[y * W + x] = 0; soften(x, y, o);
    for (v = 0; v < K; v++) for (u = 0; u < K; u++) if (top + v >= 0 && x * K + u < sw) {
      uint8_t *d = fb + (size_t)(top + v) * stride + (size_t)(x * K + u) * (bpp / 8);
      if (bpp == 32) *(uint32_t *)d = o[v * K + u]; else *(uint16_t *)d = (uint16_t)o[v * K + u];
    }
  }
  hold(SIG_UNBLOCK);
}
static void touch(size_t at, size_t n) {       /* these dots are new. With -a, they change those up to 2 dots away, too */
  if (!smooth) { memset(dirty + at / W, 1, (at + n - 1) / W - at / W + 1); return; }
  while (n) {
    int x = (int)(at % W), y = (int)(at / W), w = n < (size_t)(W - x) ? (int)n : W - x, j;
    int l = x > 2 ? x - 2 : 0, r = x + w + 2 < W ? x + w + 2 : W;
    for (j = y > 2 ? y - 2 : 0; j <= y + 2 && j < H; j++) memset(dirty + j * W + l, 1, (size_t)(r - l));
    at += (size_t)w; n -= (size_t)w;
  }
}
static void blit(void) {                       /* bottom-aligned, every dot becomes K x K */
  static uint8_t *line; int x, y, i, bytes = bpp / 8;
  line = realloc(line, (size_t)(W * K + K) * 4);
  hold(SIG_BLOCK);                             /* no switch to another console while drawing */
  if (back) { back = 0; memset(dirty, 1, (size_t)H); }
  for (y = 0; y < H && !away; y++) {
    int top = sh - (H - y) * K, n = 0;
    if (!dirty[y]) continue;
    dirty[y] = 0;
    for (x = 0; x < W && n < sw; x++) {
      uint32_t c = conv(pic[y * W + x]);
      for (i = 0; i < K && n < sw; i++, n++) { if (bytes == 4) ((uint32_t *)line)[n] = c; else ((uint16_t *)line)[n] = (uint16_t)c; }
    }
    for (i = 0; i < K; i++) if (top + i >= 0 && top + i < sh) memcpy(fb + (size_t)(top + i) * stride, line, (size_t)n * bytes);
  }
  hold(SIG_UNBLOCK);
}
static int dial(const char *host, const char *port) {
  struct addrinfo h = {0}, *a, *p; int s = -1;
  h.ai_socktype = SOCK_STREAM;
  if (getaddrinfo(host, port, &h, &a)) return -1;
  for (p = a; p; p = p->ai_next) {
    struct timeval tv = {8, 0};
    if ((s = socket(p->ai_family, p->ai_socktype, 0)) < 0) continue;
    setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, &tv, sizeof tv); setsockopt(s, SOL_SOCKET, SO_SNDTIMEO, &tv, sizeof tv);
    if (!connect(s, p->ai_addr, p->ai_addrlen)) break;
    close(s); s = -1;
  }
  freeaddrinfo(a); return s;
}
static void tell(const char *host, const char *port, const char *id, int ch) { /* ch 0: leave the town */
  char b[200], r[500]; int s;
  if (ch && !((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9') || ch == '!' || ch == '?')) return;
  if ((s = dial(host, port)) < 0) return;
  snprintf(b, sizeof b, "{\"id\":\"%s\",\"k\":\"%c\"}", id, ch ? ch : '-');
  snprintf(r, sizeof r, "POST /%s HTTP/1.0\r\nHost: x\r\nContent-Length: %d\r\n\r\n%s", ch ? "key" : "leave", (int)strlen(b), b);
  if (write(s, r, strlen(r)) > 0 && read(s, r, sizeof r) < 0) {}
  close(s);
}
static void key(const char *host, const char *port, const char *id) {
  static int seq; char c;                      /* F5 is Esc [ [ E on the Linux console, arrows are Esc [ A, F6 is Esc [ 1 7 ~ */
  if (read(0, &c, 1) != 1) return;
  if (c == 27) seq = 1;
  else if (seq && seq < 3 && c == '[') seq++;
  else if (seq < 2) { seq = 0; tell(host, port, id, c); }
  else if (seq == 3 && c == 'E') quit = 1;
  else if (c >= '@') seq = 0;
}
static int need(int s, uint8_t *p, size_t n, const char *host, const char *port, const char *id) {
  static time_t beat;
  while (n && !quit) {
    if (time(NULL) != beat) { beat = time(NULL); if (send(s, ".", 1, MSG_DONTWAIT) < 0 && errno != EAGAIN) return -1; }
    struct pollfd f[2] = {{s, POLLIN, 0}, {0, POLLIN, 0}};
    int r = poll(f, tset ? 2 : 1, 8000);
    if (r == 0) return -1;
    if (r < 0) { if (errno == EINTR) continue; return -1; }
    if (tset && f[1].revents & POLLIN) key(host, port, id);
    if (f[0].revents) { ssize_t k = read(s, p, n); if (k <= 0) return -1; p += k; n -= (size_t)k; }
  }
  return quit ? -1 : 0;
}
static void esc(char *o, size_t cap, const char *s) {
  size_t n = 0; for (; *s && n + 4 < cap; s++) { unsigned char c = (unsigned char)*s; if ((c >= '0' && c <= '9') || (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c == '-' || c == '.') o[n++] = (char)c; else n += (size_t)sprintf(o + n, "%%%02X", c); } o[n] = 0;
}
static void usage(FILE *out, const char *self) {
  fprintf(out,
    "Usage: %s SERVER [options]\n"
    "Show one screen of Model Citizens on the Linux console.\n"
    "SERVER is a hostname or IP address. You need read/write access to the\n"
    "framebuffer (usually via the video group).\n"
    "\n"
    "  -p N       Position in the row, left to right (-99 to 99, default -1)\n"
    "  -n NAME    Screen name (default Tiny)\n"
    "  -i INCHES  Screen diagonal in inches (5 to 90, default 10.2)\n"
    "  -s STYLE   0 chunky (default), 1 16-bit, 2 fine\n"
    "  -a         Smooth the edges, if a dot is 2x2 or 3x3 pixels\n"
    "  -b NAME    Building to start with (default automatic)\n"
    "             messe, station, blink, pizza, lounge, hack, rocket, court,\n"
    "             square, hut\n"
    "  -r MINUTES Change the scene after this time (0 to 240, default 10, 0 never)\n"
    "  -f FPS     Frames per second (2 to 30, default 12)\n"
    "  -P PORT    Server port (default 4040)\n"
    "  -d PATH    Framebuffer device (default /dev/fb0) or test file\n"
    "  -t WxH     Test mode. Overwrite the -d file with raw 32-bit pixels\n"
    "             (64 to 8192 per dimension). Use a disposable file.\n"
    "  -h, --help Show this help and exit\n"
    "\n"
    "Keys: D ducks, T talk, P pizza, L launch, J jump, S snowstorm. Letters\n"
    "and digits light up the tower windows. F5 or Ctrl+C quits.\n"
    "\n"
    "Examples:\n"
    "  %s 192.168.1.10 -p -2 -n S10 -i 10.2 -b station\n"
    "  %s localhost -t 800x600 -d town.raw\n", self, self, self);
}

int main(int argc, char **argv) {
  const char *host = NULL, *self = argv[0], *port = "4040", *pos = "-1", *style = "0", *name = "Tiny", *inch = "10.2", *bld = "", *turn = "10", *fps = "12", *dev = "/dev/fb0", *test = NULL;
  char id[40], nm[80], bd[40]; int o, fd, aa = 0;
  if (argc > 1 && argv[1][0] != '-') { host = argv[1]; argv[1] = argv[0]; argv++; argc--; } /* server first, then options */
  static const struct option opts[] = {{"help", no_argument, NULL, 'h'}, {0}};
  while ((o = getopt_long(argc, argv, "hap:s:n:i:b:r:f:d:P:t:", opts, NULL)) != -1) switch (o) {
    case 'h': usage(stdout, self); return 0;
    case 'a': aa = 1; break;
    case 'p': pos = optarg; break; case 's': style = optarg; break; case 'n': name = optarg; break; case 'i': inch = optarg; break;
    case 'b': bld = optarg; break; case 'r': turn = optarg; break; case 'f': fps = optarg; break; case 'd': dev = optarg; break; case 'P': port = optarg; break; case 't': test = optarg; break;
    default: usage(stderr, self); return 2; }
  if (!host && optind < argc) host = argv[optind];
  if (!host) { usage(stderr, self); return 2; }
  if (test && (sscanf(test, "%dx%d", &sw, &sh) != 2 || sw < 64 || sh < 64 || sw > 8192 || sh > 8192)) { fprintf(stderr, "%s: -t needs WxH, each 64 to 8192, e.g. 1400x1050\n", self); return 2; }
  if ((fd = open(dev, O_RDWR | (test ? O_CREAT : 0), 0644)) < 0) { perror(dev); fprintf(stderr, "Are you in group \"video\"? Is there a framebuffer?\n"); return 1; }
  if (test) {
    bpp = 32; stride = sw * 4; ro = 16; go = 8; rl = gl = bl = 8; fblen = (size_t)stride * sh; if (ftruncate(fd, (off_t)fblen)) return 1;
  } else {
    struct fb_var_screeninfo v; struct fb_fix_screeninfo f;
    if (ioctl(fd, FBIOGET_VSCREENINFO, &v) || ioctl(fd, FBIOGET_FSCREENINFO, &f)) { perror("framebuffer"); return 1; }
    sw = (int)v.xres; sh = (int)v.yres; bpp = (int)v.bits_per_pixel; stride = (int)f.line_length;
    ro = (int)v.red.offset; go = (int)v.green.offset; bo = (int)v.blue.offset; rl = (int)v.red.length; gl = (int)v.green.length; bl = (int)v.blue.length; fblen = f.smem_len;
    if ((bpp != 32 && bpp != 16) || rl > 8 || gl > 8 || bl > 8) { fprintf(stderr, "Screen uses %d bits per dot; 16 or 32 needed.\n", bpp); return 1; }
  }
  fb = mmap(NULL, fblen, PROT_READ | PROT_WRITE, MAP_SHARED, fd, 0);
  if (fb == MAP_FAILED) { perror("mmap"); return 1; }
  signal(SIGINT, stop); signal(SIGTERM, stop); signal(SIGHUP, stop); signal(SIGQUIT, stop); signal(SIGTSTP, SIG_IGN); signal(SIGPIPE, SIG_IGN); atexit(restore);
  signal(SIGSEGV, crash); signal(SIGBUS, crash); signal(SIGFPE, crash); signal(SIGABRT, crash);
  if (isatty(0) && !tcgetattr(0, &told)) { struct termios t = told; t.c_lflag &= ~(tcflag_t)(ICANON | ECHO); t.c_iflag &= ~(tcflag_t)IXON; t.c_cc[VMIN] = 0; t.c_cc[VTIME] = 0; tcsetattr(0, TCSANOW, &t); tset = 1; }
  if (!test) console();
  snprintf(id, sizeof id, "t%lx%x", (long)time(NULL), (unsigned)getpid()); esc(nm, sizeof nm, name); esc(bd, sizeof bd, bld);
  while (!quit) {
    char rq[500]; uint8_t h[16]; int s = dial(host, port), nl = 0; uint32_t len;
    if (s < 0) { nolink(host); sleep(2); continue; }
    snprintf(rq, sizeof rq, "POST /tiny/feed?id=%s&name=%s&pos=%d&look=%d&inch=%.1f&w=%d&h=%d&fps=%d&turn=%.1f&bld=%s HTTP/1.0\r\nHost: x\r\nContent-Length: 2000000000\r\n\r\n", id, nm, atoi(pos), atoi(style), atof(inch), sw, sh, atoi(fps), atof(turn), bd);
    if (write(s, rq, strlen(rq)) < 0) { close(s); nolink(host); sleep(2); continue; }
    while (nl < 2 && !need(s, h, 1, host, port, id)) { if (h[0] == '\n') nl++; else if (h[0] != '\r') nl = 0; }
    if (nl == 2 && !need(s, h, 10, host, port, id) && !memcmp(h, "TT1\n", 4)) {
      W = h[4] | h[5] << 8; H = h[6] | h[7] << 8; K = h[8] | h[9] << 8;
      if (W > 0 && H > 0 && K > 0 && W <= 4096 && H <= 4096 && K <= 64) {
        pic = realloc(pic, (size_t)W * H * 2); dirty = realloc(dirty, (size_t)W * H); memset(pic, 0, (size_t)W * H * 2); memset(dirty, 1, (size_t)W * H);
        smooth = aa && (K == 2 || K == 3);
        if (tty >= 0) ioctl(tty, KDSETMODE, KD_GRAPHICS);
        while (!need(s, h, 4, host, port, id)) {
          size_t i = 0, at = 0, total = (size_t)W * H;
          len = h[0] | h[1] << 8 | h[2] << 16 | (uint32_t)h[3] << 24;
          if (len > total * 6 + 64) break;
          if (len > incap) inbuf = realloc(inbuf, incap = len);
          if (need(s, inbuf, len, host, port, id)) break;
          while (i + 4 <= len) {
            size_t n = (size_t)(inbuf[i + 2] | inbuf[i + 3] << 8), k; at += (size_t)(inbuf[i] | inbuf[i + 1] << 8); i += 4;
            if (at + n > total || i + n * 2 > len) break;
            for (k = 0; k < n; k++, i += 2) pic[at + k] = (uint16_t)(inbuf[i] | inbuf[i + 1] << 8);
            if (n) touch(at, n);
            at += n;
          }
          if (smooth) blitsmooth(); else blit();
        }
      }
    }
    if (quit) tell(host, port, id, 0);
    close(s); if (!quit) { nolink(host); sleep(1); }
  }
  return 0;
}
