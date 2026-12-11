/** Los códigos de cupón son identificadores, no texto de interfaz: siempre en mayúsculas. */
export function normalizeCouponCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
}
