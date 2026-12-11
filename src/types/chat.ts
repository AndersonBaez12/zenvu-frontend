export interface ChatMessage {
  readonly id: string;
  readonly author: string;
  readonly text: string;
  readonly mine: boolean;
}

/** Chat compartido de una publicación (RF-83). */
export interface SharedChat {
  readonly productId: string;
  readonly link: string;
  readonly linkEnabled: boolean;
  readonly messages: readonly ChatMessage[];
}
