"""Mine hazards: ice blocks (ice0..2), hot rock (hot0..1) and five menu pictures (hz0..4: ice, acid, methane, lava, hot rock).
Run: N=2 sh art/run.sh hazard [names]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit; hz_args = kit.ARGS; kit.ARGS = ['-none-']
from mission import *
import icons as I
kit.ARGS = hz_args
ICE = lambda e=.12: M('#8fd8ff', 0, .05, coat=1, emit=e, wear=0)
def iceblock(seed):
    R = random.Random(seed); box(0, .1, .5, 1.02, .3, 1.02, M('#3f9fd8', 0, .12, coat=1, emit=.1, wear=.1), .03)
    for i in range(16):
        x, z = R.uniform(-.42, .42), R.uniform(.06, .94); ball(x, -.05, z, R.uniform(.12, .24), M(('#7fd0f8', '#b8ecff', '#5cb8ee')[i % 3], 0, .06, coat=1, emit=.1, wear=0), (1, .35, R.uniform(.7, 1.4)), lump=.3, seed=seed * 20 + i, sub=2, fr=1.2, octs=1)
    [setattr(p, 'use_smooth', False) for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons]
def hotrock(seed, H=.95):
    R = random.Random(seed); ball(0, .1, .5, .56, M('#2a2636', .2, .6, bump=.7, wear=.3), (1, .5, 1), lump=.22, seed=seed, sub=4); g = gem('#4a78ff', 1.3)
    for i in range(11):
        a = i * 2.4; d = .33 * math.sqrt(i / 11); r = R.uniform(.06, .1); o = lathe([(r, 0), (r, H * R.uniform(.2, .3)), (.002, H * R.uniform(.34, .42))], g, (d * cos(a), -.1, .5 + d * sin(a)), n=6, smooth=False); o.rotation_euler = Vector((cos(a) * d * 2.4, -.75, sin(a) * d * 2.4)).to_track_quat('Z', 'Y').to_euler()
def h_ice(): [I.spike(x, y, r, h, ICE(.25), t, az, 6, .7, .05) for x, y, r, h, t, az in ((0, 0, .26, 1.0, .05, 0), (-.32, -.05, .18, .66, .3, pi), (.32, -.08, .19, .72, .28, 0), (.08, -.3, .15, .42, .15, 1))]; ball(0, 0, .03, .5, M('#eefaff', 0, .8, bump=.4, wear=0), (1.15, .85, .26), lump=.3, sub=3)
def h_acid():
    m = M('#a8f01c', 0, .06, coat=1, emit=.55, wear=0); lathe([(.001, .02), (.42, .02), (.55, .14), (.57, .3), (.5, .3), (.47, .2)], M('#5a5048', 0, .9, bump=.7, wear=.4), (0, 0, 0)); cyl((0, 0, .1), (0, 0, .26), .5, m); [ball(x, y, z, r, m, sub=3) for x, y, z, r in ((-.2, -.1, .3, .14), (.17, -.18, .28, .1), (.08, .1, .33, .17), (-.05, -.05, .62, .075), (.2, 0, .78, .055), (-.2, .05, .86, .045))]
def h_gas():
    ball(0, 0, .5, .42, M('#c8ff7a', 0, .04, coat=1, emit=.25, alpha=.35, wear=0)); c = M('#4a5058', .1, .35, coat=.6, wear=0); h = M('#f4f7fa', 0, .35, coat=.6, wear=0); ball(0, -.02, .5, .15, c)
    for v in (Vector((0, 0, 1)), Vector((.94, 0, -.33)), Vector((-.47, -.5, -.33)), Vector((-.47, .7, -.33))): p = Vector((0, -.02, .5)) + v * .25; cyl((0, -.02, .5), p, .03, h); ball(*p, .085, h)
def h_lava():
    ball(0, 0, .3, .5, M('#2a1c1c', 0, .85, bump=.8, wear=.3), (1.1, .9, .6), lump=.3, seed=2, sub=4); m = glow('#ff6a10', 3); y = glow('#ffc040', 4); ball(0, -.12, .42, .3, m, (1, .8, .55), lump=.2, seed=3); [tube([(x, -.28, .45), (x * 1.3, -.42, .3), (x * 1.5, -.47, .08)], .05, m) for x in (-.18, .05, .24)]; [ball(x, -.2, z, r, y, sub=3) for x, z, r in ((-.1, .6, .07), (.12, .7, .05), (.02, .88, .035))]
HZ = [h_ice, h_acid, h_gas, h_lava, lambda: hotrock(3)]
J = [(f'ice{i}', lambda n, i=i: plain(n, lambda: iceblock(i + 1), 1, 1, .5, 192, 0)) for i in range(3)] + [(f'hot{i}', lambda n, i=i: plain(n, lambda: hotrock(i + 3), 1, 1, .5, 192, 0)) for i in range(2)] + [(f'hz{i}', lambda n, f=f: fit(n, f, -.2, 14, 192)) for i, f in enumerate(HZ)]
for i, (n, f) in enumerate(J):
    if mine(i): f(n)
