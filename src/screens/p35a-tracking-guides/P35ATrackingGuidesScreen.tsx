import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PageHeading } from '../../components/ui/FormParts';
import { CompanyOrderStatusBadge } from '../../components/company/CompanyOrderCard';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { CompanyOrderSummary, CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';

function methodLabel(order: CompanyOrderSummary): string {
  if (order.dispatch?.method === 'own') return `Repartidor · ${order.dispatch.driverLabel ?? 'sin asignar'}`;
  if (order.dispatch?.method === 'external') return `${order.dispatch.externalName} · ${order.dispatch.externalReference}`;
  if (order.dispatch?.method === 'hub') return `Centro de acopio · ${order.dispatch.hubName}`;
  return order.dispatch?.carrier ? `Transportadora · ${order.dispatch.carrier}` : 'Sin datos de envío';
}

export interface P35ATrackingGuidesScreenProps {
  readonly uiState: UiAsyncState;
  readonly orders: readonly CompanyOrderSummary[];
  readonly onSaveGuide: (orderId: string, guide: string) => Promise<CompanyResult<CompanyOrderSummary>>;
  readonly onRetry: () => void;
}

export function P35ATrackingGuidesScreen({ uiState, orders, onSaveGuide, onRetry }: P35ATrackingGuidesScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [editing, setEditing] = useState<CompanyOrderSummary | null>(null);
  const [open, setOpen] = useState(false);
  const [guide, setGuide] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (uiState === 'loading') {
    return <View testID="p35a-loading" style={styles.content}><Skeleton height={112} /><Skeleton height={112} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p35a-error" title="No pudimos cargar las guías" message="Intenta cargarlas otra vez." onRetry={onRetry} />;
  }
  const shipped = orders.filter((order) => order.status === 'Enviado');
  if (uiState === 'empty' || shipped.length === 0) {
    return <EmptyState testID="p35a-empty" title="No hay pedidos en camino" description="Cuando despaches un pedido, su guía aparecerá aquí." icon="package" actionLabel="Actualizar" onAction={onRetry} />;
  }

  const save = async (): Promise<void> => {
    if (!editing) return;
    const result = await onSaveGuide(editing.id, guide);
    if (result.ok) setOpen(false);
    else setError(result.error.message);
  };

  return (
    <View testID="p35a-content" style={styles.content}>
      {uiState === 'offline' ? <OfflineBanner testID="p35a-offline" message="Sin conexión. Mostrando las guías guardadas." onRetry={onRetry} /> : null}
      <PageHeading title="Seguimiento y guías" subtitle={shipped.length === 1 ? '1 pedido en camino.' : `${shipped.length} pedidos en camino.`} />

      {shipped.map((order) => (
        <SurfaceCard key={order.id} borderRadius={RADII.card} contentStyle={styles.card}>
          <View style={styles.line}>
            <Text style={[typography.bodyDense, styles.bold, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]}>{order.orderCode}</Text>
            <CompanyOrderStatusBadge status={order.status} />
          </View>
          <Text numberOfLines={1} style={[typography.micro, { color: colors.textPrimary }]}>{order.productName}</Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>{methodLabel(order)}</Text>
          {order.dispatch && order.dispatch.method !== 'carrier' ? null : (
            <View style={styles.line}>
              <Text testID={`p35a-guide-${order.orderCode}`} style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]}>
                {order.dispatch?.guide ? `Guía ${order.dispatch.guide}` : 'Sin guía'}
              </Text>
              <Button
                testID={`p35a-edit-${order.orderCode}`}
                variant="ghost"
                label={order.dispatch?.guide ? 'Cambiar guía' : 'Agregar guía'}
                accessibilityLabel={`${order.dispatch?.guide ? 'Cambiar' : 'Agregar'} guía de ${order.orderCode}`}
                disabled={uiState === 'offline'}
                onPress={() => { setEditing(order); setGuide(order.dispatch?.guide ?? ''); setError(null); setOpen(true); }}
              />
            </View>
          )}
        </SurfaceCard>
      ))}

      <Text style={[typography.micro, styles.note, { color: colors.textSecondary }]}>El comprador ve la guía en el seguimiento de su pedido.</Text>

      <AccessibleModal testID="p35a-sheet" visible={open} placement="sheet" title={`Guía de ${editing?.orderCode ?? ''}`} onClose={() => setOpen(false)}>
        <GlassTextField testID="p35a-input" label="Número de guía" value={guide} onChangeText={(text) => { setGuide(text); setError(null); }} error={error} errorTestID="p35a-input-error" />
        <Button testID="p35a-save" fullWidth label="Guardar guía" onPress={() => { void save(); }} />
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  card: { padding: 12, gap: 6 },
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  semibold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
  note: { textAlign: 'center' },
});
