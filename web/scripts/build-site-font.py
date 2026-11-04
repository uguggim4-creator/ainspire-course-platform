"""
Builds the reading font from Nanum Gothic (SIL OFL) with glyphs slightly shorter
(user request 2026-11-04). CSS has no vertical scale for text, so the outlines
change. The OFL reserves the name Nanum, so the result is named AInspire Gothic.

Usage: python scripts/build-site-font.py <folder with NanumGothic-*.ttf> [scale]
Characters: KS X 1001 Hangul, Latin, punctuation, and all that web/content and the code use.
"""
import pathlib
import sys

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

web = pathlib.Path(__file__).resolve().parent.parent
source = pathlib.Path(sys.argv[1])
scale = float(sys.argv[2]) if len(sys.argv) > 2 else 0.97
FAMILY = 'AInspire Gothic'


def characters():
    chars = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100)) | set(range(0x2000, 0x2070))
    chars |= set(range(0x2190, 0x2200)) | set(range(0x3000, 0x3040)) | set(range(0x3131, 0x3164))
    for lead in range(0xB0, 0xC9):
        for trail in range(0xA1, 0xFF):
            try:
                chars.add(ord(bytes([lead, trail]).decode('euc-kr')))
            except UnicodeDecodeError:
                pass
    for folder in ('content', 'app', 'components', 'lib'):
        for path in (web / folder).rglob('*'):
            if path.suffix in {'.md', '.json', '.ts', '.tsx'}:
                chars |= {ord(c) for c in path.read_text(encoding='utf-8', errors='ignore') if ord(c) >= 0x20}
    return chars


def squash(font):
    glyf = font['glyf']
    for name in glyf.keys():
        glyph = glyf[name]
        if glyph.isComposite():
            # The base glyphs are scaled on their own: only the offsets move here.
            for component in glyph.components:
                component.y = round(component.y * scale)
        elif glyph.numberOfContours > 0:
            glyph.coordinates.scale((1, scale))
            glyph.coordinates.toInt()
        glyph.recalcBounds(glyf)


def rename(font, weight):
    style = {'Regular': 'Regular', 'Bold': 'Bold', 'ExtraBold': 'ExtraBold'}[weight]
    names = {1: FAMILY, 2: 'Regular' if weight == 'ExtraBold' else style, 3: f'{FAMILY} {style}', 4: f'{FAMILY} {style}', 6: f'AInspireGothic-{style}', 16: FAMILY, 17: style}
    table = font['name']
    table.names = [record for record in table.names if record.nameID not in names]
    for name_id, text in names.items():
        table.setName(text, name_id, 3, 1, 0x409)


chars = characters()
for weight in ('Regular', 'Bold', 'ExtraBold'):
    font = TTFont(source / f'NanumGothic-{weight}.ttf')
    options = Options()
    options.layout_features = ['*']
    options.hinting = False
    options.name_IDs = ['*']
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=chars)
    subsetter.subset(font)
    squash(font)
    rename(font, weight)
    font.flavor = 'woff2'
    out = web / 'app' / 'fonts' / f'AInspireGothic-{weight}.woff2'
    font.save(out)
    print(out.name, out.stat().st_size // 1024, 'KB', len(font.getBestCmap()), 'chars')
