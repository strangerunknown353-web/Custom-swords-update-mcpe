"""Builds contact sheets of rendered swords for review."""
import sys
import zlib
from PIL import Image, ImageDraw
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from render import render
from specs import SPECS

def sheet(names, out, scale=6, cols=10, bg=(54, 57, 70)):
    cell = 32 * scale + 16
    rows = (len(names) + cols - 1) // cols
    im = Image.new('RGBA', (cols * cell, rows * (cell + 14)), bg + (255,))
    d = ImageDraw.Draw(im)
    for i, n in enumerate(names):
        spr = render(SPECS[n], seed=zlib.crc32(n.encode())).resize((32 * scale, 32 * scale), Image.NEAREST)
        x, y = (i % cols) * cell + 8, (i // cols) * (cell + 14) + 6
        im.alpha_composite(spr, (x, y))
        d.text((x, y + 32 * scale + 1), n, fill='white')
    im.save(out)

if __name__ == '__main__':
    sheet(list(SPECS), sys.argv[1] if len(sys.argv) > 1 else 'sheet.png')
