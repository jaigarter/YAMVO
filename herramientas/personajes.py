"""Genera los zombis: cuerpos y ropa CC0 de MakeHuman (paquete npm ara3d-data) + captura de movimiento de CMU (BVH).
Uso: python3 personajes.py <ara3d-data/package/assets> <carpeta_bvh> <salida> <simplifica.mjs> [nombre...]
Salida: <nombre>.bin (malla), <nombre>.webp / _n.webp (atlas), animaciones.bin, personajes.json"""
import gzip, json, math, os, struct, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.spatial.transform import Rotation as Rot
Image.MAX_IMAGE_PIXELS = None
ENT, BVH, SAL, SIMP = sys.argv[1:5]; SOLO = sys.argv[5:]
os.makedirs(SAL, exist_ok=True)

def pack(f):
    b = open(f'{ENT}/{f}', 'rb').read()
    if b[:2] == b'\x1f\x8b': b = gzip.decompress(b)
    n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n]); o = 8 + n
    T = dict(Uint32Array='<u4', Uint8Array='u1', Float32Array='<f4', Uint16Array='<u2')
    return h['meta'], {a['name']: np.frombuffer(b, T[a['type']], a['length'], o + a['offset']) for a in h['arrays']}
BM, B = pack('base.pack'); TM, T = pack('targets.pack'); CAT = json.load(open(f'{ENT}/catalog.json'))
P0 = B['positions'].reshape(-1, 3).astype(float)
def objetivo(P, nombre, w):
    a, n, s = TM['targets'][nombre]; i = T['idx'][a:a + n].astype(int)
    d = np.stack([(T[c + 'lo'][a:a + n].astype(np.uint16) | T[c + 'hi'][a:a + n].astype(np.uint16) << 8).astype(np.int16) for c in 'xyz'], 1) * s
    np.add.at(P, i, d * w)

# ---------- esqueleto reducido ----------
H = [('cadera', -1), ('lumbar', 0), ('pecho', 1), ('cuello', 2), ('cabeza', 3), ('mandibula', 4)]
for l in 'LR': H += [(f'clavicula{l}', 2), (f'brazo{l}', None), (f'antebrazo{l}', None), (f'mano{l}', None), (f'dedos{l}', None), (f'muslo{l}', 0), (f'pierna{l}', None), (f'pie{l}', None), (f'punta{l}', None)]
N = [h[0] for h in H]; PAD = [h[1] if h[1] is not None else i - 1 for i, h in enumerate(H)]; IX = {n: i for i, n in enumerate(N)}
def reduce(b):
    l = b[-1] if b[-2:] in ('.L', '.R') else ''; n = b[:-2] if l else b
    if n in ('jaw', 'oris04', 'oris03', 'oris06', 'oris07', 'special04') or n.startswith('tongue'): return 'mandibula'
    for k, v in (('root', 'cadera'), ('spine05', 'cadera'), ('pelvis', 'cadera'), ('spine04', 'lumbar'), ('spine03', 'lumbar'), ('spine02', 'pecho'), ('spine01', 'pecho'), ('breast', 'pecho'), ('neck', 'cuello')):
        if n.startswith(k): return v
    for k, v in (('clavicle', 'clavicula'), ('shoulder', 'clavicula'), ('upperarm', 'brazo'), ('lowerarm', 'antebrazo'), ('wrist', 'mano'), ('metacarpal', 'mano'), ('upperleg', 'muslo'), ('lowerleg', 'pierna'), ('foot', 'pie'), ('toe', 'punta')):
        if n.startswith(k): return v + l
    if n.startswith('finger'): return ('mano' if n.startswith('finger1') or n.endswith('-1') and False else 'dedos') + l
    return 'cabeza'
BONES = BM['bones']; MAPA = np.array([IX[reduce(b['name'])] for b in BONES])
J0 = dict(cadera='spine05', lumbar='spine04', pecho='spine02', cuello='neck01', cabeza='head', mandibula='jaw', clavicula='clavicle', brazo='upperarm01', antebrazo='lowerarm01', mano='wrist', dedos='finger3-1', muslo='upperleg01', pierna='lowerleg01', pie='foot', punta='toe1-1')
PESO = np.zeros((len(P0), len(N))); o = B['wOff']
for v in range(len(P0)):
    for k in range(o[v], o[v + 1]): PESO[v, MAPA[B['wBone'][k]]] += B['wVal'][k]
PESO /= np.maximum(PESO.sum(1, keepdims=True), 1e-6)
def articulaciones(P):
    r = []
    for n in N:
        l = n[-1] if n[-1] in 'LR' else ''; b = J0[n[:-1] if l else n] + ('.' + l if l else ''); r.append(P[BM['joints'][b + '____head']].mean(0))
    return np.array(r)

