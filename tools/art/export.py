"""Writes every v3 texture into the resource pack, the pack icons, and a
before/after comparison sheet.   python3 tools/art/export.py [v2_dir]"""
import math
import os
import sys
import zlib

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from render import render, hexc  # noqa: E402
from specs import SPECS  # noqa: E402
from items import ITEMS  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
RP = os.path.join(ROOT, 'CustomSwordsRP')
SWORD_DIR = os.path.join(RP, 'textures', 'items', 'custom_swords', 'swords')
ITEM_DIR = os.path.join(RP, 'textures', 'items', 'custom_swords', 'materials')


def sprite(name):
    return render(SPECS[name], seed=zlib.crc32(name.encode()))


# 3x5 pixel font for the badge
GLYPHS = {
    'v': ['101', '101', '101', '101', '010'],
    '3': ['111', '001', '011', '001', '111'],
}


def text(draw, s, x, y, scale, fill):
    for ch in s:
        for r, row in enumerate(GLYPHS[ch]):
            for c, bit in enumerate(row):
                if bit == '1':
                    draw.rectangle([x + c * scale, y + r * scale, x + (c + 1) * scale - 1, y + (r + 1) * scale - 1], fill=fill)
        x += 4 * scale


def pack_icon():
    size = 256
    bg = Image.new('RGBA', (size, size))
    px = bg.load()
    for y in range(size):
        for x in range(size):
            d = math.hypot(x - 128, y - 120) / 180
            a = math.atan2(y - 120, x - 128)
            ray = 0.06 if int((a + math.pi) / (math.pi / 10)) % 2 == 0 else 0
            base = (1 - min(1, d)) * 0.9 + ray * (1 - d)
            px[x, y] = (int(18 + 40 * base), int(16 + 26 * base), int(38 + 70 * base), 255)
    # rounded-square mask
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=44, fill=255)
    icon = Image.new('RGBA', (size, size))
    icon.paste(bg, (0, 0), mask)

    a = sprite('starfall_sword').resize((192, 192), Image.NEAREST)
    b = sprite('phoenix_sword').transpose(Image.FLIP_LEFT_RIGHT).resize((192, 192), Image.NEAREST)
    glow = Image.new('RGBA', (size, size))
    glow.alpha_composite(b, (30, 26)); glow.alpha_composite(a, (30, 26))
    halo = glow.split()[3].filter(ImageFilter.GaussianBlur(9))
    halo_img = Image.new('RGBA', (size, size), (255, 200, 110, 0)); halo_img.putalpha(halo.point(lambda v: int(v * 0.55)))
    icon.alpha_composite(halo_img)
    icon.alpha_composite(glow)

    # "v3" badge
    d = ImageDraw.Draw(icon)
    d.ellipse([176, 176, 246, 246], fill=(140, 20, 30, 255), outline=(255, 214, 110, 255), width=5)
    text(d, 'v3', 188, 196, 6, (255, 240, 200, 255))
    return icon


def comparison(v2_dir, out):
    names = [n for n in SPECS if os.path.exists(os.path.join(v2_dir, f'{n}.png'))]
    scale, cell = 5, 32 * 5 + 10
    cols = 5
    rows = (len(names) + cols - 1) // cols
    im = Image.new('RGBA', (cols * (cell * 2 + 24), rows * (cell + 18) + 40), (40, 42, 54, 255))
    d = ImageDraw.Draw(im)
    d.text((10, 10), 'Custom Swords - v2.0.0 (left) vs v3.0.0 remaster (right)', fill='white')
    for i, n in enumerate(names):
        x = (i % cols) * (cell * 2 + 24) + 8
        y = (i // cols) * (cell + 18) + 36
        old = Image.open(os.path.join(v2_dir, f'{n}.png')).convert('RGBA').resize((160, 160), Image.NEAREST)
        new = sprite(n).resize((160, 160), Image.NEAREST)
        im.alpha_composite(old, (x, y)); im.alpha_composite(new, (x + cell, y))
        d.text((x, y + 162), n.replace('_', ' '), fill=(210, 210, 220))
    im.save(out)


if __name__ == '__main__':
    os.makedirs(SWORD_DIR, exist_ok=True)
    os.makedirs(ITEM_DIR, exist_ok=True)
    for name in SPECS:
        sprite(name).save(os.path.join(SWORD_DIR, f'{name}.png'))
    for name, fn in ITEMS.items():
        fn().save(os.path.join(ITEM_DIR, f'{name}.png'))
    icon = pack_icon()
    icon.save(os.path.join(RP, 'pack_icon.png'))
    icon.save(os.path.join(ROOT, 'CustomSwordsBP', 'pack_icon.png'))
    if len(sys.argv) > 1:
        comparison(sys.argv[1], os.path.join(ROOT, 'docs', 'v3_textures_before_after.png'))
    all_sheet = Image.new('RGBA', (10 * 170, 3 * 185), (40, 42, 54, 255))
    d = ImageDraw.Draw(all_sheet)
    for i, name in enumerate(SPECS):
        all_sheet.alpha_composite(sprite(name).resize((160, 160), Image.NEAREST), ((i % 10) * 170 + 5, (i // 10) * 185 + 5))
        d.text(((i % 10) * 170 + 5, (i // 10) * 185 + 168), name.replace('_', ' '), fill='white')
    all_sheet.save(os.path.join(ROOT, 'docs', 'v3_all_swords.png'))
    print(f'{len(SPECS)} swords, {len(ITEMS)} items, pack icons written.')
