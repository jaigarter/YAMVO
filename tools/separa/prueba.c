/* clang -O3 -march=native -ffp-contract=fast -DNATIVO prueba.c -lm && ./a.out pesos.bin entrada.f32 salida.f32 */
#include "separa.c"
#include <stdio.h>
int main(int c, char **v) { FILE *f = fopen(v[1], "rb"); fseek(f, 0, 2); long n = ftell(f); rewind(f); if (fread(pesos(n), 1, n, f) != (usz)n) return 1; fclose(f); prepara(); printf("usados %ld de %ld\n", (long)((char *)cur - (char *)0) & 0, n);
  f = fopen(v[2], "rb"); if (fread(entrada(), 4, 2 * LEN, f) != 2 * LEN) return 2; fclose(f); for (int i = 0; i < 13; i++) separa(i); f = fopen(v[3], "wb"); fwrite(salida(), 4, 8 * LEN, f); return 0; }
