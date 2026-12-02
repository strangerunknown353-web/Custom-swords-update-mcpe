"""The two v3.0.0 promo images.
   python3 tools/art/promo.py swords.json
writes docs/promo_banner_v3.png and docs/promo_new_in_3.png (1920x1080)."""
import json
import math
import os
import random
import sys
import zlib

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from render import render  # noqa: E402
from specs import SPECS  # noqa: E402
from items import ITEMS  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
W, H = 1920, 1080
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
REG = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
RARITY = {
    'uncommon': ((85, 255, 85), 'UNCOMMON'),
    'rare': ((85, 85, 255), 'RARE'),
    'epic': ((255, 85, 255), 'EPIC'),
    'legendary': ((255, 170, 0), 'LEGENDARY'),
    'mythic': ((255, 85, 85), 'MYTHIC'),
}
RARITY[('rare')] = ((90, 150, 255), 'RARE')

# 5x7 Minecraft-like pixel font (uppercase, digits, a few marks)
FONT = {
    'A': ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
    'B': ['11110', '10001', '11110', '10001', '10001', '10001', '11110'],
    'C': ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
    'D': ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
    'E': ['11111', '10000', '11110', '10000', '10000', '10000', '11111'],
    'F': ['11111', '10000', '11110', '10000', '10000', '10000', '10000'],
    'G': ['01111', '10000', '10011', '10001', '10001', '10001', '01110'],
    'H': ['10001', '10001', '11111', '10001', '10001', '10001', '10001'],
    'I': ['111', '010', '010', '010', '010', '010', '111'],
    'K': ['10001', '10010', '11100', '10010', '10001', '10001', '10001'],
    'L': ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
    'M': ['10001', '11011', '10101', '10001', '10001', '10001', '10001'],
    'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
    'O': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    'P': ['11110', '10001', '11110', '10000', '10000', '10000', '10000'],
    'R': ['11110', '10001', '11110', '10001', '10001', '10001', '10001'],
    'S': ['01111', '10000', '01110', '00001', '00001', '10001', '01110'],
    'T': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    'U': ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
    'V': ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
    'W': ['10001', '10001', '10001', '10001', '10101', '11011', '10001'],
    'Y': ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
    '0': ['01110', '10011', '10101', '11001', '10001', '10001', '01110'],
    '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    '3': ['11110', '00001', '01110', '00001', '00001', '10001', '01110'],
    '8': ['01110', '10001', '01110', '10001', '10001', '10001', '01110'],
    '.': ['0', '0', '0', '0', '0', '0', '1'],
    ' ': ['000', '000', '000', '000', '000', '000', '000'],
    '!': ['1', '1', '1', '1', '1', '0', '1'],
}


def pixel_text(img, text, x, y, scale, color, shadow=(0, 0, 0), center=False):
    widths = [len(FONT[c][0]) for c in text]
    total = (sum(widths) + len(text) - 1) * scale
    if center:
        x = x - total // 2
    d = ImageDraw.Draw(img)
    for pass_, (dx, dy, col) in enumerate(((scale, scale, shadow), (0, 0, color))):
        cx = x
        for ch, w in zip(text, widths):
            for r, row in enumerate(FONT[ch]):
                for c, bit in enumerate(row):
                    if bit == '1':
                        x0, y0 = cx + c * scale + dx, y + r * scale + dy
                        if pass_ == 1 and isinstance(color, list):
                            t = r / 6
                            col = tuple(int(color[0][i] + (color[1][i] - color[0][i]) * t) for i in range(3))
                        d.rectangle([x0, y0, x0 + scale - 1, y0 + scale - 1], fill=col)
            cx += (w + 1) * scale
    return total


def sprite(name, size):
    return render(SPECS[name], seed=zlib.crc32(name.encode())).resize((size, size), Image.NEAREST)


