import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
setup(72)
STEEL = mat('#8b959e', .85, .35, wear=.5); DARK = mat('#262c33', .5, .5, wear=.3); YEL = mat('#ffb81f', .1, .35, coat=.4, wear=.4); WOOD = mat('#a8703c', 0, .7, wear=.6, bump=.3, scale=9); CREAM = mat('#f6e6c6', 0, .5, wear=.35); CONC = mat('#a7a49b', 0, .85, wear=.4, bump=.3); GLOW = mat('#ffcf80', emit=5, wear=0); RED = mat('#d8432c', .05, .45, wear=.5, coat=.2); TEAL = mat('#1c8a92', .1, .4, wear=.45, coat=.2); WHITE = mat('#eef2f1', .05, .3, wear=.25, coat=.4); PURP = mat('#7a4590', .05, .4, wear=.3); GLASS = mat('#bfeaff', 0, .03, alpha=.2, coat=1, wear=0); WIN = mat('#ffb84a', emit=1.1, wear=0)
def ribs(x0, x1, y, z0, z1, m, step=.11, r=.03):
    x = x0
    while x <= x1 + .001: cyl((x, y, z0), (x, y, z1), r, m, n=12); x += step
def wall(x0, x1, z1, dx, dw, dh, m, y=0, t=.14):   # front wall with a doorway centred on dx
    box((x0 + dx - dw / 2) / 2, y + t / 2, z1 / 2, dx - dw / 2 - x0, t, z1, m, .01); box((x1 + dx + dw / 2) / 2, y + t / 2, z1 / 2, x1 - dx - dw / 2, t, z1, m, .01); box(dx, y + t / 2, (z1 + dh) / 2, dw, t, z1 - dh, m, .01)
def window(x, z, w, h, y=0, frame=None):
    box(x, y, z, w, .07, h, frame or DARK, .02); box(x, y - .02, z, w - .1, .06, h - .1, WIN, .01); box(x, y - .05, z, .03, .03, h - .08, frame or DARK, .004); box(x, y - .05, z, w - .08, .03, .03, frame or DARK, .004); box(x, y - .04, z - h / 2 - .03, w + .1, .14, .05, CREAM, .01)
def lampost(x, y, z): tube([(x, y, z), (x, y - .1, z + .06), (x, y - .22, z + .02)], .014, DARK); lathe([(.02, .05), (.08, 0)], DARK, (x, y - .22, z - .03)); ball(x, y - .22, z - .035, .035, GLOW, sub=3); lamp(x, y - .3, z - .14, 5)
def room(x, w, h, col, d=1.3): box(x, d, h / 2, w, .05, h, mat(col, 0, .7), .0); box(x, d / 2, .01, w, d, .02, CONC, 0); lamp(x, .35, h * .85, 55, '#ffd090'); lamp(x - w * .3, .6, .9, 22, '#ffd090')
def crate(x, y, z, s, m=None):
    box(x, y, z + s / 2, s, s, s, m or WOOD, .01)
    for q in (0, s): box(x, y - s / 2, z + q * .88 + s * .06, s * 1.03, .03, s * .13, m or WOOD, .006)
    for q in (-1, 1): box(x + q * s * .45, y - s / 2, z + s / 2, s * .13, .035, s, m or WOOD, .006)
def drum(x, y, z, m, r=.13, h=.36): cyl((x, y, z), (x, y, z + h), r, m, bevel=.012); [ring(x, y, z + h * q, r, .012, m) for q in (.05, .35, .65, .97)]
def signboard(s, x, y, z, w, h, m, size): box(x, y, z, w, .1, h, CREAM, .04); box(x, y - .03, z, w - .08, .09, h - .08, m, .03); text(s, x, y - .085, z - .005, size, mat('#fff6de', 0, .3, emit=.9, wear=0), .014); [ball(x + q * (w / 2 - .02), y - .06, z + r * (h / 2 - .02), .022, GLOW, sub=2) for q in (-1, 1) for r in (-1, 1)]
def heap(x, y, r, cols, seed, n=26):
    R = random.Random(seed)
    for i in range(n): a = R.random() * 6.3; d = r * R.random() ** .6; o = ball(x + math.cos(a) * d, y + math.sin(a) * d * .5, (r - d) * .65 + .04, R.uniform(.05, .1), mat(R.choice(cols), .5, .3, wear=.3), lump=.45, seed=i + seed, sub=2, fr=1.1, octs=2); [setattr(p, 'use_smooth', False) for p in o.data.polygons]
