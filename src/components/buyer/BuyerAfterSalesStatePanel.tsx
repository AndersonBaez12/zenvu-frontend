import React from 'react';
import { BuyerSkeleton } from './BuyerSkeleton';
import { EmptyState, ErrorState, OfflineBanner } from '../ui/States';
import type { UiAsyncState, UiErrorInfo } from '../../types/ui';

export interface BuyerAfterSalesStatePanelProps {
  readonly state: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly emptyTitle: string;
  readonly emptyDescription: string;
  readonly onRetry: () => void;
  readonly testID: string;
}

export function BuyerAfterSalesStatePanel({ state, errorInfo, emptyTitle, emptyDescription, onRetry, testID }: BuyerAfterSalesStatePanelProps): React.JSX.Element | null {
  if (state === 'ideal') return null;
  if (state === 'loading') return <BuyerSkeleton variant="orders" testID={`${testID}-loading`} />;
  if (state === 'empty') return <EmptyState testID={`${testID}-empty`} title={emptyTitle} description={emptyDescription} />;
  if (state === 'error') return <ErrorState testID={`${testID}-error`} title={errorInfo?.title ?? 'No pudimos cargar esta información'} message={errorInfo?.message ?? 'Inténtalo de nuevo en unos instantes.'} onRetry={onRetry} />;
  return <OfflineBanner testID={`${testID}-offline`} message="Sin conexión. Mostramos la información disponible en esta sesión." onRetry={onRetry} />;
}
