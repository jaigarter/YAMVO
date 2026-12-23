"""Pasa los pesos de SCNet (MIT) al orden en que los lee separa.c, en 8 bits por bloques.
   python3 pesos.py scnet_checkpoint_musdb18.ckpt salida.bin [referencia: carpeta con models/scnet, wav]"""
import sys, torch, numpy as np
sd = torch.load(sys.argv[1], map_location='cpu', weights_only=True); sd = sd.get('state', sd); out = []; used = set()
def g(k): used.add(k); return sd[k].float().numpy()
def put(a): out.append(np.ascontiguousarray(a, np.float32).ravel())
def norm(k): put(g(k + '.weight')); put(g(k + '.bias'))
for i in range(3):
    e = f'encoder.{i}.'
    for b, dep in enumerate((3, 2, 1)):
        w = g(e + f'SDlayer.convs.{b}.weight')
        for k in range(w.shape[2]): put(w[:, :, k, 0])
        put(g(e + f'SDlayer.convs.{b}.bias'))
        for q in range(dep):
            m = e + f'conv_modules.{b}.layers.{q}.'; norm(m + '0'); w = g(m + '1.weight')
            for k in range(3): put(w[:, :, k])
            put(g(m + '1.bias')); put(g(m + '3.weight')[:, 0].T); put(g(m + '3.bias')); norm(m + '4'); put(g(m + '6.weight')[:, :, 0]); put(g(m + '6.bias'))
    w = g(e + 'globalconv.weight')
    for f in range(3):
        for t in range(3): put(w[:, :, f, t])
    put(g(e + 'globalconv.bias'))
for i in range(6):
    p = f'separation_net.dp_modules.{i}.'
    for q in range(2):
        norm(p + f'norm_layers.{q}')
        for d in ('', '_reverse'):
            l = p + f'lstm_layers.{q}.'; put(g(l + 'weight_ih_l0' + d)); put(g(l + 'weight_hh_l0' + d)); put(g(l + 'bias_ih_l0' + d) + g(l + 'bias_hh_l0' + d))
        put(g(p + f'linear_layers.{q}.weight')); put(g(p + f'linear_layers.{q}.bias'))
for i in range(3):
    d = f'decoder.{i}.'; w = g(d + '0.conv.weight'); c = w.shape[1] // 2; w = w[:, :c] + w[:, c:]   # la entrada va repetida: se suman los dos medios núcleos
    for f in range(3):
        for t in range(3): put(w[:, :, f, t])
    put(g(d + '0.conv.bias'))
    for b in range(3):
        w = g(d + f'1.convtrs.{b}.weight')
        for k in range(w.shape[2]): put(w[:, :, k, 0].T)
        put(g(d + f'1.convtrs.{b}.bias'))
assert used == set(sd), set(sd) - used
a = np.concatenate(out); n = len(a); x = np.pad(a, (0, -n % 32)).reshape(-1, 32); m = np.abs(x).max(1)   # 8 bits, con una escala para cada 32 pesos
s = np.where((m > 0) & ((m / 127).astype('<f2') == 0), np.float16(6e-8), (m / 127).astype('<f2')).astype('<f2'); q = np.clip(np.round(x / np.maximum(s.astype('f4'), 1e-12)[:, None]), -127, 127).astype('i1')
open(sys.argv[2], 'wb').write(b'Y8' + np.uint32(n).tobytes() + s.tobytes() + q.tobytes()); print(n, 'pesos,', q.size >> 20, 'MB, máximo', abs(a).max())
