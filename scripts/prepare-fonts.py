from pathlib import Path
from fontTools.ttLib import TTFont

# Optional local asset preparation; npm builds use the prepared WOFF2 files.
root = Path(__file__).resolve().parents[1] / 'src/assets/fonts'
for name in ('source-sans-3', 'breathing-personal-use'):
    source = root / (name + '.ttf')
    target = root / (name + '.woff2')
    font = TTFont(source)
    font.flavor = 'woff2'
    font.save(target)
    print(f'{target.name}: {source.stat().st_size} -> {target.stat().st_size} bytes')
