import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
setup(96)
STEEL = mat('#7d8790', .9, .35, wear=.5); DARK = mat('#23282d', .6, .5, wear=.3); RUB = mat('#1b1d20', 0, .75, bump=.3); YEL = mat('#ffb81f', .1, .3, coat=.6, wear=.25)
SKINS = [('#d8301c', '#ffe9c4'), ('#1477a8', '#ffcf4a'), ('#2c3038', '#ffb01f'), ('#e9edf0', '#e0482c')]
def pod(paint, stripe):
    P = mat(paint, .15, .3, coat=.8, wear=.4, scale=9, stripe=(stripe, .02, .035)); Q = mat(paint, .15, .3, coat=.8, wear=.4)
    box(0, 0, -.02, .74, .6, .44, P, .17, seg=10)
    box(0, 0, -.2, .7, .56, .14, DARK, .05)
    # shoulder armour, bolts, vents
    for s in (-1, 1):
        box(s * .3, -.24, -.04, .12, .14, .3, STEEL, .03)
        for z in (-.14, -.04, .06): ball(s * .3, -.315, z, .016, DARK, sub=2)
        cyl((s * .4, -.02, .16), (s * .4, -.02, -.08), .085, Q, bevel=.02); cyl((s * .4, -.02, -.08), (s * .4, -.02, -.17), .05, STEEL, .085); ring(s * .4, -.02, .06, .087, .012, YEL); lathe([(.085, 0), (.075, .04), (.04, .07), (0.001, .075)], STEEL, (s * .4, -.02, .16))
    for i in range(4): box(-.08 + i * .045, -.3, -.075, .022, .03, .08, DARK, .006)
    text('Pd', .115, -.302, -.09, .1, mat(stripe, 0, .4, wear=.2), .004)
    # cockpit
    lathe([(.29, 0), (.3, .03), (.28, .06), (.25, .06)], YEL, (.03, 0, .16)); ball(.03, 0, .2, .235, mat('#10242e', 0, .6, wear=0), (1, 1, .25))
    box(-.09, .06, .28, .08, .2, .2, mat('#6b3a24', 0, .6), .03); ball(.05, -.03, .2, .1, mat('#e8792b', 0, .7), (1, .9, 1)); ball(.06, -.04, .31, .078, mat('#f0b184', 0, .5, wear=0, sss=.2)); ball(.053, -.036, .33, .09, YEL, (1, 1, .8)); box(.085, -.1, .318, .1, .03, .04, mat('#1a1d20', .3, .2, wear=0), .012); box(.1, -.117, .32, .05, .012, .024, mat('#7fe0ff', 0, .1, emit=1.2, wear=0), .006); cyl((.05, -.1, .375), (.05, -.135, .378), .022, mat('#fff2b8', emit=5, wear=0))
    ball(.03, 0, .2, .272, mat('#cdeeff', 0, .03, alpha=.16, coat=1, wear=0), sub=5)
    for a in (-.75, .8): tube([(.03 + .275 * math.sin(a) * math.cos(t), -.275 * math.cos(a) * math.cos(t), .2 + .275 * math.sin(t)) for t in (0, .4, .8, 1.2, 1.5)], .011, STEEL)
    ball(.03, 0, .475, .03, YEL, (1, 1, .6))
    # lamp, exhaust, aerial
    cyl((.3, -.2, .15), (.39, -.2, .15), .05, STEEL, .065); cyl((.39, -.2, .15), (.4, -.2, .15), .055, mat('#fff3c4', emit=7, wear=0)); tube([(-.25, .1, .15), (-.3, .1, .3), (-.33, .1, .4), (-.4, .1, .43)], .032, STEEL); tube([(-.2, .16, .2), (-.21, .16, .5), (-.24, .16, .62)], .007, DARK); ball(-.24, .16, .62, .02, mat('#ff4030', emit=3, wear=0))
    # tracks
    for y in (-.27, .27):
        n = 26; L, R = .29, .088
        for i in range(n):
            d = i / n * (4 * L + math.tau * R)
            if d < 2 * L: x, z, a = -L + d, R, 0
            elif d < 2 * L + math.pi * R: t = (d - 2 * L) / R; x, z, a = L + R * math.sin(t), R * math.cos(t), t
            elif d < 4 * L + math.pi * R: x, z, a = L - (d - 2 * L - math.pi * R), -R, 0
            else: t = (d - 4 * L - math.pi * R) / R; x, z, a = -L - R * math.sin(t), -R * math.cos(t), t
            box(x, y, z - .31, .05, .17, .03, RUB, .008, (0, a, 0))
        box(0, y, -.31, .58, .1, .1, DARK, .04)
        for x in (-.28, -.095, .095, .28): cyl((x, y - .07, -.31), (x, y + .03, -.31), .068, STEEL, bevel=.012); cyl((x, y - .085, -.31), (x, y - .06, -.31), .03, YEL, bevel=.006)
if want('pod'):
    for i, sk in enumerate(SKINS): clear(); lights(); pod(*sk); shot(f'pod{i}', 1.1, 1.2, 0, .08, 200, 7)
TIER = [('#8c8279', .7, .5), ('#b9c4cc', .95, .28), ('#e0a52c', 1, .25), ('#6d7c8c', 1, .3), ('#454c58', 1, .22), ('#e9dcc4', .3, .15), ('#9ff0ff', .1, .05), ('#a98be0', .8, .12), ('#7fb4ff', .9, .1), ('#ff9a5c', 1, .08)]
def drill(t, f):
    c, me, ro = TIER[t]; M = mat(c, me * .45, max(ro, .2), wear=.2, emit=[0, 0, 0, 0, 0, 0, .08, .1, .1, .25][t], coat=.5); area((-1.5, -4, -2.5), (0, 0, -.2), 2, 260, '#ffe8d0'); lathe([(.19, .1), (.21, .06), (.21, .01), (.17, -.02)], YEL if t > 1 else STEEL); ring(0, 0, .0, .195, .02, DARK)
    n, k = 96, 60; v, fa = [], []
    for j in range(k + 1):
        u = j / k; R = .215 * (1 - u) ** .85 + .004
        for i in range(n): a = i * math.tau / n; w = ((a * 2 + u * 17 + f * math.tau / 8) % math.tau) / math.tau; r = R * (.6 + .45 * (1 - w) ** 1.2); v.append((r * math.cos(a), r * math.sin(a), -.03 - u * .52))
    for j in range(k): fa += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    o = mesh(v, fa, M, True); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = .7
if want('drill'):
    for t in range(10):
        for f in range(8):
            if not mine(t): continue
            clear(); lights(); drill(t, f); shot(f'drill{t}_{f}', .6, .72, 0, -.21, 160, 7, samples=48)