def glow_paste(base, spr, xy, color, radius=14, strength=0.7):
    a = spr.split()[3]
    pad = radius * 3
    halo_mask = Image.new('L', (spr.width + pad * 2, spr.height + pad * 2))
    halo_mask.paste(a, (pad, pad))
    halo_mask = halo_mask.filter(ImageFilter.GaussianBlur(radius)).point(lambda v: int(min(255, v * strength * 1.6)))
    halo = Image.new('RGBA', halo_mask.size, color + (0,))
    halo.putalpha(halo_mask)
    base.alpha_composite(halo, (xy[0] - pad, xy[1] - pad))
    base.alpha_composite(spr, xy)


def night_sky(seed=3):
    rnd = random.Random(seed)
    img = Image.new('RGBA', (W, H))
    px = img.load()
    for y in range(H):
        for x in range(0, W):
            t = y / H
            r = math.hypot(x - W / 2, y - H * 0.42) / (W * 0.65)
            glow = max(0, 1 - r)
            px[x, y] = (int(10 + 30 * glow + 10 * t), int(10 + 18 * glow), int(30 + 60 * glow - 10 * t), 255)
    d = ImageDraw.Draw(img)
    for _ in range(420):
        x, y = rnd.randrange(W), rnd.randrange(H)
        b = rnd.randrange(90, 255)
        s = rnd.choice((1, 1, 1, 2, 2, 3))
        d.rectangle([x, y, x + s - 1, y + s - 1], fill=(b, b, min(255, b + 30), 255))
    return img


