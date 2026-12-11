import type { ChatMessage, SharedChat } from '../types/chat';

export const MESSAGE_MAX = 500;

export function createSharedChat(productId: string, sequence: number): SharedChat {
  return { productId, link: `https://zenvu.co/c/${productId.replace('prod-', '')}-${sequence}`, linkEnabled: true, messages: [] };
}

/** Un enlace apagado no deja escribir, pero el historial se conserva (BR-53). */
export function addChatMessage(chat: SharedChat, text: string): SharedChat | string {
  const clean = text.trim();
  if (!chat.linkEnabled) return 'El enlace está apagado. Enciéndelo para seguir conversando.';
  if (!clean) return 'Escribe un mensaje.';
  if (clean.length > MESSAGE_MAX) return `Usa máximo ${MESSAGE_MAX} caracteres.`;
  const message: ChatMessage = { id: `message-${chat.messages.length + 1}`, author: 'Tú', text: clean, mine: true };
  return { ...chat, messages: [...chat.messages, message] };
}
