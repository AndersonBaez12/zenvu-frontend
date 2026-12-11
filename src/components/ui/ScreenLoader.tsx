import React, { Component, Suspense } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Button } from './Button';

function LoadFailed({ onRetry }: { readonly onRetry: () => void }): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <View accessibilityRole="alert" style={[styles.fill, styles.center, { backgroundColor: colors.bgCanvas }]}>
      <Text style={[typography.body, styles.message, { color: colors.textPrimary }]}>
        No pudimos cargar esta pantalla. Revisa tu conexión e inténtalo otra vez.
      </Text>
      <Button label="Reintentar" onPress={onRetry} />
    </View>
  );
}

function Loading(): React.JSX.Element {
  const { colors } = useTheme();
  return <View accessibilityLabel="Cargando" style={[styles.fill, { backgroundColor: colors.bgCanvas }]} />;
}

class LoadBoundary extends Component<{ readonly children: React.ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  private retry = (): void => {
    // Un `import()` fallido queda en caché: en web hay que recargar para volver a pedirlo
    if (Platform.OS === 'web') window.location.reload();
    else this.setState({ failed: false });
  };

  override render(): React.ReactNode {
    return this.state.failed ? <LoadFailed onRetry={this.retry} /> : this.props.children;
  }
}

/** Envoltura para pantallas que se descargan solo cuando se abren. */
export function ScreenLoader({ children }: { readonly children: React.ReactNode }): React.JSX.Element {
  return (
    <LoadBoundary>
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </LoadBoundary>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, width: '100%' },
  center: { alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  message: { textAlign: 'center', maxWidth: 360 },
});
