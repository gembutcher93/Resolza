"""Ricava dalla foto del panorama di Ozieri (docs/riferimenti/panorama-ozieri.jpg, foto di Gem) le sagome e i colori
per l'illustrazione a livelli del menu e della fine dell'intro. Nel gioco non va la foto: solo questi numeri.
Uso:  python tools/panorama.py   → scrive src/panorama.json
Coordinate normalizzate: u = x / larghezza, v = y / altezza della foto (in millesimi).
"""
import json, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
im = Image.open(os.path.join(ROOT, 'docs', 'riferimenti', 'panorama-ozieri.jpg')).convert('RGB')
W, H = im.size
px = im.load()
L = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]
hexc = lambda c: '#%02x%02x%02x' % tuple(int(max(0, min(255, v))) for v in c)

def avg(x0, y0, x1, y1):
    s = [0, 0, 0]; n = 0
    for y in range(int(y0), int(y1)):
        for x in range(int(x0), int(x1)):
            c = px[x, y]; s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; n += 1
    return [v / max(1, n) for v in s]

# 1. cielo: colori lungo una colonna libera (tra la montagna a sinistra e il sole), dall'alto all'orizzonte
sky = []
for v in (0, .1, .2, .3, .38, .44, .47, .485):
    y = int(v * H); sky.append([round(v * 1000), hexc(avg(.385 * W, y, .405 * W, y + 6))])
# il sole: il punto più chiaro vicino all'orizzonte
best = (0, 0, 0)
for y in range(int(.4 * H), int(.52 * H), 2):
    for x in range(int(.3 * W), int(.6 * W), 3):
        c = px[x, y]; l = c[0] - c[2] + (L(c) > 170) * 60   # il punto più arancio e chiaro
        if l > best[0]: best = (l, x, y)
sun = [round(best[1] / W * 1000), round(best[2] / H * 1000)]

# 2. profilo dei monti e della collina: primo punto (dall'alto) dove comincia il terreno scuro per almeno 8 righe
N = 240
ridge = []
for i in range(N):
    x = min(W - 1, int((i + .5) / N * W)); y0 = None; run = 0
    for y in range(int(.3 * H), int(.62 * H)):
        if L(px[x, y]) < 125: run += 1
        else: run = 0
        if run >= 20: y0 = y - 19; break
    ridge.append(y0)
# oltre il muro di pietra a destra e tra i rami: si prosegue la pianura lontana
last = None
for i in range(N):
    u = (i + .5) / N
    if ridge[i] is None: ridge[i] = last if last is not None else int(.5 * H)
    last = ridge[i]
# dopo u .745 ci sono i rami del rampicante: il fianco della collina scende dritto fino alla pianura lontana (v .505)
i0 = int(.745 * N); y745 = ridge[i0]
for i in range(i0, N):
    u = (i + .5) / N; ridge[i] = int(y745 + (min(u, .86) - .745) / (.86 - .745) * (.505 * H - y745))
for k in range(2):  # toglie i rami sottili (mediana su 5)
    ridge = [sorted(ridge[max(0, i - 2):i + 3])[len(ridge[max(0, i - 2):i + 3]) // 2] for i in range(N)]
ridge = [round(y / H * 1000) for y in ridge]
far = [hexc(avg(.1 * W, .43 * H, .2 * W, .46 * H)), hexc(avg(.52 * W, .45 * H, .58 * W, .47 * H)), hexc(avg(.8 * W, .5 * H, .86 * W, .52 * H))]

# 3. il paese: celle di 12 px tra u .345 e .9, dal profilo fino a v .8. Ogni cella: casa (colore), tetto, verde o scuro
CS = 12
cols = int((.9 - .345) * W / CS); rows = int((.8 - .44) * H / CS)
x0 = int(.345 * W); y0 = int(.44 * H)
houses = []
cells = []
for j in range(rows):
    line = ''
    for i in range(cols):
        x, y = x0 + i * CS, y0 + j * CS
        u = x / W; ri = min(N - 1, int(u * N))
        if y < ridge[ri] / 1000 * H + 4: line += '.'; continue
        c = avg(x, y, x + CS, y + CS); l = L(c); r, g, b = c
        if g > r + 3 and g >= b - 4: k = 'v'                  # verde
        elif r > g + 18 and r > b + 26: k = 't'                # tetto
        elif l < 58: k = 'd'                                   # scuro
        elif l < 70 and r - g < 5: k = 'v'                     # bosco in ombra (la cima della collina)
        else: k = 'c'; houses.append(c)                        # casa (anche in ombra, all'alba)
        line += k
    cells.append(line)
# colori delle case: 6 gruppi (k-medie)
import random
random.seed(7)
cent = random.sample(houses, 6)
for it in range(12):
    grp = [[] for _ in cent]
    for c in houses:
        k = min(range(len(cent)), key=lambda q: sum((c[t] - cent[q][t]) ** 2 for t in range(3)))
        grp[k].append(c)
    cent = [[sum(c[t] for c in g) / len(g) for t in range(3)] if g else cent[q] for q, g in enumerate(grp)]
# nelle celle "casa" il numero del gruppo di colore
for j, line in enumerate(cells):
    out = ''
    for i, k in enumerate(line):
        if k == 'c':
            c = avg(x0 + i * CS, y0 + j * CS, x0 + i * CS + CS, y0 + j * CS + CS)
            k = str(min(range(len(cent)), key=lambda q: sum((c[t] - cent[q][t]) ** 2 for t in range(3))))
        out += k
    cells[j] = out
roof = hexc(avg(.62 * W, .69 * H, .66 * W, .7 * H))

# 4. primo piano: i colori del pino (la sagoma la disegna panorama.js con le misure prese dalla foto)
pine = [hexc(avg(.5 * W, .62 * H, .6 * W, .7 * H)), hexc(avg(.55 * W, .8 * H, .65 * W, .9 * H)), hexc(avg(.62 * W, .58 * H, .66 * W, .62 * H))]
# la casa gialla, il muro di pietra a destra
yellow = [hexc(avg(.2 * W, .7 * H, .25 * W, .75 * H)), hexc(avg(.29 * W, .75 * H, .33 * W, .8 * H)), hexc(avg(.18 * W, .55 * H, .2 * W, .58 * H)), hexc(avg(.17 * W, .64 * H, .18 * W, .68 * H))]
wall = hexc(avg(.93 * W, .2 * H, .97 * W, .5 * H))

out = {'aspetto': round(W / H, 3), 'cielo': sky, 'sole': sun, 'monti': ridge, 'monti_col': far,
       'paese': {'u0': 345, 'v0': 440, 'du': round(CS / W * 1000, 3), 'dv': round(CS / H * 1000, 3), 'celle': cells, 'case': [hexc(c) for c in cent], 'tetto': roof},
       'pino': pine, 'gialla': yellow, 'muro': wall}
with open(os.path.join(ROOT, 'src', 'panorama.json'), 'w', encoding='utf8', newline='\n') as f:
    json.dump(out, f, separators=(',', ':'))
print('panorama.json:', len(json.dumps(out)), 'byte; sole', sun, '; case', len(houses))
