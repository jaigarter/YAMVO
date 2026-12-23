/* Separador de canciones: SCNet (Tong et al., ICASSP 2024; código y pesos MIT, starrytong/SCNet) escrito a mano en C,
   para que quepa en el navegador sin librerías. Un trozo de 11 s entra en estéreo y salen batería, bajo, resto y voz.
   Todo se guarda como [frecuencia][tiempo][canal], así cada capa es una multiplicación de matrices.
   clang --target=wasm32 … lo compila (ver compila.sh); con -DNATIVO se prueba fuera del navegador. */
typedef float V __attribute__((vector_size(16), aligned(4)));
typedef int VI __attribute__((vector_size(16), aligned(4)));
typedef unsigned long usz;
#define T0 476
#define NF 2049
#define HOP 1024
#define FFT 4096
#define LEN (HOP * (T0 - 1))
#ifdef NATIVO
#include <math.h>
#include <stdlib.h>
#define API
static void *grab(usz n) { return calloc(n + 64, 1); }
static double Sin(double x) { return sin(x); }
#else
#define API __attribute__((visibility("default")))
__attribute__((import_module("m"), import_name("sin"))) double Sin(double);
extern unsigned char __heap_base;
static usz top;
static void *grab(usz n) {
  if (!top) top = ((usz)&__heap_base + 63) & ~63ul;
  usz p = top; top += (n + 63) & ~63ul; usz have = __builtin_wasm_memory_size(0) * 65536ul;
  if (top > have && __builtin_wasm_memory_grow(0, (top - have + 65535) / 65536) == (usz)-1) __builtin_trap();
  return (void *)p;
}
#endif
#ifdef RELAX
#define MA(a, b, c) __builtin_wasm_relaxed_madd_f32x4(a, b, c)
#else
#define MA(a, b, c) ((a) * (b) + (c))
#endif
#define S(x) ((V){(x), (x), (x), (x)})
#define L(p) (*(const V *)(p))
#define ST(p, v) (*(V *)(p) = (v))
static inline float rt(float x) { return __builtin_sqrtf(x); }

/* ---------- C += A·W, con W empaquetada en tiras de 8 columnas ---------- */
typedef struct { int k, n; float *w; } Mat;
#define ROW(r) { V a = S(A[r * la + k]); c##r##0 = MA(a, w0, c##r##0); c##r##1 = MA(a, w1, c##r##1); }
#define DEC(r) V c##r##0 = L(C + r * lc), c##r##1 = L(C + r * lc + 4);
#define PUT(r) ST(C + r * lc, c##r##0); ST(C + r * lc + 4, c##r##1);
#define KERN(name, X) static void name(int K, const float *A, int la, const float *W, float *C, int lc) { X(DEC) for (int k = 0; k < K; k++, W += 8) { V w0 = L(W), w1 = L(W + 4); X(ROW) } X(PUT) }
#define X4(f) f(0) f(1) f(2) f(3)
#define X1(f) f(0)
#define X6(f) X4(f) f(4) f(5)
KERN(k4, X4) KERN(k1, X1)
#ifdef RELAX
KERN(k6, X6)
#endif
static void gemm(int M, const float *A, int la, const Mat *w, float *C, int lc) {
  for (int j = 0; j < w->n; j += 8) { const float *W = w->w + (usz)j * w->k; int i = 0;
#ifdef RELAX
    for (; i + 6 <= M; i += 6) k6(w->k, A + (usz)i * la, la, W, C + (usz)i * lc + j, lc);
#endif
    for (; i + 4 <= M; i += 4) k4(w->k, A + (usz)i * la, la, W, C + (usz)i * lc + j, lc);
    for (; i < M; i++) k1(w->k, A + (usz)i * la, la, W, C + (usz)i * lc + j, lc);
  }
}

