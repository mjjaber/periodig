import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
setup(56)
BARK = mat('#6b4630', 0, .85, bump=.6, wear=.5); ROCK = mat('#8f8a86', 0, .85, wear=.6, bump=.5); STEEL = mat('#8b959e', .85, .35, wear=.5); YEL = mat('#ffb81f', .1, .35, coat=.4, wear=.4); DARK = mat('#262c33', .5, .5, wear=.3); RED = mat('#d8432c', .05, .35, wear=.3, coat=.5)
LEAF = [mat(c, 0, .65, wear=.3, bump=.3, scale=14, sss=.05) for c in ('#2f8f4e', '#4fae54', '#7cc65a', '#24784a')]
def leaves(x, y, z, r, seed, n=60, cols=LEAF, s=1):   # a crown of many small leaf clumps
    R = random.Random(seed)
    for i in range(n): v = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized() * r * R.uniform(.55, 1); k = min(2, max(0, int((v.z / r + 1) * 1.5 + R.uniform(-.5, .5)))); o = ball(x + v.x, y + v.y, z + v.z * .85, r * R.uniform(.2, .34) * s, cols[(3, 0, 1, 2)[k + (v.z > r * .6)]], lump=.5, seed=i, sub=2, fr=2, octs=2); [setattr(p, 'use_smooth', False) for p in o.data.polygons]
def oak(): tube([(0, 0, -.05), (.03, 0, .5), (-.02, 0, 1.1)], .1, BARK); tube([(0, 0, .6), (.2, 0, .95), (.4, 0, 1.2)], .045, BARK); tube([(0, 0, .75), (-.2, 0, 1.0), (-.36, 0, 1.2)], .04, BARK); [tube([(0, 0, .08), (q * .1, -.05, .03), (q * .2, -.08, -.04)], .04, BARK) for q in (-1, 1)]; leaves(0, 0, 1.65, .58, 1, 80); leaves(.45, 0, 1.35, .33, 2, 34); leaves(-.42, 0, 1.38, .35, 3, 34)
def pine():
    cyl((0, 0, -.05), (0, 0, 2), .08, BARK, .02); R = random.Random(4)
    for t in range(7):
        z = .5 + t * .3; r = .68 * (1 - t / 8)
        for i in range(16): a = i * math.tau / 16 + t * .3; q = R.uniform(.85, 1.1); o = lathe([(.0, .0), (.11 * (1 - t / 11), .1), (.0, r * q)], LEAF[(3, 0, 1)[(i + t) % 3]], (0, 0, z + .16), n=7, smooth=False); o.rotation_euler = (0, math.radians(112), a)
    lathe([(.1, 0), (.0, .4)], LEAF[1], (0, 0, 2.3), n=8, smooth=False)
def birch(): P = [mat(c, 0, .65, wear=.3, bump=.3, scale=14) for c in ('#d8862a', '#f0a83a', '#ffd05a', '#b8602a')]; tube([(0, 0, -.05), (-.03, 0, .7), (.04, 0, 1.5)], .06, mat('#e9e2d6', 0, .7, wear=.9, scale=11)); leaves(.02, 0, 1.75, .46, 7, 80, P); leaves(-.25, 0, 1.3, .24, 8, 24, P); leaves(.28, 0, 1.25, .22, 9, 24, P)
def bush(): leaves(0, 0, .2, .3, 11, 44); leaves(.32, 0, .12, .2, 12, 26); leaves(-.3, 0, .13, .22, 13, 26); R = random.Random(2); [ball(R.uniform(-.4, .4), -.33, R.uniform(.12, .4), .032, mat(R.choice(('#ff6f91', '#ffd257', '#ffffff')), 0, .5, wear=0), sub=2) for _ in range(12)]
def rocks(): [ball(x, y, r * .5, r, ROCK, (1.1, .8, .8), lump=.45, seed=i, sub=4, fr=1.2) for i, (x, y, r) in enumerate(((0, 0, .27), (.34, -.1, .15), (-.33, -.08, .18), (.12, -.25, .09)))]
def grass():   # wide strip of blades, tiles every 4 units
    R = random.Random(5); G = [mat(c, 0, .6, wear=0, sss=.05) for c in ('#3f9a48', '#5cb44e', '#86cc58', '#2f7f44')]; v = [[], [], [], []]; f = [[], [], [], []]
    for i in range(1500):
        x = R.uniform(0, 4); h = R.uniform(.09, .24) * (1.25 if R.random() < .15 else 1); b = R.uniform(-.09, .09); y = R.uniform(-.2, .1); w = R.uniform(.012, .022); k = R.randrange(4)
        for ox in (-4, 0, 4):
            if -.4 < x + ox < 4.4: n = len(v[k]); v[k] += [(x + ox - w, y, 0), (x + ox + w, y, 0), (x + ox + w * .7 + b * .35, y - .01, h * .55), (x + ox - w * .7 + b * .35, y - .01, h * .55), (x + ox + b, y - .02, h)]; f[k] += [(n, n + 1, n + 2, n + 3), (n + 3, n + 2, n + 4)]
    for k in range(4): mesh(v[k], f[k], G[k])
    for i in range(11): x = .2 + i * .36 + R.uniform(-.1, .1); c = R.choice(('#ff6f91', '#ffd257', '#ffffff', '#b98cff')); z = R.uniform(.16, .25); cyl((x, -.2, 0), (x, -.2, z), .006, G[0]); [ball(x + math.cos(a) * .026, -.22, z + math.sin(a) * .026, .019, mat(c, 0, .5, wear=0), sub=2) for a in (j * math.tau / 5 for j in range(5))]; ball(x, -.24, z, .014, mat('#ffb020', 0, .5, wear=0), sub=2)
    # turf mat with hanging edge
    o = lambda x: .05 + .045 * abs(math.sin(x * math.pi * 1.75)) + .03 * math.sin(x * math.pi * 3.5) ** 2; n = 160; mesh([(i * 4.8 / n - .4, -.21, .02) for i in range(n + 1)] + [(i * 4.8 / n - .4, -.21, -o(i * 4.8 / n - .4)) for i in range(n + 1)], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], mat('#4a9a44', 0, .8, wear=.6, bump=.8, scale=16))
