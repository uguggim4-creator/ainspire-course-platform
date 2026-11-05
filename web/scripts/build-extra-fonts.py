"""
Builds the fonts to pick in EDIT (components/app/extraFonts.ts) from the Google Fonts
originals, all SIL OFL: one woff2 per weight, so the page's CSS stays small and a
browser downloads a font only where text uses it (user request 2026-11-05). Subsetting
modifies a font and the OFL reserves some names (Nanum), so each is renamed AInspire *.

Usage: python scripts/build-extra-fonts.py <folder to keep the downloaded originals>
Characters: KS X 1001 Hangul, Latin, punctuation, and all that web/content and the code use.
"""
import pathlib
import re
import sys
import urllib.parse
import urllib.request

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

web = pathlib.Path(__file__).resolve().parent.parent
source = pathlib.Path(sys.argv[1])
source.mkdir(parents=True, exist_ok=True)

FONTS = {
    'NotoSans': ('Noto Sans KR', [400, 700]),
    'Plex': ('IBM Plex Sans KR', [400, 700]),
    'GowunDodum': ('Gowun Dodum', [400]),
    'NotoSerif': ('Noto Serif KR', [400, 700]),
    'NanumMyeongjo': ('Nanum Myeongjo', [400, 700]),
    'GowunBatang': ('Gowun Batang', [400, 700]),
    'BlackHan': ('Black Han Sans', [400]),
    'DoHyeon': ('Do Hyeon', [400]),
    'Jua': ('Jua', [400]),
    'NanumPen': ('Nanum Pen Script', [400]),
}


def fetch(url):
    # With no modern browser name, Google Fonts answers with one whole TTF per weight.
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})) as response:
        return response.read()


def original(family, weight, name):
    path = source / f'{name}-{weight}.ttf'
    if not path.exists():
        css = fetch('https://fonts.googleapis.com/css2?' + urllib.parse.urlencode({'family': f'{family}:wght@{weight}'})).decode()
        path.write_bytes(fetch(re.search(r'url\((https://[^)]+\.ttf)\)', css).group(1)))
    return path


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


def rename(font, name, weight):
    family = f'AInspire {name}'
    style = 'Bold' if weight >= 700 else 'Regular'
    names = {1: family, 2: style, 3: f'{family} {style}', 4: f'{family} {style}', 6: f'AInspire{name}-{style}'}
    table = font['name']
    table.names = [record for record in table.names if record.nameID not in {*names, 16, 17, 21, 22}]
    for name_id, text in names.items():
        table.setName(text, name_id, 3, 1, 0x409)


chars = characters()
for name, (family, weights) in FONTS.items():
    for weight in weights:
        font = TTFont(original(family, weight, name))
        options = Options()
        options.layout_features = ['*']
        options.hinting = False
        options.name_IDs = ['*']
        subsetter = Subsetter(options)
        subsetter.populate(unicodes=chars)
        subsetter.subset(font)
        rename(font, name, weight)
        font.flavor = 'woff2'
        out = web / 'app' / 'fonts' / f'{name}-{weight}.woff2'
        font.save(out)
        print(out.name, out.stat().st_size // 1024, 'KB', len(font.getBestCmap()), 'chars')
