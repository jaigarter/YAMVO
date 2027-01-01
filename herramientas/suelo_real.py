"""Convierte la foto aerea (foto_aerea.py, lado 512, 2048 puntos) en suelo para el juego: aclara las sombras de los edificios, quita los
coches de la calzada, guarda aparte las marcas viales (en el canal alfa: opaco = sin marca) y apunta donde hay arboles de verdad.
Uso: python3 herramientas/suelo_real.py <fotos> <edificios.json> <vias.json> <cosas.json> <salida> x0 z0 nx nz prefijo [i_j ...]
(con una zona en un solo fichero, se repite el mismo en los tres)"""
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from multiprocessing import Pool
ENT, EDI, VIA, COS, SAL = sys.argv[1:6]; X0, Z0, NX, NZ = map(int, sys.argv[6:10]); PRE = sys.argv[10]; EXTRA = sys.argv[11:]
J = json.load(open(EDI)); E = J['edificios'] if isinstance(J, dict) else J; J2 = json.load(open(VIA)); V = J2['vias'] if isinstance(J2, dict) else J2; J3 = json.load(open(COS)); PASOS = [c for c in (J3['cosas'] if isinstance(J3, dict) else J3) if c[0] == 7]
M = 96; N = 2048; T = N + 2 * M; AZ, COT = math.radians(63.3), .73; G = nd.gaussian_filter
lee = lambda i, j: Image.open(f'{ENT}/{i}_{j}.jpg').convert('RGB')
def trozo(i, j):
    W = Image.new('RGB', (T, T))
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            if 0 <= i + a < NX and 0 <= j + b < NZ: W.paste(lee(i + a, j + b), (M + a * N, M + b * N))
    w = np.asarray(W); 
    return (w.astype(np.float32) / 255) ** 2.2
def mascara(ox, oz, que):
    im = Image.new('L', (T, T)); d = ImageDraw.Draw(im); p = lambda x, z: ((x - ox) * 4 + M, (z - oz) * 4 + M)
    if que == 'paso':
        for _, x, z, a, e, *_r in PASOS:
            x, z, a, w = x / 10, z / 10, a / 100, e / 20 + 1.5; dx, dz = math.sin(a), math.cos(a); q = [(s * 5.5, t * w) for s, t in ((1, 1), (1, -1), (-1, -1), (-1, 1))]
            d.polygon([p(x + dx * l - dz * o, z + dz * l + dx * o) for l, o in q], fill=255)
    elif que == 'via':
        for t, w, n, q in V:
            if t > 4: continue
            c = [p(q[k] / 10, q[k + 1] / 10) for k in range(0, len(q), 2)]; g = w / 10 * 4
            d.line(c, fill=255, width=max(1, round(g)), joint='curve')
            for x, y in (c[0], c[-1]): d.ellipse((x - g / 2, y - g / 2, x + g / 2, y + g / 2), fill=255)
    else:
        for e in E:
            r = e[5][0]; h = e[0] / 10 * COT; c = np.array([p(r[k] / 10, r[k + 1] / 10) for k in range(0, len(r), 2)])
            if que == 'casa':
                if e[1] < 30: d.polygon([tuple(v) for v in c], fill=255)
            else:
                s = c + np.array([math.sin(AZ), -math.cos(AZ)]) * h * 4; d.polygon([tuple(v) for v in s], fill=255)
                for k in range(len(c)): d.polygon([tuple(v) for v in (c[k - 1], c[k], s[k], s[k - 1])], fill=255)
    return np.asarray(im).astype(np.float32) / 255
