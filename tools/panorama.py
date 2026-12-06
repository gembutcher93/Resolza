"""Ricava dalle foto del panorama di Ozieri (foto di Gem) le sagome e i colori per l'illustrazione a livelli del menu
e della fine dell'intro. Nel gioco non vanno le foto: solo questi numeri.
- "larga":    docs/riferimenti/panorama-ozieri.jpg (panoramica all'alba con la casa gialla): telefono in orizzontale;
- "centrale": docs/riferimenti/panorama-ozieri-centrale.jpg (la collina al centro, il paese in alto preso dal sole): in verticale.
Uso:  python tools/panorama.py   → scrive src/panorama.json
Coordinate normalizzate: u = x / larghezza, v = y / altezza della foto (in millesimi).
"""
import json, os, random
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
L = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]
hexc = lambda c: '#%02x%02x%02x' % tuple(int(max(0, min(255, v))) for v in c)


def scena(nome, cfg):
    im = Image.open(os.path.join(ROOT, 'docs', 'riferimenti', nome)).convert('RGB')
    W, H = im.size; px = im.load()

    def avg(x0, y0, x1, y1):
        s = [0, 0, 0]; n = 0
        for y in range(int(y0), int(y1)):
            for x in range(int(x0), int(x1)):
                c = px[x, y]; s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; n += 1
        return [v / max(1, n) for v in s]

    # 1. cielo: colori lungo una colonna libera, dall'alto all'orizzonte
    su0, su1 = cfg['cielo_u']
    sky = [[round(v * 1000), hexc(avg(su0 * W, int(v * H), su1 * W, int(v * H) + 6))] for v in cfg['cielo_v']]
    # 2. profilo dei monti e della collina: primo punto (dall'alto) dove comincia il terreno scuro per un tratto
    N = 240; r0, r1 = cfg['profilo_v']; ridge = []
    for i in range(N):
        x = min(W - 1, int((i + .5) / N * W)); y0 = None; run = 0
        for y in range(int(r0 * H), int(r1 * H)):
            run = run + 1 if L(px[x, y]) < cfg['scuro'] else 0
            if run >= cfg['corsa']: y0 = y - cfg['corsa'] + 1; break
        ridge.append(y0)
    last = None
    for i in range(N):
        if ridge[i] is None: ridge[i] = last if last is not None else int(r1 * H)
        last = ridge[i]
    if cfg.get('fix'): cfg['fix'](ridge, N, H)
    for k in range(2):  # toglie rami e scie sottili (mediana su 5)
        ridge = [sorted(ridge[max(0, i - 2):i + 3])[len(ridge[max(0, i - 2):i + 3]) // 2] for i in range(N)]
    ridge = [round(y / H * 1000) for y in ridge]
    far = [hexc(avg(a * W, b * H, c * W, d * H)) for a, b, c, d in cfg['monti_col']]
    # 3. il paese: celle quadrate; ogni cella casa (gruppo di colore), tetto, verde o scuro
    CS = cfg['cella']; u0, u1, v0, v1 = cfg['paese']
    cols = int((u1 - u0) * W / CS); rows = int((v1 - v0) * H / CS); x0 = int(u0 * W); y0 = int(v0 * H)
    houses = []; cells = []; t = cfg['soglie']
    for j in range(rows):
        line = ''
        for i in range(cols):
            x, y = x0 + i * CS, y0 + j * CS; ri = min(N - 1, int(x / W * N))
            if y < ridge[ri] / 1000 * H + 4: line += '.'; continue
            c = avg(x, y, x + CS, y + CS); l = L(c); r, g, b = c
            if g > r + 3 and g >= b - 4: k = 'v'                       # verde
            elif r > g + t['tetto'][0] and r > b + t['tetto'][1] and l < t['tetto'][2]: k = 't'   # tetto
            elif l < t['scuro']: k = 'v' if g >= r - t.get('fogliame', -99) and g - b > t.get('fogliame', -99) * .75 else 'd'   # scuro (alberi in ombra o case in ombra fonda)
            elif l < t['bosco'] and r - g < t.get('oliva', 5) and g - b > t.get('verdeb', -99): k = 'v'      # bosco (in ombra o preso dal sole)
            else: k = 'c'; houses.append(c)                             # casa
            line += k
        cells.append(line)
    # colori delle case: 6 gruppi (k-medie); nel gioco la luminosità del gruppo dice se la casa è al sole o in ombra
    random.seed(7); cent = random.sample(houses, 6)
    near = lambda c: min(range(len(cent)), key=lambda q: sum((c[t] - cent[q][t]) ** 2 for t in range(3)))
    for it in range(12):
        grp = [[] for _ in cent]
        for c in houses: grp[near(c)].append(c)
        cent = [[sum(c[t] for c in g) / len(g) for t in range(3)] if g else cent[q] for q, g in enumerate(grp)]
    for j, line in enumerate(cells):
        cells[j] = ''.join(str(near(avg(x0 + i * CS, y0 + j * CS, x0 + i * CS + CS, y0 + j * CS + CS))) if k == 'c' else k for i, k in enumerate(line))
    out = {'aspetto': round(W / H, 3), 'cielo': sky, 'monti': ridge, 'monti_col': far,
           'paese': {'u0': round(u0 * 1000), 'v0': round(v0 * 1000), 'du': round(CS / W * 1000, 3), 'dv': round(CS / H * 1000, 3), 'celle': cells, 'case': [hexc(c) for c in cent]},
           'verde': [hexc(avg(a * W, b * H, c * W, d * H)) for a, b, c, d in cfg['verde']]}
    if cfg.get('sole'):
        best = (0, 0, 0)
        for y in range(int(.4 * H), int(.52 * H), 2):
            for x in range(int(.3 * W), int(.6 * W), 3):
                c = px[x, y]; l = c[0] - c[2] + (L(c) > 170) * 60   # il punto più arancio e chiaro
                if l > best[0]: best = (l, x, y)
        out['sole'] = [round(best[1] / W * 1000), round(best[2] / H * 1000)]
    if cfg.get('muro'): out['muro'] = hexc(avg(*[a * s for a, s in zip(cfg['muro'], (W, H, W, H))]))
    print(nome, ':', len(houses), 'celle di case, colori', out['paese']['case'])
    return out


def fix_larga(ridge, N, H):
    # dopo u .745 ci sono i rami del rampicante: il fianco della collina scende dritto fino alla pianura lontana (v .505)
    i0 = int(.745 * N); y745 = ridge[i0]
    for i in range(i0, N):
        u = (i + .5) / N; ridge[i] = int(y745 + (min(u, .86) - .745) / (.86 - .745) * (.505 * H - y745))


larga = scena('panorama-ozieri.jpg', {
    'cielo_u': (.385, .405), 'cielo_v': (0, .1, .2, .3, .38, .44, .47, .485), 'profilo_v': (.3, .62), 'scuro': 125, 'corsa': 20, 'fix': fix_larga,
    'monti_col': [(.1, .43, .2, .46), (.52, .45, .58, .47), (.8, .5, .86, .52)], 'cella': 12, 'paese': (.345, .9, .44, .8),
    'soglie': {'tetto': (18, 26, 999), 'scuro': 58, 'bosco': 70}, 'verde': [(.5, .62, .6, .7), (.55, .8, .65, .9), (.62, .58, .66, .62)],
    'sole': 1, 'muro': (.93, .2, .97, .5)})
centrale = scena('panorama-ozieri-centrale.jpg', {
    'cielo_u': (.08, .16), 'cielo_v': (0, .15, .3, .45, .55), 'profilo_v': (.45, .7), 'scuro': 128, 'corsa': 10,
    'monti_col': [(.45, .53, .55, .56), (.1, .6, .2, .62), (.85, .6, .95, .62)], 'cella': 16, 'paese': (0, 1, .5, 1),
    'soglie': {'tetto': (22, 40, 118), 'scuro': 62, 'bosco': 108, 'oliva': 16, 'fogliame': 8, 'verdeb': 18}, 'verde': [(.02, .93, .2, .99), (.7, .8, .9, .9), (.1, .66, .3, .7)]})
with open(os.path.join(ROOT, 'src', 'panorama.json'), 'w', encoding='utf8', newline='\n') as f:
    json.dump({'larga': larga, 'centrale': centrale}, f, separators=(',', ':'))
print('panorama.json scritto')
