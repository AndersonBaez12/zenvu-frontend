/** Resena: lo que un comprador opina de algo que recibió (RF-85 y RF-86). */
export interface ProductReview {
  readonly id: string;
  readonly productId: string;
  readonly author: string;
  readonly rating: number;
  readonly comment: string;
  readonly createdAtIso: string;
  /** Pedido calificado; solo en las reseñas hechas en esta sesión. */
  readonly orderId?: string;
}