def tesela(ij):
    i, j = ij; ox, oz = X0 + i * 512, Z0 + j * 512; a = trozo(i, j); via, casa, som = (mascara(ox, oz, q) for q in ('via', 'casa', 'sombra')); vm, cm = via > .5, casa > .5
    L = a @ np.array([.3, .55, .15], np.float32); az = a[..., 2] / (a[..., 0] + .004)
    # sombra: donde la geometria dice que puede haberla y ademas la foto es oscura y sin verde vivo
    cerca = G((som > .5).astype(np.float32), 14) > .03; vg = G(a[..., 1] / (a[..., 0] * .5 + a[..., 2] * .5 + .004), 3)
    os_ = np.clip((.07 - G(L, 3)) / .03, 0, 1) * np.clip((1.3 - vg) / .15, 0, 1) * np.clip((G(az, 5) - .62) / .25, 0, 1) * cerca * ~cm; os_ = G(nd.grey_closing(os_, 13), 1.3) * ~cm
    w = os_ + 1e-4; am = np.stack([G(a[..., k] * w, 12) / G(w, 12) for k in range(3)], -1); obj = np.array([.17, .165, .155], np.float32); ganl = np.clip(obj.mean() / (am.mean(-1, keepdims=True) + .004), 1.5, 9)
    am = am.mean(-1, keepdims=True) * .75 + am * .25 * np.array([1.25, 1, .7], np.float32); det = np.clip(a / (am + .003), .35, 2.6); det = (det.mean(-1, keepdims=True) * .7 + det * .3 * np.array([1.2, 1, .75], np.float32)) ** .75; b = a * (1 - os_[..., None]) + os_[..., None] * (obj * .55 + np.clip(am * ganl, 0, .3) * .45) * det
    pt = G(np.clip((.055 - L) / .04, 0, 1) * cm * (vg < 1.25), 1)[..., None]; b = b * (1 - pt) + pt * (am.mean(-1, keepdims=True) * 0 + L[..., None] * 2.2 + .035) * np.array([1.06, 1, .92], np.float32)   # patios y sombras de las azoteas
    # copas: verde oscuro y rugoso
    rug = np.sqrt(np.maximum(0, G(L * L, 4) - G(L, 4) ** 2)) / (G(L, 4) + .01)
    copa = (vg > 1.16) & (G(L, 4) < .085) & (rug > .2) & ~cm | (vg > 1.055) & (G(L, 3) < .125) & (G(rug, 5) > .22) & ~cm & ~cerca & ~nd.binary_dilation(vm, iterations=6)
    copa = nd.binary_opening(copa, iterations=3); lab, n = nd.label(copa); arb = []
    if n:
        dist = nd.distance_transform_edt(copa); ds = G(dist, 2.5); pico = (ds == nd.maximum_filter(ds, 15)) & (dist > 3.6)
        for y, x in zip(*np.nonzero(pico)):
            X, Y = x - M, y - M
            if 0 <= X < N and 0 <= Y < N: arb.append([round(ox + X / 4, 1), round(oz + Y / 4, 1), round(float(dist[y, x]) / 4, 2)])
    gran = nd.binary_dilation(copa, iterations=3)
    # calzada: se guardan las marcas claras y finas; lo demas se alisa
    Lb = b @ np.array([.3, .55, .15], np.float32); fino = Lb - nd.grey_opening(Lb, 7); suave = G(Lb, 14); mk = (fino > .05 + .22 * suave) & nd.binary_erosion(vm, iterations=3) & ~gran & (mascara(ox, oz, 'paso') < .5); lb, n = nd.label(mk, np.ones((3, 3)))
    if n:
        ok = np.zeros(n + 1, bool)
        for k, s in enumerate(nd.find_objects(lb), 1):
            y, x = np.nonzero(lb[s] == k)
            if len(y) < 9: continue
            c = np.cov(np.vstack([x, y])) + np.eye(2) * .08; w = np.linalg.eigvalsh(c); largo, ancho = 3.46 * math.sqrt(w[1]), 3.46 * math.sqrt(w[0]); cara = b[s][y, x].mean(0); gris = cara.min() / cara.max()
            ok[k] = largo > 7 and largo / ancho > 2.8 and ancho < 2.9 and gris > .66 and len(y) / (largo * ancho + 1) > .45 or len(y) > 60 and gris > .72 and largo > 40 and len(y) / (largo * ancho) < .42
        mk = ok[lb]
    vmi = vm & ~nd.binary_dilation(mk, iterations=2); w = (vmi & (Lb < np.where(vmi, suave * 1.5 + .03, 9)) & (Lb > suave * .45)).astype(np.float32); den = G(w, 9); base = np.stack([G(b[..., k] * w, 9) for k in range(3)], -1) / np.maximum(den, 1e-4)[..., None]
    w2 = w; den2 = G(w2, 40); lejos = np.stack([G(b[..., k] * w2, 40) for k in range(3)], -1) / np.maximum(den2, 1e-4)[..., None]; q = np.clip(den / .25, 0, 1)[..., None]; base = base * q + lejos * (1 - q); gr = base.mean(-1, keepdims=True); base = gr * .7 + base * .3
    det = np.clip(Lb / np.maximum(suave, .01), .82, 1.18)[..., None]; cal = base * (.35 + .65 * det); marca = np.clip(G(mk.astype(np.float32), .6) * 1.15, 0, 1); vs = np.clip(G(via * ~gran, 1.2), 0, 1)[..., None] * (den2 > 1e-3)[..., None] * ~cm[..., None]; b = b * (1 - vs) + cal * vs
    o = (np.clip(b, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8)[M:M + N, M:M + N]; al = (255 - 200 * marca[M:M + N, M:M + N]).astype(np.uint8); Image.fromarray(np.dstack([o, al])).save(f'{SAL}/{PRE}{i}_{j}.webp', quality=72, alpha_quality=70, method=4, exact=True);
    o = (o + (np.array([205, 203, 196]) - o) * marca[M:M + N, M:M + N, None]); return i, j, o.reshape(N // 2, 2, N // 2, 2, 3).mean((1, 3)).astype(np.uint8), arb, float(os_.mean()), float(mk[vm].mean()) if vm.any() else 0
if __name__ == '__main__':
    sel = [tuple(map(int, s.split('_'))) for s in EXTRA] or [(i, j) for j in range(NZ) for i in range(NX)]; med = Image.new('RGB', (NX * 1024, NZ * 1024)); arb = []
    with Pool(4) as P:
        for i, j, m, a, s, k in P.imap_unordered(tesela, sel): med.paste(Image.fromarray(m), (i * 1024, j * 1024)); arb += a; print(i, j, 'arboles', len(a), 'sombra', round(s, 3), 'marcas', round(k, 3), flush=True)
    if len(sel) == NX * NZ: med.save(f'{SAL}/{PRE}ancho.webp', quality=74, method=4); json.dump(arb, open(f'{SAL}/{PRE}arboles.json', 'w')); print('arboles', len(arb))
