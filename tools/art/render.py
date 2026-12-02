"""Procedural 32x32 pixel-art sword renderer for Custom Swords v3.0.0.

A sword is described in "sword space": u runs along the axis from the pommel
(bottom-left) to the tip (top-right), v runs across it (negative = the lit,
top-left side). Every pixel centre is mapped into (u, v) and classified as
pommel, grip, guard or blade, shaded from a 5-tone ramp, decorated, then given
a hue-shifted dark outline. Deterministic: the same spec always renders the
same image.
"""
import colorsys
import math
import random

from PIL import Image

S = 32
ORIGIN = (3.0, 29.0)          # pommel centre, pixel coords
R2 = math.sqrt(2)


def hexc(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def shade(c, f):
    return tuple(max(0, min(255, int(round(x * f)))) for x in c)


def mix(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def outline_of(c):
    """Dark ink tinted by the fill: keeps the hue, never shifts it."""
    ink = (22, 16, 32)
    return mix(shade(c, 0.32), ink, 0.45)


def uv(x, y):
    px, py = x + 0.5 - ORIGIN[0], y + 0.5 - ORIGIN[1]
    return (px - py) / R2, (px + py) / R2


# ---------------------------------------------------------------- shapes

def blade_halfwidth(spec, u):
    b = spec['blade']
    start, end = b['start'], b['len']
    if u < start or u > end:
        return 0.0
    t = (u - start) / (end - start)
    base, mid = b['w'], b.get('w_mid', b['w'])
    prof = b.get('profile', 'straight')
    if prof == 'leaf':
        w = base * 0.85 + (mid - base * 0.85) * math.sin(min(1, t * 1.25) * math.pi * 0.85)
    elif prof == 'broad':
        w = base + (mid - base) * min(1, t * 2)
    elif prof == 'taper':
        w = base + (b.get('w_end', base * 0.6) - base) * t
    else:
        w = base + (mid - base) * t
    tip = b.get('tip', 3.0)
    if end - u < tip:
        w *= max(0.0, (end - u) / tip) ** b.get('tip_pow', 0.85)
    if prof == 'serrated':
        phase = (u * b.get('teeth', 0.9)) % 1.0
        w += 0.45 * (1 - phase) if t < 0.85 else 0
    return max(0.0, w)


def blade_center(spec, u):
    b = spec['blade']
    t = max(0.0, (u - b['start']) / (b['len'] - b['start']))
    c = 0.0
    if b.get('curve'):
        c += b['curve'] * t * t
    if b.get('wave'):
        amp, freq = b['wave']
        c += amp * math.sin(t * math.pi * freq)
    return c


def guard_hit(spec, u, v):
    g = spec['guard']
    u0, span, thick = g.get('at', 9.2), g['span'], g.get('thick', 1.1)
    style = g.get('style', 'bar')
    av = abs(v)
    if av > span:
        return None
    if style == 'wings':
        shift = g.get('bend', 0.5) * (av / span) ** 2 * span * 0.6
        lo, hi = u0 - thick / 2 + shift, u0 + thick / 2 + shift + 0.3 * (av / span)
    elif style == 'horns':
        shift = -g.get('bend', 0.5) * (av / span) ** 2 * span * 0.6
        lo, hi = u0 - thick / 2 + shift - 0.3 * (av / span), u0 + thick / 2 + shift
    elif style == 'crescent':
        shift = g.get('bend', 0.9) * (av / span) ** 1.6 * span * 0.8
        lo, hi = u0 - thick / 2 + shift, u0 + thick / 2 + shift
    elif style == 'disc':
        a, bb = thick, span
        if ((u - u0) / a) ** 2 + (v / bb) ** 2 > 1:
            return None
        return (u - u0) / a
    elif style == 'block':
        lo, hi = u0 - thick / 2, u0 + thick / 2
        if av > span * 0.7:
            lo, hi = lo - 0.4, hi + 0.4
    else:  # bar
        lo, hi = u0 - thick / 2, u0 + thick / 2
    if lo <= u <= hi:
        return (u - (lo + hi) / 2) / max(0.01, (hi - lo) / 2)
    return None


# ---------------------------------------------------------------- render

def render(spec, seed=0):
    rnd = random.Random(seed)
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    px = img.load()
    info = {}
    b, g, grip, pom = spec['blade'], spec['guard'], spec['grip'], spec['pommel']
    ramp = [hexc(c) for c in b['ramp']]
    gramp = [hexc(c) for c in g['ramp']]
    hramp = [hexc(c) for c in grip['ramp']]
    pramp = [hexc(c) for c in pom['ramp']]

    for y in range(S):
        for x in range(S):
            u, v = uv(x, y)
            col = None
            region = None
            # blade
            vc = blade_center(spec, u)
            hw = blade_halfwidth(spec, u)
            if hw > 0 and abs(v - vc) <= hw:
                t = (v - vc) / hw if hw > 0.01 else 0
                if t < -0.55:
                    col = ramp[4]
                elif t < -0.12:
                    col = ramp[3]
                elif t < 0.2:
                    col = hexc(b['fuller']) if b.get('fuller') else ramp[2]
                elif t < 0.62:
                    col = ramp[1]
                else:
                    col = ramp[0]
                # gentle darkening toward the hilt, brightening to the tip
                along = (u - b['start']) / (b['len'] - b['start'])
                col = shade(col, 0.9 + 0.16 * along)
                region = ('blade', u, t, along)
            # guard (drawn over the blade base)
            gt = guard_hit(spec, u, v)
            if gt is None:
                # Supersample the guard so curved styles stay solid on the
                # pixel grid instead of breaking into stair-step gaps.
                for ox, oy in ((0.3, 0), (-0.3, 0), (0, 0.3), (0, -0.3)):
                    su, sv = uv(x + ox, y + oy)
                    gt = guard_hit(spec, su, sv)
                    if gt is not None:
                        break
            if gt is not None:
                side = v / g['span']
                if gt < -0.35 or side < -0.55:
                    col = gramp[2]
                elif gt > 0.45 or side > 0.6:
                    col = gramp[0]
                else:
                    col = gramp[1]
                region = ('guard', u, side, 0)
            # grip
            if region is None and grip.get('from', 2.0) <= u <= g.get('at', 9.2) and abs(v) <= grip.get('w', 0.85):
                col = hramp[0] if v > 0.15 else (hramp[-1] if v < -0.3 else hramp[min(1, len(hramp) - 1)])
                if grip.get('wrap') and int((u + 0.3) / grip.get('wrap_step', 1.45)) % 2 == 0:
                    col = shade(col, 0.72)
                region = ('grip', u, v, 0)
            # pommel
            pr = pom.get('r', 1.45)
            if region is None and (u - 1.1) ** 2 + v ** 2 <= pr * pr:
                col = pramp[2] if (u + v * 0.7) > 0.9 else (pramp[0] if v > 0.4 else pramp[1])
                region = ('pommel', u, v, 0)
            if col is not None:
                px[x, y] = col + (255,)
                info[(x, y)] = region

    # guard gem
    if g.get('gem'):
        gem = hexc(g['gem'])
        for (x, y), r in info.items():
            if r[0] == 'guard':
                u, v = uv(x, y)
                if abs(v) < 0.75 and abs(u - g.get('at', 9.2)) < 0.8:
                    px[x, y] = gem + (255,)
                    break
    if pom.get('gem'):
        best = min((p for p, r in info.items() if r[0] == 'pommel'), key=lambda p: abs(uv(*p)[0] - 1.1) + abs(uv(*p)[1]), default=None)
        if best:
            px[best] = hexc(pom['gem']) + (255,)

    for deco in spec.get('deco', []):
        DECOS[deco[0]](px, info, spec, rnd, *deco[1:])

    # outline: transparent pixels touching the sprite, coloured from the
    # neighbour they touch. 4-neighbourhood keeps the diagonal crisp.
    filled = {p: px[p][:3] for p in info}
    for y in range(S):
        for x in range(S):
            if (x, y) in filled:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                n = (x + dx, y + dy)
                if n in filled:
                    px[x, y] = outline_of(filled[n]) + (255,)
                    break
    # tip glint and edge sparkle
    if spec.get('glint', True):
        tips = sorted((p for p, r in info.items() if r[0] == 'blade'), key=lambda p: -uv(*p)[0])
        if tips:
            px[tips[0]] = mix(px[tips[0]][:3], (255, 255, 255), 0.75) + (255,)
            for p in tips[1:]:
                if info[p][2] < -0.3:
                    px[p] = mix(px[p][:3], (255, 255, 255), 0.55) + (255,)
                    break
    return img


# ---------------------------------------------------------------- decorations
# Each receives (px, info, spec, rnd, *args) and edits pixels in place.

def blade_pixels(info, lo=0.0, hi=1.0):
    return [(p, r) for p, r in info.items() if r[0] == 'blade' and lo <= r[3] <= hi]


def d_dots(px, info, spec, rnd, color, every=3.0, band=(-0.2, 0.25), lo=0.1, hi=0.88):
    c = hexc(color)
    for p, r in blade_pixels(info, lo, hi):
        u, t = r[1], r[2]
        if band[0] <= t <= band[1] and (u % every) < 0.72:
            px[p] = c + (255,)


def d_specks(px, info, spec, rnd, colors, density=0.12, lo=0.05, hi=0.9):
    cs = [hexc(c) for c in colors]
    for p, r in sorted(blade_pixels(info, lo, hi)):
        if -0.75 < r[2] < 0.75 and rnd.random() < density:
            px[p] = rnd.choice(cs) + (255,)


def d_edge(px, info, spec, rnd, color, side='lit', lo=0.0, hi=1.0):
    """Recolour the outermost blade pixels on one side (a cutting edge or glow)."""
    c = hexc(color)
    for p, r in blade_pixels(info, lo, hi):
        if (side in ('lit', 'both') and r[2] < -0.6) or (side in ('dark', 'both') and r[2] > 0.66):
            px[p] = c + (255,)


def d_flames(px, info, spec, rnd, colors, lo=0.15, hi=0.95):
    """Flickering flame tongues on the dark edge, alternating colours."""
    cs = [hexc(c) for c in colors]
    for p, r in blade_pixels(info, lo, hi):
        if r[2] > 0.5:
            k = int(r[1] * 1.3) % len(cs)
            px[p] = cs[k] + (255,)


def d_zigzag(px, info, spec, rnd, color, amp=0.55, period=2.6, lo=0.06, hi=0.92):
    c = hexc(color)
    for p, r in blade_pixels(info, lo, hi):
        u, t = r[1], r[2]
        phase = (u / period) % 1.0
        target = amp * (4 * abs(phase - 0.5) - 1)
        if abs(t - target) < 0.3:
            px[p] = c + (255,)


def d_stripes(px, info, spec, rnd, color, every=2.2, width=0.8, lo=0.08, hi=0.86):
    c = hexc(color)
    for p, r in blade_pixels(info, lo, hi):
        if (r[1] % every) < width:
            px[p] = mix(px[p][:3], c, 0.8) + (255,)


def d_gradient(px, info, spec, rnd, colors, lo=0.0, hi=1.0, strength=0.7):
    """Tint the blade along its length through a list of colours."""
    cs = [hexc(c) for c in colors]
    for p, r in blade_pixels(info, lo, hi):
        a = (r[3] - lo) / max(0.01, hi - lo)
        k = min(len(cs) - 2, int(a * (len(cs) - 1)))
        f = a * (len(cs) - 1) - k
        tint = mix(cs[k], cs[k + 1], f)
        lum = sum(px[p][:3]) / (3 * 255)
        tone = shade(tint, 0.55 + 0.75 * lum)
        px[p] = mix(px[p][:3], tone, strength) + (255,)


def d_sparkles(px, info, spec, rnd, color, n=4, lo=0.15, hi=0.92):
    c = hexc(color)
    cand = [p for p, r in blade_pixels(info, lo, hi) if -0.5 < r[2] < 0.6]
    rnd.shuffle(cand)
    chosen = []
    for p in cand:
        if all(abs(p[0] - q[0]) + abs(p[1] - q[1]) > 4 for q in chosen):
            chosen.append(p)
        if len(chosen) >= n:
            break
    for p in chosen:
        px[p] = c + (255,)


def d_drips(px, info, spec, rnd, color, n=2, length=2):
    """Drops hanging off the dark edge, below the blade (into empty space)."""
    c = hexc(color)
    edge = [p for p, r in blade_pixels(info, 0.25, 0.85) if r[2] > 0.55]
    rnd.shuffle(edge)
    used = []
    for (x, y) in edge:
        if any(abs(x - a) < 4 for a, _ in used):
            continue
        for k in range(1, length + 1):
            q = (x, y + k)
            if q in info or not (0 <= q[1] < S):
                break
            px[q] = shade(c, 1 - 0.18 * (k - 1)) + (255,)
            info[q] = ('drip', 0, 1, 0)
        used.append((x, y))
        if len(used) >= n:
            break


def d_vine(px, info, spec, rnd, color, leaf=None, period=3.2, lo=0.0, hi=0.75):
    c = hexc(color)
    lc = hexc(leaf) if leaf else c
    for p, r in blade_pixels(info, lo, hi):
        u, t = r[1], r[2]
        target = 0.75 * math.sin(u / period * math.pi * 2)
        if abs(t - target) < 0.28:
            px[p] = (lc if (u % 4.0) < 0.7 else c) + (255,)
    for p, r in list(info.items()):
        if r[0] == 'grip' and (r[1] % 2.0) < 0.9:
            px[p] = c + (255,)


def d_hex(px, info, spec, rnd, color, lo=0.08, hi=0.9):
    """Honeycomb cells: a lattice of darker lines across the blade."""
    c = hexc(color)
    for p, r in blade_pixels(info, lo, hi):
        u, t = r[1], r[2]
        row = int(u / 1.8)
        off = 0.5 if row % 2 else 0.0
        if (u % 1.8) < 0.55 or abs(((t + 1) * 1.4 + off) % 1.0 - 0.5) < 0.12:
            px[p] = mix(px[p][:3], c, 0.65) + (255,)


def d_runes(px, info, spec, rnd, color, every=3.3, lo=0.12, hi=0.86):
    """Glyph marks along the fuller: short alternating ticks."""
    c = hexc(color)
    for p, r in blade_pixels(info, lo, hi):
        u, t = r[1], r[2]
        k = int(u / every)
        local = u % every
        pattern = k % 3
        if local < 0.8 and abs(t) < 0.35:
            px[p] = c + (255,)
        elif local < 1.6 and pattern == 1 and -0.6 < t < -0.1:
            px[p] = c + (255,)
        elif local < 1.6 and pattern == 2 and 0.1 < t < 0.6:
            px[p] = c + (255,)


def d_cracks(px, info, spec, rnd, color, n=3):
    c = hexc(color)
    blade = [p for p, r in blade_pixels(info, 0.15, 0.85)]
    rnd.shuffle(blade)
    for (x, y) in blade[:n]:
        for k in range(3):
            q = (x + k * rnd.choice((0, 1)), y - k * rnd.choice((0, 1)))
            if q in info and info[q][0] == 'blade':
                px[q] = c + (255,)


def d_glitch(px, info, spec, rnd, colors, n=6):
    cs = [hexc(c) for c in colors]
    blade = sorted(p for p, r in blade_pixels(info, 0.1, 0.95))
    rnd.shuffle(blade)
    for (x, y) in blade[:n]:
        col = rnd.choice(cs)
        for k in range(rnd.choice((1, 2))):
            q = (x + k, y)
            if q in info:
                px[q] = col + (255,)


def d_split(px, info, spec, rnd, color, lo=0.0, hi=1.0):
    """Recolour the dark half of the blade (a two-tone blade)."""
    c = hexc(color)
    for p, r in blade_pixels(info, lo, hi):
        if r[2] > 0.05:
            lum = sum(px[p][:3]) / (3 * 255)
            px[p] = shade(c, 0.6 + 0.8 * lum) + (255,)


def d_sheen(px, info, spec, rnd, color, every=5.0, width=1.3):
    """Diagonal reflection bands across a polished blade."""
    c = hexc(color)
    for p, r in blade_pixels(info, 0.05, 0.95):
        u, t = r[1], r[2]
        if ((u + t * 1.6) % every) < width:
            px[p] = mix(px[p][:3], c, 0.7) + (255,)


def d_circuit(px, info, spec, rnd, color, node=None):
    c = hexc(color)
    nc = hexc(node) if node else c
    for p, r in blade_pixels(info, 0.06, 0.9):
        u, t = r[1], r[2]
        seg = int(u / 3.0)
        lane = (-0.35 if seg % 2 else 0.35)
        if abs(t - lane) < 0.22 or ((u % 3.0) < 0.6 and abs(t) < 0.45):
            px[p] = c + (255,)
        if (u % 3.0) < 0.6 and abs(t - lane) < 0.25:
            px[p] = nc + (255,)


def d_embers(px, info, spec, rnd, colors, n=4, gap=1):
    """Sparks flying off the dark edge into empty space (Inferno's signature)."""
    cs = [hexc(c) for c in colors]
    edge = sorted(p for p, r in blade_pixels(info, 0.15, 0.85) if r[2] > 0.55)
    placed = []
    for (x, y) in edge[::max(1, len(edge) // (n * 2))]:
        q = (x + 1 + gap, y + 1 + gap) if rnd.random() < 0.5 else (x + 2 + gap, y + gap)
        if q in info or not (0 <= q[0] < S and 0 <= q[1] < S):
            continue
        if any(abs(q[0] - a) + abs(q[1] - b) < 4 for a, b in placed):
            continue
        px[q] = rnd.choice(cs) + (255,)
        info[q] = ('spark', 0, 1, 0)
        placed.append(q)
        if len(placed) >= n:
            break


DECOS = {
    'embers': d_embers,
    'dots': d_dots, 'specks': d_specks, 'edge': d_edge, 'flames': d_flames, 'zigzag': d_zigzag,
    'stripes': d_stripes, 'gradient': d_gradient, 'sparkles': d_sparkles, 'drips': d_drips, 'vine': d_vine,
    'hex': d_hex, 'runes': d_runes, 'cracks': d_cracks, 'glitch': d_glitch, 'split': d_split, 'sheen': d_sheen,
    'circuit': d_circuit,
}