/* ---------- Curvas ---------- */
static inline V vexp(V x) {
  V lo = S(-87.f), hi = S(87.f); x = (V)(((VI)(x > hi) & (VI)hi) | (~(VI)(x > hi) & (VI)x)); x = (V)(((VI)(x < lo) & (VI)lo) | (~(VI)(x < lo) & (VI)x));
  V z = x * S(1.44269504f) + S(12582912.f); VI n = (VI)z - (VI)S(12582912.f); z -= S(12582912.f);
  x = x - z * S(.693359375f) + z * S(2.12194440e-4f);
  V p = S(1.9875691500e-4f); p = p * x + S(1.3981999507e-3f); p = p * x + S(8.3334519073e-3f); p = p * x + S(4.1665795894e-2f); p = p * x + S(1.6666665459e-1f); p = p * x + S(5.0000001201e-1f); p = p * x * x + x + S(1.f);
  return p * (V)((n + 127) << 23);
}
static inline V vsig(V x) { return S(1.f) / (S(1.f) + vexp(-x)); }
static inline V vtanh(V x) { V e = vexp(x + x); return S(1.f) - S(2.f) / (e + S(1.f)); }
static void gelu(float *x, usz n) {
  for (usz i = 0; i < n; i += 4) { V v = L(x + i), a = v * S(.70710678f); VI neg = a < S(0.f); a = (V)((VI)a & 0x7fffffff); V t = S(1.f) / (S(1.f) + S(.3275911f) * a);
    V p = ((((S(1.061405429f) * t + S(-1.453152027f)) * t + S(1.421413741f)) * t + S(-.284496736f)) * t + S(.254829592f)) * t * vexp(-a * a); /* 1 - erf|a| */
    V q = (V)((neg & (VI)(p * S(.5f))) | (~neg & (VI)(S(1.f) - p * S(.5f)))); ST(x + i, v * q); }
}

/* ---------- Pesos: vienen en coma flotante de 16 bits, en el orden en que se usan ---------- */
static const unsigned short *cur;
static float half(unsigned short h) { union { unsigned u; float f; } o, m; m.u = 113u << 23; o.u = (h & 0x7fffu) << 13; unsigned e = o.u & (0x7c00u << 13); o.u += (127 - 15) << 23; if (e == (0x7c00u << 13)) o.u += (128 - 16) << 23; else if (!e) { o.u += 1 << 23; o.f -= m.f; } o.u |= (unsigned)(h & 0x8000u) << 16; return o.f; }
static float *vec(int n) { float *p = grab(n * 4ul); for (int i = 0; i < n; i++) p[i] = half(*cur++); return p; }
static Mat mat(int n, int k) { Mat m = {k, n, grab((usz)n * k * 4)}; for (int i = 0; i < n; i++) for (int j = 0; j < k; j++) m.w[(usz)(i & ~7) * k + j * 8 + (i & 7)] = half(*cur++); return m; }

typedef struct { float *g, *b; } Norm;
typedef struct { Norm n1; Mat a[3]; float *ab, *dw, *db; Norm n2; Mat c; float *cb; int ch, h; } Conv;
typedef struct { int s, k; Mat w[16]; float *b; } Band;
typedef struct { Mat x, h; float *b; } Lstm;
typedef struct { int ci, co; Band d[3]; Conv m[3][3]; Mat g[9]; float *gb; int in[4], out[4]; } Enc;
typedef struct { int ci, co; Mat f[9]; float *fb; Band u[3]; } Dec;
typedef struct { Norm n[2]; Lstm l[2][2]; Mat lin[2]; float *lb[2]; int c; } Dual;
static Enc E[3]; static Dec D[3]; static Dual P[6]; static const int CH[4] = {4, 32, 64, 128}, STR[3] = {1, 4, 16}, KER[3] = {3, 4, 16}, DEP[3] = {3, 2, 1};
static Norm norm(int c) { Norm n; n.g = vec(c); n.b = vec(c); return n; }
static int up(double x) { int i = (int)x; return i < x ? i + 1 : i; }
static float *tw, *win, *mix, *res, *buf[8]; static Mat F1, F2; static volatile int prog;

