"""Packages the release:  python3 tools/package.py 3.0.0
   release/CustomSwords-v<ver>.mcaddon      both packs, one folder each (like v2)
   release/CustomSwords-v<ver>_BP.mcpack    behaviour pack, manifest at the root
   release/CustomSwords-v<ver>_RP.mcpack    resource pack, manifest at the root
Files are added in sorted order with a fixed timestamp so rebuilds are identical."""
import os
import sys
import zipfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PACKS = {'BP': 'CustomSwordsBP', 'RP': 'CustomSwordsRP'}
STAMP = (2026, 12, 2, 0, 0, 0)


def files(folder):
    base = os.path.join(ROOT, folder)
    out = []
    for dirpath, _, names in os.walk(base):
        for n in names:
            if n.startswith('.') or n.endswith('.pyc'):
                continue
            full = os.path.join(dirpath, n)
            out.append((full, os.path.relpath(full, base)))
    return sorted(out, key=lambda t: t[1])


def add(z, full, arc):
    info = zipfile.ZipInfo(arc.replace(os.sep, '/'), STAMP)
    info.compress_type = zipfile.ZIP_DEFLATED
    info.external_attr = 0o644 << 16
    with open(full, 'rb') as fh:
        z.writestr(info, fh.read())


def main(version):
    out = os.path.join(ROOT, 'release')
    os.makedirs(out, exist_ok=True)
    made = []
    addon = os.path.join(out, f'CustomSwords-v{version}.mcaddon')
    with zipfile.ZipFile(addon, 'w') as z:
        for folder in PACKS.values():
            for full, rel in files(folder):
                add(z, full, f'{folder}/{rel}')
    made.append(addon)
    for tag, folder in PACKS.items():
        path = os.path.join(out, f'CustomSwords-v{version}_{tag}.mcpack')
        with zipfile.ZipFile(path, 'w') as z:
            for full, rel in files(folder):
                add(z, full, rel)
        made.append(path)
    for m in made:
        with zipfile.ZipFile(m) as z:
            bad = z.testzip()
            print(f'{os.path.basename(m)}: {len(z.namelist())} files, {os.path.getsize(m) // 1024} KB, integrity {"OK" if bad is None else "BAD " + bad}')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '3.0.0')
