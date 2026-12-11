import type { CompanyOrderSummary } from '../types/company';

export type CompanyOrderStatus = CompanyOrderSummary['status'];

/** Un pedido solo avanza: no se salta el envío ni se devuelve. */
const NEXT_STATUS: Readonly<Record<CompanyOrderStatus, readonly CompanyOrderStatus[]>> = {
  Pendiente: ['En preparación', 'Enviado'],
  'En preparación': ['Enviado'],
  Enviado: ['Entregado'],
  Entregado: [],
};

export function nextOrderStatuses(status: CompanyOrderStatus): readonly CompanyOrderStatus[] {
  return NEXT_STATUS[status];
}

export function needsStatusConfirmation(status: CompanyOrderStatus): boolean {
  return status === 'Enviado' || status === 'Entregado';
}
