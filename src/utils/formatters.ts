const NON_BREAKING_SPACE = '\u00A0';

/**
 * Formatea un entero con separador de miles por punto (es-CO), determinista en iOS, Android, Web y Node.
 */
export function formatIntegerCo(value: number): string {
  const rounded = Math.round(value);
  const isNegative = rounded < 0;
  const digits = Math.abs(rounded).toString();
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return isNegative ? `-${grouped}` : grouped;
}

/**
 * Formatea moneda en pesos colombianos (COP): "$ 4.199.000" con espacio duro y sin decimales ".00".
 */
export function formatCop(amountCop: number): string {
  if (!Number.isFinite(amountCop)) {
    return `$${NON_BREAKING_SPACE}0`;
  }
  const rounded = Math.round(amountCop);
  if (rounded < 0) {
    return `-$${NON_BREAKING_SPACE}${formatIntegerCo(Math.abs(rounded))}`;
  }
  return `$${NON_BREAKING_SPACE}${formatIntegerCo(rounded)}`;
}

/** Formatea porcentaje de descuento entero: "-14%" */
export function formatDiscount(discountPercent: number): string {
  const clamped = Math.max(1, Math.min(99, Math.round(discountPercent)));
  return `-${clamped}%`;
}

/** Calcula el porcentaje de descuento real cuando originalPriceCop > priceCop */
export function computeDiscountPercent(
  priceCop: number,
  originalPriceCop?: number,
): number | undefined {
  if (
    originalPriceCop === undefined ||
    originalPriceCop <= priceCop ||
    originalPriceCop <= 0
  ) {
    return undefined;
  }
  return Math.round(((originalPriceCop - priceCop) / originalPriceCop) * 100);
}

/** Formatea calificación con un decimal fijo: "4.9" */
export function formatRating(rating: number): string {
  const clamped = Math.max(0, Math.min(5, rating));
  return clamped.toFixed(1);
}

/** Formatea conteo de reseñas con paréntesis y separador de miles: "(1.024)" */
export function formatReviewCount(count: number): string {
  return `(${formatIntegerCo(Math.max(0, count))})`;
}

/** Formatea conteo de reseñas largo para ficha de producto: "(227 reseñas)" */
export function formatReviewCountLong(count: number): string {
  const safe = Math.max(0, Math.round(count));
  const label = safe === 1 ? 'reseña' : 'reseñas';
  return `(${formatIntegerCo(safe)} ${label})`;
}

/** Formatea conteo de resultados del catálogo en formato oración */
export function formatResultCount(count: number): string {
  const safe = Math.max(0, Math.round(count));
  if (safe === 1) {
    return '1 producto encontrado';
  }
  return `${formatIntegerCo(safe)} productos encontrados`;
}

/** Formatea disponibilidad de inventario sin textos de presión artificial */
export function formatStockCount(stockAvailable: number): string {
  const safe = Math.max(0, Math.round(stockAvailable));
  if (safe === 0) {
    return 'Sin unidades disponibles';
  }
  if (safe === 1) {
    return '1 unidad';
  }
  return `${formatIntegerCo(safe)} unidades`;
}

/** Formatea una fecha en zona horaria oficial America/Bogota (es-CO) */
export function formatBogotaDate(date: Date): string {
  try {
    return new Intl.DateTimeFormat('es-CO', {
      timeZone: 'America/Bogota',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    return `${day}/${month}/${year}`;
  }
}

/** Hora en America/Bogota, por ejemplo «12:10 p. m.» */
export function formatBogotaTime(iso: string): string {
  const date = new Date(iso);
  try {
    return new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', hour: 'numeric', minute: '2-digit' }).format(date);
  } catch {
    const bogota = new Date(date.getTime() - 5 * 60 * 60 * 1000);
    return `${String(bogota.getUTCHours()).padStart(2, '0')}:${String(bogota.getUTCMinutes()).padStart(2, '0')}`;
  }
}

/** Normaliza cadenas para búsqueda insensible a mayúsculas y tildes (es-CO) */
export function normalizeSearchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}