def banner(swords, out):
    img = night_sky()
    # All 30 swords in two staggered groups flanking the hero swords
    n = len(swords)
    for i, s in enumerate(swords):
        side = 0 if i < n // 2 else 1
        k = i % (n // 2)
        col, row = k % 3, k // 3
        x = 90 + col * 170 + (row % 2) * 60 if side == 0 else W - 90 - 128 - col * 170 - (row % 2) * 60
        y = 448 + row * 98
        glow_paste(img, sprite(s['id'], 128), (x, y), RARITY[s['rarity']][0], radius=9, strength=0.45)
    # Hero swords
    hero_a = sprite('starfall_sword', 384)
    hero_b = sprite('phoenix_sword', 384).transpose(Image.FLIP_LEFT_RIGHT)
    hero = Image.new('RGBA', (384, 384))
    hero.alpha_composite(hero_b); hero.alpha_composite(hero_a)
    glow_paste(img, hero, (W // 2 - 192, 470), (255, 190, 90), radius=26, strength=0.8)
    # Title
    pixel_text(img, 'CUSTOM SWORDS', W // 2, 110, 16, [(255, 236, 150), (255, 150, 30)], shadow=(40, 20, 10), center=True)
    pixel_text(img, '3.0', W // 2, 250, 14, [(255, 255, 255), (150, 210, 255)], shadow=(20, 30, 60), center=True)
    d = ImageDraw.Draw(img)
    sub = ImageFont.truetype(BOLD, 40)
    line = '30 SWORDS  ·  183 POWERS  ·  MINECRAFT BEDROCK'
    tw = d.textlength(line, font=sub)
    d.text((W / 2 - tw / 2 + 3, 373), line, font=sub, fill=(0, 0, 0))
    d.text((W / 2 - tw / 2, 370), line, font=sub, fill=(235, 235, 255))
    # Feature chips
    chips = ['10 NEW SWORDS', 'SWORD MASTERY', 'AWAKENING', 'KILL STREAKS', '7 NEW ITEMS', 'REMASTERED TEXTURES']
    f = ImageFont.truetype(BOLD, 26)
    widths = [d.textlength(c, font=f) + 44 for c in chips]
    x = W / 2 - (sum(widths) + 16 * (len(chips) - 1)) / 2
    y = 1000
    for c, w in zip(chips, widths):
        d.rounded_rectangle([x, y, x + w, y + 50], radius=12, fill=(20, 16, 40, 230), outline=(255, 190, 80), width=3)
        d.text((x + 22, y + 10), c, font=f, fill=(255, 236, 190))
        x += w + 16
    img.convert('RGB').save(out)


def wrap(d, text, font, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def showcase(swords, out):
    new = [s for s in swords if s['id'] in ('hive_sword', 'sandstorm_sword', 'bone_sword', 'lunar_sword', 'redstone_sword',
                                            'mirror_sword', 'starfall_sword', 'rune_sword', 'phoenix_sword', 'chaos_sword')]
    img = night_sky(seed=9)
    pixel_text(img, 'NEW IN 3.0', W // 2, 36, 10, [(255, 236, 150), (255, 150, 30)], shadow=(40, 20, 10), center=True)
    d = ImageDraw.Draw(img)
    f_name = ImageFont.truetype(BOLD, 30)
    f_tag = ImageFont.truetype(BOLD, 15)
    f_power = ImageFont.truetype(BOLD, 19)
    f_body = ImageFont.truetype(REG, 16)
    cw, ch, gap = 356, 432, 14
    x0 = (W - (5 * cw + 4 * gap)) // 2
    y0 = 124
    for i, s in enumerate(new):
        col, label = RARITY[s['rarity']]
        x, y = x0 + (i % 5) * (cw + gap), y0 + (i // 5) * (ch + gap)
        card = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
        cd = ImageDraw.Draw(card)
        cd.rounded_rectangle([0, 0, cw - 1, ch - 1], radius=18, fill=(16, 14, 32, 236), outline=col, width=4)
        cd.rectangle([4, 4, cw - 5, 168], fill=tuple(int(c * 0.18) for c in col) + (255,))
        img.alpha_composite(card, (x, y))
        glow_paste(img, sprite(s['id'], 160), (x + cw // 2 - 80, y + 6), col, radius=12, strength=0.6)
        name_w = d.textlength(s['name'], font=f_name)
        d.text((x + cw / 2 - name_w / 2, y + 176), s['name'], font=f_name, fill=col)
        tag = f"{label} · {len(s['actives'])} POWERS + PASSIVE"
        d.text((x + cw / 2 - d.textlength(tag, font=f_tag) / 2, y + 214), tag, font=f_tag, fill=(200, 200, 220))
        sig = s['actives'][0]
        ty = y + 248
        d.text((x + 18, ty), '★ ' + sig['label'], font=f_power, fill=(255, 220, 120))
        ty += 26
        for line in wrap(d, sig['summary'].replace(' · ', ', '), f_body, cw - 36)[:3]:
            d.text((x + 18, ty), line, font=f_body, fill=(225, 225, 240))
            ty += 21
        ty += 8
        d.text((x + 18, ty), '◆ ' + s['passive']['label'], font=f_power, fill=(130, 220, 255))
        ty += 26
        for line in wrap(d, s['passive']['summary'].replace(' · ', ', '), f_body, cw - 36)[:3]:
            d.text((x + 18, ty), line, font=f_body, fill=(225, 225, 240))
            ty += 21
    # footer strip: items
    fy = H - 40
    foot = ImageFont.truetype(BOLD, 22)
    msg = 'Plus: Mastery 1-5  ·  Awakening  ·  Kill Streaks  ·  Collection & Milestones  ·  7 new items'
    icons = list(ITEMS.values())
    total = d.textlength(msg, font=foot) + len(icons) * 36 + 20
    x = W / 2 - total / 2
    for fn in icons:
        img.alpha_composite(fn().resize((32, 32), Image.NEAREST), (int(x), fy - 6))
        x += 36
    d.text((x + 20, fy - 2), msg, font=foot, fill=(235, 235, 255))
    img.convert('RGB').save(out)


if __name__ == '__main__':
    data = json.load(open(sys.argv[1]))
    os.makedirs(os.path.join(ROOT, 'docs'), exist_ok=True)
    banner(data, os.path.join(ROOT, 'docs', 'promo_banner_v3.png'))
    showcase(data, os.path.join(ROOT, 'docs', 'promo_new_in_3.png'))
    print('promo images written')
