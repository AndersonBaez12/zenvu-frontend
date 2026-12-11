import type { SharedChat } from '../types/chat';

export const MOCK_SHARED_CHATS: readonly SharedChat[] = [
  {
    productId: 'prod-audifonos-pro-x',
    link: 'https://zenvu.co/c/audifonos-pro-x-1',
    linkEnabled: true,
    messages: [
      { id: 'message-1', author: 'Tú', text: '¿Te gustan estos para tu cumpleaños?', mine: true },
      { id: 'message-2', author: 'Camila', text: 'Sí, en negro. ¿Cuánto duran sin cargar?', mine: false },
    ],
  },
];