API float *entrada(void) { return mix; }
API float *salida(void) { return res; }
API unsigned short *pesos(int n) { cur = grab(n); return (unsigned short *)cur; }
API void prepara(void) {
  int F = NF;
  for (int i = 0; i < 3; i++) { Enc *e = E + i; e->ci = CH[i]; e->co = CH[i + 1]; e->in[0] = 0; e->in[1] = up(F * .175); e->in[2] = up(F * (.175 + .392)); e->in[3] = F; e->out[0] = 0;
    for (int b = 0; b < 3; b++) { Band *d = e->d + b; d->s = STR[b]; d->k = KER[b]; for (int k = 0; k < d->k; k++) d->w[k] = mat(e->co, e->ci); d->b = vec(e->co); int n = e->in[b + 1] - e->in[b]; e->out[b + 1] = e->out[b] + (d->s == 1 ? n : (n + d->s - 1) / d->s);
      for (int q = 0; q < DEP[b]; q++) { Conv *c = &e->m[b][q]; c->ch = e->co; c->h = e->co / 4; c->n1 = norm(c->ch); for (int k = 0; k < 3; k++) c->a[k] = mat(2 * c->h, c->ch); c->ab = vec(2 * c->h); c->dw = vec(3 * c->h); c->db = vec(c->h); c->n2 = norm(c->h); c->c = mat(c->ch, c->h); c->cb = vec(c->ch); } }
    for (int k = 0; k < 9; k++) e->g[k] = mat(e->co, e->co); e->gb = vec(e->co); F = e->out[3]; }
  for (int i = 0; i < 6; i++) { Dual *p = P + i; int c = p->c = i & 1 ? 256 : 128; for (int q = 0; q < 2; q++) { p->n[q] = norm(c); for (int d = 0; d < 2; d++) { p->l[q][d].x = mat(4 * c, c); p->l[q][d].h = mat(4 * c, c); p->l[q][d].b = vec(4 * c); } p->lin[q] = mat(c, 2 * c); p->lb[q] = vec(c); } }
  for (int i = 0; i < 3; i++) { Dec *d = D + i; d->ci = CH[3 - i]; d->co = i == 2 ? 16 : CH[2 - i]; for (int k = 0; k < 9; k++) d->f[k] = mat(2 * d->ci, d->ci); d->fb = vec(2 * d->ci); for (int b = 0; b < 3; b++) { d->u[b].s = STR[b]; d->u[b].k = KER[b]; for (int k = 0; k < KER[b]; k++) d->u[b].w[k] = mat(d->co, d->ci); d->u[b].b = vec(d->co); } }
  /* Fourier en el tiempo, como matrices */
  int H = T0 / 2 + 1, W = (2 * H + 7) & ~7, X = (T0 + 7) & ~7; F1 = (Mat){T0, W, grab((usz)W * T0 * 4)}; F2 = (Mat){2 * H, X, grab((usz)X * 2 * H * 4)}; double PI2 = 6.283185307179586, q = 1 / __builtin_sqrt((double)T0);
  for (int f = 0; f < H; f++) for (int t = 0; t < T0; t++) { int m = (f * t) % T0; float c = Sin(PI2 * m / T0 + PI2 / 4) * q, s = Sin(PI2 * m / T0) * q, k = f == 0 || f == H - 1 ? 1 : 2;
#define AT(M, i, j) M.w[(usz)((i) & ~7) * M.k + (j) * 8 + ((i) & 7)]
    AT(F1, f, t) = c; AT(F1, H + f, t) = -s; AT(F2, t, f) = c * k; AT(F2, t, H + f) = -s * k; }
  tw = grab(FFT * 4); for (int i = 0; i < FFT / 2; i++) { tw[2 * i] = Sin(PI2 * i / FFT + PI2 / 4); tw[2 * i + 1] = -Sin(PI2 * i / FFT); }
  mix = grab(2ul * LEN * 4); res = grab(8ul * LEN * 4);
  usz big[8] = {(usz)NF * T0 * 16, (usz)616 * T0 * 64, (usz)616 * T0 * 32, (usz)186 * T0 * 64, (usz)57 * T0 * 256, (usz)616 * T0 * 32, (usz)57 * T0 * 256, (usz)T0 * 1100 + 65536}; for (int i = 0; i < 8; i++) buf[i] = grab(big[i] * 4);
}

