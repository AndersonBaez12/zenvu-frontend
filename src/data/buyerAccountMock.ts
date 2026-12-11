import type { BuyerAddress, BuyerReturnOrder } from '../types/buyer';

export const BUYER_DEMO_NOW = new Date('2026-12-10T12:00:00-05:00');

export const MOCK_BUYER_ADDRESSES: readonly BuyerAddress[] = [
  { id: 'address-1', name: 'Casa', line: 'Calle 19 # 9-35, apto 402', city: 'Tunja', department: 'Boyacá', postalCode: '150001', reference: '', isPrimary: true, inProgress: false, used: true },
  { id: 'address-2', name: 'Oficina', line: 'Carrera 10 # 22-14, piso 3', city: 'Tunja', department: 'Boyacá', postalCode: '', reference: '', isPrimary: false, inProgress: true, used: true },
  { id: 'address-3', name: 'Donde mis papás', line: 'Calle 8 # 4-21', city: 'Duitama', department: 'Boyacá', postalCode: '', reference: '', isPrimary: false, inProgress: false, used: false },
];

export const MOCK_BUYER_RETURN_ORDER: BuyerReturnOrder = {
  orderCode: 'ORD-0082',
  deliveredAtIso: '2026-11-28T15:00:00-05:00',
  items: [
    { id: 'return-item-1', name: 'Cargador GaN 65 W', amountCop: 189_900, personalized: false, returnStatus: null, guide: null },
    { id: 'return-item-2', name: 'Cable USB-C trenzado', amountCop: 39_900, personalized: false, returnStatus: null, guide: null },
    { id: 'return-item-3', name: 'Funda grabada con tu nombre', amountCop: 59_900, personalized: true, returnStatus: null, guide: null },
  ],
};
