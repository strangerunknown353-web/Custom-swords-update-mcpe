"""16x16 icons for the v3 items, drawn procedurally with the same outline
and top-left lighting language as the swords."""
import math
import random

from PIL import Image

from render import hexc, mix, outline_of, shade

N = 16


def finish(px, filled):
    """Outline pass shared by every icon (4-neighbour, hue-tinted ink)."""
    for y in range(N):
        for x in range(N):
            if (x, y) in filled:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q in filled:
                    px[x, y] = outline_of(filled[q]) + (255,)
                    break


def put(px, filled, x, y, c):
    if 0 <= x < N and 0 <= y < N:
        px[x, y] = c + (255,)
        filled[(x, y)] = c


def inside_poly(x, y, poly):
    inside = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            inside = not inside
        j = i
    return inside


def lit(ramp, nx, ny):
    """Pick a ramp tone from a surface normal-ish direction (top-left light)."""
    d = -(nx * -0.7 + ny * -0.7)
    k = int(round((1 - (d + 1) / 2) * (len(ramp) - 1)))
    return ramp[max(0, min(len(ramp) - 1, k))]


def essence():
    img = Image.new('RGBA', (N, N)); px = img.load(); f = {}
    ramp = [hexc(c) for c in ['#0d3d66', '#1c6fa8', '#3aa8e0', '#86dcff', '#e6fbff']]
    cx, cy, r = 7.5, 8.0, 5.3
    for y in range(N):
        for x in range(N):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            d = math.hypot(dx, dy)
            if d <= r:
                light = (-dx - dy) / (r * 1.6) + 0.35 - d / r * 0.35
                k = max(0, min(4, int(round(light * 3 + 1.6))))
                c = ramp[k]
                ang = math.atan2(dy, dx)
                if abs(((ang + d * 0.9) % (math.pi)) - 1.2) < 0.25 and d > 1.2:
                    c = mix(c, (255, 255, 255), 0.55)
                put(px, f, x, y, c)
    put(px, f, 5, 5, (255, 255, 255)); put(px, f, 6, 5, hexc('#c8f4ff'))
    finish(px, f)
    for x, y in ((13, 2), (2, 13), (14, 11)):
        px[x, y] = hexc('#bff2ff') + (255,)
    return img


def ancient_core():
    img = Image.new('RGBA', (N, N)); px = img.load(); f = {}
    gold = [hexc(c) for c in ['#6a400c', '#a8701c', '#e0a838', '#ffe08a']]
    gem = [hexc(c) for c in ['#7a2a06', '#c45a10', '#ff9a2a', '#ffd27a', '#fff6d8']]
    cx, cy = 7.5, 7.5
    hexagon = [(cx + 6.6 * math.cos(a), cy + 6.6 * math.sin(a)) for a in [math.pi / 6 + i * math.pi / 3 for i in range(6)]]
    inner = [(cx + 4.3 * math.cos(a), cy + 4.3 * math.sin(a)) for a in [math.pi / 6 + i * math.pi / 3 for i in range(6)]]
    for y in range(N):
        for x in range(N):
            p = (x + 0.5, y + 0.5)
            if inside_poly(*p, inner):
                dx, dy = p[0] - cx, p[1] - cy
                facet = math.atan2(dy, dx)
                k = 4 if dx + dy < -2.5 else 3 if dx + dy < 0 else 2 if dx + dy < 2.5 else 1
                if abs(dx) < 0.6 and abs(dy) < 0.6:
                    k = 4
                put(px, f, x, y, gem[k])
            elif inside_poly(*p, hexagon):
                dx, dy = p[0] - cx, p[1] - cy
                put(px, f, x, y, gold[3] if dx + dy < -4 else gold[2] if dx + dy < 1 else gold[1] if dx + dy < 5 else gold[0])
    for x, y in ((7, 1), (7, 14), (1, 7), (14, 7)):
        if (x, y) in f:
            put(px, f, x, y, gold[3])
    finish(px, f)
    return img


def mythic_shard():
    img = Image.new('RGBA', (N, N)); px = img.load(); f = {}
    ramp = [hexc(c) for c in ['#4a0612', '#8a0f24', '#d4203e', '#ff6a7e', '#ffd0d8']]
    poly = [(11.8, 1.2), (14.2, 3.6), (9.6, 9.4), (6.2, 14.6), (3.4, 12.2), (4.6, 8.2), (8.4, 4.2)]
    for y in range(N):
        for x in range(N):
            p = (x + 0.5, y + 0.5)
            if inside_poly(*p, poly):
                # ridge line from tip to base splits a lit and a shadow facet
                side = (p[0] - 12.5) * (13.6 - 2.4) - (p[1] - 2.4) * (4.8 - 12.5)
                k = 3 if side < -6 else 2 if side < 6 else 1
                if abs(side) < 3:
                    k = 4
                put(px, f, x, y, ramp[k])
    finish(px, f)
    for x, y in ((2, 3), (13, 13)):
        px[x, y] = hexc('#ff9aa8') + (255,)
    return img


