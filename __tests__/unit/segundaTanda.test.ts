import { MockCompanyService } from '../../src/services/companyService';
import { MOCK_COMPANY_SESSION } from '../../src/data/companyMock';
import { assistantAnswer } from '../../src/utils/assistant';
import { validateBotSettings } from '../../src/utils/botSettings';
import { checkReview, ratingSummary } from '../../src/utils/reviews';
import { addChatMessage, createSharedChat } from '../../src/utils/sharedChat';

const tenant = MOCK_COMPANY_SESSION.tenantId;
const draft = { name: 'Sede Norte', city: 'Bogotá', address: 'Cll 140 # 7-10', phone: '601 555 0101' };

describe('sucursales y avisos de la tienda', () => {
  it('registra, cierra y elimina sucursales de la propia empresa', async () => {
    const service = new MockCompanyService(MOCK_COMPANY_SESSION);
    const created = await service.saveBranch(tenant, draft);
    if (!created.ok) throw new Error(created.error.message);
    expect((await service.setBranchOpen(tenant, created.data.id, false)).ok).toBe(true);
    expect((await service.removeBranch(tenant, created.data.id)).ok).toBe(true);
    expect((await service.saveBranch('otra-empresa', draft)).ok).toBe(false);
    expect((await service.saveBranch(tenant, { ...draft, phone: 'x' })).ok).toBe(false);
  });

  it('marca los avisos como leídos', async () => {
    const result = await new MockCompanyService(MOCK_COMPANY_SESSION).markNotificationsRead(tenant);
    expect(result.ok && result.data.every((item) => item.isRead)).toBe(true);
  });
});

describe('reseñas', () => {
  const order = { id: 'order-1', status: 'delivered', items: [{ productId: 'p' }] };
  it('solo deja calificar una vez algo entregado', () => {
    expect(checkReview([], order, 'p', 5, '')).toBeNull();
    expect(checkReview([], { ...order, status: 'preparing' }, 'p', 5, '')).not.toBeNull();
    expect(checkReview([], order, 'p', 0, '')).not.toBeNull();
    const done = [{ id: 'r', productId: 'p', orderId: 'order-1', author: 'Tú', rating: 5, comment: '', createdAtIso: '2026-12-10T10:00:00-05:00' }];
    expect(checkReview(done, order, 'p', 4, '')).not.toBeNull();
    expect(ratingSummary(4, 1, done)).toEqual({ rating: 4.5, count: 2 });
  });
});

describe('asistente y chat compartido', () => {
  it('responde lo conocido y no inventa lo demás', () => {
    expect(assistantAnswer('¿Cómo devuelvo algo?')).toContain('15 días');
    expect(assistantAnswer('¿Venden carros?')).toBeNull();
  });

  it('con el enlace apagado conserva el historial y no deja escribir', () => {
    const sent = addChatMessage(createSharedChat('prod-x', 1), 'Hola');
    if (typeof sent === 'string') throw new Error(sent);
    expect(typeof addChatMessage({ ...sent, linkEnabled: false }, 'Otra')).toBe('string');
    expect(sent.messages).toHaveLength(1);
  });

  it('no acepta dos canales del mismo tipo', () => {
    const channel = { type: 'Soporte' as const, enabled: false, rules: '' };
    expect(validateBotSettings({ enabled: true, instructions: '', channels: [channel, channel] })).not.toBeNull();
  });
});
