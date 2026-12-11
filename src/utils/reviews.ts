import type { ProductReview } from '../types/review';

export const REVIEW_MAX = 500;

export function stars(rating: number): string {
  const full = Math.min(5, Math.max(0, Math.round(rating)));
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

/** Una reseña por producto de cada pedido entregado (BR-54). Devuelve el error o null. */
export function checkReview(reviews: readonly ProductReview[], order: { readonly id: string; readonly status: string; readonly items: readonly { readonly productId: string }[] }, productId: string, rating: number, comment: string): string | null {
  if (order.status !== 'delivered' || !order.items.some((item) => item.productId === productId)) return 'Solo puedes calificar productos que ya recibiste.';
  if (reviews.some((review) => review.orderId === order.id && review.productId === productId)) return 'Ya calificaste este producto.';
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return 'Elige de 1 a 5 estrellas.';
  if (comment.trim().length > REVIEW_MAX) return `Usa máximo ${REVIEW_MAX} caracteres.`;
  return null;
}

/** El promedio del catálogo más las reseñas nuevas de esta sesión. */
export function ratingSummary(rating: number, count: number, reviews: readonly ProductReview[]): { readonly rating: number; readonly count: number } {
  const added = reviews.filter((review) => review.orderId);
  const total = count + added.length;
  return { count: total, rating: total === 0 ? 0 : (rating * count + added.reduce((sum, review) => sum + review.rating, 0)) / total };
}