def resonance_crystal():
    img = Image.new('RGBA', (N, N)); px = img.load(); f = {}
    ramp = [hexc(c) for c in ['#3c1660', '#6a2aa0', '#a45ae0', '#d6a2ff', '#f6e6ff']]
    crystals = [
        [(7.0, 1.0), (9.8, 4.0), (9.6, 13.0), (5.6, 13.0), (5.0, 4.0)],
        [(3.0, 5.4), (5.2, 8.0), (5.2, 13.4), (2.0, 13.4), (1.6, 8.0)],
        [(12.4, 4.0), (14.6, 7.0), (14.0, 13.4), (10.2, 13.4), (10.2, 7.0)],
    ]
    for poly in crystals:
        cx = sum(p[0] for p in poly) / len(poly)
        for y in range(N):
            for x in range(N):
                p = (x + 0.5, y + 0.5)
                if inside_poly(*p, poly):
                    k = 3 if p[0] < cx - 0.6 else 2 if p[0] < cx + 0.6 else 1
                    if p[1] < poly[1][1] + 0.6:
                        k = 4
                    put(px, f, x, y, ramp[k])
    for x in range(2, 15):
        if (x, 13) in f:
            put(px, f, x, 14, hexc('#2a2438'))
    finish(px, f)
    px[7, 2] = (255, 255, 255, 255)
    return img


def mastery_tome():
    img = Image.new('RGBA', (N, N)); px = img.load(); f = {}
    cover = [hexc(c) for c in ['#2a1a5a', '#3f2a86', '#5a40b0']]
    gold = [hexc(c) for c in ['#a8701c', '#e0a838', '#ffe08a']]
    pages = [hexc(c) for c in ['#c8b890', '#efe4c4']]
    for y in range(2, 14):
        for x in range(2, 13):
            c = cover[2] if x < 4 else cover[1]
            if x == 2:
                c = cover[0]
            put(px, f, x, y, c)
    for y in range(3, 15):
        put(px, f, 13, y, pages[1] if y % 2 else pages[0])
    for x in range(3, 14):
        put(px, f, x, 14, pages[0] if x % 2 else pages[1])
    for x, y in ((3, 2), (12, 2), (3, 13), (12, 13), (2, 3), (2, 12)):
        put(px, f, x, y, gold[1])
    # star emblem
    for x, y, k in ((8, 5, 2), (7, 7, 1), (8, 7, 2), (9, 7, 1), (6, 7, 0), (10, 7, 0), (8, 8, 2), (7, 9, 1), (9, 9, 1), (8, 6, 2)):
        put(px, f, x, y, gold[k])
    finish(px, f)
    return img


def sword_crate():
    img = Image.new('RGBA', (N, N)); px = img.load(); f = {}
    wood = [hexc(c) for c in ['#4a2c14', '#7a4c24', '#a86e38', '#c88e50']]
    iron = [hexc(c) for c in ['#4a4e58', '#8a909c', '#c6ccd6']]
    for y in range(2, 15):
        for x in range(1, 15):
            plank = (y - 2) // 3
            c = wood[2] if plank % 2 == 0 else wood[1]
            if (y - 2) % 3 == 0:
                c = wood[0]
            if x == 1 or y == 2:
                c = wood[3]
            put(px, f, x, y, c)
    for y in range(2, 15):
        for x in (3, 12):
            put(px, f, x, y, iron[1] if y % 3 else iron[2])
    for x in range(1, 15):
        put(px, f, x, 8, iron[0] if x % 2 else iron[1])
    # sword emblem across the front
    for i in range(7):
        put(px, f, 5 + i, 12 - i, iron[2] if i > 1 else hexc('#e0a838'))
    put(px, f, 5, 10, hexc('#e0a838')); put(px, f, 7, 12, hexc('#e0a838'))
    finish(px, f)
    return img


def whetstone():
    img = Image.new('RGBA', (N, N)); px = img.load(); f = {}
    ramp = [hexc(c) for c in ['#3a3c44', '#5e626e', '#878c98', '#b2b7c2', '#d8dce4']]
    rnd = random.Random(7)
    for y in range(N):
        for x in range(N):
            u = (x + 0.5 - 8 + (y + 0.5 - 8)) / math.sqrt(2)
            v = (x + 0.5 - 8 - (y + 0.5 - 8)) / math.sqrt(2)
            if abs(u) <= 2.6 and abs(v) <= 7.0 - max(0, abs(u) - 1.6):
                k = 3 if u < -1.2 else 2 if u < 0.6 else 1
                if u < -2.0:
                    k = 4
                c = ramp[k]
                if rnd.random() < 0.12:
                    c = shade(c, 0.85)
                put(px, f, x, y, c)
    finish(px, f)
    return img


ITEMS = {
    'cs_elemental_essence': essence,
    'cs_ancient_core': ancient_core,
    'cs_mythic_shard': mythic_shard,
    'cs_resonance_crystal': resonance_crystal,
    'cs_mastery_tome': mastery_tome,
    'cs_sword_crate': sword_crate,
    'cs_whetstone': whetstone,
}
