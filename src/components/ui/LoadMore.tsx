import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useUrlNumber } from '../../hooks/useUrlState';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import { Button } from './Button';

/** Lotes del estándar: 24 en móvil, 48 en escritorio. */
export function catalogBatch(isDesktop: boolean): number {
  return isDesktop ? 48 : 24;
}

/** Cuántos lotes se ven; vive en la URL (`?<clave>=2`) para compartir y volver atrás. */
export function useLoadMore(urlKey: string, total: number, batch: number): { readonly shown: number; readonly loadMore: () => void; readonly reset: () => void } {
  const [batches, setBatches] = useUrlNumber(urlKey, 1);
  return {
    shown: Math.min(total, batches * batch),
    loadMore: () => setBatches(batches + 1),
    reset: () => setBatches(1),
  };
}

export interface LoadMoreProps {
  readonly shown: number;
  readonly total: number;
  readonly itemLabel: string;
  readonly onLoadMore: () => void;
  readonly testID: string;
}

export function LoadMore({ shown, total, itemLabel, onLoadMore, testID }: LoadMoreProps): React.JSX.Element | null {
  const { colors, typography } = useTheme();
  if (!total) return null;
  return (
    <View testID={testID} style={styles.wrap}>
      <Text testID={`${testID}-count`} aria-live="polite" style={[typography.micro, { color: colors.textSecondary }]}>
        Mostrando {shown} de {total} {itemLabel}
      </Text>
      {shown < total ? <Button testID={`${testID}-button`} variant="secondary" label="Cargar más" onPress={onLoadMore} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: SPACING[2], paddingVertical: SPACING[2] },
});