def fence(): W = mat('#a8703c', 0, .7, wear=.6, bump=.3, scale=9); [box(x, 0, .28, .1, .08, .6, W, .015) for x in (.0, 1, 2)]; [box(1, -.04, z, 2.1, .04, .1, W, .01, (0, .015 * q, 0)) for z, q in ((.2, 1), (.42, -1))]
def street(): cyl((0, 0, 0), (0, 0, .1), .11, DARK, .07); cyl((0, 0, .1), (0, 0, 1.9), .035, DARK); tube([(0, 0, 1.9), (.1, 0, 2.1), (.35, 0, 2.1)], .03, DARK); lathe([(.05, .1), (.17, 0), (.16, -.02)], DARK, (.36, 0, 2.02)); ball(.36, 0, 2.0, .08, mat('#ffd070', emit=4, wear=0), (1, 1, .7))
def derrick():   # an old rig for the skyline
    for s in (-1, 1): cyl((s * .6, .3, 0), (s * .12, .1, 2.8), .035, STEEL); cyl((s * .6, -.3, 0), (s * .12, -.1, 2.8), .035, RED)
    for i in range(6): a, b = i / 6, (i + 1) / 6; w = lambda t: .6 - .48 * t; [cyl((s * w(a), -.3 + .2 * a, 2.8 * a), (-s * w(b), -.3 + .2 * b, 2.8 * b), .014, STEEL) for s in (-1, 1)]; cyl((-w(b), -.3 + .2 * b, 2.8 * b), (w(b), -.3 + .2 * b, 2.8 * b), .018, STEEL)
    box(0, 0, 2.86, .4, .4, .1, YEL, .02); ring(0, -.05, 2.62, .12, .025, DARK, (math.pi / 2, 0, 0)); box(0, 0, .1, 1.4, .8, .2, DARK, .02); ball(0, 0, 3, .05, mat('#ff4030', emit=4, wear=0))
def terrain(seed, h, rough, tree, snow, cols):   # one parallax ridge, 16 units wide
    nx, ny = 420, 90; vs = []; S = Vector((seed * 11.3, seed * 5.7, seed))
    for j in range(ny):
        for i in range(nx): x, y = i / (nx - 1) * 17 - .5, j / (ny - 1) * 5; e = min(1, y / 2.4) ** 1.1; z = noise.ridged_multi_fractal(Vector((x * rough, y * rough * .8, 0)) + S, 1, 2.1, 6, 1, 2) * .5 * h * e + noise.fractal(Vector((x * .5, y * .5, 3)) + S, 1, 2, 3) * h * .3 * e; vs.append((x, y, z - .3))
    fa = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]; m = mat(cols[0], 0, .9, bump=.6, wear=.4, scale=3); o = mesh(vs, fa, m, True)
    o.data.materials.append(mat(cols[1], 0, .9, bump=.4, wear=.2, scale=3)); o.data.materials.append(mat('#fff4ea', 0, .6, wear=0))
    for p in o.data.polygons: c, n = p.center, p.normal; p.material_index = 2 if snow and c.z > h * .66 + noise.noise(c * 2) * h * .16 and abs(n.z) > .45 else 1 if abs(n.z) > .74 + noise.noise(c * 3) * .1 else 0
    if tree:
        R = random.Random(seed); src = [lathe([(.0, .0), (.075, .02), (.03, .13), (.06, .12), (.02, .22), (.04, .21), (.0, .34)], mat(c, 0, .8, wear=.2), (0, -50, 0), n=7, smooth=False) for c in tree]
        for _ in range(900): i, j = R.randrange(nx), R.randrange(4, ny); p = vs[j * nx + i]; o = bpy.data.objects.new('t', R.choice(src).data); bpy.context.collection.objects.link(o); o.location = (p[0], p[1], p[2] - .02); k = R.uniform(.7, 1.5); o.scale = (k, k, k)
