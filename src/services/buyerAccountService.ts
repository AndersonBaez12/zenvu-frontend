import { BUYER_DEMO_NOW, MOCK_BUYER_ADDRESSES, MOCK_BUYER_RETURN_ORDER } from '../data/buyerAccountMock';
import type { BuyerAddress, BuyerAddressDraft, BuyerResult, BuyerReturnOrder } from '../types/buyer';
import { returnDeadline } from '../utils/returns';

function failure<T>(code: 'VALIDATION_ERROR' | 'NOT_FOUND', message: string): BuyerResult<T> {
  return { ok: false, error: { code, message } };
}

/** Direcciones (RF-87) y retracto (RF-89) del comprador, solo en memoria. */
export class MockBuyerAccountService {
  private addresses: readonly BuyerAddress[] = MOCK_BUYER_ADDRESSES;
  private order: BuyerReturnOrder = MOCK_BUYER_RETURN_ORDER;
  private sequence = MOCK_BUYER_ADDRESSES.length + 1;

  constructor(private readonly now: () => Date = () => BUYER_DEMO_NOW) {}

  async saveAddress(draft: BuyerAddressDraft, addressId?: string): Promise<BuyerResult<readonly BuyerAddress[]>> {
    const clean = { ...draft, name: draft.name.trim(), line: draft.line.trim(), city: draft.city.trim(), department: draft.department.trim(), postalCode: draft.postalCode.trim(), reference: draft.reference.trim() };
    if (!clean.name || !clean.department || !clean.city || clean.line.length < 6) return failure('VALIDATION_ERROR', 'Completa el nombre, el departamento, la ciudad y la dirección.');
    const current = addressId ? this.addresses.find((item) => item.id === addressId) : undefined;
    if (addressId && !current) return failure('NOT_FOUND', 'No encontramos esa dirección.');
    if (current?.inProgress && (current.line !== clean.line || current.city !== clean.city || current.postalCode !== clean.postalCode || current.reference !== clean.reference)) {
      return failure('VALIDATION_ERROR', 'Tiene un envío o una reserva en curso: registra otra dirección.');
    }
    const id = current?.id ?? `address-${this.sequence++}`;
    // La primera dirección siempre es la principal
    const isPrimary = clean.isPrimary || current?.isPrimary === true || this.addresses.length === 0;
    const next: BuyerAddress = { ...clean, id, isPrimary, inProgress: current?.inProgress ?? false, used: current?.used ?? false };
    const others = this.addresses.map((item) => (isPrimary ? { ...item, isPrimary: false } : item));
    this.addresses = current ? others.map((item) => (item.id === id ? next : item)) : [...others, next];
    return { ok: true, data: this.addresses };
  }

  async setPrimary(addressId: string): Promise<BuyerResult<readonly BuyerAddress[]>> {
    if (!this.addresses.some((item) => item.id === addressId)) return failure('NOT_FOUND', 'No encontramos esa dirección.');
    this.addresses = this.addresses.map((item) => ({ ...item, isPrimary: item.id === addressId }));
    return { ok: true, data: this.addresses };
  }

  async removeAddress(addressId: string): Promise<BuyerResult<readonly BuyerAddress[]>> {
    const current = this.addresses.find((item) => item.id === addressId);
    if (!current) return failure('NOT_FOUND', 'No encontramos esa dirección.');
    if (current.used) return failure('VALIDATION_ERROR', 'Ya se usó en un envío o reserva y no se puede eliminar.');
    if (current.isPrimary) return failure('VALIDATION_ERROR', 'Elige otra dirección principal antes de eliminar esta.');
    this.addresses = this.addresses.filter((item) => item.id !== addressId);
    return { ok: true, data: this.addresses };
  }

  async markInUse(addressId: string): Promise<BuyerResult<readonly BuyerAddress[]>> {
    if (!this.addresses.some((item) => item.id === addressId)) return failure('NOT_FOUND', 'No encontramos esa dirección.');
    this.addresses = this.addresses.map((item) => (item.id === addressId ? { ...item, used: true, inProgress: true } : item));
    return { ok: true, data: this.addresses };
  }

  async requestReturn(itemIds: readonly string[]): Promise<BuyerResult<BuyerReturnOrder>> {
    if (itemIds.length === 0) return failure('VALIDATION_ERROR', 'Elige qué quieres devolver.');
    if (this.now() > returnDeadline(this.order.deliveredAtIso)) return failure('VALIDATION_ERROR', 'El plazo para devolver este pedido ya venció.');
    const chosen = this.order.items.filter((item) => itemIds.includes(item.id));
    if (chosen.length !== itemIds.length) return failure('NOT_FOUND', 'No encontramos ese producto en el pedido.');
    if (chosen.some((item) => item.personalized)) return failure('VALIDATION_ERROR', 'Los productos personalizados no se devuelven.');
    if (chosen.some((item) => item.returnStatus)) return failure('VALIDATION_ERROR', 'Ese producto ya tiene una devolución.');
    this.order = { ...this.order, items: this.order.items.map((item) => (itemIds.includes(item.id) ? { ...item, returnStatus: 'Solicitada' } : item)) };
    return { ok: true, data: this.order };
  }

  async registerReturnGuide(carrier: string, guide: string): Promise<BuyerResult<BuyerReturnOrder>> {
    if (!carrier.trim() || guide.trim().length < 4) return failure('VALIDATION_ERROR', 'Escribe la transportadora y el número de guía.');
    if (!this.order.items.some((item) => item.returnStatus === 'Solicitada')) return failure('VALIDATION_ERROR', 'No hay una devolución esperando guía.');
    this.order = { ...this.order, items: this.order.items.map((item) => (item.returnStatus === 'Solicitada' ? { ...item, returnStatus: 'Enviada', guide: guide.trim() } : item)) };
    return { ok: true, data: this.order };
  }
}