# ---------- atlas ----------
A = (2048, 1536); REG = dict(ropa=(0, 0, 1024, 1024), piel=(1024, 0, 1024, 1024), pelo=(0, 1024, 512, 512), zapato=(512, 1024, 512, 512), ojo=(1024, 1024, 256, 256), diente=(1280, 1024, 256, 256), extra=(1536, 1024, 512, 512))
img = lambda f, s, m='RGBA': Image.open(f'{ENT}/textures/{f}').convert(m).resize((s, s), Image.LANCZOS)
def ruido(n, r, esc):
    a = r.random((n // esc + 2, n // esc + 2)); return np.asarray(Image.fromarray((a * 255).astype('u1')).resize((n, n), Image.BICUBIC)).astype(float) / 255
def sangre(im, r, cuantas, zonas, fuerza=.9):
    n = im.size[0]; m = Image.new('L', (n, n), 0); d = ImageDraw.Draw(m)
    for _ in range(cuantas):
        x0, y0, x1, y1 = zonas[r.integers(len(zonas))]; x, y = r.uniform(x0, x1) * n, r.uniform(y0, y1) * n; t = r.uniform(.006, .035) * n
        for _ in range(26):
            a, q = r.uniform(0, 6.28), abs(r.normal(0, 1.2)) * t; s = t * r.uniform(.08, .8) / (1 + q / t); d.ellipse([x + math.cos(a) * q - s, y + math.sin(a) * q - s, x + math.cos(a) * q + s, y + math.sin(a) * q + s], fill=int(r.uniform(120, 255)))
        if r.random() < .6: d.line([x, y, x + r.normal(0, .01) * n, y + r.uniform(.02, .1) * n], fill=200, width=max(1, int(t * .3)))
    k = np.asarray(m.filter(ImageFilter.GaussianBlur(n / 900))).astype(float)[..., None] / 255 * (.55 + .45 * ruido(n, r, 6))[..., None] * fuerza
    a = np.asarray(im).astype(float); a[..., :3] = a[..., :3] * (1 - k) + np.array([62, 10, 7]) * k * (.7 + .5 * ruido(n, r, 14))[..., None]; return Image.fromarray(a.clip(0, 255).astype('u1'), 'RGBA')
def piel_zombi(f, r, tono):
    im = img(f, 1024); a = np.asarray(im).astype(float); g = a[..., :3].mean(2, keepdims=True); c = g + (a[..., :3] - g) * .42
    c = c * np.array(tono) * .9; nube = sum(ruido(1024, r, q) * w for q, w in ((200, .4), (90, .25), (36, .15), (12, .1), (5, .1))); m = np.clip((nube - .5) * 1.6 + .5, 0, 1)[..., None]
    c *= .74 + .4 * m; liv = np.clip((sum(ruido(1024, r, q) * w for q, w in ((130, .45), (50, .25), (18, .15), (6, .15))) - .54) * 5, 0, 1)[..., None]; c = c * (1 - liv * .38) + np.array([96, 66, 78]) * liv * .38
    ven = np.abs(ruido(1024, r, 70) * .7 + ruido(1024, r, 24) * .3 - .5); ven = np.clip(1 - ven * 60, 0, 1)[..., None] * .16; c = c * (1 - ven) + np.array([52, 58, 78]) * ven
    # cara: ojeras, boca ensangrentada (posiciones en las UV de MakeHuman)
    yy, xx = np.mgrid[0:1024, 0:1024] / 1024
    for (x, y, sx, sy, col, k) in [(.838, .46, .024, .024, (52, 34, 36), .85), (.838, .575, .024, .024, (52, 34, 36), .85), (.918, .518, .022, .036, (72, 9, 6), .95), (.95, .518, .03, .045, (70, 10, 7), .8)]:
        e = np.exp(-(((xx - x) / sx) ** 2 + ((yy - y) / sy) ** 2))[..., None] * k * (.6 + .6 * m); e = e.clip(0, 1); c = c * (1 - e) + np.array(col) * e
    a = np.dstack([c.clip(0, 255), a[..., 3]]); return sangre(Image.fromarray(a.astype('u1'), 'RGBA'), r, 16, [(.62, .3, 1, .7), (.35, .85, .75, 1), (.02, .15, .15, .35), (.2, .1, .5, .5)], .85)
def limpia_logo(im, q):  # tapa el emblema con tela de la espalda de la misma prenda
    n = im.size[0]; o, d = {'male_casualsuit04': ((.06, .1, .25, .3), (.48, .09, .67, .31)), 'male_casualsuit02': ((.06, .1, .25, .3), (.48, .09, .67, .31)), 'female_casualsuit02': ((.1, .12, .3, .32), (.68, .13, .9, .34))}[q]
    s = im.crop([int(v * n) for v in o]); w, h = int((d[2] - d[0]) * n), int((d[3] - d[1]) * n); m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rectangle([w * .08, h * .08, w * .92, h * .92], fill=255); m = m.filter(ImageFilter.GaussianBlur(w * .03))
    im = im.copy(); im.paste(s.resize((w, h), Image.LANCZOS), (int(d[0] * n), int(d[1] * n)), m); return im

CH = {
 'oficinista': dict(sexo='male', edad='young', piel='skin_middleage_caucasian_male.jpg', ropa='toigo_male_double-breasted_suit', zap='shoes01', pelo='short02', alto=.35, peso='minweight', tono=(.93, 1, .84)),
 'ejecutiva': dict(sexo='female', edad='young', piel='skin_middleage_caucasian_female.jpg', ropa='female_elegantsuit01', zap='shoes03', pelo='bob01', alto=.1, peso='minweight', tono=(.95, .98, .88)),
 'vecino': dict(sexo='male', edad='young', piel='skin_young_caucasian_male.jpg', ropa='male_casualsuit04', zap='shoes02', pelo='short04', alto=.3, peso='averageweight', tono=(.9, 1, .82), logo=1),
 'vecina': dict(sexo='female', edad='young', piel='skin_young_caucasian_female.jpg', ropa='female_casualsuit02', zap='shoes02', pelo='ponytail01', alto=0, peso='averageweight', tono=(.96, 1, .9), logo=1),
 'anciano': dict(sexo='male', edad='old', piel='skin_old_caucasian_male.jpg', ropa='toigo_suit_with_dinner_jacket', zap='shoes01', pelo='short03', alto=-.1, peso='averageweight', tono=(.98, .98, .88)),
 'operario': dict(sexo='male', edad='young', piel='skin_young_caucasian_male2.jpg', ropa='male_worksuit01', zap='shoes04', pelo=None, alto=.4, peso='averageweight', tono=(.9, .97, .86)),
 'corredora': dict(sexo='female', edad='young', piel='skin_young_caucasian_female2.jpg', ropa='female_sportsuit01', zap='shoes05', pelo='braid01', alto=.2, peso='minweight', tono=(.93, 1, .9)),
 'bruto': dict(sexo='male', edad='old', piel='skin_middleage_caucasian_male_bare.jpg', ropa='male_casualsuit02', zap='shoes04', pelo=None, alto=1, peso='maxweight', tono=(.86, .98, .8), logo=1),
}
fila = lambda tabla, i: next((x for x in CAT[tabla] if x['id'] == i), None)

def construye(nom, c):
    r = np.random.default_rng(abs(hash_(nom))); P = P0.copy(); s, e = c['sexo'], c['edad']; objetivo(P, f'macrodetails/caucasian-{s}-{e}', 1)
    u = f'{s}-{e}-averagemuscle-{c["peso"]}'; objetivo(P, 'macrodetails/universal-' + u, 1); alto = c['alto']; objetivo(P, f'macrodetails/height/{u}-{"max" if alto > 0 else "min"}height', abs(alto) * .55)
    for t, w in [('cheek/{}-cheek-volume-decr', .9), ('cheek/{}-cheek-inner-decr', .6), ('eyes/{}-eye-bag-incr', .8), ('eyes/{}-eye-push1-in', .4), ('cheek/{}-cheek-bones-incr', .5)]:
        for l in 'lr': objetivo(P, t.format(l), w * (.5 if nom == 'bruto' else 1))
    objetivo(P, 'head/head-fat-decr', .5); J = articulaciones(P); suelo = P[:13380, 1].min(); esc = .1
    at = Image.new('RGBA', A, (128, 128, 128, 255)); nm = Image.new('RGB', (A[0] // 2, A[1] // 2), (128, 128, 255)); V = []; capas = []
    def pega(im, reg): x, y, w, h = REG[reg]; at.paste(im.resize((w, h), Image.LANCZOS), (x, y))
    def parte(pos, peso, caras, tam, cuv, uv, reg, masc, quita=None):
        x, y, w, h = REG[reg]; clave = {}; vs = []; tr = []; k = 0; tam = [int(z) for z in tam]
        for n in tam:
            q = caras[k:k + n]; t = cuv[k:k + n]; k += n
            if quita is not None and quita[q].all(): continue
            ids = []
            for a, b in zip(q, t):
                if (a, b) not in clave: clave[(a, b)] = len(vs); vs.append((a, b))
                ids.append(clave[(a, b)])
            for i in range(1, n - 1): tr.append((ids[0], ids[i], ids[i + 1]))
        vs = np.array(vs); tr = np.array(tr); p = pos[vs[:, 0]]; nn = np.zeros((len(pos), 3)); g = vs[tr][..., 0]; f = np.cross(pos[g[:, 1]] - pos[g[:, 0]], pos[g[:, 2]] - pos[g[:, 0]])
        for i in range(3): np.add.at(nn, g[:, i], f)
        nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); t = uv[vs[:, 1]] % 1.00001
        U = np.stack([(x + 2 + t[:, 0] * (w - 4)) / A[0], (y + 2 + (1 - t[:, 1]) * (h - 4)) / A[1]], 1); base = sum(len(q['p']) for q in capas)
        capas.append(dict(p=p, n=nn[vs[:, 0]], uv=U, w=peso[vs[:, 0]], m=np.full(len(p), masc), t=tr + base))
    def ajusta(f):
        M, D = pack(f); re = D['refs'].reshape(-1, 3); w = D['weights'].reshape(-1, 3); of = D['offsets'].reshape(-1, 3).astype(float); sc = np.array([abs(P[a, i] - P[b, i]) / d for i, (a, b, d) in enumerate(M['scale'])])
        return M, D, (P[re] * w[..., None]).sum(1) + of * sc, (PESO[re] * np.abs(w)[..., None]).sum(1) / np.maximum(np.abs(w).sum(1)[:, None], 1e-6)
    quita = np.zeros(len(P), bool)
    def prenda(q, reg, masc, tinte=None):
        M, D, pos, pw = ajusta(q['file']); quita[D['deleteVerts']] = True; mt = q['material']; im = img(mt['diffuse'], REG[reg][2] if reg != 'ropa' else 1024)
        if mt['alpha'] == 'opaque': im.putalpha(255)
        if c.get('logo') and reg == 'ropa': im = limpia_logo(im, q['id'])
        if reg == 'ropa':
            a = np.asarray(im).astype(float); z = sum(ruido(1024, r, q) * w for q, w in ((220, .4), (90, .25), (30, .15), (10, .1), (4, .1))); k = np.clip((z - .46) * 2.6, 0, .55)[..., None]; a[..., :3] = a[..., :3] * (1 - k) + (a[..., :3] * .35 + np.array([46, 36, 26]) * .5) * k; im = sangre(Image.fromarray(a.clip(0, 255).astype('u1'), 'RGBA'), r, 26, [(0, 0, 1, 1)])
        if reg == 'pelo': a = np.asarray(im).astype(float); a[..., :3] *= .62; im = Image.fromarray(a.astype('u1'), 'RGBA')
        pega(im, reg)
        if 'normal' in mt: x, y, w, h = [v // 2 for v in REG[reg]]; nm.paste(img(mt['normal'], w, 'RGB'), (x, y))
        parte(pos, pw, D['faceVerts'], D['faceSizes'], D['faceUVs'], D['uvs'].reshape(-1, 2), reg, masc)
    prenda(fila('outfits', c['ropa']), 'ropa', 255); prenda(fila('shoes', c['zap']), 'zapato', 0)
    if c['pelo']: prenda(fila('hair', c['pelo']), 'pelo', 0)
    prenda(CAT['teeth'][0], 'diente', 0)
    M, D, pos, pw = ajusta(CAT['eyeMesh'].replace('high-poly', 'low-poly')); ojo = np.asarray(img('eyes_ice.png', 256)).astype(float); ojo[..., :3] = ojo[..., :3] * np.array([.85, .8, .62]) * .9 + np.array([26, 4, 0]); ojo[..., 3] = 255; pega(Image.fromarray(ojo.clip(0, 255).astype('u1'), 'RGBA'), 'ojo'); parte(pos, pw, D['faceVerts'], D['faceSizes'], D['faceUVs'], D['uvs'].reshape(-1, 2), 'ojo', 0)
    pega(piel_zombi(c['piel'], r, c['tono']), 'piel'); parte(P, PESO, B['faceVerts'], np.full(BM['faceCount'], 4), B['faceUVs'], B['uvs'].reshape(-1, 2), 'piel', 0, quita)
    p, n, uv, w, m, t = [np.concatenate([q[k] for q in capas]) for k in ('p', 'n', 'uv', 'w', 'm', 't')]; p = (p - [0, suelo, 0]) * esc; J = (J - [0, suelo, 0]) * esc
    i4 = np.argsort(-w, 1)[:, :4]; w4 = np.take_along_axis(w, i4, 1); w4 = np.round(w4 / w4.sum(1, keepdims=True) * 255).astype(int); w4[:, 0] += 255 - w4.sum(1)
    tmp = f'{SAL}/{nom}.tmp'; open(tmp, 'wb').write(struct.pack('<II', len(p), len(t)) + p.astype('<f4').tobytes() + n.astype('<f4').tobytes() + uv.astype('<f4').tobytes() + t.astype('<u4').tobytes())
    out = json.loads(subprocess.run(['node', SIMP, tmp, tmp + '2', '9000', '2600', '800'], capture_output=True, text=True, check=True).stdout); ix = np.fromfile(tmp + '2', '<u4'); os.remove(tmp); os.remove(tmp + '2')
    usados, inv = np.unique(ix, return_inverse=True); orden = np.full(len(usados), -1); q = np.zeros(len(usados), int); k = 0
    for v in inv[::-1]: pass
    p, n, uv, i4, w4, m = p[usados], n[usados], uv[usados], i4[usados], w4[usados], m[usados]; assert len(p) < 65536
    with open(f'{SAL}/{nom}.bin', 'wb') as f:
        f.write(np.round(p * 8000).astype('<i2').tobytes()); f.write(np.zeros(len(p) * 6 % 4, 'u1').tobytes()); f.write(np.round(uv * 65535).astype('<u2').tobytes()); f.write(np.column_stack([np.round(n * 127), np.zeros(len(n))]).astype('i1').tobytes()); f.write(i4.astype('u1').tobytes()); f.write(w4.astype('u1').tobytes()); f.write(np.column_stack([m] * 4).astype('u1').tobytes()); f.write(inv.astype('<u2').tobytes())
    at.save(f'{SAL}/{nom}.webp', quality=84, alpha_quality=70); nm.save(f'{SAL}/{nom}_n.webp', quality=82)
    print(nom, 'vertices', len(p), 'indices', out, 'alto', round(float(p[:, 1].max()), 2), flush=True)
    return dict(n=len(p), lod=out, j=np.round(J, 4).tolist())
def hash_(s): return sum(ord(c) * 31 ** i for i, c in enumerate(s)) % 2 ** 31

# ---------- captura de movimiento ----------
def lee_bvh(f):
    L = open(f'{BVH}/{f}.bvh', errors='ignore').read().split('MOTION'); js, pila = [], []; w = L[0].split(); i = 0; fin = False
    while i < len(w):
        t = w[i]
        if t in ('ROOT', 'JOINT'): js.append(dict(n=w[i + 1], p=pila[-1] if pila else -1, o=None, c=[])); pila.append(len(js) - 1); i += 1
        elif t == 'End': fin = True
        elif t == 'OFFSET' and js: o_ = [float(x) for x in w[i + 1:i + 4]]; js[pila[-1]].__setitem__('fin' if fin else 'o', o_); i += 3
        elif t == 'CHANNELS': k = int(w[i + 1]); js[pila[-1]]['c'] = w[i + 2:i + 2 + k]; i += 1 + k
        elif t == '}':
            if fin: fin = False
            else: pila.pop()
        i += 1
    m = L[1].split('Frame Time:')[1].split('\n', 1)[1]; D = np.array(m.split(), float).reshape(-1, sum(len(j['c']) for j in js)); return js, D
# hueso mio -> (articulacion bvh, articulacion hija para la direccion en reposo)
RET = dict(cadera=('Hips', None), lumbar=('LowerBack', None), pecho=('Spine1', None), cuello=('Neck1', None), cabeza=('Head', None))
for l, q in (('L', 'Left'), ('R', 'Right')): RET.update({f'clavicula{l}': (q + 'Shoulder', None), f'brazo{l}': (q + 'Arm', q + 'ForeArm'), f'antebrazo{l}': (q + 'ForeArm', q + 'Hand'), f'mano{l}': (q + 'Hand', q + 'Hand'), f'muslo{l}': (q + 'UpLeg', q + 'Leg'), f'pierna{l}': (q + 'Leg', q + 'Foot'), f'pie{l}': (q + 'Foot', q + 'ToeBase'), f'punta{l}': (q + 'ToeBase', None)})
P = P0.copy(); objetivo(P, 'macrodetails/caucasian-male-young', 1); JR = articulaciones(P)
def alinea(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v = np.cross(a, b); s = np.linalg.norm(v); return Rot.identity() if s < 1e-6 else Rot.from_rotvec(v / s * math.atan2(s, a @ b))
def retarget(f, a, b, paso=4):
    js, D = lee_bvh(f); D = D[a:b:paso]; ix = {j['n']: i for i, j in enumerate(js)}; G = [None] * len(js); c = 0; raiz = None
    for i, j in enumerate(js):
        k = j['c']; rot = [x for x in k if 'rot' in x]; d = D[:, c:c + len(k)]; c += len(k)
        if len(k) == 6: raiz = d[:, :3] * .056444
        q = Rot.from_euler(''.join(x[0] for x in rot).upper(), d[:, -3:], degrees=True); G[i] = q if j['p'] < 0 else G[j['p']] * q
    out = np.zeros((len(D), len(N), 4)); dirb = lambda n: np.array(js[ix[n]]['o'])
    for h, n in enumerate(N):
        if n in RET:
            jn, hi = RET[n]; g = G[ix[jn]]
            if hi:
                hijo = {'brazo': 'antebrazo', 'antebrazo': 'mano', 'mano': 'dedos', 'muslo': 'pierna', 'pierna': 'pie', 'pie': 'punta'}[n[:-1]] + n[-1]; mio = JR[IX[hijo]] - JR[h]
                ref = dirb(hi) if not n.startswith('mano') else dirb(hi); 
                if n.startswith('pie') and n[:6] != 'pierna': mio = mio * [1, 0, 1]; ref = ref * [1, 0, 1]
                g = g * alinea(mio, ref)
            out[:, h] = g.as_quat()
        else: out[:, h] = out[:, PAD[h]]
    return out, raiz
def endereza(Q, raiz):  # quita el rumbo medio y el avance; devuelve velocidad media
    t = np.arange(len(raiz)); d = raiz[-1] - raiz[0]; n = len(raiz); av = d * [1, 0, 1]; vel = float(np.linalg.norm(av) / ((n - 1) / 30))
    f = Rot.from_quat(Q[:, 0]).apply([0, 0, 1]).mean(0); rumbo = math.atan2(av[0], av[2]) if vel > .25 else math.atan2(f[0], f[2]); R = Rot.from_euler('y', -rumbo)
    for h in range(len(N)): Q[:, h] = (R * Rot.from_quat(Q[:, h])).as_quat()
    pos = R.apply(raiz - raiz[0]); lin = np.outer(t / (n - 1), pos[-1] * [1, 0, 1]); return Q, pos - lin, vel
def mejor_ciclo(f, a, b, mn, mx):  # tramo que mejor cierra en bucle
    Q, r = retarget(f, a, b); X = np.stack([Rot.from_quat(Q[:, IX[k]]).apply([0, -1, 0]) for k in ('musloL', 'musloR', 'piernaL', 'piernaR', 'brazoL', 'brazoR')], 1).reshape(len(Q), -1); V = np.gradient(X, axis=0) * 6; X = np.hstack([X, V, r[:, 1:2] * 3]); best = (9e9,)
    for i in range(0, len(X) - mn, 2):
        for j in range(i + mn, min(len(X), i + mx)):
            e = ((X[i] - X[j]) ** 2).sum()
            if e < best[0]: best = (e, i, j)
    _, i, j = best; Q, r = Q[i:j + 1].copy(), r[i:j + 1].copy(); return Q, r, best[0]
def cierra(Q, pos):  # reparte la diferencia final-inicio para que el bucle no salte
    n = len(Q); k = min(8, n // 3)
    for h in range(len(N)):
        q = Rot.from_quat(Q[:, h]); d = q[0] * q[n - 1].inv(); v = d.as_rotvec(); w = np.linspace(0, 1, n)[:, None]; Q[:, h] = (Rot.from_rotvec(v * w) * q).as_quat()
    pos = pos + np.outer(np.linspace(0, 1, n), pos[0] - pos[-1]); return Q[:-1], pos[:-1]
def ciclo(nom, f, a, b, mn, mx):
    Q, r, e = mejor_ciclo(f, a, b, mn, mx); Q, p, v = endereza(Q, r); Q, p = cierra(Q, p); print(nom, f, 'frames', len(Q), 'error', round(e, 3), 'vel', round(v, 2), flush=True); return dict(n=nom, q=Q, p=p, v=v, bucle=1)
def tiro(nom, f, a, b):
    Q, r = retarget(f, a, b); f0 = Rot.from_quat(Q[0, 0]).apply([0, 0, 1]); R = Rot.from_euler('y', -math.atan2(f0[0], f0[2]))
    for h in range(len(N)): Q[:, h] = (R * Rot.from_quat(Q[:, h])).as_quat()
    print(nom, f, 'frames', len(Q), flush=True); return dict(n=nom, q=Q, p=R.apply(r - r[0]), v=0, bucle=0)
def boca(c, base, amp, ritmo):
    n = len(c['q']); t = np.arange(n) / n * 2 * math.pi
    ang = np.radians(base + amp * np.sin(t * ritmo)); c['q'][:, IX['mandibula']] = (Rot.from_quat(c['q'][:, IX['cabeza']]) * Rot.from_rotvec(np.outer(ang, [1, 0, 0]))).as_quat()
    for l in 'LR':
        curl = np.radians(26 + 9 * np.sin(t * ritmo + (l == 'L'))); eje = np.array([0, 0, 1 if l == 'R' else -1]); c['q'][:, IX['dedos' + l]] = (Rot.from_quat(c['q'][:, IX['mano' + l]]) * Rot.from_rotvec(np.outer(curl, eje))).as_quat()
    return c
def brazos(c, fn):  # sustituye los brazos: fn(t 0..1, lado) -> direcciones de brazo y antebrazo en ejes del pecho
    n = len(c['q'])
    for l in 'LR':
        for i in range(n):
            pe = Rot.from_quat(c['q'][i, IX['pecho']]); db, da, k = fn(i / n, l); s = 1 if l == 'L' else -1; db = np.array(db) * [s, 1, 1]; da = np.array(da) * [s, 1, 1]
            for h, hijo, d in (('brazo', 'antebrazo', db), ('antebrazo', 'mano', da), ('mano', 'dedos', da)):
                m = JR[IX[hijo + l]] - JR[IX[h + l]]; g = pe * alinea(m, d); o_ = Rot.from_quat(c['q'][i, IX[h + l]]); c['q'][i, IX[h + l]] = (Rot.from_rotvec((g * o_.inv()).as_rotvec() * k) * o_).as_quat()
    return c
def animaciones():
    C = [boca(ciclo('quieto', '137_15', 600, 2600, 70, 130), 9, 4, 1), boca(ciclo('anda', '104_41', 100, 1450, 28, 90), 12, 6, 2), boca(ciclo('anda2', '120_22', 100, 1250, 28, 90), 14, 7, 1),
         boca(ciclo('cojea', '77_19', 60, 960, 28, 70), 10, 5, 2), boca(ciclo('arrastra', '91_25', 300, 2600, 28, 90), 12, 5, 1), boca(ciclo('corre', '16_45', 0, 136, 18, 32), 17, 6, 1), boca(ciclo('gatea', '111_03', 200, 1450, 28, 110), 14, 8, 1)]
    ex = lambda a, b, t: np.array(a) + (np.array(b) - np.array(a)) * t
    def corre_z(t, l): return (.28, -.45, .85), (-.05, .1 + .16 * math.sin(6.283 * t + (l == 'L') * 2.6), 1), .72
    C[5] = boca(brazos(C[5], corre_z), 17, 6, 1)
    q = {k: v.copy() if hasattr(v, 'copy') else v for k, v in C[1].items()}; m = 32; q['q'] = q['q'][np.arange(m) % len(q['q'])].copy(); q['q'][:] = q['q'][:1]; q['p'] = np.repeat(q['p'][:1], m, 0); q.update(n='ataca', v=0, bucle=0)
    for i in range(m):
        t = i / m; g = math.sin(min(1, t / .42) * math.pi / 2) if t < .42 else 1 - (t - .42) / .58; av = Rot.from_rotvec([.42 * g, .3 * math.sin(t * 9), 0])
        for h, n in enumerate(N):
            if n.startswith(('muslo', 'pierna', 'pie', 'punta')) or n == 'cadera': continue
            q['q'][i, h] = (av * Rot.from_quat(q['q'][i, h])).as_quat()
        q['p'][i, 2] += .16 * g; q['p'][i, 1] -= .03 * g
    def zarpa(t, l):
        f = t if l == 'R' else (t + .82) % 1; a = [(0, (.3, -.2, 1), (0, .5, .9)), (.22, (.55, .5, .5), (.1, 1, .35)), (.42, (.15, -.05, 1), (-.3, -.35, 1)), (.62, (0, -.5, .9), (-.4, -.7, .7)), (1, (.3, -.2, 1), (0, .5, .9))]
        for (t0, b0, c0), (t1, b1, c1) in zip(a, a[1:]):
            if f <= t1: k = (f - t0) / (t1 - t0); k = k * k * (3 - 2 * k); return ex(b0, b1, k), ex(c0, c1, k), .95
    C.append(boca(brazos(q, zarpa), 24, 9, 1)); C += [boca(tiro('cae', '90_18', 100, 330), 15, 2, 1), boca(tiro('caeF', '90_16', 300, 560), 15, 2, 1)]
    b = b''; meta = []; k = 0
    for c in C:
        n = len(c['q']); b += np.concatenate([np.round(c['q'] * 32767).reshape(n, -1), np.round(c['p'] * 8000)], 1).astype('<i2').tobytes(); meta.append(dict(n=c['n'], i=k, f=n, v=round(c['v'], 3), b=c['bucle'])); k += n
    open(f'{SAL}/animaciones.bin', 'wb').write(b); return meta

# ---------- superheroes: cuerpo atletico, traje pintado en el juego y posturas propias ----------
HE = {'heroe': dict(sexo='male', piel='skin_young_caucasian_male.jpg', pelo='short02', ceja='eyebrow001', zap='shoes04', alto=.7), 'heroina': dict(sexo='female', piel='skin_young_caucasian_female.jpg', pelo='ponytail01', ceja='eyebrow006', zap='shoes05', alto=.6)}
def heroe(nom, c):
    P = P0.copy(); s = c['sexo']; objetivo(P, f'macrodetails/caucasian-{s}-young', 1); u = f'{s}-young-maxmuscle-averageweight'; objetivo(P, 'macrodetails/universal-' + u, .85); objetivo(P, 'macrodetails/universal-' + u.replace('maxmuscle', 'averagemuscle'), .15); objetivo(P, f'macrodetails/height/{u}-maxheight', c['alto'] * .55)
    if s == 'male':
        for t, w in (('torso/torso-vshape-incr', .6), ('torso/torso-muscle-pectoral-incr', .35), ('chin/chin-width-incr', .35), ('chin/chin-prominent-incr', .3)): objetivo(P, t, w)
    F_ = B['faceVerts'].reshape(-1, 4); ve = np.zeros_like(P); nv = np.zeros(len(P))  # endereza vertices sueltos de los objetivos
    for i in range(4):
        for k in (1, 3): np.add.at(ve, F_[:, i], P[F_[:, (i + k) % 4]]); np.add.at(nv, F_[:, i], 1)
    ve /= np.maximum(nv, 1)[:, None]; malos = (nv > 0) & (np.linalg.norm(P - ve, axis=1) > .9); P[malos] = ve[malos]; print(nom, 'vertices corregidos', malos.sum())
    J = articulaciones(P); suelo = P[:13380, 1].min(); esc = .1; at = Image.new('RGBA', A, (128, 128, 128, 255)); capas = []
    def pega(im, reg): x, y, w, h = REG[reg]; at.paste(im.resize((w, h), Image.LANCZOS), (x, y))
    quita = np.zeros(len(P), bool)
    def parte(pos, peso, caras, tam, cuv, uv, reg, masc, q0=None):
        x, y, w, h = REG[reg]; clave = {}; vs = []; tr = []; k = 0
        for n in [int(z) for z in tam]:
            q = caras[k:k + n]; t = cuv[k:k + n]; k += n
            if q0 is not None and q0[q].all(): continue
            ids = []
            for a, b in zip(q, t):
                if (a, b) not in clave: clave[(a, b)] = len(vs); vs.append((a, b))
                ids.append(clave[(a, b)])
            for i in range(1, n - 1): tr.append((ids[0], ids[i], ids[i + 1]))
        vs = np.array(vs); tr = np.array(tr); g = vs[tr][..., 0]; nn = np.zeros((len(pos), 3)); f = np.cross(pos[g[:, 1]] - pos[g[:, 0]], pos[g[:, 2]] - pos[g[:, 0]])
        for i in range(3): np.add.at(nn, g[:, i], f)
        nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); t = uv[vs[:, 1]] % 1.00001; capas.append(dict(p=pos[vs[:, 0]], n=nn[vs[:, 0]], uv=np.stack([(x + 2 + t[:, 0] * (w - 4)) / A[0], (y + 2 + (1 - t[:, 1]) * (h - 4)) / A[1]], 1), w=peso[vs[:, 0]], m=np.full(len(vs), masc), t=tr + sum(len(q['p']) for q in capas)))
    def prenda(f, im, reg, masc):
        M, D = pack(f); re = D['refs'].reshape(-1, 3); w = D['weights'].reshape(-1, 3); sc = np.array([abs(P[a, i] - P[b, i]) / d for i, (a, b, d) in enumerate(M['scale'])]); pos = (P[re] * w[..., None]).sum(1) + D['offsets'].reshape(-1, 3).astype(float) * sc; pw = (PESO[re] * np.abs(w)[..., None]).sum(1) / np.maximum(np.abs(w).sum(1)[:, None], 1e-6)
        if 'deleteVerts' in D: quita[D['deleteVerts']] = True
        pega(im, reg); parte(pos, pw, D['faceVerts'], D['faceSizes'], D['faceUVs'], D['uvs'].reshape(-1, 2), reg, masc)
    q = fila('shoes', c['zap']); z = img(q['material']['diffuse'], 512); z.putalpha(255); prenda(q['file'], z, 'zapato', 128)
    q = fila('hair', c['pelo']); a = np.asarray(img(q['material']['diffuse'], 512)).astype(float); a[..., :3] *= .55; prenda(q['file'], Image.fromarray(a.astype('u1'), 'RGBA'), 'pelo', 0)
    q = fila('eyebrows', c['ceja']) or CAT['eyebrows'][0]; prenda(q['file'], img(q['material']['diffuse'], 512), 'extra', 0); prenda(CAT['teeth'][0]['file'], img(CAT['teeth'][0]['material']['diffuse'], 256), 'diente', 0)
    ojo = img('eyes_brown.png', 256); ojo.putalpha(255); prenda(CAT['eyeMesh'].replace('high-poly', 'low-poly'), ojo, 'ojo', 0)
    piel = img(c['piel'], 1024); piel.putalpha(255); pega(piel, 'piel'); parte(P, PESO, B['faceVerts'], np.full(BM['faceCount'], 4), B['faceUVs'], B['uvs'].reshape(-1, 2), 'piel', 255, quita)
    p, n, uv, w, m, t = [np.concatenate([q[k] for q in capas]) for k in ('p', 'n', 'uv', 'w', 'm', 't')]; p = (p - [0, suelo, 0]) * esc; J = (J - [0, suelo, 0]) * esc
    i4 = np.argsort(-w, 1)[:, :4]; w4 = np.take_along_axis(w, i4, 1); w4 = np.round(w4 / w4.sum(1, keepdims=True) * 255).astype(int); w4[:, 0] += 255 - w4.sum(1); tmp = f'{SAL}/{nom}.tmp'
    open(tmp, 'wb').write(struct.pack('<II', len(p), len(t)) + p.astype('<f4').tobytes() + n.astype('<f4').tobytes() + uv.astype('<f4').tobytes() + t.astype('<u4').tobytes()); out = json.loads(subprocess.run(['node', SIMP, tmp, tmp + '2', '17000', '6000', '2000'], capture_output=True, text=True, check=True).stdout); ix = np.fromfile(tmp + '2', '<u4'); os.remove(tmp); os.remove(tmp + '2')
    us, inv = np.unique(ix, return_inverse=True); p, n, uv, i4, w4, m = p[us], n[us], uv[us], i4[us], w4[us], m[us]
    with open(f'{SAL}/{nom}.bin', 'wb') as f:
        f.write(np.round(p * 8000).astype('<i2').tobytes()); f.write(np.zeros(len(p) * 6 % 4, 'u1').tobytes()); f.write(np.round(uv * 65535).astype('<u2').tobytes()); f.write(np.column_stack([np.round(n * 127), np.zeros(len(n))]).astype('i1').tobytes()); f.write(i4.astype('u1').tobytes()); f.write(w4.astype('u1').tobytes()); f.write(np.column_stack([m] * 4).astype('u1').tobytes()); f.write(inv.astype('<u2').tobytes())
    at.save(f'{SAL}/{nom}.webp', quality=88, alpha_quality=80); cej = P[quita == 0]; print(nom, len(p), out, 'alto', round(float(p[:, 1].max()), 3), flush=True); return dict(n=len(p), lod=out, j=np.round(J, 4).tolist())

G3 = lambda x, y, z: Rot.from_euler('xyz', [x, y, z], degrees=True)
def monta(nom, n, fn, bucle):  # fn(t) -> direcciones de cada miembro (x hacia fuera, y arriba, z al frente)
    q = np.zeros((n, len(N), 4)); p = np.zeros((n, 3))
    for i in range(n):
        d = fn(i / (n if bucle else n - 1)); C = G3(*d.get('c', (0, 0, 0))); T_ = C * G3(*d.get('t', (0, 0, 0))); M_ = C * G3(*(np.array(d.get('t', (0, 0, 0))) * .5)); K = T_ * G3(*d.get('k', (0, 0, 0))); R = {k: C for k in N}; R.update(cadera=C, lumbar=M_, pecho=T_, cuello=T_ * G3(*(np.array(d.get('k', (0, 0, 0))) * .5)), cabeza=K, mandibula=K)
        for l, s in (('L', 1), ('R', -1)):
            R['clavicula' + l] = T_ * G3(0, 0, s * d.get('h', 0))
            for h, hijo, k, F in (('brazo', 'antebrazo', 'b', T_), ('antebrazo', 'mano', 'a', T_), ('muslo', 'pierna', 'm', C), ('pierna', 'pie', 'p', C), ('pie', 'punta', 'f', C)):
                R[h + l] = F * alinea(JR[IX[hijo + l]] - JR[IX[h + l]], np.array(d[k + l], float) * [s, 1, 1])
            R['mano' + l] = R['antebrazo' + l]; R['dedos' + l] = R['mano' + l] * Rot.from_rotvec([0, 0, -s * math.radians(d.get('d', 70))]); R['punta' + l] = R['pie' + l]
        for h, k in enumerate(N): q[i, h] = R[k].as_quat()
        p[i] = d.get('o', (0, 0, 0))
    return dict(n=nom, q=q, p=p, v=0, bucle=bucle)
def mezcla(L):  # interpola posturas clave [(t, dict)...]
    def f(t):
        for (a, A_), (b, B_) in zip(L, L[1:]):
            if t <= b: k = (t - a) / (b - a); k = k * k * (3 - 2 * k); return {q: (np.array(A_[q], float) * (1 - k) + np.array(B_[q], float) * k) for q in A_ if q in B_}
        return L[-1][1]
    return f
def dos(b, a, m, p, f=(.1, -.25, 1), **k): return dict(bL=b, bR=b, aL=a, aR=a, mL=m, mR=m, pL=p, pR=p, fL=f, fR=f, **{**dict(c=(0, 0, 0), t=(0, 0, 0), k=(0, 0, 0), h=0, d=70, o=(0, 0, 0)), **k})
def clipsheroe():
    S2 = lambda t, f=1, o=0: math.sin(6.2832 * (t * f + o)); base = dos((.42, -1, -.08), (.2, -1, .28), (.13, -1, .01), (.05, -1, -.05), t=(-5, 0, 0), k=(3, 0, 0)); G_ = lambda d, /, **k: {**d, **k}
    quieto = lambda t: G_(base, t=(-5 + 1.3 * S2(t), 1.5 * S2(t, 1, .3), 0), h=1.5 * S2(t), k=(3 - S2(t), 4 * S2(t, 1, .1), 0))
    def flota(t): w = S2(t) * .05; return dict(bL=(.75, -.85, -.12 + w), aL=(.42, -.8, .4), bR=(.7, -.9, -.05 - w), aR=(.35, -.85, .42), mL=(.12, -1, .1 + w), pL=(.02, -1, -.22), mR=(.1, -.95, .42 - w), pR=(0, -.85, -.62 + w), fL=(.05, -1, .5), fR=(.05, -1, .25), c=(0, 0, 0), t=(-6 + 2 * S2(t), 0, 0), k=(4, 0, 0), h=2, d=45, o=(0, 0, 0))
    def vuela(t): w = S2(t) * .02; return dict(bL=(.42, -.95, -.05), aL=(.12, -1, .12 + w), bR=(.16, 1, .12), aR=(-.05, 1, .06 + w), mL=(.07, -1, -.05 + w), pL=(0, -1, -.1), mR=(.05, -1, .06 - w), pR=(0, -1, -.24), fL=(0, -1, -.1), fR=(0, -1, -.15), c=(0, 0, 0), t=(-13, 0, 0), k=(-52, 0, 0), h=5, d=84, o=(0, 0, 0))
    def rapido(t): w = S2(t, 2) * .012; return dict(bL=(.14, 1, .14), aL=(-.1, 1, .06 + w), bR=(.14, 1, .14), aR=(-.1, 1, .06 - w), mL=(.05, -1, -.03 + w), pL=(0, -1, -.08), mR=(.05, -1, -.03 - w), pR=(0, -1, -.08), fL=(0, -1, -.1), fR=(0, -1, -.1), c=(0, 0, 0), t=(-10, 0, 0), k=(-50, 0, 0), h=8, d=84, o=(0, 0, 0))
    gu = G_(base, bL=(.35, -.75, .55), aL=(-.25, .55, .8), bR=(.4, -.8, .35), aR=(-.15, .5, .85), mL=(.15, -1, .3), pL=(.02, -1, -.1), mR=(.2, -1, -.25), pR=(.05, -1, -.2), t=(6, 0, 0), d=84, o=(0, -.03, 0))
    pu = G_(gu, bR=(-.05, -.08, 1), aR=(-.2, .05, 1), t=(10, 34, 0), k=(-6, -28, 0), o=(0, -.05, .12)); ca = G_(gu, bR=(.6, -.55, -.6), aR=(-.1, .1, 1), t=(4, -30, 0), k=(-2, 26, 0))
    esp = lambda d: {**{k[:-1] + ('R' if k[-1] == 'L' else 'L') if k[-1] in 'LR' else k: v for k, v in d.items()}, 't': (d['t'][0], -d['t'][1], 0), 'k': (d['k'][0], -d['k'][1], 0)}
    ro = dict(bL=(.95, .15, -.45), aL=(.8, .5, -.2), bR=(.12, -1, .3), aR=(-.12, -1, .1), mL=(.35, -.25, .9), pL=(.02, -1, -.18), mR=(.28, -.75, .35), pR=(.05, -.25, -1), fL=(.1, -.1, 1), fR=(.05, -.9, -.4), c=(16, 0, 0), t=(34, -10, 0), k=(-40, 0, 0), h=0, d=84, o=(0, -.5, 0))
    ab = G_(base, bL=(1, .05, -.35), aL=(.9, .1, .4), bR=(1, .05, -.35), aR=(.9, .1, .4), t=(-14, 0, 0), d=5, mL=(.2, -1, .2), mR=(.2, -1, -.1)); ce = G_(ab, bL=(.3, -.15, 1), aL=(-.42, 0, 1), bR=(.3, -.15, 1), aR=(-.42, 0, 1), t=(14, 0, 0), k=(-8, 0, 0))
    al = G_(base, bL=(.42, 1, .05), aL=(.1, 1, .1), bR=(.42, 1, .05), aR=(.1, 1, .1), t=(-8, 0, 0), h=16, d=12, mL=(.22, -1, .12), mR=(.22, -1, -.12), pL=(.03, -1, -.12), pR=(.03, -1, -.12)); at = G_(al, bL=(.3, .75, -.6), bR=(.3, .75, -.6), t=(-24, 0, 0)); la = G_(al, bL=(.25, .1, 1), aL=(0, -.05, 1), bR=(.25, .1, 1), aR=(0, -.05, 1), t=(26, 0, 0), k=(-14, 0, 0))
    ci = G_(base, bR=(.3, 1, .1), aR=(.05, 1, .05), t=(-10, 0, 0), k=(-14, 0, 0), d=20); se = G_(base, bR=(.1, .05, 1), aR=(-.05, 0, 1), t=(8, 16, 0), k=(-4, -12, 0), d=20); so = lambda t: G_(base, bL=(.6, -.8, -.45), bR=(.6, -.8, -.45), aL=(.4, -.8, -.1), aR=(.4, -.8, -.1), t=(12 + S2(t, 2), 0, 0), k=(-6, 0, 0), mL=(.16, -1, .25), mR=(.16, -1, -.2), d=84)
    an = ciclo('h_anda', '02_01', 0, 340, 24, 44); co = ciclo('h_corre', '09_01', 0, 148, 16, 26)
    for c in (an, co):
        for l, s in (('L', 1), ('R', -1)): c['q'][:, IX['dedos' + l]] = (Rot.from_quat(c['q'][:, IX['mano' + l]]) * Rot.from_rotvec([0, 0, -s * 1.2])).as_quat()
        c['q'][:, IX['mandibula']] = c['q'][:, IX['cabeza']]
    L = [monta('h_quieto', 60, quieto, 1), an, co, monta('h_flota', 60, flota, 1), monta('h_vuela', 40, vuela, 1), monta('h_rapido', 40, rapido, 1), monta('h_guardia', 2, lambda t: gu, 1), monta('h_puno1', 13, mezcla([(0, gu), (.22, ca), (.46, pu), (.6, pu), (1, gu)]), 0), monta('h_puno2', 13, mezcla([(0, gu), (.22, esp(ca)), (.46, esp(pu)), (.6, esp(pu)), (1, gu)]), 0),
         monta('h_suelo', 34, mezcla([(0, ro), (.45, ro), (1, base)]), 0), monta('h_onda', 24, mezcla([(0, base), (.3, ab), (.48, ce), (.68, ce), (1, base)]), 0), monta('h_alza', 30, lambda t: G_(al, t=(-8 + S2(t), 0, 0)), 1), monta('h_lanza', 20, mezcla([(0, al), (.28, at), (.55, la), (.75, la), (1, base)]), 0), monta('h_rayo', 30, mezcla([(0, base), (.3, ci), (.5, ci), (.64, se), (.8, se), (1, base)]), 0), monta('h_sopla', 20, so, 1)]
    b = b''; meta = []; k = 0
    for c in L: n = len(c['q']); b += np.concatenate([np.round(c['q'] * 32767).reshape(n, -1), np.round(c['p'] * 8000)], 1).astype('<i2').tobytes(); meta.append(dict(n=c['n'], i=k, f=n, v=round(c['v'], 3), b=c['bucle'])); k += n
    open(f'{SAL}/animaciones_h.bin', 'wb').write(b); return meta

fich = f'{SAL}/personajes.json'; J_ = json.load(open(fich)) if os.path.exists(fich) else {}
if not SOLO or 'animaciones' in SOLO: J_['clips'] = animaciones(); J_['padres'] = PAD; J_['huesos'] = N
if not SOLO or 'clipsheroe' in SOLO: J_['clipsh'] = clipsheroe()
HER = {n: heroe(n, c) for n, c in HE.items() if not SOLO or n in SOLO}; J_.setdefault('heroes', {}).update(HER)
mallas = {n: construye(n, c) for n, c in CH.items() if (not SOLO or n in SOLO)}
if mallas and SOLO: json.dump(mallas, open(f'{SAL}/_{SOLO[0]}.json', 'w'))
else: J_.setdefault('mallas', {}).update(mallas); 
if not (mallas and SOLO): json.dump(J_, open(fich, 'w'), separators=(',', ':'))
