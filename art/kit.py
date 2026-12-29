"""Shared helpers for the art renders. 1 unit = 1 tile, x right, z up, camera looks along +y.
Run: blender -b --factory-startup --python art/<scene>.py [-- names]"""
import bpy, math, os, sys, random
from mathutils import Vector, Matrix, noise
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'art', 'out'); os.makedirs(OUT, exist_ok=True)
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
want = lambda n: not ARGS or any(n.startswith(a) or a.startswith(n) for a in ARGS)
GPU = int(os.environ.get('GPU', '0')); PART, PARTS = (int(v) for v in os.environ.get('PART', '0/1').split('/'))
mine = lambda i: i % PARTS == PART
def lin(h, a=1):
    h = h.lstrip('#'); return tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))) + (a,)
_m = {}
def mat(col, metal=0., rough=.5, emit=0, alpha=1, trans=0, coat=0, wear=.35, bump=0, scale=6, stripe=None, sss=0, ior=1.45):
    key = (col, metal, rough, emit, alpha, trans, coat, wear, bump, scale, stripe, sss, ior)
    if key in _m: return _m[key]
    m = bpy.data.materials.new('m'); m.use_nodes = True; t = m.node_tree; n, l = t.nodes, t.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); I = b.inputs
    I['Metallic'].default_value = metal; I['Roughness'].default_value = rough; I['Alpha'].default_value = alpha; I['Transmission Weight'].default_value = trans; I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .08; I['IOR'].default_value = ior
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.1, .08, .06)
    if emit: I['Emission Color'].default_value = lin(col); I['Emission Strength'].default_value = emit
    I['Base Color'].default_value = lin(col)
    if wear or stripe or bump:
        tc = n.new('ShaderNodeTexCoord'); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 8; l.new(tc.outputs['Object'], nz.inputs['Vector']); out = None
        rgb = n.new('ShaderNodeRGB'); rgb.outputs[0].default_value = lin(col); out = rgb.outputs[0]
        def mx(a, bc, f, mode='MIX'):
            x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = mode; x.clamp_factor = True
            c = [s for s in x.inputs if s.type == 'RGBA']; l.new(a, c[0])
            if isinstance(bc, tuple): c[1].default_value = bc
            else: l.new(bc, c[1])
            if isinstance(f, (int, float)): x.inputs[0].default_value = f
            else: l.new(f, x.inputs[0])
            return [s for s in x.outputs if s.type == 'RGBA'][0]
        if stripe:   # (colour, z centre, half height)
            sx = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], sx.inputs[0]); c = n.new('ShaderNodeMath'); c.operation = 'COMPARE'; l.new(sx.outputs[2], c.inputs[0]); c.inputs[1].default_value = stripe[1]; c.inputs[2].default_value = stripe[2]; out = mx(out, lin(stripe[0]), c.outputs[0])
        if wear:
            r = n.new('ShaderNodeMapRange'); l.new(nz.outputs[0], r.inputs[0]); r.inputs[1].default_value = .42; r.inputs[2].default_value = .72; dark = tuple(c * .32 for c in lin(col)[:3]) + (1,)
            f = n.new('ShaderNodeMath'); f.operation = 'MULTIPLY'; l.new(r.outputs[0], f.inputs[0]); f.inputs[1].default_value = wear; out = mx(out, dark, f.outputs[0])
            ao = n.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .16; ao.samples = 8; g = n.new('ShaderNodeMapRange'); l.new(ao.outputs['AO'], g.inputs[0]); g.inputs[1].default_value = .3; g.inputs[2].default_value = .95; g.inputs[3].default_value = .85; g.inputs[4].default_value = 0; out = mx(out, tuple(c * .12 for c in lin(col)[:3]) + (1,), g.outputs[0])
        l.new(out, I['Base Color'])
        if bump: bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .05; l.new(nz.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], I['Normal'])
    _m[key] = m; return m
