import React from 'react';
import { PersonalDataForm } from '../../components/ui/PersonalDataForm';
import type { PersonalData } from '../../types/account';
import type { CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';

export interface P39CompanyAccountScreenProps {
  readonly uiState: UiAsyncState;
  readonly data: PersonalData;
  readonly onSave: (draft: PersonalData) => Promise<CompanyResult<PersonalData>>;
  readonly onRetry: () => void;
}

export function P39CompanyAccountScreen({ uiState, data, onSave, onRetry }: P39CompanyAccountScreenProps): React.JSX.Element {
  return (
    <PersonalDataForm
      testID="p39"
      uiState={uiState}
      subtitle="Son de tu cuenta, no los ven los compradores."
      data={data}
      onSave={async (draft) => { const result = await onSave(draft); return result.ok ? null : result.error.message; }}
      onRetry={onRetry}
    />
  );
}
