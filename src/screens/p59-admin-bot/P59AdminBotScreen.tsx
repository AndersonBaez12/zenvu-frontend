import React from 'react';
import { BotSettingsForm } from '../../components/ui/BotSettingsForm';
import type { AdminResult } from '../../types/admin';
import type { BotSettings } from '../../types/bot';
import type { UiAsyncState } from '../../types/ui';

export interface P59AdminBotScreenProps {
  readonly uiState: UiAsyncState;
  readonly settings: BotSettings;
  readonly onSave: (settings: BotSettings) => AdminResult<BotSettings>;
  readonly onRetry: () => void;
}

export function P59AdminBotScreen({ uiState, settings, onSave, onRetry }: P59AdminBotScreenProps): React.JSX.Element {
  return <BotSettingsForm testID="p59" uiState={uiState} withGeneral={false} subtitle="El bot general de ZENVU, para toda la plataforma." settings={settings} onSave={(next) => { const result = onSave(next); return result.ok ? null : result.error.message; }} onRetry={onRetry} />;
}
