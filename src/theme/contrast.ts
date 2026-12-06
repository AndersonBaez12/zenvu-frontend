export interface RgbaColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

const RGBA_PATTERN =
  /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(0|1|0?\.\d+))?\s*\)$/i;

/** Convierte un color #RGB, #RRGGBB o rgb()/rgba() en componentes RGBA */
export function parseColorToRgba(color: string): RgbaColor {
  const trimmed = color.trim();

  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1);
    if (hex.length === 3) {
      const r = parseInt((hex[0] ?? '0') + (hex[0] ?? '0'), 16);
      const g = parseInt((hex[1] ?? '0') + (hex[1] ?? '0'), 16);
      const b = parseInt((hex[2] ?? '0') + (hex[2] ?? '0'), 16);
      return { r, g, b, a: 1 };
    }
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return { r, g, b, a: 1 };
    }
    throw new Error(`Formato hexadecimal no soportado: ${color}`);
  }

  const match = RGBA_PATTERN.exec(trimmed);
  if (!match) {
    throw new Error(`Formato de color no soportado: ${color}`);
  }

  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const a = match[4] !== undefined ? Number(match[4]) : 1;
  return { r, g, b, a };
}

/** Compone un color con canal alfa sobre un fondo sólido opaco */
export function compositeOverBackground(
  foreground: string,
  background: string,
): RgbaColor {
  const fg = parseColorToRgba(foreground);
  const bg = parseColorToRgba(background);

  if (fg.a >= 1) {
    return fg;
  }

  return {
    r: Math.round(fg.r * fg.a + bg.r * (1 - fg.a)),
    g: Math.round(fg.g * fg.a + bg.g * (1 - fg.a)),
    b: Math.round(fg.b * fg.a + bg.b * (1 - fg.a)),
    a: 1,
  };
}

function linearizeChannel(channel: number): number {
  const normalized = channel / 255;
  return normalized <= 0.04045
    ? normalized / 12.92
    : Math.pow((normalized + 0.055) / 1.055, 2.4);
}

/** Luminancia relativa conforme a WCAG 2.2 */
export function relativeLuminance(color: RgbaColor | string): number {
  const rgba = typeof color === 'string' ? parseColorToRgba(color) : color;
  const r = linearizeChannel(rgba.r);
  const g = linearizeChannel(rgba.g);
  const b = linearizeChannel(rgba.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Ratio de contraste WCAG 2.2 entre primer plano y fondo (compone alfa si existe) */
export function getContrastRatio(
  foreground: string,
  background: string,
  canvasUnderBackground?: string,
): number {
  const resolvedBg = canvasUnderBackground
    ? compositeOverBackground(background, canvasUnderBackground)
    : parseColorToRgba(background);
  const fgParsed = parseColorToRgba(foreground);
  const resolvedFg =
    fgParsed.a < 1
      ? {
          r: Math.round(fgParsed.r * fgParsed.a + resolvedBg.r * (1 - fgParsed.a)),
          g: Math.round(fgParsed.g * fgParsed.a + resolvedBg.g * (1 - fgParsed.a)),
          b: Math.round(fgParsed.b * fgParsed.a + resolvedBg.b * (1 - fgParsed.a)),
          a: 1,
        }
      : fgParsed;

  const l1 = relativeLuminance(resolvedFg);
  const l2 = relativeLuminance(resolvedBg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function meetsWcagAA(ratio: number, isLargeText = false): boolean {
  return ratio >= (isLargeText ? 3 : 4.5);
}

export function meetsWcagAAA(ratio: number, isLargeText = false): boolean {
  return ratio >= (isLargeText ? 4.5 : 7);
}
