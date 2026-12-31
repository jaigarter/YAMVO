"""Manos en primera persona a partir de la malla CC0 de MakeHuman. Uso: python3 manos.py <ara3d-data/package/assets> juego/gente
Salida: manos.bin [n u32, m u32, pos f32, normal f32, uv f32, indices u16] para mano derecha empunando y otra abierta de apoyo; manos.webp"""
import gzip, json, struct, sys, math
import numpy as np
from PIL import Image
from scipy.spatial.transform import Rotation as Rot
ENT, SAL = sys.argv[1:3]
def pack(f):
    b = gzip.decompress(open(f'{ENT}/{f}', 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n]); o = 8 + n; T = dict(Uint32Array='<u4', Uint8Array='u1', Float32Array='<f4', Uint16Array='<u2')
    return h['meta'], {a['name']: np.frombuffer(b, T[a['type']], a['length'], o + a['offset']) for a in h['arrays']}
M, B = pack('base.pack'); TM, T = pack('targets.pack'); P = B['positions'].reshape(-1, 3).astype(float)
def objetivo(n, w): a, k, s = TM['targets'][n]; i = T['idx'][a:a + k].astype(int); d = np.stack([(T[c + 'lo'][a:a + k].astype(np.uint16) | T[c + 'hi'][a:a + k].astype(np.uint16) << 8).astype(np.int16) for c in 'xyz'], 1) * s; np.add.at(P, i, d * w)
objetivo('macrodetails/caucasian-male-young', 1); objetivo('macrodetails/universal-male-young-averagemuscle-averageweight', 1)
bn = [b['name'] for b in M['bones']]; ix = {n: i for i, n in enumerate(bn)}; J = {b['name']: (P[M['joints'][b['head']]].mean(0), P[M['joints'][b['tail']]].mean(0)) for b in M['bones']}
S = '.R'; W = np.zeros((len(P), len(bn))); o = B['wOff']
for v in range(len(P)):
    for k in range(o[v], o[v + 1]): W[v, B['wBone'][k]] += B['wVal'][k]
mano = [i for i, n in enumerate(bn) if n.endswith(S) and (n.startswith(('finger', 'metacarpal', 'wrist', 'lowerarm')))]
F = B['faceVerts'].reshape(-1, 4); FU = B['faceUVs'].reshape(-1, 4); uv = B['uvs'].reshape(-1, 2); ok = W[:, mano].sum(1) > .5; muneca = J['wrist' + S][0]; eje = J['lowerarm01' + S][0] - muneca; eje /= np.linalg.norm(eje); ok &= (P - muneca) @ eje < 1.35; ok[13380:] = False; F, FU = F[ok[F].all(1)], FU[ok[F].all(1)]
# ejes locales: dedos, dorso y lateral
d = J['finger3-1' + S][0] - muneca; d /= np.linalg.norm(d); lat = J['finger2-1' + S][0] - J['finger5-1' + S][0]; lat -= d * (lat @ d); lat /= np.linalg.norm(lat); nor = np.cross(d, lat); medio = P[F].mean((0, 1))
# palma: lado hacia el que apuntan las yemas en reposo
pun = np.mean([J[f'finger{i}-3{S}'][1] - J[f'finger{i}-1{S}'][0] for i in (2, 3, 4, 5)], 0); palma = nor if pun @ nor > 0 else -nor
def posa(curl, pulgar):
    G = {}
    def gira(n, rot, padre):
        h = J[n][0]; R0, t0 = G.get(padre, (Rot.identity(), np.zeros(3))); h2 = R0.apply(h) + t0; R = Rot.from_rotvec(R0.apply(rot)) * R0; G[n] = (R, h2 - R.apply(h))
    for i in (2, 3, 4, 5):
        for k in (1, 2, 3):
            n = f'finger{i}-{k}{S}'; b = J[n][1] - J[n][0]; b /= np.linalg.norm(b); ax = np.cross(b, palma); ax /= np.linalg.norm(ax); gira(n, ax * math.radians(curl[i - 2][k - 1]), f'finger{i}-{k - 1}{S}')
    for k in (1, 2, 3): gira(f'finger1-{k}{S}', sum(np.array(a) * math.radians(g) for a, g in zip((palma, d, lat), pulgar[k - 1])), f'finger1-{k - 1}{S}')
    Q = np.zeros_like(P); s = W.sum(1)
    for i, n in enumerate(bn):
        m = W[:, i] > 0
        if m.any(): R, t = G.get(n, (Rot.identity(), np.zeros(3))); Q[m] += (R.apply(P[m]) + t) * W[m, i:i + 1]
    return Q / np.maximum(s, 1e-6)[:, None]
base = np.stack([lat, d, palma])  # filas: arriba (pulgar), delante, palma
def sale(Q):
    q = (Q - muneca) * .1; arr, dl, pa = q @ lat, q @ d, q @ palma; V = np.stack([-pa, arr, -dl], 1)  # mano derecha: palma hacia -x, dedos hacia -z
    cl = {}; vs = []; tr = []
    for f, u in zip(F, FU):
        i = []
        for a, b in zip(f, u):
            if (a, b) not in cl: cl[(a, b)] = len(vs); vs.append((a, b))
            i.append(cl[(a, b)])
        tr += [(i[0], i[1], i[2]), (i[0], i[2], i[3])]
    vs = np.array(vs); tr = np.array(tr); n = np.zeros_like(V); g = vs[tr][..., 0]; c = np.cross(V[g[:, 1]] - V[g[:, 0]], V[g[:, 2]] - V[g[:, 0]])
    for k in range(3): np.add.at(n, g[:, k], c)
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); p = V[vs[:, 0]]; nn = n[vs[:, 0]]
    if ((p - p.mean(0)) * nn).sum() < 0: nn = -nn; tr = tr[:, ::-1]
    return p, nn, uv[vs[:, 1]], tr
puno = posa([[22, 38, 22], [66, 72, 42], [70, 74, 42], [72, 72, 40]], [(0, -18, 0), (0, 0, 0), (0, 0, 0)]); apoyo = posa([[42, 46, 26], [46, 48, 28], [48, 50, 28], [50, 48, 26]], [(10, 0, 0), (0, 0, 0), (0, 0, 0)])
R = [sale(puno), sale(apoyo)]; U = np.concatenate([r[2] for r in R]); a, b = U.min(0) - .004, U.max(0) + .004; im = Image.open(f'{ENT}/textures/skin_young_caucasian_male.jpg').convert('RGB'); n = im.size[0]; rec = im.crop((int(a[0] * n), int((1 - b[1]) * n), int(b[0] * n), int((1 - a[1]) * n))); print('recorte', rec.size, a, b)
rec.resize((656, 1024), Image.LANCZOS).save(f'{SAL}/manos.webp', quality=88)
with open(f'{SAL}/manos.bin', 'wb') as f:
    for p, nn, u, t in R: f.write(struct.pack('<II', len(p), t.size) + p.astype('<f4').tobytes() + nn.astype('<f4').tobytes() + ((u - a) / (b - a)).astype('<f4').tobytes() + t.astype('<u4').tobytes()); print(len(p), len(t), p.min(0).round(3), p.max(0).round(3))
