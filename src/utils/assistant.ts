import type { BotChannelType } from '../types/bot';

export const ASSISTANT_QUESTIONS: Record<BotChannelType, readonly string[]> = {
  Soporte: ['¿Cómo devuelvo un producto?', '¿Dónde veo mi pedido?', 'Olvidé mi contraseña'],
  Ventas: ['¿Cómo compro?', '¿Cómo funciona la reserva?', '¿Cuánto cuesta el envío?'],
};

/** Respuestas fijas basadas en las reglas que la app ya aplica. */
const ANSWERS: readonly { readonly words: readonly string[]; readonly text: string }[] = [
  { words: ['devol', 'devuel', 'reembols'], text: 'Entra a Pedidos, abre uno entregado y toca "Devolver un producto". Tienes 15 días desde que lo recibes; los personalizados no se devuelven.' },
  { words: ['reserv', 'abono'], text: 'En la ficha toca "Reservar". Abonas el 20 % y la tienda guarda la unidad 7 días; el resto lo pagas antes del envío.' },
  { words: ['envio', 'flete'], text: 'Se cobra un solo envío por tienda: el más alto de los productos que no tengan envío gratis.' },
  { words: ['contrasena', 'clave'], text: 'En la pantalla de entrada toca "Olvidé mi contraseña" y sigue el enlace que llega a tu correo.' },
  { words: ['pedido', 'guia', 'rastre'], text: 'En Pedidos ves el estado de cada compra. Cuando sale, aparece el seguimiento.' },
  { words: ['compr', 'pago', 'pagar'], text: 'Añade productos al carrito, elige la dirección y paga en línea. No hay pago contra entrega.' },
];

export function assistantAnswer(question: string): string | null {
  const clean = question.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-CO');
  return ANSWERS.find((entry) => entry.words.some((word) => clean.includes(word)))?.text ?? null;
}
