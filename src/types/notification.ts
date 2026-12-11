/** Aviso de un usuario (RF-69 a RF-71): lo que pasó y si ya se leyó. */
export interface AppNotification {
  readonly id: string;
  readonly title: string;
  readonly message: string;
  readonly createdAtIso: string;
  readonly isRead: boolean;
}
