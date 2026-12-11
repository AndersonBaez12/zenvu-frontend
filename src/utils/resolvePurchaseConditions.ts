import type { Product } from '../types/domain';

/**
 * Aviso del Art. 47 num. 3 para todo producto bajo pedido. Es el texto del catálogo para
 * bienes a medida, sin plazo: el plazo se muestra aparte y no puede contradecirlo.
 */
const PERSONALIZED_LEGAL_NOTICE =
  'Producto personalizado confeccionado a medida. Conforme al artículo 47 numeral 3 de la Ley 1480 de 2011, este bien no aplica para derecho de retracto; conserva garantía legal por calidad o idoneidad.';

export interface ResolvedPurchaseConditions {
  readonly isPersonalized: boolean;
  /** `undefined` cuando ni el producto ni la política informan un plazo. */
  readonly preparationTime?: string;
  readonly withdrawalNotice: string;
}

/** Fuente única de las condiciones legales en ficha, checkout y pedido. */
export function resolvePurchaseConditions(
  product: Product,
): ResolvedPurchaseConditions {
  const policy = product.seller.withdrawalPolicy;
  const isPersonalized = product.isPersonalized || policy.isPersonalizedException;

  return {
    isPersonalized,
    preparationTime: isPersonalized
      ? product.tiempoPreparacion?.trim() ||
        policy.tiempoPreparacion?.trim() ||
        undefined
      : undefined,
    withdrawalNotice: isPersonalized
      ? PERSONALIZED_LEGAL_NOTICE
      : policy.legalNotice,
  };
}

/** Condición de un producto en una sola línea, identificada para listas con varios. */
export function formatProductCondition(
  product: Product,
  label: string = product.name,
): string {
  const { isPersonalized, preparationTime, withdrawalNotice } =
    resolvePurchaseConditions(product);
  if (!isPersonalized) return `${label}: ${withdrawalNotice}`;

  const preparation = preparationTime
    ? `${preparationTime} antes del despacho.`
    : 'por confirmar.';
  return `${label}: ${withdrawalNotice} Tiempo de preparación: ${preparation}`;
}