def patch(): box(0, 0, 0, .74, .3, .56, RED, .08, seg=6); tube([(-.18, 0, .27), (-.14, 0, .42), (.14, 0, .42), (.18, 0, .27)], .04, STEEL); W = mat('#fff6e6', 0, .4, wear=0); box(0, -.15, 0, .34, .04, .12, W, .02); box(0, -.15, 0, .12, .04, .34, W, .02)
def cell(): cyl((0, 0, -.36), (0, 0, .28), .25, mat('#1c8a92', .3, .3, coat=.6, wear=.2), bevel=.03); cyl((0, 0, .28), (0, 0, .34), .25, YEL, bevel=.02); cyl((0, 0, .34), (0, 0, .43), .1, STEEL, bevel=.02); cyl((0, 0, -.4), (0, 0, -.34), .25, YEL, bevel=.02); p = [(.07, .22), (-.13, -.04), (-.01, -.04), (-.07, -.24), (.14, .06), (.02, .06)]; mesh([(x, 0, z) for x, z in p] + [(x, -.05, z) for x, z in p], [(0, 1, 2, 5), (5, 2, 3, 4), (6, 7, 8, 11), (11, 8, 9, 10)] + [(i, (i + 1) % 6, (i + 1) % 6 + 6, i + 6) for i in range(6)], mat('#ffdf4a', emit=1, wear=0), loc=(0, -.24, -.04))
def blast():
    for x, y in ((-.17, 0), (.17, 0), (0, -.17)): cyl((x, y, -.38), (x, y, .24), .155, RED, bevel=.02); cyl((x, y, .24), (x, y, .27), .15, mat('#f3dfb8', 0, .7), bevel=.01)
    for z in (-.2, .1): box(0, -.03, z, .7, .42, .07, DARK, .03)
    tube([(0, -.17, .27), (.02, -.17, .36), (.12, -.17, .4), (.2, -.17, .36)], .018, mat('#e9dcc0', 0, .8)); [ball(.21 + math.cos(a) * r, -.17, .37 + math.sin(a) * r, .035 if r else .06, mat('#ffb020' if r else '#fff0a0', emit=3, wear=0), sub=2) for a, r in [(0, 0)] + [(i * 1.05, .1) for i in range(6)]]
def warp(): ring(0, 0, .02, .33, .055, STEEL, (math.pi / 2, 0, 0)); [ring(0, -.03 + i * .02, .02, .28 - i * .075, .02, mat('#38c8ff', emit=1.4, wear=0), (math.pi / 2, 0, 0)) for i in range(3)]; ball(0, 0, .02, .08, mat('#c8f4ff', emit=2, wear=0)); [box(math.sin(a) * .36, -.02, .02 + math.cos(a) * .36, .13, .2, .13, YEL, .03, (0, a, 0)) for a in (.78, 2.36, 3.93, 5.5)]; box(0, 0, -.4, .5, .3, .09, DARK, .03)
P = [('oak', oak, 1.8, 2.5, 0, 1.15, 120, 6), ('pine', pine, 1.6, 2.9, 0, 1.35, 120, 6), ('birch', birch, 1.4, 2.5, 0, 1.15, 120, 6), ('bush', bush, 1.2, .8, 0, .3, 120, 6), ('rocks', rocks, 1.2, .7, 0, .22, 120, 6), ('grass', grass, 4, .6, 2, .12, 160, 5), ('fence', fence, 2.4, .8, 1, .32, 120, 6), ('street', street, .9, 2.4, .15, 1.1, 120, 6), ('derrick', derrick, 1.8, 3.3, 0, 1.5, 100, 6),
 ('ridge0', lambda: terrain(1, 3.3, .42, None, True, ('#7d6a86', '#8f7f92')), 16, 4.6, 8, 2.0, 100, 4), ('ridge1', lambda: terrain(4, 2.1, .5, ('#4d7a5c', '#5c8a5e', '#c8863e'), False, ('#8a6a5a', '#7f9a5e')), 16, 3.2, 8, 1.4, 100, 6), ('ridge2', lambda: terrain(7, 1.0, .55, ('#2f7a4a', '#3f8f4c', '#e09a3a'), False, ('#7a5a42', '#6ea04c')), 16, 2, 8, .8, 100, 8),
 ('patch', patch, 1, 1, 0, .02, 128, 14), ('cell', cell, 1, 1, 0, 0, 128, 14), ('blast', blast, 1, 1, 0, 0, 128, 14), ('warp', warp, 1, 1, 0, 0, 128, 14)]
for i, (n, f, w, h, cx, cz, ppt, el) in enumerate(P):
    if want(n) and mine(i):
        clear(); lights(.95)
        if n[:5] in ('ridge',): sun((1.1, -.9, 0), 2, '#ffb070')
        f(); shot(n, w, h, cx, cz, ppt, el)