/* ---------- Capas ---------- */
static void gnorm(float *x, usz n, int c, Norm N, float *o) { /* un solo grupo: media y varianza de todo el bloque */
  double m = 0, v = 0; for (usz i = 0; i < n; i++) { V s = S(0.f), q = s; float *p = x + i * c; for (int j = 0; j < c; j += 4) { V a = L(p + j); s += a; q += a * a; } m += (double)(s[0] + s[1] + s[2] + s[3]); v += (double)(q[0] + q[1] + q[2] + q[3]); }
  double t = (double)n * c; m /= t; v = v / t - m * m; V a = S((float)-m), k = S((float)(1 / __builtin_sqrt(v + 1e-5)));
  for (usz i = 0; i < n; i++) for (int j = 0; j < c; j += 4) ST(o + i * c + j, (L(x + i * c + j) + a) * k * L(N.g + j) + L(N.b + j));
}
static void fill(float *o, usz n, const float *b, int c) { for (usz i = 0; i < n; i++) for (int j = 0; j < c; j += 4) ST(o + i * c + j, L(b + j)); }
static void glu(const float *x, float *o, usz n, int c) { for (usz i = 0; i < n; i++) for (int j = 0; j < c; j += 4) ST(o + i * c + j, L(x + i * 2 * c + j) * vsig(L(x + i * 2 * c + c + j))); }
static void conv1(const Conv *c, float *x) { /* x: [T][C], se suma a sí misma */
  float *a = buf[7], *b = a + T0 * 128 + 64, *d = b + T0 * 64 + 64; int C = c->ch, h = c->h;
  gnorm(x, T0, C, c->n1, a); fill(b, T0, c->ab, 2 * h); for (int k = 0; k < 3; k++) { int s = k - 1, t0 = s < 0 ? 1 : 0, n = T0 - (s ? 1 : 0); gemm(n, a + (t0 + s) * C, C, &c->a[k], b + t0 * 2 * h, 2 * h); }
  glu(b, d, T0, h); for (int t = 0; t < T0; t++) for (int j = 0; j < h; j += 4) { V v = L(c->db + j) + L(d + t * h + j) * L(c->dw + h + j); if (t) v += L(d + (t - 1) * h + j) * L(c->dw + j); if (t < T0 - 1) v += L(d + (t + 1) * h + j) * L(c->dw + 2 * h + j); ST(b + t * h + j, v); }
  gnorm(b, T0, h, c->n2, b); for (int i = 0; i < T0 * h; i += 4) { V v = L(b + i); ST(b + i, v * vsig(v)); }
  for (int t = 0; t < T0; t++) for (int j = 0; j < C; j += 4) ST(x + t * C + j, L(x + t * C + j) + L(c->cb + j)); gemm(T0, b, h, &c->c, x, C);
}
static void conv3(const Mat *w, const float *bias, const float *x, float *o, int F, int ci, int co) {
  fill(o, (usz)F * T0, bias, co);
  for (int f = 0; f < F; f++) for (int kf = 0; kf < 3; kf++) { int g = f + kf - 1; if (g < 0 || g >= F) continue; for (int kt = 0; kt < 3; kt++) { int s = kt - 1, t0 = s < 0 ? 1 : 0, n = T0 - (s ? 1 : 0); gemm(n, x + ((usz)g * T0 + t0 + s) * ci, ci, w + kf * 3 + kt, o + ((usz)f * T0 + t0) * co, co); } }
}
static void down(const Enc *e, const float *x, float *skip) {
  for (int b = 0; b < 3; b++) { const Band *d = e->d + b; int n = e->in[b + 1] - e->in[b], m = e->out[b + 1] - e->out[b], pad = d->s == 1 ? d->k - 1 : m * d->s - n, l = pad / 2;
    for (int f = 0; f < m; f++) { float *o = skip + (usz)(e->out[b] + f) * T0 * e->co; fill(o, T0, d->b, e->co); for (int k = 0; k < d->k; k++) { int g = f * d->s + k - l; if (g >= 0 && g < n) gemm(T0, x + (usz)(e->in[b] + g) * T0 * e->ci, e->ci, &d->w[k], o, e->co); }
      for (int q = 0; q < DEP[b]; q++) conv1(&e->m[b][q], o); gelu(o, (usz)T0 * e->co); } }
}
static void upp(const Dec *d, const Enc *e, const float *x, float *o) {
  fill(o, (usz)e->in[3] * T0, d->u[0].b, d->co);
  for (int b = 0; b < 3; b++) { const Band *u = d->u + b; int n = e->in[b + 1] - e->in[b], m = e->out[b + 1] - e->out[b], full = (m - 1) * u->s + u->k, l = (full > n ? full - n : n - full) / 2;
    if (b) fill(o + (usz)e->in[b] * T0 * d->co, (usz)n * T0, u->b, d->co);
    for (int f = 0; f < m; f++) for (int k = 0; k < u->k; k++) { int g = f * u->s + k - l; if (g >= 0 && g < n) gemm(T0, x + (usz)(e->out[b] + f) * T0 * d->ci, d->ci, &u->w[k], o + (usz)(e->in[b] + g) * T0 * d->co, d->co); } }
}
/* LSTM en los dos sentidos: N secuencias a la vez, separadas `sb`; cada paso avanza `st` */
static void lstm(const Lstm *l, const float *x, float *o, int H, int steps, int N, usz st, usz sb) {
  float *g = buf[7], *h = g + (usz)N * 4 * H, *c = h + (usz)N * H;
  for (int d = 0; d < 2; d++) { for (usz i = 0; i < (usz)N * H; i++) h[i] = c[i] = 0;
    for (int s = 0; s < steps; s++) { int t = d ? steps - 1 - s : s; fill(g, N, l[d].b, 4 * H); gemm(N, x + t * st * H, sb * H, &l[d].x, g, 4 * H); if (s) gemm(N, h, H, &l[d].h, g, 4 * H);
      for (int n = 0; n < N; n++) { float *G = g + (usz)n * 4 * H, *y = o + (t * st + n * sb) * 2 * H + d * H; for (int j = 0; j < H; j += 4) { V C = vsig(L(G + H + j)) * L(c + n * H + j) + vsig(L(G + j)) * vtanh(L(G + 2 * H + j)), q = vsig(L(G + 3 * H + j)) * vtanh(C); ST(c + n * H + j, C); ST(h + n * H + j, q); ST(y + j, q); } } } }
}
static float *big2; 
static void dual(const Dual *p, float *x, float *tmp, int F, int T) {
  int C = p->c; usz n = (usz)F * T; for (int q = 0; q < 2; q++) { gnorm(x, n, C, p->n[q], tmp); if (!q) lstm(p->l[0], tmp, big2, C, F, T, T, 1); else lstm(p->l[1], tmp, big2, C, T, F, 1, T);
    for (usz i = 0; i < n; i++) for (int j = 0; j < C; j += 4) ST(x + i * C + j, L(x + i * C + j) + L(p->lb[q] + j)); gemm(n, big2, 2 * C, &p->lin[q], x, C); }
}
/* ---------- Fourier del audio (4096) ---------- */
static void fft(float *a) {
  for (int i = 1, j = 0; i < FFT; i++) { int b = FFT >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { float r = a[2 * i], m = a[2 * i + 1]; a[2 * i] = a[2 * j]; a[2 * i + 1] = a[2 * j + 1]; a[2 * j] = r; a[2 * j + 1] = m; } }
  for (int n = 2; n <= FFT; n <<= 1) { int h = n >> 1, q = FFT / n; for (int i = 0; i < FFT; i += n) for (int k = 0; k < h; k++) { float wr = tw[2 * k * q], wi = tw[2 * k * q + 1], *u = a + 2 * (i + k), *v = a + 2 * (i + k + h), r = v[0] * wr - v[1] * wi, m = v[0] * wi + v[1] * wr; v[0] = u[0] - r; v[1] = u[1] - m; u[0] += r; u[1] += m; } }
}
static float at(const float *x, int i) { if (i < 0) i = -i; if (i >= LEN) i = 2 * (LEN - 1) - i; return x[i]; }

