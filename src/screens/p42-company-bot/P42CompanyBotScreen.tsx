import React from 'react';
import { BotSettingsForm } from '../../components/ui/BotSettingsForm';
import type { BotSettings } from '../../types/bot';
import type { CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';

export interface P42CompanyBotScreenProps {
  readonly uiState: UiAsyncState;
  readonly settings: BotSettings;
  readonly onSave: (settings: BotSettings) => Promise<CompanyResult<BotSettings>>;
  readonly onRetry: () => void;
}

export function P42CompanyBotScreen({ uiState, settings, onSave, onRetry }: P42CompanyBotScreenProps): React.JSX.Element {
  return <BotSettingsForm testID="p42" uiState={uiState} withGeneral subtitle="Responde primero; si no puede, pasa a una persona." settings={settings} onSave={async (next) => { const result = await onSave(next); return result.ok ? null : result.error.message; }} onRetry={onRetry} />;
}
