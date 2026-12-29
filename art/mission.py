"""Rocket parts (rk1..rk10), space station, crew, drone, chest, treasures (rl0..rl9) and cave plants and crystals (df0..df9 floor, dc0..dc9 ceiling).
Run: N=4 sh art/run.sh mission [names]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit; mine_args = kit.ARGS; kit.ARGS = ['-none-']
from icons import *
import icons as I
kit.ARGS = mine_args
cos, sin = math.cos, math.sin
SS = M('#c9d1d8', .9, .26, wear=.22); ORG = M('#f0701c', .1, .35, coat=.5, wear=.3); CREAM = M('#f6ecd8', .02, .4, wear=.14, coat=.4)
X = -.35   # the rocket stands left of its tower
def bolts(z, r, n, m=None): [ball(X + r * cos(a), r * sin(a), z, .022, m or DARK, sub=2) for a in (i * math.tau / n for i in range(n))]
def window(z, a, r, R, m): x, y = X + r * sin(a), -r * cos(a); o = ring(x, y, z, R, R * .2, GOLD, (pi / 2, 0, a)); b = ball(x, y, z, R * .95, m, (1, .35, 1), sub=3); b.rotation_euler = (0, 0, a)
def r_pad():
    box(0, 0, .1, 4.7, 2.2, .26, M('#a8a296', 0, .85, wear=.5, bump=.4), .04)
    [box(-2.2 + i * .4, -1.11, .16, .2, .02, .13, YEL if i % 2 else BLACK, .002) for i in range(12)]
    cyl((X, 0, .2), (X, 0, .36), .95, DARK, .85); [box(X + .72 * cos(a), .72 * sin(a), .44, .12, .12, .3, YEL, .02, (0, 0, a)) for a in (pi / 4 + i * pi / 2 for i in range(4))]
    tx = 1.35; w = .26
    for sx in (-1, 1):
        for sy in (-1, 1): cyl((tx + sx * w, sy * w + .2, .2), (tx + sx * w, sy * w + .2, 7.5), .045, RED)
    for i in range(11):
        z = .3 + i * .66; [cyl((tx - w, sy * w + .2, z), (tx + w, sy * w + .2, z), .025, RED) for sy in (-1, 1)]; [cyl((tx - w * q, sy * w + .2, z), (tx + w * q, sy * w + .2, z + .66), .02, STEEL) for sy, q in ((-1, 1 if i % 2 else -1),)]
    box(tx, .2, 7.55, .8, .8, .1, YEL, .02); cyl((tx, .2, 7.6), (tx, .2, 8.35), .025, STEEL); ball(tx, .2, 8.38, .075, glow('#ff3020', 4), sub=3)
    for z, l in ((2.6, .72), (4.7, .72)): box(tx - w - l / 2 + .02, .1, z, l, .16, .12, YEL, .02); box(tx - w - l + .04, .1, z, .1, .4, .24, DARK, .02)
    [cyl((x, -.7, .2), (x, -.7, .95), .03, STEEL) for x in (-2.05, 2.05)]; [ball(x, -.72, 1.0, .1, glow('#ffd890', 3), sub=3) for x in (-2.05, 2.05)]
    [cyl((-1.75 + i * .02, .5, .2), (-1.75 + i * .02, .5, 1.5), .28, WHITE, bevel=.03) for i in range(1)]; ball(-1.75, .5, 1.5, .28, WHITE, (1, 1, .5), sub=3); ring(-1.75, .5, .95, .285, .03, BLUE)
def r_engine():
    lathe([(.42, .52), (.33, .72), (.2, .95), (.16, 1.05)], M('#b8683a', .9, .28, wear=.35), (X, 0, 0)); [ring(X, 0, z, r, .022, COP) for z, r in ((.54, .42), (.68, .36), (.82, .28))]
    cyl((X, 0, 1.02), (X, 0, 1.32), .4, DARK, .58); [tube([(X + .5 * cos(a), .5 * sin(a), 1.28), (X + .42 * cos(a), .42 * sin(a), 1.0), (X + .24 * cos(a), .24 * sin(a), .9)], .03, (COP, STEEL)[i % 2]) for i, a in enumerate(-pi / 2 + (j - 2) * .6 for j in range(5))]
def r_tank():
    lathe([(.6, 1.3), (.64, 1.36), (.64, 3.6), (.6, 3.66)], SS, (X, 0, 0)); [ring(X, 0, z, .642, .018, STEEL) for z in (1.4, 1.95, 2.5, 3.05, 3.56)]; bolts(1.67, .645, 26); bolts(3.3, .645, 26)
    box(X - .28, -.6, 2.5, .05, .1, 2.1, WHITE, .02); text('MENDELEEV', 0, 0, 0, .2, RED, .012).matrix_world = Matrix.Translation((X + .3, -.605, 2.55)) @ Matrix.Rotation(pi / 2, 4, 'X') @ Matrix.Rotation(pi / 2, 4, 'Z')
def r_ring():
    cyl((X, 0, 3.64), (X, 0, 4.1), .655, M('#1c4f94', .4, .3, coat=.6, wear=.2), bevel=.03); [ball(X + .66 * sin(a), -.66 * cos(a), 3.87, .042, glow(('#7af0ff', '#7dffa0', '#ffd23a')[i % 3], 4), sub=2) for i, a in enumerate(-1.3 + j * .29 for j in range(10))]; [ring(X, 0, z, .66, .022, GOLD) for z in (3.68, 4.06)]
def r_cabin():
    lathe([(.64, 4.08), (.66, 4.3), (.62, 5.05), (.55, 5.32)], CREAM, (X, 0, 0)); [window(4.72, a, .64, .15, glow('#ffd070', 1.6)) for a in (-.95, 0, .95)]; ring(X, 0, 5.3, .555, .03, RED); ring(X, 0, 4.14, .66, .028, RED); bolts(4.35, .665, 22, STEEL)
def r_nose():
    lathe([(.55, 5.32), (.5, 5.7), (.37, 6.15), (.2, 6.5), (.05, 6.72), (.001, 6.75)], ORG, (X, 0, 0)); [ring(X, 0, z, r, .014, DARK) for z, r in ((5.6, .515), (5.9, .447), (6.2, .35))]; lathe([(.205, 6.49), (.05, 6.73), (.001, 6.77)], DARK, (X, 0, 0))
def r_boost():
    for s in (-1, 1):
        x = X + s * .9; lathe([(.2, .62), (.14, .84)], COP, (x, -.08, 0)); lathe([(.24, .86), (.25, .92), (.25, 2.75), (.17, 3.1), (.06, 3.34), (.001, 3.37)], CREAM, (x, -.08, 0)); [ring(x, -.08, z, .252, .024, RED) for z in (1.0, 2.7)]
        lathe([(.254, 1.55), (.254, 2.2)], glow('#5cff8c', 1), (x, -.08, 0)); [cyl((x + .262 * cos(a), -.08 + .262 * sin(a), 1.5), (x + .262 * cos(a), -.08 + .262 * sin(a), 2.25), .022, DARK) for a in (i * pi / 5 for i in range(10))]; [cyl((x, 0, z), (X + s * .6, 0, z), .05, STEEL) for z in (1.3, 2.5)]
def r_beacon():
    cyl((X, 0, 6.7), (X, 0, 7.5), .025, STEEL); ball(X, 0, 7.54, .06, glow('#ff4a30', 3), sub=3); [ring(X, 0, z, r, .012, GOLD) for z, r in ((7.0, .13), (7.14, .1), (7.28, .07))]
    cyl((X - .6, -.1, 4.3), (X - .88, -.2, 4.4), .025, STEEL); o = lathe([(.27, .1), (.16, .02), (.02, 0), (.02, -.02), (.16, 0)], CREAM, (X - .9, -.22, 4.42), (.9, -.75, 0)); ball(X - 1.0, -.36, 4.52, .04, GOLD, sub=2)
def r_fins():
    for a in (-.62, .62, 2.4, -2.4):
        o = prism([(.55, 1.85), (1.02, 1.2), (1.18, .4), (1.0, .4), (.86, .86), (.55, 1.15)], -.05, .05, RED, .02); o.rotation_euler = (0, 0, a - pi / 2); o.location = (X, 0, 0)
    [ball(X + s * .62, -.92, .52, .055, glow('#c79bff', 2), sub=3) for s in (-1, 1)]
def r_heart():
    z = 2.98; y = -.66; lathe([(.3, 0), (.3, .06), (.24, .08)], GOLD, (X, y + .06, z), (pi / 2, 0, 0)); ball(X, y, z, .22, glow('#fff2b0', 5), (1, .4, 1)); [cyl((X, y - .07, z), (X + .29 * cos(a), y - .05, z + .29 * sin(a)), .02, glow('#ffb030', 2), .004) for a in (i * pi / 4 for i in range(8))]; [ring(X, 0, q, .66, .016, glow('#ffd060', 2)) for q in (2.55, 3.42)]
PARTS_F = [r_pad, r_engine, r_tank, r_ring, r_cabin, r_nose, r_boost, r_beacon, r_fins, r_heart]
def station():
    ring(0, 0, 0, 1.25, .17, CREAM, (1.15, .2, 0)); [ring(0, 0, 0, 1.25 + s, .02, RED, (1.15, .2, 0)) for s in (-.17, .17)]; q = Matrix.Rotation(.2, 4, 'Y') @ Matrix.Rotation(1.15, 4, 'X')
    for i in range(4): a = i * pi / 2 + .4; v = q @ Vector((1.2 * cos(a), 1.2 * sin(a), 0)); cyl((0, 0, 0), v, .055, STEEL)
    for i in range(22): a = i * math.tau / 22; v = q @ Vector((1.25 * cos(a), 1.25 * sin(a), .0)) + Vector((0, -.15, .06)); ball(*v, .05, glow('#ffd070', 3), sub=2)
    ball(0, 0, 0, .34, SS); ball(0, -.26, .04, .14, glow('#8fe8ff', 2)); cyl((0, 0, .3), (0, 0, 1.0), .05, STEEL); ball(0, 0, 1.02, .06, glow('#ff4030', 4), sub=2)
    for s in (-1, 1):
        cyl((0, .1, 0), (s * 2.5, .2, .1), .035, STEEL)
        for k in (-1, 1): box(s * 2.15, .2, .1 + k * .36, .95, .03, .56, M('#1c3f8f', .5, .2, coat=1, wear=0), .01); [box(s * (1.8 + j * .235), .18, .1 + k * .36, .012, .02, .56, SS, 0) for j in range(4)]
# ---------- crew: animals in round space suits ----------
def suit(col): m = M(col, .02, .45, wear=.12, coat=.3); lathe([(.44, 0), (.46, .2), (.36, .5), (.27, .58)], m); ring(0, 0, .56, .29, .065, SS); box(0, -.42, .28, .3, .06, .2, WHITE, .03); [ball(-.08 + i * .08, -.46, .28, .028, glow(('#ff5a40', '#ffd23a', '#7dffa0')[i], 2), sub=2) for i in range(3)]; [ball(s * .44, -.06, .32, .13, m, (.8, 1, 1.5), sub=3) for s in (-1, 1)]
def eyes(z, y, d=.15, r=.075, col=None): [ball(s * d, y, z, r, BLACK, (1, .5, 1.15), sub=3) for s in (-1, 1)]; [ball(s * d - .025, y - .038, z + .03, r * .33, glow('#ffffff', 2), sub=2) for s in (-1, 1)]
def fur(c): return M(c, 0, .9, bump=.5, scale=15, wear=.12)
def fox():
    f, w = fur('#e8702a'), fur('#fff0dc'); suit('#f1f3f2'); ball(0, 0, .88, .37, f, (1.08, .9, .92)); [ball(s * .2, -.2, .78, .18, w, (1, .7, .85)) for s in (-1, 1)]; o = lathe([(.17, 0), (.1, .2), (.03, .3), (.001, .32)], w, (0, -.24, .78), (pi / 2 + .1, 0, 0)); ball(0, -.55, .78, .05, BLACK, sub=3); eyes(.95, -.31, .15)
    for s in (-1, 1): o = lathe([(.15, 0), (.09, .2), (.001, .38)], f, (s * .25, .02, 1.1), (0, s * .28, 0), n=4, smooth=False); o = lathe([(.09, 0), (.05, .13), (.001, .25)], BLACK, (s * .25, -.07, 1.13), (0, s * .28, 0), n=4, smooth=False)
def bear():
    f, w = fur('#7a5236'), fur('#d9b48a'); suit('#2f7fc0'); ball(0, 0, .9, .42, f, (1.06, .9, .92)); ball(0, -.3, .8, .19, w, (1.1, .8, .8)); ball(0, -.45, .87, .065, BLACK, (1.3, .8, .9), sub=3); eyes(1.0, -.33, .17, .062); [(ball(s * .32, .02, 1.22, .15, f, (1, .6, 1)), ball(s * .32, -.07, 1.22, .09, w, (1, .5, 1))) for s in (-1, 1)]
def rabbit():
    f, w = fur('#d8d4d8'), fur('#ffffff'); suit('#8a5ac8'); ball(0, 0, .86, .36, f, (1.05, .9, .95)); [ball(s * .09, -.31, .76, .11, w, (1, .6, .8)) for s in (-1, 1)]; ball(0, -.38, .83, .04, M('#ff8aa8', 0, .4, wear=0), (1.3, .8, .9), sub=3); eyes(.95, -.29, .16, .075); [box(s * .032, -.38, .665, .055, .03, .09, WHITE, .008) for s in (-1, 1)]
    for s, t in ((-1, -.12), (1, .3)): ball(s * .16 + t * .22, 0, 1.42, .12, f, (.85, .5, 2.7)); ball(s * .16 + t * .22, -.05, 1.42, .075, M('#ffb0c4', 0, .8, wear=0), (.8, .4, 3.3))
def cat():
    f, w = fur('#3a3f4c'), fur('#e6e8ee'); suit('#f0b020'); ball(0, 0, .87, .37, f, (1.1, .9, .9)); [ball(s * .075, -.31, .77, .095, w, (1, .6, .8)) for s in (-1, 1)]; ball(0, -.385, .82, .033, M('#ff8aa8', 0, .4, wear=0), (1.3, .8, .9), sub=3); [ball(s * .16, -.3, .94, .09, M('#a8f060', 0, .1, coat=1, emit=.3, wear=0), (1, .45, 1.1), sub=3) for s in (-1, 1)]; [ball(s * .155, -.345, .94, .035, BLACK, (.6, .4, 1.7), sub=3) for s in (-1, 1)]
    [lathe([(.14, 0), (.07, .16), (.001, .27)], f, (s * .25, .0, 1.1), (0, s * .25, 0), n=4, smooth=False) for s in (-1, 1)]; [cyl((s * .12, -.36, .77 + k * .02), (s * .42, -.38, .78 + k * .07), .006, WHITE) for s in (-1, 1) for k in (-1, 0, 1)]
def drone():
    ball(0, 0, .5, .36, YEL, (1.1, 1, .85)); ring(0, 0, .5, .385, .04, DARK); ball(0, -.29, .52, .19, BLACK, (1.15, .5, .85)); [ball(s * .085, -.38, .53, .05, glow('#7af0ff', 4), (1, .4, 1.2), sub=3) for s in (-1, 1)]; cyl((0, 0, .78), (0, 0, .95), .035, STEEL); [box(s * .19, 0, .96, .36, .09, .02, SS, .008, (0, s * .12, .15)) for s in (-1, 1)]; ball(0, 0, .97, .05, RED, sub=2)
    I.spike(0, 0, .1, .34, SS, 0, 0, 12, .9, 0).matrix_world = Matrix.Translation((0, 0, .24)) @ Matrix.Rotation(pi, 4, 'X'); [tube([(s * .34, -.05, .4), (s * .5, -.12, .28), (s * .4, -.22, .16)], .028, STEEL) for s in (-1, 1)]
def chest():
    w = M('#8a4f24', 0, .6, wear=.5, bump=.4, scale=9); box(0, 0, .24, 1, .66, .46, w, .03); v = lathe([(.33, -.5), (.33, .5)], w, (0, 0, .47), (0, pi / 2, 0)); [box(x, 0, .24, .1, .7, .48, GOLD, .015) for x in (-.4, .4)]; [lathe([(.352, -.05), (.352, .05)], GOLD, (x, 0, .47), (0, pi / 2, 0)) for x in (-.4, .4)]; box(0, 0, .47, 1.04, .7, .06, GOLD, .015); box(0, -.36, .44, .2, .06, .24, GOLD, .02); ball(0, -.4, .46, .045, BLACK, sub=2)
    [ball(x, -.3, .02, .07, GOLD, (1, 1, .3), sub=2) for x in (-.62, .6)]
def gift(): box(0, 0, .35, .8, .8, .68, M('#e0408a', .05, .3, coat=.6, wear=.05), .03); box(0, 0, .73, .9, .9, .16, M('#ff6aa8', .05, .3, coat=.6, wear=.05), .03); [box(0, 0, .42, a, b, .82, YEL, .01) for a, b in ((.16, .93), (.93, .16))]; [ring(s * .16, 0, .95, .13, .045, YEL, (pi / 2, s * .5, 0)) for s in (-1, 1)]; ball(0, 0, .86, .07, YEL, sub=3)
# ---------- treasures ----------
def ammonite():
    m = M('#c98a4a', .3, .25, coat=.8, bump=.2, wear=.35); p = []
    for i in range(96): a = i * .2; r = .045 * math.exp(.125 * a); p.append((r * cos(a), r * sin(a), r))
    [ball(x, 0, z + .5, r * .47, m, (1, .8, 1), sub=2) for x, z, r in p]; [ring(x * .98, 0, z * .98 + .5, r * .46, r * .06, M('#8a4f22', .3, .35, wear=.2), (0, pi / 2 - a + pi / 2, 0)) for i, (x, z, r) in enumerate(p) if i % 3 == 0 and i > 20 for a in (i * .2,)]
def trilobite():
    m = M('#5c5148', .1, .45, coat=.4, wear=.4, bump=.25); ball(0, 0, .05, .7, M('#b7a486', 0, .95, bump=.5, wear=.3), (1, 1, .12), lump=.3, sub=4); ball(0, .38, .12, .3, m, (1.2, .8, .4)); [ball(s * .2, .4, .22, .065, BLACK, sub=3) for s in (-1, 1)]
    for i in range(10): y = .2 - i * .075; k = 1 - i * .065; cyl((-.1 * k, y, .15), (.1 * k, y, .15), .05, m); [tube([(s * .08 * k, y, .16), (s * .22 * k, y - .02, .15), (s * .33 * k, y - .09, .08)], .03, m) for s in (-1, 1)]
    ball(0, -.56, .1, .13, m, (1.1, .8, .45))
def amber():
    ball(0, 0, .5, .46, M('#ffa01c', 0, .05, coat=1, emit=.35, alpha=.62, wear=0), (.85, .6, 1.1), lump=.12, seed=3); y = -.1; [ball(0, y, .5 + z, r, BLACK, (1, .8, 1.3), sub=3) for z, r in ((.1, .05), (0, .06), (-.13, .075))]; [tube([(0, y, .5 + k * .05), (s * .13, y, .56 + k * .09), (s * .2, y, .5 + k * .12)], .01, BLACK) for s in (-1, 1) for k in (-1, 0, 1)]; [ball(s * .1, y - .02, .47, .1, M('#fff2d0', 0, .2, alpha=.55, wear=0), (.5, .1, 1.3), sub=3) for s in (-1, 1)]
def tooth(): 
    p = [(cos(.0) * 0, 0)]; m = M('#efe0bd', 0, .3, coat=.6, wear=.35, bump=.12)
    for i in range(40): t = i / 39; ball(.34 * t * t - .1, 0, 1.0 - t * .98, .2 * (1 - t) ** .6 + .012, m if t > .3 else M('#8a6a48', 0, .7, bump=.5, wear=.4), (1, .75, 1), sub=3)
def geode():
    o = lathe([(.001, -.44), (.25, -.36), (.42, -.14), (.46, .02), (.4, .02), (.35, -.12), (.2, -.28), (.001, -.33)], M('#6a625c', 0, .95, bump=.8, wear=.4), (0, 0, .5), (pi / 2 - .1, 0, 0)); R = random.Random(2); g = gem('#a050f0', .15)
    for i in range(60): a = i * 2.4; d = .37 * math.sqrt(i / 60); o = lathe([(.05, 0), (.05, .1), (.002, .17)], g, (d * cos(a), .27 - d * d * 1.7, .5 + d * sin(a)), n=6, smooth=False); o.rotation_euler = (Vector((-d * cos(a) * 1.1, -.4, -d * sin(a) * 1.1))).to_track_quat('Z', 'Y').to_euler()
def meteor(): ball(0, 0, .45, .45, M('#4a4a52', .95, .32, bump=.9, scale=5, wear=.5), (1.1, .9, .85), lump=.35, seed=5, sub=5); [ball(x, y, z, r, M('#24242a', .8, .5, wear=.3), (1, .4, 1), sub=3) for x, y, z, r in ((-.17, -.36, .55, .1), (.17, -.38, .4, .12), (0, -.33, .72, .06))]
def obsidian(): m = M('#101018', .1, .03, coat=1, wear=0); ball(0, 0, .42, .46, m, (.9, .7, 1), lump=.28, seed=9, sub=2, fr=1.1, octs=1); [setattr(p, 'use_smooth', False) for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons]; ball(.3, -.25, .15, .2, M('#3a2020', .1, .05, coat=1, wear=0), lump=.3, seed=4, sub=2)
def stromatolite():
    for x, h, r in ((-.28, .6, .27), (.26, .8, .3), (0, .42, .24)):
        for i in range(9): t = i / 8; lathe([(r * (.7 + .3 * t), 0), (r * (.75 + .3 * t), .045), (r * .7, .075)], M(('#b0532e', '#d8b088', '#7a3a2a')[i % 3], 0, .85, bump=.4, wear=.25), (x, -.15 if x == 0 else 0, h * t))
        ball(x, -.15 if x == 0 else 0, h + .05, r * 1.0, M('#c06a3c', 0, .85, bump=.5, wear=.25), (1, 1, .5), sub=3)
def pallasite(): box(0, 0, .5, .9, .16, .84, M('#a8a49a', .95, .2, wear=.3), .06); R = random.Random(8); [ball(R.uniform(-.36, .36), -.075, .5 + R.uniform(-.34, .34), R.uniform(.05, .095), M(('#b8d02a', '#e0b82a', '#8fb81e')[i % 3], 0, .04, coat=1, emit=.35, wear=0), (1, .4, R.uniform(.8, 1.3)), lump=.2, seed=i, sub=2) for i in range(34)]
def zircon(): m = gem('#ff7a2a', .25); [I.spike(x, y, r, h, m, t, az, 4, .28, .06) for x, y, r, h, t, az in ((0, 0, .2, .98, .08, 0), (-.26, -.06, .12, .56, .35, pi), (.27, -.08, .13, .62, .32, 0))]; ball(0, 0, .04, .42, M('#d8d0c4', 0, .9, bump=.6, wear=.3), (1.1, .8, .3), lump=.4, sub=3)
RELIC = [ammonite, trilobite, amber, tooth, geode, meteor, obsidian, stromatolite, pallasite, zircon]
# ---------- cave plants and crystals: floor things stand on z = 0, ceiling things hang from z = 1 ----------
def shroom(x, y, h, r, cap, stem='#f0e2c8', glo=0, dots=False):
    cyl((x, y, 0), (x + .02, y, h), r * .24, M(stem, 0, .8, emit=glo * .3 or 0, wear=.1), r * .18); lathe([(r, 0), (r * .96, r * .22), (r * .66, r * .55), (r * .25, r * .72), (.001, r * .74)], M(cap, 0, .4, coat=.5, emit=glo, wear=0), (x + .02, y, h - .02))
    if dots: [ball(x + .02 + r * .75 * cos(a), y + r * .75 * sin(a), h + r * .42, r * .1, WHITE, (1, 1, .6), sub=2) for a in (-pi / 2 + (i - 2) * .8 for i in range(5))]
def stal(cols, seed, up, glo=0, n=6, H=.8, r=.12):
    R = random.Random(seed)
    for i in range(n):
        x = (i + .5) / n * .86 - .43 + R.uniform(-.03, .03); h = H * R.uniform(.35, 1); m = M(cols[i % len(cols)], 0, .5, coat=.5, emit=glo, bump=.4, wear=.25); p = [(r * R.uniform(.8, 1.1), 0), (r * .62, h * .3), (r * .36, h * .65), (.004, h)]; o = lathe(p, m, (x, R.uniform(-.1, .1), 0 if up else 1)); o.rotation_euler = (0 if up else pi, 0, 0)
def shards(col, seed, up, glo=.5, n=8, H=.85, r=.09, cry=6):
    R = random.Random(seed); m = gem(col, glo)
    for i in range(n): x = (i + .5) / n * .7 - .35; h = H * (1 - abs(x) * 1.3) * R.uniform(.6, 1.05); o = lathe([(r * R.uniform(.7, 1.1), 0), (r, h * .72), (.002, h)], m, (x, R.uniform(-.12, .12), 0 if up else 1), n=cry, smooth=False); o.rotation_euler = (0 if up else pi, x * .9 * (1 if up else -1), 0)
def vines(col, tip, seed, glo=0, n=6, H=.85, r=.018):
    R = random.Random(seed)
    for i in range(n): x = (i + .5) / n * .84 - .42; h = H * R.uniform(.4, 1); tube([(x, 0, 1.02), (x + R.uniform(-.07, .07), 0, 1 - h * .5), (x + R.uniform(-.05, .05), 0, 1 - h)], r, M(col, 0, .8, wear=.2)); tip and [ball(x + R.uniform(-.05, .05), -.03, 1 - h * q, .032, glow(tip, glo), sub=2) for q in (.45, .72, 1)]
def moss(col): [ball(-.4 + i * .1, 0, .01, .08, M(col, 0, .9, bump=.6, wear=.2), (1.1, 1, .6), lump=.3, seed=i, sub=2) for i in range(9)]
FLOOR = [lambda: (moss('#4f8f3a'), shroom(-.2, 0, .42, .24, '#e0402a', dots=True), shroom(.2, -.1, .25, .17, '#e0402a', dots=True), shroom(.4, .05, .14, .09, '#e8a04a')),
  lambda: (moss('#8a5a30'), shroom(-.28, 0, .3, .17, '#ffa53a'), shroom(0, .05, .55, .25, '#ff8a2a'), shroom(.29, -.05, .34, .16, '#ffb84a')), lambda: stal(['#f0dcae', '#d8bd84', '#fff0cc'], 3, True), lambda: shards('#4ab8ff', 4, True, .5), lambda: shards('#b060ff', 5, True, .5, 7, .95, .11),
  lambda: shards('#ff8ab0', 6, True, .4, 9, .7, .08), lambda: (stal(['#3a2a2c', '#54383a'], 7, True, 0, 5, .75, .15), [ball(-.34 + i * .17, -.12, .05, .07, glow('#ff7a1a', 3), (1.3, 1, .5), sub=2) for i in range(5)]),
  lambda: (moss('#2f6a34'), shroom(-.24, 0, .5, .22, '#7dff5a', '#c8ffb0', .8), shroom(.12, -.08, .28, .17, '#5affa0', '#c8ffb0', .8), shroom(.36, .03, .6, .14, '#a8ff5a', '#c8ffb0', .8)), lambda: (shards('#5a8cff', 9, True, .6, 7, .9), [ball(-.36 + i * .18, -.15, .3 + (i * 37 % 5) * .13, .03, glow('#fff0b0', 5), sub=2) for i in range(5)]), lambda: shards('#ffc02a', 10, True, .5, 9, .95, .08, 4)]
CEIL = [lambda: vines('#8a6038', None, 1, n=9, r=.022), lambda: stal(['#c4583a', '#9a4230', '#e08058'], 12, False), lambda: stal(['#fff0cc', '#e0c890'], 13, False, 0, 7), lambda: shards('#7ad0ff', 14, False, .4, 8, .8, .07), lambda: shards('#c884ff', 15, False, .45, 6, .7, .1), lambda: vines('#a86a6c', '#ffb0d8', 16, 2.5), lambda: (stal(['#2f2224', '#4a3032'], 17, False, 0, 6), [ball(-.36 + i * .18, -.12, .95, .06, glow('#ff6a1a', 3), (1.2, 1, .5), sub=2) for i in range(5)]), lambda: vines('#3f7a3a', '#a8ff5a', 18, 3), lambda: vines('#4a68b0', '#bfe0ff', 19, 5), lambda: stal(['#ffc94a', '#ffe08a'], 20, False, .25, 7)]
def plain(name, f, w, h, cz, ppt, elev=5):
    if not want(name): return
    clear()
    try: f()
    except Exception as e: import traceback; print('Error', name, repr(e), 'line', traceback.extract_tb(e.__traceback__)[-1].lineno, flush=True); return
    lights(1); area((-2, -7, cz), (0, 0, cz), 5, 420 if h > 2 else 200, '#fff2e2'); shot(name, w, h, 0, cz, ppt, elev)
J = [(f'rk{i + 1}', lambda n, f=f: plain(n, f, 5, 9, 4.35, 96)) for i, f in enumerate(PARTS_F)] + [('station', lambda n: plain(n, station, 5.6, 3.2, 0, 110))]
J += [(n, lambda q, f=f, y=y, el=el: fit(q, f, y, el, 192)) for n, f, y, el in [('fox', fox, -.25, 8), ('bear', bear, .2, 8), ('rabbit', rabbit, -.2, 8), ('cat', cat, .22, 8), ('drone', drone, -.4, 10), ('chest', chest, -.3, 16), ('gift', gift, -.5, 20)]]
J += [(f'rl{i}', lambda q, f=f, i=i: fit(q, f, -.2, 50 if i == 1 else 10, 192)) for i, f in enumerate(RELIC)] + [(f'ri{i}', lambda q, f=I.p_probe if i == 7 else f: fit(q, f, -.2, 8, 192)) for i, f in enumerate(PARTS_F)]
J += [(f'df{i}', lambda n, f=f: plain(n, f, 1, 1, .49, 160)) for i, f in enumerate(FLOOR)] + [(f'dc{i}', lambda n, f=f: plain(n, f, 1, 1, .51, 160)) for i, f in enumerate(CEIL)]
for i, (n, f) in enumerate(J):
    if mine(i): f(n)