def depot():   # x 0..4, door centre 1.35
    wall(0, 4, 2.2, 1.35, 1.35, 1.4, RED); box(2, 2.1, 1.1, 3.98, .1, 2.2, RED, 0); [box(q, 1, 1.1, .1, 2, 2.2, RED, 0) for q in (.05, 3.95)]
    ribs(.06, .62, 0, .1, 2.2, RED); ribs(2.1, 3.96, 0, .1, 2.2, RED); ribs(.72, 2.0, 0, 1.48, 2.2, RED); box(2, -.02, .06, 4.06, .2, .12, CONC, .02)
    room(1.35, 1.6, 1.5, '#6b4a34'); [crate(1.35 + q * .4, 1, 0, .34) for q in (-1, 1)]; crate(1.75, 1, .34, .26); heap(1.2, .9, .3, ['#ffc83a', '#e8813f', '#9fd0ff'], 3)
    [box(1.35 + q * .72, -.04, .72, .1, .14, 1.44, YEL, .015) for q in (-1, 1)]; box(1.35, -.04, 1.45, 1.56, .14, .1, YEL, .015)
    # roof
    R = mat('#7c3038', .3, .45, wear=.5)
    for s in (0, 1): v = [(-.16, -.28, 2.14), (4.16, -.28, 2.14), (4.16, 1, 2.98), (-.16, 1, 2.98)] if not s else [(-.16, 2.3, 2.14), (4.16, 2.3, 2.14), (4.16, 1, 2.98), (-.16, 1, 2.98)]; o = mesh(v, [(0, 1, 2, 3)], R); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .07
    for i in range(20): x = -.1 + i * .22; cyl((x, -.3, 2.2), (x, 1, 3.03), .026, R, n=10)
    cyl((-.18, 1, 3.03), (4.18, 1, 3.03), .06, STEEL); cyl((-.17, -.3, 2.12), (4.17, -.3, 2.12), .045, STEEL)
    signboard('DEPOT', 2.95, -.12, 1.78, 1.75, .5, TEAL, .3); window(3.45, .95, .62, .55); lampost(.32, -.05, 1.62); lampost(2.28, -.05, 1.3)
    # hopper and conveyor on the roof side
    lathe([(.12, 0), (.42, .5), (.44, .52), (.44, .6)], YEL, (3.3, .6, 2.85), n=4, smooth=False); heap2 = [ball(3.3 + q * .15, .6, 3.44, .14, mat('#e8813f', .6, .3), lump=.4, seed=q + 5, sub=2, octs=2) for q in (-1, 0, 1)]
    crate(2.55, -.4, 0, .36); crate(2.95, -.42, 0, .3); crate(2.72, -.4, .36, .26); drum(3.75, -.35, 0, TEAL); drum(3.45, -.3, 0, YEL); heap(.25, -.35, .28, ['#ffc83a', '#ffe08a', '#e8813f'], 9, 18)
