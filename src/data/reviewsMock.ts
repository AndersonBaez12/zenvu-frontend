import type { ProductReview } from '../types/review';

const review = (id: string, productId: string, author: string, rating: number, comment: string, createdAtIso: string): ProductReview => ({ id, productId, author, rating, comment, createdAtIso });

export const MOCK_PRODUCT_REVIEWS: readonly ProductReview[] = [
  review('review-1', 'prod-laptop-z15', 'Julián M.', 5, 'Corre todo lo que le puse. El ventilador se oye cuando juego.', '2026-11-30T12:00:00-05:00'),
  review('review-2', 'prod-laptop-z15', 'Sara P.', 4, 'Muy rápida. La batería me dura menos de lo que esperaba.', '2026-11-18T12:00:00-05:00'),
  review('review-3', 'prod-audifonos-pro-x', 'Andrea C.', 5, 'Cómodos para toda la jornada y el sonido es limpio.', '2026-12-02T12:00:00-05:00'),
  review('review-4', 'prod-cargador-gan', 'Mateo R.', 4, 'Pequeño y carga el portátil. Se calienta un poco.', '2026-11-25T12:00:00-05:00'),
  review('review-5', 'prod-sneakers-blancos', 'Laura G.', 5, 'La talla es la que dice. Llegaron limpios y bien empacados.', '2026-11-08T12:00:00-05:00'),
];
