import React from 'react';
import { PersonalDataForm } from '../../components/ui/PersonalDataForm';
import type { PersonalData } from '../../types/account';
import type { AdminResult } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';

export interface P57AdminAccountScreenProps {
  readonly uiState: UiAsyncState;
  readonly data: PersonalData;
  readonly onSave: (draft: PersonalData) => AdminResult<PersonalData>;
  readonly onRetry: () => void;
}

export function P57AdminAccountScreen({ uiState, data, onSave, onRetry }: P57AdminAccountScreenProps): React.JSX.Element {
  return (
    <PersonalDataForm
      testID="p57"
      uiState={uiState}
      subtitle="Cuenta de administrador."
      data={data}
      onSave={(draft) => { const result = onSave(draft); return result.ok ? null : result.error.message; }}
      onRetry={onRetry}
    />
  );
}
