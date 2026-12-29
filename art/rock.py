"""Seamless rock textures: height map from periodic noise and cells, then lit. python art/rock.py"""
import numpy as np, os, sys
from PIL import Image
S, OUT = 768, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
yy, xx = np.mgrid[0:S, 0:S] / S
def val(n, seed):   # periodic smooth noise with n cells
    g = np.random.default_rng(seed).random((n, n)); x, y = xx * n, yy * n; i, j = x.astype(int), y.astype(int); f = lambda t: t * t * t * (t * (t * 6 - 15) + 10); u, v = f(x - i), f(y - j); G = lambda a, b: g[b % n, a % n]
    return (G(i, j) * (1 - u) + G(i + 1, j) * u) * (1 - v) + (G(i, j + 1) * (1 - u) + G(i + 1, j + 1) * u) * v
def fbm(n, seed, o=6, p=.5): a = sum(val(n * 2 ** k, seed + k) * p ** k for k in range(o)); return (a - a.min()) / (a.max() - a.min())
def cells(n, seed, asp=1., warp=.0, jit=.9):   # returns F1, F2-F1, id
    r = np.random.default_rng(seed); m = max(1, round(n * asp)); P = r.random((m, n, 2)) * jit + (1 - jit) / 2; ID = r.random((m, n)); wx, wy = (fbm(6, seed + 50) - .5) * warp, (fbm(6, seed + 60) - .5) * warp
    x, y = ((xx + wx) % 1) * n, ((yy + wy) % 1) * m; i, j = x.astype(int), y.astype(int); f1 = np.full((S, S), 9.); f2 = f1.copy(); d = np.zeros((S, S))
    for a in range(-2, 3):
        for b in range(-2, 3): p = P[(j + b) % m, (i + a) % n]; q = np.hypot(i + a + p[..., 0] - x, (j + b + p[..., 1] - y)); c = q < f1; f2 = np.where(c, f1, np.minimum(f2, q)); d = np.where(c, ID[(j + b) % m, (i + a) % n], d); f1 = np.where(c, q, f1)
    return f1, f2 - f1, d
ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def blur(a, r): k = np.fft.fftfreq(S) * S; g = np.exp(-2 * (np.pi * r / S) ** 2 * (k[:, None] ** 2 + k[None] ** 2)); return np.real(np.fft.ifft2(np.fft.fft2(a) * g))
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
COL = [('#8d5c3c', '#5e3623', '#c08a58'), ('#a84a32', '#6e2a1f', '#d97a54'), ('#b89a68', '#80643c', '#ecd8a8'), ('#4b6d86', '#2a4358', '#86adc4'), ('#7d4d80', '#472850', '#c48ac2'), ('#a56a6c', '#6e4048', '#e0aca6'), ('#4b3034', '#24161a', '#7a5650'), ('#4c6a45', '#273c26', '#86a86e'), ('#2f4a86', '#172750', '#6488cc'), ('#c07a28', '#7a4214', '#ffc664')]
def layer(l):
    a, b, c = map(rgb, COL[l]); n = fbm(4, l * 100, 7); fine = fbm(32, l * 100 + 9, 4, .6); glow = 0; gc = None; extra = None; s = l * 100 + 20
    def stones(k, seed, dens, lo=.02, hi=.22, asp=1., warp=.05): f1, e, d = cells(k, seed, asp, warp); return ss(e, lo, hi) * (d < dens), d
    if l == 0: q, d = stones(22, s, .3); r, d2 = stones(46, s + 1, .22); h = n * 1.1 + fine * .35 + q * .8 + r * .4; tone = n * .9 + q * (d * 3 - .3) * .5 + r * .25
    elif l == 1: _, e, d = cells(9, s, .7, .12); cr = ss(e, 0, .1); q, d2 = stones(38, s + 1, .16); h = cr * 1.2 + n * .8 + fine * .3 + q * .5 + .25 * np.sin((yy * 9 + (n - .5) * .5) * 2 * np.pi); tone = n * .5 + d * .5 * cr + .15 * np.sin((yy * 9 + (n - .5) * .5) * 2 * np.pi) + q * .25
    elif l == 2: _, e, d = cells(6, s, 1.6, .05, .75); cr = ss(e, 0, .09); f1, e2, d2 = cells(20, s + 3, 1, 0); shell = (d2 < .1) * ss(.42 - f1, 0, .1) * (.7 + .3 * np.sin(f1 * 50)); h = cr * 1.5 + n * .5 + fine * .3 + shell * .7; tone = .25 + d * .45 * cr + n * .3 + shell * .35
    elif l == 3: _, e, d = cells(5, s, 3.2, .06); cr = ss(e, 0, .1); _, e2, d2 = cells(12, s + 1, 2.4, .05); h = cr * 1.2 + ss(e2, 0, .07) * .6 + d * .8 + d2 * .5 + fine * .2; tone = d * .45 + d2 * .3 + n * .25
    elif l == 4: f1, e, d = cells(9, s, 1, .04); k = d < .3; pocket = k * ss(e, .06, .2); f3, e3, d3 = cells(48, s + 2, 1, 0); fac = d3; h = ss(e, 0, .16) * 1.1 + n * .5 + fine * .2 - pocket * .9 + pocket * (fac * .9 + ss(e3, 0, .2) * .3); tone = n * .55 + .15 + pocket * (fac * .95 - .1); extra = (pocket * fac, rgb('#ff9cf0'), .55)
    elif l == 5: _, e, d = cells(6, s, .9, .08); cr = ss(e, 0, .07); _, e2, g = cells(75, s + 2, 1, 0); h = cr * 1.4 + n * .7 + g * .22; tone = .1 + n * .3 + g * .5 + d * .15; extra = ((g > .88) * 1., rgb('#3a2a34'), .75)
    elif l == 6: _, e, d = cells(8, s, 1, .06); cr = ss(e, .02, .16); h = cr * 1.5 + n * .4 + fine * .4; tone = d * .45 * cr + n * .4; glow = (1 - ss(e, .0, .1)) * ss(fbm(3, s + 9, 4), .42, .7); gc = rgb('#ff5a14') * 3
    elif l == 7: _, e, d = cells(8, s, 1.2, .16); cr = ss(e, 0, .14); f1, e3, d3 = cells(17, s + 5); bl = (d3 < .2) * ss(.36 - f1, 0, .25); h = cr + n * .9 + fine * .4 + bl * .7; tone = n * .7 + d * .25; glow = (1 - ss(e, 0, .06)) * ss(fbm(3, s + 9, 4), .5, .75) + bl * .5; gc = rgb('#a8ff50') * 1.6
    elif l == 8: _, e, d = cells(6, s, 1, .03, 1); cr = ss(e, 0, .06); _, e2, d2 = cells(15, s + 1, 1, 0); h = cr * 1.1 + d * 1.1 + d2 * .7 + fine * .15; tone = d * .5 + d2 * .4; f1, _, g = cells(60, s + 2, 1, 0); glow = (g > .86) * ss(.3 - f1, 0, .25); gc = rgb('#dff0ff') * 2.2
    else: _, e, d = cells(7, s, 1, .1); cr = ss(e, .02, .2); h = cr * 1.7 + n * .5 + fine * .3; tone = .15 + d * .4 * cr + n * .45; glow = (1 - ss(e, .0, .16)); gc = rgb('#ffd050') * 2.6
    tone = np.clip(tone, 0, 1)[..., None]; C = np.where(tone < .5, b + (a - b) * tone * 2, a + (c - a) * (tone * 2 - 1))
    if extra: m = np.clip(extra[0], 0, 1)[..., None] * extra[2]; C = C * (1 - m) + extra[1] * m
    hh = blur(h, .8); gx = (np.roll(hh, -1, 1) - np.roll(hh, 1, 1)) * 9; gy = (np.roll(hh, -1, 0) - np.roll(hh, 1, 0)) * 9; z = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1); L = np.array([-.5, -.68, .54]); dif = np.clip((-gx * L[0] - gy * L[1] + L[2]) * z, 0, 1.6); ao = np.clip(1 + (h - blur(h, 7)) * .7, .3, 1.35) * np.clip(1 + (h - blur(h, 24)) * .35, .5, 1.25)
    spec = np.clip((-gx * -.3 - gy * -.42 + .86) * z, 0, 1) ** 30 * (.05 if l < 3 else .16); C = C * (.42 + dif * 1.05)[..., None] * ao[..., None] + spec[..., None]
    if gc is not None: g = np.clip(glow, 0, 1); C = C * (1 - g * .7)[..., None] + (g + blur(g, 9) * .5)[..., None] * gc * .5
    C = C / (1 + np.clip(C - .75, 0, None)); Image.fromarray((np.clip(C, 0, 1) ** (1 / 2.2) * 255).astype('uint8')).save(f'{OUT}/rock{l}.png')
