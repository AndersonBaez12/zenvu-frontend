export type BotChannelType = 'Soporte' | 'Ventas';

/** CanalAtencionBot: a lo sumo uno por tipo en cada empresa o en la plataforma. */
export interface BotChannel {
  readonly type: BotChannelType;
  readonly enabled: boolean;
  readonly rules: string;
}

export interface BotSettings {
  /** ConfiguracionBot: solo existe para empresas. */
  readonly enabled: boolean;
  readonly instructions: string;
  readonly channels: readonly BotChannel[];
}
