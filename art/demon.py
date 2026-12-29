"""Demon frames (dm0..2 wings, dm3 bite, dm4 stunned), ray guns (rg0..4), the trader (trader, balloon) and a meteorite (metr).
Run: N=2 sh art/run.sh demon [names]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit; dm_args = kit.ARGS; kit.ARGS = ['-none-']
from mission import *
import icons as I
kit.ARGS = dm_args
def demon(wing=0, mouth=.4, stun=False):
    r = M('#a81d14' if not stun else '#5a5560', .05, .5, bump=.6, scale=8, wear=.35, coat=.2); d = M('#2c1012', .1, .5, bump=.4, wear=.3); horn = M('#f0dcb0', 0, .35, coat=.5, wear=.3); hot = glow('#ff8a1a', 4) if not stun else M('#6a6470', 0, .6)
    ball(0, 0, .5, .3, r, (1.05, .9, 1), lump=.12, seed=2); [ball(s * .15, .02, .24, .09, r, (1, 1, 1.2), sub=3) for s in (-1, 1)]
    for s in (-1, 1):
        tube([(s * .14, -.05, .74), (s * .27, -.07, .88), (s * .25, -.1, 1.04)], .05, horn); ball(s * .25, -.1, 1.05, .035, horn, (.8, .8, 1.6), sub=3)
        ball(s * .12, -.25, .59, .085, glow('#ffe23a', 5) if not stun else M('#d8d4dc', 0, .4), (1, .5, 1.05), sub=3); ball(s * .105, -.295, .585, .034, BLACK, (.55, .5, 1.6) if not stun else (1.4, .5, .4), sub=3)
        o = box(s * .13, -.27, .70, .2, .05, .05, d, .015, (0, s * -.5, 0))
        a = wing; rt = Vector((s * .24, .1, .58)); tip = rt + Vector((s * .44 * cos(a), .05, .44 * sin(a) + .06)); mid = rt + Vector((s * .4 * cos(a - .75), .05, .4 * sin(a - .75))); low = rt + Vector((s * .2 * cos(a - 1.4), .04, .26 * sin(a - 1.4))); w = M('#6a1016' if not stun else '#4a4650', 0, .7, wear=.2); mesh([rt, tip, rt + (tip + mid - rt * 2) * .4, mid, rt + (mid + low - rt * 2) * .45, low], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 5)], w); [tube([rt, p], .02, d) for p in (tip, mid, low)]
        tube([(s * .24, -.12, .42), (s * .36, -.24, .34), (s * .3, -.34, .4)], .045, r); [ball(s * .3 + k * .035, -.37, .43, .02, horn, (.7, .7, 1.6), sub=2) for k in (-1, 0, 1)]
    ball(0, -.255, .41, .13, M('#1a0406', 0, .4, wear=0), (1.15, .35, mouth), sub=3); mouth > .5 and ball(0, -.275, .385, .07, hot, (1.1, .4, .8), sub=3); [lathe([(.022, 0), (.001, .06 if mouth < .6 else .09)], horn, (x, -.305, .41 + .13 * mouth * .75), (pi, 0, 0), n=8) for x in (-.09, -.03, .03, .09)]
    [tube([(x, -.27 + abs(x) * .3, .33), (x * 1.25, -.24 + abs(x) * .3, .28), (x * .9, -.2 + abs(x) * .2, .23)], .012, hot) for x in (-.12, 0, .13)]; tube([(0, .2, .32), (.2, .24, .16), (.4, .16, .22), (.44, .1, .36)], .03, r); o = lathe([(.07, 0), (.001, .13)], d, (.44, .1, .36), (0, .2, 0), n=4, smooth=False)
    stun and [ball(.32 * cos(a), .32 * sin(a), 1.12, .045, glow('#ffe23a', 3), sub=2) for a in (i * math.tau / 5 for i in range(5))]
def gun(l):
    c = ('#c98bff', '#ff8ad0', '#ffd23a', '#5cff8c', '#6af0ff')[l]; body = M(('#7d8790', '#3f6f9a', '#a83a2a', '#3a3f4c', '#f0e8d8')[l], .5, .3, coat=.6, wear=.3); z = .55; L = .5 + l * .05
    lathe([(.1, -.3), (.17, -.26), (.18, .02), (.12, .1)], body, (-.12, 0, z), (0, pi / 2, 0)); cyl((-.05, 0, z), (L, 0, z), .055 + l * .006, STEEL); [ring(.08 + i * .13, 0, z, .1 + l * .008, .022, glow(c, 3), (0, pi / 2, 0)) for i in range(2 + (l > 1) + (l > 3))]; ball(L, 0, z, .075 + l * .006, glow(c, 5), sub=3)
    o = box(-.24, 0, .27, .15, .13, .4, DARK, .04, (0, -.25, 0)); ring(-.06, 0, .38, .08, .016, STEEL, (pi / 2, 0, 0)); lathe([(.07, 0), (.08, .02), (.08, .2), (.05, .24)], M(c, 0, .1, emit=.7, coat=1, wear=0), (-.2, 0, z + .16)); ring(-.2, 0, z + .19, .085, .018, GOLD)
    l > 0 and [cyl((-.3, s * .2, z), (.12, s * .2, z), .04, GOLD, .03) for s in (-1, 1)]; l > 1 and prism([(-.3, z + .16), (-.02, z + .16), (-.38, z + .42)], -.02, .02, RED, .01); l > 2 and [tube([(-.35, -.12, z), (-.42, -.2, z - .18), (-.2, -.2, z - .22)], .025, COP)]; l > 3 and [box(.18 + i * .1, 0, z - .11, .07, .16, .09, (RED, M('#4a7aff', .1, .4))[i % 2], .01) for i in range(4)]
def coon(z=0):
    f, w, k = fur('#8a8c96'), fur('#f4f1ea'), fur('#2a2a32'); suit('#5a3a8a'); ball(0, 0, .88, .38, f, (1.1, .9, .9)); [ball(s * .17, -.24, .9, .135, k, (1.15, .55, .85)) for s in (-1, 1)]; ball(0, -.33, .77, .14, w, (1.1, .9, .8)); ball(0, -.46, .82, .045, BLACK, (1.3, .8, .9), sub=3); eyes(.92, -.33, .15, .06); [(ball(s * .3, .02, 1.14, .12, k, (1, .6, 1.1)), ball(s * .3, -.05, 1.14, .07, w, (1, .5, 1.1))) for s in (-1, 1)]
    lathe([(.36, 1.18), (.37, 1.21), (.23, 1.22), (.21, 1.52), (.001, 1.54)], M('#1d1a2a', .05, .4, coat=.6, wear=.1)); ring(0, 0, 1.26, .23, .03, RED); ring(0, -.36, .55, .06, .02, GOLD, (pi / 2, 0, 0))
def balloon():
    for i in range(12): a = i * math.tau / 12; m = M(('#8a4fd0', '#ffc83a')[i % 2], 0, .5, coat=.3, wear=.1); ball(.12 * cos(a), .12 * sin(a), 2.2, .72, m, (1, 1, 1.08), sub=4) if i < 1 else None
    [lathe([(.05, 3.0), (.45, 2.8), (.8, 2.35), (.78, 2.0), (.5, 1.55), (.24, 1.3)], M('#8a4fd0', 0, .5, coat=.4, wear=.1), (0, 0, 0)) for _ in (0,)]; [tube([(r * sin(a), -r * cos(a), z) for r, z in ((.06, 3.0), (.47, 2.8), (.82, 2.35), (.8, 2.0), (.52, 1.55), (.26, 1.3))], .05, M('#ffc83a', 0, .5, coat=.4, wear=.1)) for a in (-1.2, -.6, 0, .6, 1.2)]
    [cyl((s * .24, y, 1.32), (s * .3, y, .5), .012, DARK) for s in (-1, 1) for y in (-.2, .2)]; box(0, 0, .28, .78, .6, .44, M('#a8703a', 0, .8, bump=.8, scale=14, wear=.4), .05); box(0, 0, .5, .84, .66, .07, M('#6a4422', 0, .7, wear=.3), .02); [ball(x, -.36, .3, .07, m, sub=3) for x, m in ((-.24, GOLD), (0, glow('#6af0ff', 2)), (.24, RED))]
    f, w, k = fur('#8a8c96'), fur('#f4f1ea'), fur('#2a2a32'); ball(0, -.05, .74, .2, f, (1.1, .9, .9)); [ball(s * .09, -.19, .76, .07, k, (1.15, .55, .85), sub=3) for s in (-1, 1)]; ball(0, -.24, .69, .075, w, sub=3); ball(0, -.3, .71, .025, BLACK, sub=2); [ball(s * .08, -.235, .77, .026, glow('#ffffff', 1.5), sub=2) for s in (-1, 1)]; [ball(s * .15, -.03, .88, .06, k, sub=3) for s in (-1, 1)]; cyl((0, -.04, .9), (0, -.04, 1.06), .1, BLACK); cyl((0, -.04, .9), (0, -.04, .915), .17, BLACK)
def metr(): ball(0, 0, .42, .42, M('#3a3236', .7, .45, bump=1, scale=5, wear=.5), (1.05, .9, .95), lump=.35, seed=11, sub=5); [tube([(x, -.34, z), (x + .1, -.38, z + .07), (x + .17, -.34, z + .2)], .028, glow('#ff8a1a', 4)) for x, z in ((-.25, .3), (.02, .42), (-.05, .14))]
J = [(f'dm{i}', lambda n, a=a: plain(n, lambda: demon(*a), 1.5, 1.5, .62, 128, 3)) for i, a in enumerate(((.75, .45), (.2, .4), (-.35, .45), (.55, 1.25), (-.6, .3, True)))] + [(f'rg{i}', lambda n, i=i: fit(n, lambda: gun(i), -.25, 14, 192)) for i in range(5)]
J += [('trader', lambda n: fit(n, coon, -.25, 8, 192)), ('balloon', lambda n: plain(n, balloon, 2, 3.2, 1.56, 110, 4)), ('metr', lambda n: fit(n, metr, -.2, 10, 192))]
for i, (n, f) in enumerate(J):
    if mine(i): f(n)
