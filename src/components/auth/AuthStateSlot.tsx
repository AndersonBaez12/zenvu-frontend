import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import type { UiAsyncState, UiErrorInfo } from '../../types/ui';
import { Button } from '../ui/Button';
import { EmptyState, ErrorState } from '../ui/States';
import {
  AuthSkeleton,
  type AuthSkeletonLayoutMode,
  type AuthSkeletonVariant,
} from './AuthSkeleton';

export interface AuthEmptyStateConfig {
  readonly title: string;
  readonly description: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
}

export interface AuthStateSlotProps {
  readonly uiState: UiAsyncState;
  readonly skeletonVariant: AuthSkeletonVariant;
  readonly mobileLayout?: AuthSkeletonLayoutMode;
  readonly emptyState?: AuthEmptyStateConfig;
  readonly errorInfo?: UiErrorInfo;
  readonly backLabel: string;
  readonly onBack: () => void;
  readonly onRetry?: () => void;
  readonly secondaryErrorLabel?: string;
  readonly onSecondaryErrorAction?: () => void;
  readonly testID: string;
}

interface CounterMessageProps {
  readonly testID: string;
  readonly title: string;
  readonly message: string;
  readonly actionLabel: string;
  readonly onAction: () => void;
  readonly actionTestID?: string;
  readonly secondaryLabel?: string;
  readonly onSecondaryAction?: () => void;
  readonly isAlert?: boolean;
}

/** Vacío y error móviles: mensaje y acción directamente en el mostrador, sin tarjeta anidada */
function CounterMessage({
  testID,
  title,
  message,
  actionLabel,
  onAction,
  actionTestID,
  secondaryLabel,
  onSecondaryAction,
  isAlert = false,
}: CounterMessageProps): React.JSX.Element {
  const { colors, typography } = useTheme();

  return (
    <View
      testID={testID}
      role={isAlert && Platform.OS === 'web' ? 'alert' : undefined}
      accessibilityLiveRegion={isAlert ? 'assertive' : 'polite'}
      style={styles.counter}
    >
      <Text
        role={Platform.OS === 'web' ? 'heading' : undefined}
        aria-level={Platform.OS === 'web' ? 2 : undefined}
        accessibilityRole="header"
        style={[typography.pageTitle, { color: colors.textPrimary }]}
      >
        {title}
      </Text>
      <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
        {message}
      </Text>
      <View style={styles.counterActions}>
        <Button
          testID={actionTestID}
          fullWidth
          variant="primary"
          label={actionLabel}
          onPress={onAction}
          style={styles.counterCta}
        />
        {secondaryLabel && onSecondaryAction ? (
          <Button
            fullWidth
            variant="secondary"
            label={secondaryLabel}
            onPress={onSecondaryAction}
          />
        ) : null}
      </View>
    </View>
  );
}

/** Resuelve los estados `loading`, `empty` y `error` de `AuthSplitShell` */
export function AuthStateSlot({
  uiState,
  skeletonVariant,
  mobileLayout = 'anchored-sheet',
  emptyState,
  errorInfo,
  backLabel,
  onBack,
  onRetry,
  secondaryErrorLabel,
  onSecondaryErrorAction,
  testID,
}: AuthStateSlotProps): React.JSX.Element | null {
  const { isMobileLayout } = useResponsive();

  if (isMobileLayout && uiState === 'empty') {
    return (
      <CounterMessage
        testID={`${testID}-empty`}
        title={emptyState?.title ?? 'No pudimos abrir esta pantalla'}
        message={
          emptyState?.description ??
          'Intenta de nuevo en un momento o vuelve al catálogo.'
        }
        actionLabel={emptyState?.actionLabel ?? backLabel}
        onAction={emptyState?.onAction ?? onBack}
      />
    );
  }
  if (isMobileLayout && uiState === 'error') {
    return (
      <CounterMessage
        isAlert
        testID={`${testID}-error`}
        actionTestID={`${testID}-error-retry`}
        title={errorInfo?.title ?? 'No pudimos cargar esta pantalla'}
        message={errorInfo?.message ?? 'Revisa tu conexión e intenta otra vez.'}
        actionLabel={errorInfo?.retryLabel ?? 'Reintentar'}
        onAction={onRetry ?? onBack}
        secondaryLabel={secondaryErrorLabel}
        onSecondaryAction={onSecondaryErrorAction}
      />
    );
  }
  if (uiState === 'loading') {
    return (
      <AuthSkeleton
        variant={skeletonVariant}
        mobileLayout={mobileLayout}
        testID={`${testID}-skeleton`}
      />
    );
  }
  if (uiState === 'empty') {
    return (
      <EmptyState
        testID={`${testID}-empty`}
        icon="shield"
        title={emptyState?.title ?? 'No pudimos abrir esta pantalla'}
        description={
          emptyState?.description ??
          'Intenta de nuevo en un momento o vuelve al catálogo.'
        }
        actionLabel={emptyState?.actionLabel ?? backLabel}
        onAction={emptyState?.onAction ?? onBack}
      />
    );
  }
  if (uiState === 'error') {
    return (
      <ErrorState
        testID={`${testID}-error`}
        title={errorInfo?.title ?? 'No pudimos cargar esta pantalla'}
        message={
          errorInfo?.message ??
          'Revisa tu conexión e intenta otra vez.'
        }
        retryLabel={errorInfo?.retryLabel ?? 'Reintentar'}
        onRetry={onRetry ?? onBack}
        secondaryLabel={secondaryErrorLabel}
        onSecondaryAction={onSecondaryErrorAction}
      />
    );
  }
  return null;
}

const styles = StyleSheet.create({
  counter: { width: '100%', gap: 10 },
  counterActions: { width: '100%', gap: 8, marginTop: 8 },
  counterCta: { minHeight: 54 },
});