def cloud(k):   # soft lit cloud, not seamless
    W, HH = 456, 180; r = np.random.default_rng(k + 5); Y, X = np.mgrid[0:HH, 0:W]; d = np.zeros((HH, W)); n = fbm(5, 900 + k * 10, 6, .55)[:HH, :W] - .5; n2 = fbm(14, 950 + k * 10, 5, .6)[:HH, :W] - .5; X2, Y2 = X + n * 60 + n2 * 22, Y + n * 46 + n2 * 20
    for i in range(15): u = i / 14 * 2 - 1; t = 1 - u * u; R = 18 + t * r.uniform(16, 36); cx = W / 2 + u * 165; cy = 128 - t * r.uniform(5, 52); d += np.clip(1 - ((X2 - cx) ** 2 + ((Y2 - cy) * 1.15) ** 2) / (R * R * 1.7), 0, 1) ** 1.5
    d *= np.clip((158 - Y2) / 30, 0, 1); a = np.clip(d * 1.7, 0, 1) ** .8 * np.clip(np.minimum(X, W - X) / 24, 0, 1); a = a * np.clip(np.minimum(Y, HH - Y) / 12, 0, 1); up = sum(np.roll(d, s, 0) for s in (6, 14, 24)) / 3; L = np.clip(1.08 - up * .3 + n2 * .35 - (Y - 40) / HH * .28, 0, 1)[..., None]
    C = np.array([.8, .7, .74]) * (1 - L) + np.array([1, .975, .93]) * L; Image.fromarray((np.dstack([np.clip(C, 0, 1), a]) * 255).astype('uint8')).save(f'{OUT}/cloud{k}.png')
if 'cloud' in sys.argv: [cloud(k) for k in range(3)]; sys.exit()
ls = [int(v) for v in sys.argv[1:]] or range(10); [layer(l) for l in ls]