def gem(c, glow=0, rough=.1):   # crystal: dark at the root, pale at the tip
    m = mat(c, 0, rough, coat=1, wear=0, emit=glow or .001).copy(); t = m.node_tree; n, l = t.nodes, t.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); g = n.new('ShaderNodeTexCoord'); x = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); l.new(g.outputs['Generated'], x.inputs[0]); l.new(x.outputs[2], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color']); e = r.color_ramp.elements; k = lin(c)
    e[0].color = tuple(v * .16 for v in k[:3]) + (1,); e[1].color = tuple(v + (1 - v) * .45 for v in k[:3]) + (1,); q = e.new(.55); q.color = k; l.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Metallic'].default_value = .25; return m
def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
def fin(o, m, smooth=True, bevel=0, seg=3):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.harden_normals = True
    if smooth and hasattr(o.data, 'polygons'):
        for p in o.data.polygons: p.use_smooth = True
    return o
def mesh(verts, faces, m, smooth=False, loc=(0, 0, 0), **k):
    d = bpy.data.meshes.new('x'); d.from_pydata(verts, [], faces); d.validate(); o = bpy.data.objects.new('x', d); bpy.context.collection.objects.link(o); o.location = loc
    import bmesh; b = bmesh.new(); b.from_mesh(d); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(d); b.free(); return fin(o, m, smooth, **k)
def box(x, y, z, w, d, h, m, bevel=.02, rot=(0, 0, 0), seg=3):   # centre and size
    v = [(sx * w / 2, sy * d / 2, sz * h / 2) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]; o = mesh(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, True, (x, y, z), bevel=min(bevel, w * .49, d * .49, h * .49), seg=seg); o.rotation_euler = rot; return o
def lathe(prof, m, loc=(0, 0, 0), rot=(0, 0, 0), n=48, smooth=True, bevel=0):   # prof: (r, z) list
    v, f = [], []
    for r, z in prof: v += [(r * math.cos(a), r * math.sin(a), z) for a in (i * math.tau / n for i in range(n))]
    for j in range(len(prof) - 1): f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    f += [tuple(range(n)), tuple(range(len(v) - n, len(v)))]; o = mesh(v, f, m, smooth, loc, bevel=bevel); o.rotation_euler = rot
    if smooth: e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = .6
    return o
def cyl(a, b, r, m, r2=None, n=32, bevel=0):
    a, b = Vector(a), Vector(b); d = b - a; o = lathe([(r, 0), (r if r2 is None else r2, d.length)], m, a, n=n, bevel=bevel); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o
def ball(x, y, z, r, m, s=(1, 1, 1), lump=0, seed=0, sub=4, fr=2., octs=4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object; o.location = (x, y, z)
    for v in o.data.vertices:
        if lump: v.co *= 1 + lump * noise.fractal(v.co * fr + Vector((seed * 7.1, seed * 3.3, 0)), 1, 2, octs)
        v.co = Vector((v.co.x * r * s[0], v.co.y * r * s[1], v.co.z * r * s[2]))
    return fin(o, m)
def tube(pts, r, m, cyclic=False):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = True; s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = cyclic
    for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def ring(x, y, z, R, r, m, rot=(0, 0, 0)): bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=16, location=(x, y, z), rotation=rot); return fin(bpy.context.object, m)
FONT = 'C:/Windows/Fonts/ariblk.ttf'
def text(s, x, y, z, size, m, deep=.02, font=FONT):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.extrude = deep; c.bevel_depth = size * .015; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.font = bpy.data.fonts.load(font, check_existing=True); o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (math.pi / 2, 0, 0); c.materials.append(m); return o
def lamp(x, y, z, power, col='#ffd9a0', r=.1): d = bpy.data.lights.new('l', 'POINT'); d.energy = power; d.color = lin(col)[:3]; d.shadow_soft_size = r; o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = (x, y, z); return o
def area(loc, at, size, power, col): d = bpy.data.lights.new('a', 'AREA'); d.size = size; d.energy = power; d.color = lin(col)[:3]; o = bpy.data.objects.new('a', d); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def sun(rot, power, col, ang=.06): d = bpy.data.lights.new('s', 'SUN'); d.energy = power; d.color = lin(col)[:3]; d.angle = ang; o = bpy.data.objects.new('s', d); bpy.context.collection.objects.link(o); o.rotation_euler = rot; return o
def setup(samples=64):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences
    for kind in ('OPTIX', 'CUDA'):
        try: p.compute_device_type = kind; p.get_devices(); s.cycles.device = 'GPU'; g = [d for d in p.devices if d.type == kind]; [setattr(d, 'use', False) for d in p.devices]; setattr(g[GPU % len(g)], 'use', True); break
        except Exception as e: print('gpu', e)
    s.cycles.samples = samples; s.cycles.use_denoising = True; s.render.film_transparent = True; s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.look = 'None'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.use_persistent_data = False
    w = s.world or bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputWorld'); b = t.nodes.new('ShaderNodeBackground'); t.links.new(b.outputs[0], o.inputs[0])
    tc = t.nodes.new('ShaderNodeTexCoord'); sx = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; t.links.new(tc.outputs['Generated'], sx.inputs[0]); t.links.new(sx.outputs[2], mr.inputs[0]); t.links.new(mr.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs[0])
    e = r.color_ramp.elements; e[0].position = .3; e[0].color = lin('#3a2a30'); e[1].position = 1; e[1].color = lin('#8fc4e8'); x = e.new(.5); x.color = lin('#ffd0a0'); x = e.new(.62); x.color = lin('#cfe4ee'); b.inputs[1].default_value = .75
def lights(k=1): sun((.75, -.55, 0), 3.4 * k, '#ffe6c4'); area((4, -3, 5), (0, 0, 0), 3, 160 * k, '#8fd0ff'); area((3, 5, 3), (0, 0, 0), 3, 220 * k, '#ffc890')
def shot(name, w, h, cx=0, cz=0, ppt=160, elev=0, y=0, samples=None):
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); s.camera = o; e = math.radians(elev); o.location = (cx, y - 30 * math.cos(e), cz + 30 * math.sin(e)); o.rotation_euler = (math.pi / 2 - e, 0, 0); c.ortho_scale = max(w, h); c.clip_end = 100
    s.render.resolution_x = round(w * ppt); s.render.resolution_y = round(h * ppt); s.render.resolution_percentage = 100
    if samples: s.cycles.samples = samples
    s.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o, do_unlink=True); print('SHOT', name, flush=True)
