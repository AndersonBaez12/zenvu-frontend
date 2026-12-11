import type { BotSettings } from '../types/bot';

export const BOT_TEXT_MAX = 500;

export function validateBotSettings(settings: BotSettings): string | null {
  if (settings.channels.length !== new Set(settings.channels.map((channel) => channel.type)).size) return 'Solo puede haber un canal de cada tipo.';
  if (settings.instructions.length > BOT_TEXT_MAX || settings.channels.some((channel) => channel.rules.length > BOT_TEXT_MAX)) return `Usa máximo ${BOT_TEXT_MAX} caracteres en cada texto.`;
  if (settings.channels.some((channel) => channel.enabled && !channel.rules.trim())) return 'Un canal activo necesita sus respuestas.';
  return null;
}