def shop():   # x 0..4, door centre 1.75
    n = 28; H = 2.05; pts = [(2 - 2 * math.cos(a), .9 + H * math.sin(a) if 0 < a < math.pi else .9) for a in (i * math.pi / n for i in range(n + 1))]
    def shell(y0, y1, m, k=1., th=.08): pp = [(2 + (x - 2) * k, .9 + (z - .9) * k) for x, z in pts]; pp = [(pp[0][0], 0)] + pp + [(pp[-1][0], 0)]; N = len(pp); o = mesh([(x, y0, z) for x, z in pp] + [(x, y1, z) for x, z in pp], [(i, i + 1, N + i + 1, N + i) for i in range(N - 1)], m, True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = th; q.offset = 0; return o
    shell(-.12, 2.2, TEAL)
    for y in (-.14, .4, 1., 1.6, 2.2): shell(y - .06, y + .06, STEEL if y < 0 else TEAL, 1.035, .1)
    # front plate with doorway, as columns clipped to the arch
    top = lambda x: .9 + H * math.sqrt(max(0, 1 - ((x - 2) / 2) ** 2)) - .03; F = mat('#2d6d78', .3, .45, wear=.5); d0, d1, dh = .95, 2.55, 1.45; K = 60
    for i in range(K):
        x = .03 + (i + .5) * 3.94 / K; lo = dh if d0 < x < d1 else 0; box(x, .1, (lo + top(x)) / 2, 3.94 / K + .004, .1 + (.03 if i % 3 == 0 else 0), top(x) - lo, F, 0)
    room(1.75, 1.8, 1.6, '#3a5560'); [box(1.75, 1.2, .6 + q * .4, 1.5, .25, .04, WOOD, .01) for q in (0, 1)]
    for i, c in enumerate(('#c3cbd1', '#e2b84a', '#8ff0ff')): lathe([(.09, .16), (.1, .12), (.0, -.12)], mat(c, .7, .25), (1.3 + i * .42, 1.1, .78), n=24)
    [drum(1.2 + i * .3, 1.0, 0, m, .11, .32) for i, m in enumerate((RED, YEL))]
    for i in range(9):   # hazard frame
        [box(q, -.02, .08 + i * .165, .13, .14, .165, YEL if i % 2 else DARK, .004) for q in (d0 - .06, d1 + .06)]; box(d0 + (i + .5) * (d1 - d0) / 9, -.02, dh + .06, (d1 - d0) / 9, .14, .13, YEL if i % 2 else DARK, .004)
    signboard('WORKSHOP', 1.85, -.1, 1.93, 1.95, .46, RED, .245); window(3.35, 1.25, .5, .5)
    def gear(x, y, z, r, m, k=12): cyl((x, y, z), (x, y - .1, z), r * .82, m, bevel=.01); [box(x + math.cos(a) * r * .88, y - .05, z + math.sin(a) * r * .88, r * .26, .1, r * .24, m, .01, (0, -a, 0)) for a in (i * math.tau / k for i in range(k))]; cyl((x, y - .1, z), (x, y - .14, z), r * .3, DARK); cyl((x, y - .1, z), (x, y - .115, z), r * .62, STEEL)
    gear(3.35, -.02, 2.02, .26, YEL); gear(3.62, .0, 1.72, .17, STEEL, 10); lampost(.55, -.05, 1.6); lampost(2.95, -.05, 1.5)
    # spares outside
    box(3.35, -.3, .3, .95, .34, .05, WOOD, .01); [box(3.35 + q * .42, -.3, .14, .06, .3, .28, WOOD, .01) for q in (-1, 1)]; box(3.12, -.3, .42, .34, .2, .19, RED, .02); tube([(3.0, -.3, .52), (3.12, -.3, .6), (3.24, -.3, .52)], .016, STEEL); lathe([(.13, 0), (.14, .05), (.1, .1), (.06, .3), (.005, .42)], STEEL, (3.6, -.3, .33)); [ring(.45, -.3, .06 + i * .1, .17, .055, mat('#1d1f22', 0, .8, wear=.2)) for i in range(3)]
    cyl((.8, 1.4, 2.4), (.8, 1.4, 3.35), .1, STEEL); lathe([(.17, 0), (.02, .14)], STEEL, (.8, 1.4, 3.4))
def lab():   # x 0..5, door centre 2.1
    wall(0, 4.9, 1.75, 2.1, 1.35, 1.38, WHITE); box(2.45, 2, .87, 4.9, .1, 1.75, WHITE, 0); [box(q, 1, .87, .1, 2, 1.75, WHITE, 0) for q in (.05, 4.85)]; box(2.45, 1, 1.78, 5.06, 2.3, .12, STEEL, .04); box(2.45, -.03, .06, 5, .2, .12, CONC, .02); box(.7, -.01, .5, 1.36, .05, .07, PURP, .01); box(3.85, -.01, .5, 2.05, .05, .07, PURP, .01)
    for x in (.0, 1.33, 2.87, 4.0, 4.9): box(x, -.02, .87, .07, .1, 1.75, STEEL, .015)
    room(2.1, 1.6, 1.5, '#5a7f8c'); box(2.1, 1.0, .5, 1.3, .3, .06, WHITE, .01)
    def flask(x, y, z, r, c): prof = [(r * .9, 0), (r, r * .12), (r * .35, r * 1.3), (r * .3, r * 1.9), (r * .38, r * 1.95)]; lathe(prof, GLASS, (x, y, z)); lathe([(r * .84, .01), (r * .9, r * .14), (r * .58, r * .8)], mat(c, 0, .2, emit=.4, wear=0), (x, y, z))
    flask(1.75, .95, .54, .14, '#ff4f8a'); flask(2.1, .95, .54, .12, '#53e07a'); flask(2.45, .95, .54, .15, '#4fb8ff')
    # glass dome with a molecule
    D = (1.45, .9, 1.84); lathe([(1.12, 0), (1.14, .08), (1.06, .12)], STEEL, D); ball(*D, 1.05, GLASS, sub=6)
    for a in range(6): t = a * math.pi / 6; tube([(D[0] + 1.06 * math.cos(p) * math.cos(t), D[1] + 1.06 * math.cos(p) * math.sin(t), D[2] + 1.06 * math.sin(p)) for p in (i * math.pi / 10 for i in range(11))], .018, WHITE)
    for z in (.45, .8): ring(D[0], D[1], D[2] + z, math.sqrt(1.06 ** 2 - z * z), .015, WHITE)
    at = [(0, 0, .5, .2, '#ff5a48'), (-.34, -.1, .3, .13, '#f2f6ff'), (.34, -.1, .3, .13, '#f2f6ff'), (.05, .1, .82, .11, '#4fb8ff')]
    for x, y, z, r, c in at: ball(D[0] + x, D[1] + y, D[2] + z, r, mat(c, 0, .15, coat=1, emit=.35, wear=0)); cyl((D[0], D[1], D[2] + .5), (D[0] + x, D[1] + y, D[2] + z), .035, STEEL)
    lamp(D[0], D[1] - .4, D[2] + .5, 18, '#d8f4ff')
    # reaction tanks
    for i, (x, c) in enumerate(((3.05, '#ff4f8a'), (3.62, '#53e07a'), (4.19, '#4fb8ff'))):
        h = (.95, 1.2, .85)[i]; cyl((x, .55, 1.84), (x, .55, 1.94), .25, STEEL, bevel=.02); cyl((x, .55, 1.94), (x, .55, 1.94 + h), .2, GLASS); cyl((x, .55, 1.95), (x, .55, 1.94 + h * .72), .175, mat(c, 0, .2, emit=.45, wear=0)); lathe([(.25, 0), (.25, .07), (.12, .16), (.05, .18)], STEEL, (x, .55, 1.94 + h)); R = random.Random(i); [ball(x + R.uniform(-.12, .12), .36, 2 + R.random() * h * .6, .02, mat('#ffffff', emit=1.5, wear=0), sub=2) for _ in range(9)]
    tube([(3.05, .55, 3.05), (3.08, .55, 3.24), (3.55, .55, 3.42), (3.62, .55, 3.3)], .03, STEEL); tube([(3.62, .55, 3.3), (3.9, .55, 3.42), (4.17, .55, 3.2), (4.19, .55, 2.95)], .03, STEEL); cyl((4.62, 1.2, 1.8), (4.62, 1.2, 3.0), .09, STEEL); ring(4.62, 1.2, 2.9, .1, .02, RED)
    signboard('LAB', 2.1, -.1, 1.72, 1.1, .5, PURP, .33); window(.68, .98, .72, .5, frame=STEEL); window(3.45, .98, .72, .5, frame=STEEL); window(4.45, .98, .5, .5, frame=STEEL); lampost(1.18, -.05, 1.5); lampost(3.02, -.05, 1.5)
    # planters and gas bottles
    for x in (.5, ): box(x, -.28, .1, .8, .24, .2, WOOD, .015); [ball(x + (i - 2) * .16, -.28, .28, .12, mat('#3f9a4c', 0, .7, bump=.5), lump=.4, seed=i, sub=3) for i in range(5)]; [ball(x + (i - 2) * .17, -.38, .36, .03, mat(('#ff7f9e', '#ffd257')[i % 2], 0, .5, wear=0), sub=2) for i in range(5)]
    for i, m in enumerate((RED, TEAL, YEL)): x = 3.95 + i * .27; lathe([(.1, 0), (.1, .48), (.06, .57), (.035, .58), (.035, .64)], m, (x, -.26, 0)); cyl((x - .04, -.26, .66), (x + .04, -.26, .66), .025, STEEL)
def pad():   # x 0..3
    lathe([(1.22, 0), (1.25, .03), (1.2, .1), (1.02, .12)], CONC, (1.5, .3, 0)); lathe([(.98, 0), (.98, .03), (.9, .04)], DARK, (1.5, .3, .1)); ring(1.5, .3, .13, .88, .022, mat('#2fe0a0', emit=1.6, wear=0))
    for i in range(16): a = i * math.tau / 16; box(1.5 + math.cos(a) * 1.1, .3 + math.sin(a) * 1.1, .1, .2, .1, .02, YEL if i % 2 else DARK, .004, (0, 0, a))
    for x in (.12, 2.88): box(x, .5, .85, .16, .2, 1.7, DARK, .03); box(x, .39, 1.0, .06, .03, 1.1, mat('#2fe0a0', emit=1.6, wear=0), .01); box(x, .5, 1.76, .26, .3, .14, YEL, .03); lamp(x, .2, 1, 5, '#5ff0c0')
    tube([(.12, .5, 1.82), (.4, .5, 2.2), (1.5, .5, 2.34), (2.6, .5, 2.2), (2.88, .5, 1.82)], .05, STEEL); box(1.5, .45, 2.4, .6, .16, .5, DARK, .06); p = [(.06, .2), (-.12, -.03), (-.01, -.03), (-.07, -.2), (.13, .05), (.02, .05)]; o = mesh([(x, 0, z) for x, z in p] + [(x, -.04, z) for x, z in p], [(0, 1, 2, 5), (5, 2, 3, 4), (6, 7, 8, 11), (11, 8, 9, 10)] + [(i, (i + 1) % 6, (i + 1) % 6 + 6, i + 6) for i in range(6)], mat('#ffc420', emit=1.4, wear=0), loc=(1.5, .36, 2.4)); tube([(2.88, .4, .4), (3.0, .2, .2), (2.7, 0, .13), (2.4, .1, .12)], .03, DARK)
def shutter(w, h, m):
    n = round(h / .13)
    for i in range(n): box(0, 0, (i + .5) * h / n, w, .06, h / n * .9, m, .02)
    box(0, 0, .04, w, .1, .08, YEL, .01); box(0, -.04, .3, .3, .05, .05, DARK, .015)
def slide(w, h):
    for s in (-1, 1): box(s * w / 4, 0, h / 2, w / 2 - .01, .06, h, STEEL, .02); box(s * w / 4, -.02, h / 2, w / 2 - .12, .06, h - .14, mat('#8fdcf0', .1, .1, coat=1, wear=0, emit=.25), .02); box(s * .06, -.06, h * .48, .03, .05, .3, DARK, .01)
JOBS = [('depot', depot, 4.8, 4., 2, 1.75), ('shop', shop, 4.6, 4., 2, 1.75), ('lab', lab, 5.6, 4., 2.45, 1.75), ('pad', pad, 3.4, 3., 1.5, 1.25)]
for i, (n, f, w, h, cx, cz) in enumerate(JOBS):
    if want(n) and mine(i): clear(); lights(.9); f(); shot(n, w, h, cx, cz, 160, 6)
for i, (n, w, h, f) in enumerate((('door_sell', 1.35, 1.4, lambda: shutter(1.35, 1.4, STEEL)), ('door_shop', 1.6, 1.45, lambda: shutter(1.6, 1.45, RED)), ('door_lab', 1.35, 1.38, lambda: slide(1.35, 1.38)))):
    if want(n) and mine(i): clear(); lights(.9); f(); shot(n, w, h, 0, h / 2, 160, 0)
