/**
 * Excepciones normativas exactas del Estándar ZENVU v1.2 §2.4 (marca + siglas legales/técnicas).
 */
export const OFFICIAL_UPPERCASE_EXCEPTIONS: ReadonlySet<string> = new Set([
  'ZENVU',
  'COP',
  'IVA',
  'NIT',
  'RUT',
  'RUES',
  'SKU',
  'INVIMA',
  'PSE',
  'OTP',
  'PIN',
  'PQRS',
  'ARCO',
  'KYC',
  '3DS',
  'PDF',
  'JPG',
  'PNG',
  'WCAG',
  'ID',
  'SAS',
  'DC',
]);

/**
 * Siglas técnicas de especificaciones de producto admitidas en descripciones del catálogo.
 */
export const TECHNICAL_SPEC_ACRONYMS: ReadonlySet<string> = new Set([
  'RTX',
  'USB',
  'OLED',
  'ANC',
  'RAM',
  'SSD',
  'GPS',
  'NFC',
  'LED',
  'HD',
  'UHD',
  'HDR',
  'IPS',
  'IP68',
  'GB',
  'TB',
]);

export const ALLOWED_UPPERCASE_TOKENS: ReadonlySet<string> = new Set([
  ...OFFICIAL_UPPERCASE_EXCEPTIONS,
  ...TECHNICAL_SPEC_ACRONYMS,
]);

const UPPERCASE_TOKEN_PATTERN =
  /(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9])(?:[0-9]+[A-ZÁÉÍÓÚÜÑ]{2,}|[A-ZÁÉÍÓÚÜÑ]{2,}[0-9]*)(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9])/g;

/**
 * Devuelve tokens en MAYÚSCULAS SOSTENIDAS que violan la regla de formato oración de ZENVU.
 * Captura también siglas alfanuméricas como `3DS` o `IP68` como unidad íntegra.
 */
export function findForbiddenUppercaseTokens(
  text: string,
  options?: { readonly includeTechnicalSpecs?: boolean },
): readonly string[] {
  const allowSet =
    options?.includeTechnicalSpecs === false
      ? OFFICIAL_UPPERCASE_EXCEPTIONS
      : ALLOWED_UPPERCASE_TOKENS;

  const cleaned = text.replace(/\./g, '');
  const matches = cleaned.match(UPPERCASE_TOKEN_PATTERN);
  if (!matches) {
    return [];
  }

  const forbidden: string[] = [];
  for (const token of matches) {
    if (!allowSet.has(token)) {
      forbidden.push(token);
    }
  }
  return forbidden;
}

/** Valida que un texto cumpla estrictamente el formato oración ZENVU v1.2 */
export function isValidSentenceCase(
  text: string,
  options?: { readonly includeTechnicalSpecs?: boolean },
): boolean {
  return findForbiddenUppercaseTokens(text, options).length === 0;
}
