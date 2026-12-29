import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import re, colorsys
setup(72)
raw = open(os.path.join(os.path.dirname(OUT), '..', 'js', 'data.js'), encoding='utf8').read().split('const RAW = `')[1].split('`')[0].strip().split('\n')
EL = [r.split('|') for r in raw]
GAS = 'H He N O F Ne Cl Ar Kr Xe Rn'.split(); LIQ = ['Hg', 'Br']; HOT = 'Tc Pm Po At Fr Ra Ac Th Pa U Np Pu Am'.split()
GOLDEN = 'Au Cu Ag Pt Pd Rh Ir Os Ru Ni Co Fe Cr W Al Sn Pb Zn Ti'.split()
def vivid(h, k=1.25, v=1.05): r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)); H, S, V = colorsys.rgb_to_hsv(r, g, b); return '#%02x%02x%02x' % tuple(round(c * 255) for c in colorsys.hsv_to_rgb(H, min(1, S * k), min(1, V * v)))
def crystal(x, z, w, h, lean, tilt, m, R, sides=6, y=0):
    prof = [(.0, 0)]; v = []; f = []; a0 = R.random() * 6
    for r, t in ((.8, 0), (1, .15), (.95, .72)): v += [(w * r * math.cos(a0 + i * math.tau / sides) * (1 + .12 * math.sin(i * 2.7 + a0)), w * r * math.sin(a0 + i * math.tau / sides), h * (t + (.06 * math.sin(i * 1.9 + a0) if t > .5 else 0))) for i in range(sides)]
    v.append((w * .12, 0, h)); n = sides
    for j in range(2): f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    f += [(2 * n + i, 2 * n + (i + 1) % n, 3 * n) for i in range(n)] + [tuple(range(n))]; o = mesh(v, f, m, False, (x, y, z), bevel=.006, seg=2); o.rotation_euler = (tilt, lean, 0); return o
def nugget(x, z, r, m, seed, y=0, facet=False):
    o = ball(x, y, z, r, m, (1, .8, .9), lump=.5 if facet else .42, seed=seed, sub=2 if facet else 5, fr=1.1, octs=2)
    if facet:
        for p in o.data.polygons: p.use_smooth = False
def ore(i):
    s, name, _, cat, col = EL[i][:5]; R = random.Random(i * 31 + 7); hot = s in HOT or i >= 92; c = vivid(col); glow = .55 if hot else 0
    if s in GAS:
        m = mat(c, 0, .04, alpha=.42, coat=1, wear=0, emit=.25); core = mat(vivid(col, 1.5, 1.2), 0, .5, wear=0, emit=2.2)
        for x, z, r in ((0, .02, .27), (-.27, .22, .11), (.27, .25, .09), (.28, -.22, .12), (-.27, -.2, .09), (.05, .37, .05)): ball(x, 0, z, r, m); ball(x, .05, z, r * .42, core, lump=.3, seed=i)
    elif s in LIQ:
        m = mat(c, 1 if s == 'Hg' else .1, .05, coat=1, wear=0, trans=0)
        for x, z, r in ((0, -.03, .28), (-.27, .22, .11), (.25, .24, .1), (.32, -.2, .08), (-.3, -.24, .07)): ball(x, 0, z, r, m, (1.05, .8, .85), lump=.12, seed=i)
    elif cat in 'nmhu' or (hot and cat != 't') or s in 'C Be Bi Ca F Sr La Ce'.split():
        dark = s == 'C'; m = gem(c, glow); sides = R.choice((5, 6, 6, 4)); n = R.choice((7, 8, 9))
        if dark: m = gem('#4a525e')
        for k in range(n): a = (k - (n - 1) / 2) / n * 2.5 + R.uniform(-.12, .12); h = (.56 - abs(a) * .17) * R.uniform(.8, 1.1); crystal(math.sin(a) * .08, -.26 + abs(a) * .05, R.uniform(.065, .11), h, a, R.uniform(.0, .5), m, R, sides, y=R.uniform(-.1, .1))
        for k in range(6): nugget(R.uniform(-.3, .3), -.28 + R.uniform(-.05, .05), R.uniform(.06, .1), mat('#6b625c', 0, .8), i + k, -.08, True)
        if hot: ball(0, .2, -.1, .1, mat(c, emit=9, wear=0))
    else:
        rare = cat in 'lae'; m = mat(c, 1 if not rare else .75, .22 if s in GOLDEN else .34, wear=.3, scale=8, bump=.08, emit=glow * .5 if hot else 0)
        for k, (x, z, r) in enumerate(((-.03, -.02, .24), (.2, .16, .14), (-.24, .2, .13), (.23, -.18, .14), (-.22, -.22, .12), (.02, .32, .08), (.36, .02, .06), (-.37, -.01, .06))): nugget(x + R.uniform(-.02, .02), z + R.uniform(-.02, .02), r * R.uniform(.9, 1.12), m, i * 3 + k, -r * .4, rare)
if want('ore'):
    for i in range(118):
        if mine(i) and (not any(a[3:].isdigit() for a in ARGS) or f'ore{i + 1}' in ARGS): clear(); lights(1.15); bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value = .5; ore(i); shot(f'ore{i + 1}', 1, 1, 0, 0, 128, 8)
if want('boulder') and mine(0):
    for k in range(3):
        clear(); lights(.9); m = mat('#6f747d', .05, .85, bump=.8, scale=5, wear=.6)
        def slab(x, z, w, h, seed, y=0):
            o = ball(x, y, z, 1, m, sub=3); o.data.materials[0] = m
            for v in o.data.vertices: c = v.co.copy(); t = Vector([math.copysign(abs(q) ** .5, q) for q in c]); t *= 1 + .3 * noise.noise(c * 1.6 + Vector((seed * 3.7, seed, 0))) + .1 * noise.noise(c * 5 + Vector((seed, 0, 0))); v.co = Vector((t.x * w, t.y * .3, t.z * h))
            for f in o.data.polygons: f.use_smooth = False
            q = o.modifiers.new('b', 'BEVEL'); q.width = .012; q.segments = 2
        for a in [((-.17, -.12, .36, .36, 1), (.24, .2, .25, .28, 2), (.27, -.26, .23, .22, 3), (-.27, .31, .2, .17, 4)), ((.08, .1, .4, .36, 5), (-.33, -.24, .19, .23, 6), (.2, -.34, .28, .14, 7)), ((0, -.16, .46, .3, 8), (-.2, .28, .27, .2, 9), (.27, .27, .2, .2, 10))][k]: slab(*a, y=-.02 * a[4] % .1)
        shot(f'boulder{k}', 1, 1, 0, 0, 160, 8, samples=64)
