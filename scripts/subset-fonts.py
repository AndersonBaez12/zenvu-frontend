"""Recorta Inter y Plus Jakarta Sans a los caracteres que usa ZENVU (latín y signos comunes).

Lee las fuentes originales de node_modules/@expo-google-fonts y escribe assets/fonts/.
Uso: python scripts/subset-fonts.py   (requiere fontTools)
"""
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = {
    'inter': ['400Regular', '500Medium', '600SemiBold', '700Bold'],
    'plus-jakarta-sans': ['600SemiBold', '700Bold'],
}
# Latín básico y Latin-1 (tildes, eñe, ¿¡), puntuación, euro, flechas y menos
UNICODES = [
    *range(0x20, 0x7F), *range(0xA0, 0x100), 0x131, 0x152, 0x153,
    *range(0x2000, 0x2070), 0x20AC, 0x2122, *range(0x2190, 0x2194), 0x2212,
]
FEATURES = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'tnum', 'pnum', 'lnum', 'case', 'frac']


def source_chars():
    """Caracteres no ASCII que aparecen en el código de la interfaz."""
    files = [ROOT / 'App.tsx', *ROOT.glob('src/**/*.ts'), *ROOT.glob('src/**/*.tsx')]
    return {ord(c) for f in files for c in f.read_text(encoding='utf-8') if ord(c) > 0x7F}


def main():
    out = ROOT / 'assets' / 'fonts'
    out.mkdir(parents=True, exist_ok=True)
    used = source_chars()
    wanted = sorted(set(UNICODES) | used)
    before = after = 0
    missing = set()

    for package, weights in FONTS.items():
        base = ROOT / 'node_modules' / '@expo-google-fonts' / package
        for weight in weights:
            source = next((base / weight).glob('*.ttf'))
            target = out / source.name
            original = set(TTFont(source).getBestCmap())

            options = subset.Options()
            options.layout_features = FEATURES
            options.name_IDs = ['*']
            options.notdef_outline = True
            font = subset.load_font(str(source), options)
            subsetter = subset.Subsetter(options)
            subsetter.populate(unicodes=wanted)
            subsetter.subset(font)
            subset.save_font(font, str(target), options)

            missing |= (used & original) - set(TTFont(target).getBestCmap())
            before += source.stat().st_size
            after += target.stat().st_size
            print(f'{source.name}: {source.stat().st_size // 1024} KiB -> {target.stat().st_size // 1024} KiB')

        for license_file in base.glob('LICENSE*'):
            (out / f'LICENSE-{package}.txt').write_bytes(license_file.read_bytes())

    print(f'Total: {before // 1024} KiB -> {after // 1024} KiB')
    if missing:
        raise SystemExit('Faltan caracteres usados en la interfaz: ' + ' '.join(f'U+{c:04X}' for c in sorted(missing)))
    print('Listo: ningún carácter de la interfaz se perdió.')


if __name__ == '__main__':
    main()