API int avance(void) { return prog; }
/* paso a paso (0…11) para que quien llama pueda enseñar el avance */
API int separa(int paso) {
  static float z[2 * FFT]; float *X = buf[0], *A = buf[1], *S1 = buf[2], *S2 = buf[3], *S3 = buf[4], *Y1 = buf[5], *Y = buf[6]; int H = T0 / 2 + 1;
  if (!big2) big2 = buf[1];
  if (paso == 0) { /* los dos canales de una vez: izquierda real, derecha imaginaria */
    for (int t = 0; t < T0; t++) { for (int i = 0; i < FFT; i++) { z[2 * i] = at(mix, t * HOP - FFT / 2 + i) / 64; z[2 * i + 1] = at(mix + LEN, t * HOP - FFT / 2 + i) / 64; } fft(z);
      for (int f = 0; f < NF; f++) { int g = (FFT - f) % FFT; float a = z[2 * f], b = z[2 * f + 1], c = z[2 * g], d = z[2 * g + 1], *o = X + ((usz)f * T0 + t) * 4; o[0] = (a + c) / 2; o[1] = (b - d) / 2; o[2] = (b + d) / 2; o[3] = (c - a) / 2; } }
    down(E, X, S1); return 1; }
  if (paso == 1) { conv3(E[0].g, E[0].gb, S1, Y1, 616, 32, 32); down(E + 1, Y1, S2); return 1; }
  if (paso == 2) { conv3(E[1].g, E[1].gb, S2, Y1, 186, 64, 64); down(E + 2, Y1, S3); conv3(E[2].g, E[2].gb, S3, Y, 57, 128, 128); return 1; }
  if (paso < 9) { int i = paso - 3, C = 128, F = 57; float *tmp = Y1; /* Y: [57][T][C] */
    dual(P + i, Y, tmp, F, i & 1 ? H : T0);
    /* al dominio de la frecuencia del tiempo, y vuelta */
    float *in = buf[7], *ou = in + 512; 
    for (int f = 0; f < F; f++) for (int j = 0; j < C; j += 8) { static float ro[8 * (T0 + 16)], rw[8 * (T0 + 16)]; int W;
      if (!(i & 1)) { float *x = Y + (usz)f * T0 * C; W = F1.n; for (int c = 0; c < 8; c++) for (int t = 0; t < T0; t++) ro[c * T0 + t] = x[t * C + j + c]; for (int k = 0; k < 8 * W; k++) rw[k] = 0; gemm(8, ro, T0, &F1, rw, W); float *o = tmp + (usz)f * H * 2 * C; for (int c = 0; c < 8; c++) for (int t = 0; t < H; t++) { o[t * 2 * C + j + c] = rw[c * W + t]; o[t * 2 * C + C + j + c] = rw[c * W + H + t]; } }
      else { float *x = Y + (usz)f * H * 2 * C; W = F2.n; for (int c = 0; c < 8; c++) for (int t = 0; t < H; t++) { ro[c * 2 * H + t] = x[t * 2 * C + j + c]; ro[c * 2 * H + H + t] = x[t * 2 * C + C + j + c]; } for (int k = 0; k < 8 * W; k++) rw[k] = 0; gemm(8, ro, 2 * H, &F2, rw, W); float *o = tmp + (usz)f * T0 * C; for (int c = 0; c < 8; c++) for (int t = 0; t < T0; t++) o[t * C + j + c] = rw[c * W + t]; } }
    (void)in; (void)ou; usz n = i & 1 ? (usz)F * T0 * C : (usz)F * H * 2 * C; for (usz k = 0; k < n; k++) Y[k] = tmp[k]; return 1; }
  if (paso < 12) { int i = paso - 9; const Dec *d = D + i; const Enc *e = E + 2 - i; float *sk = i == 0 ? S3 : i == 1 ? S2 : S1, *x = i == 0 ? Y : Y1, *o = i == 2 ? X : Y1; int F = e->out[3], c = d->ci; usz n = (usz)F * T0 * c; for (usz k = 0; k < n; k += 4) ST(x + k, L(x + k) + L(sk + k));
    conv3(d->f, d->fb, x, A, F, c, 2 * c); glu(A, sk, (usz)F * T0, c); upp(d, e, sk, o); return 1; }
  for (usz i = 0; i < 8ul * LEN; i++) res[i] = 0;
  for (int s = 0; s < 4; s++) for (int t = 0; t < T0; t++) { /* izquierda + i·derecha y una sola transformada */
    for (int f = 0; f < NF; f++) { float *o = X + ((usz)f * T0 + t) * 16 + s * 4, a = o[0], b = o[1], c = o[2], d = o[3]; int g = (FFT - f) % FFT; if (f == 0 || f == FFT / 2) b = d = 0; z[2 * f] = a - d; z[2 * f + 1] = -(b + c); if (g != f) { z[2 * g] = a + d; z[2 * g + 1] = -(c - b); } }
    fft(z); float *l = res + (usz)s * 2 * LEN, *r = l + LEN; for (int i = 0; i < FFT; i++) { int p = t * HOP - FFT / 2 + i; if (p >= 0 && p < LEN) { int a = (p + FFT / 2) / HOP, n = 0; for (int u = a - 3; u <= a; u++) n += u >= 0 && u < T0; l[p] += z[2 * i] / (64.f * n); r[p] -= z[2 * i + 1] / (64.f * n); } } }
  return 0;
}
