import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { CompanyOrderCard } from '../../components/company/CompanyOrderCard';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { CompanyOrderSummary, CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { needsStatusConfirmation, nextOrderStatuses, type CompanyOrderStatus } from '../../utils/companyOrderStatus';
import { formatBogotaDate } from '../../utils/formatters';

const OPTIONS: readonly { readonly id: CompanyOrderStatus; readonly detail: string }[] = [
  { id: 'En preparación', detail: 'Ya lo estás alistando.' },
  { id: 'Enviado', detail: 'Salió de tu tienda.' },
  { id: 'Entregado', detail: 'El cliente ya lo recibió.' },
];

export interface P32AOrderStatusScreenProps {
  readonly uiState: UiAsyncState;
  readonly order: CompanyOrderSummary | null;
  readonly onSaveStatus: (orderId: string, status: CompanyOrderStatus) => Promise<CompanyResult<CompanyOrderSummary>>;
  readonly onBack: () => void;
  readonly onRetry: () => void;
  /** Dentro del panel lateral de la tabla: sin título propio. */
  readonly embedded?: boolean;
  /** Marcar como enviado pide primero cómo se entrega. */
  readonly onDispatch?: (orderId: string) => void;
}

export function P32AOrderStatusScreen({ uiState, order, onSaveStatus, onBack, onRetry, embedded = false, onDispatch }: P32AOrderStatusScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [choice, setChoice] = useState<CompanyOrderStatus | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [target, setTarget] = useState<CompanyOrderStatus | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [focused, setFocused] = useState<CompanyOrderStatus | null>(null);

  if (uiState === 'loading') {
    return (
      <View testID="p32a-loading" style={styles.content}>
        <Skeleton height={102} />
        <Skeleton height={196} />
      </View>
    );
  }
  if (uiState === 'error') {
    return <ErrorState testID="p32a-error" title="No pudimos cargar el pedido" message="Intenta abrirlo otra vez." onRetry={onRetry} />;
  }
  if (uiState === 'empty' || !order) {
    return <EmptyState testID="p32a-empty" title="No encontramos ese pedido" description="Vuelve a la lista y elige otro." icon="package" actionLabel="Ver pedidos" onAction={onBack} />;
  }

  const allowed = nextOrderStatuses(order.status);
  const selected = choice && allowed.includes(choice) ? choice : allowed[0] ?? null;
  const offline = uiState === 'offline';

  const save = async (status: CompanyOrderStatus): Promise<void> => {
    setConfirming(false);
    setSaving(true);
    const result = await onSaveStatus(order.id, status);
    setSaving(false);
    setChoice(null);
    setMessage(result.ok ? `Guardado: ${status.toLowerCase()}.` : result.error.message);
  };

  const history = [
    { label: 'Pedido recibido', atIso: order.createdAtIso },
    { label: 'Pago confirmado', atIso: order.createdAtIso },
    ...(order.history ?? []),
  ];

  return (
    <View testID="p32a-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p32a-offline" message="Sin conexión. Podrás cambiar el estado cuando vuelva." onRetry={onRetry} /> : null}

      {embedded ? null : (
        <View style={styles.intro}>
          <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 1 : undefined} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
            Estado del pedido
          </Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            {allowed.length > 0 ? 'Elige en qué va y guarda el cambio.' : 'Este pedido ya se entregó.'}
          </Text>
        </View>
      )}

      <CompanyOrderCard testID="p32a-order" order={order} />

      <SurfaceCard borderRadius={RADII.card} contentStyle={styles.list}>
        <View role={Platform.OS === 'web' ? 'radiogroup' : undefined} accessibilityLabel="Nuevo estado del pedido">
          {OPTIONS.map((option, index) => {
            const checked = option.id === (selected ?? order.status);
            const disabled = !allowed.includes(option.id);
            return (
              <Pressable
                key={option.id}
                testID={`p32a-option-${option.id}`}
                {...(Platform.OS === 'web' ? ({ role: 'radio', 'aria-checked': checked, 'aria-disabled': disabled } as object) : { accessibilityRole: 'radio' as const })}
                accessibilityState={{ checked, disabled }}
                disabled={disabled}
                onPress={() => { setChoice(option.id); setMessage(null); }}
                onFocus={() => setFocused(option.id)}
                onBlur={() => setFocused(null)}
                style={[
                  styles.option,
                  index < OPTIONS.length - 1 ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider } : null,
                  { opacity: disabled && !checked ? 0.5 : 1 },
                  getWebFocusRingStyle(focused === option.id, colors.focusRing, { disabled }),
                ]}
              >
                <View style={[styles.radio, { borderColor: checked ? colors.accentIcon : colors.textSecondary }, checked ? styles.radioChecked : null]} />
                <View style={styles.optionCopy}>
                  <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{option.id}</Text>
                  <Text style={[typography.micro, { color: colors.textSecondary }]}>{option.detail}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </SurfaceCard>

      <Button
        testID="p32a-save"
        fullWidth
        label={saving ? 'Guardando…' : selected === 'Enviado' && onDispatch ? 'Continuar al despacho' : 'Guardar estado'}
        disabled={!selected || offline || saving}
        onPress={() => {
          if (!selected) return;
          if (selected === 'Enviado' && onDispatch) { onDispatch(order.id); return; }
          if (needsStatusConfirmation(selected)) { setTarget(selected); setConfirming(true); }
          else void save(selected);
        }}
        style={styles.cta}
      />
      <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>
        {message ?? 'El cliente verá el cambio en su seguimiento.'}
      </Text>

      <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 2 : undefined} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
        Historial
      </Text>
      <SurfaceCard borderRadius={RADII.card} contentStyle={styles.list}>
        {history.map((entry, index) => (
          <View key={entry.label} style={[styles.historyRow, index < history.length - 1 ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider } : null]}>
            <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>{entry.label}</Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>{formatBogotaDate(new Date(entry.atIso))}</Text>
          </View>
        ))}
      </SurfaceCard>

      <AccessibleModal
        testID="p32a-confirm"
        visible={confirming}
        placement="sheet"
        title={`¿Marcar como ${target?.toLowerCase() ?? ''}?`}
        onClose={() => setConfirming(false)}
      >
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
          {order.orderCode} pasará a {target} y no podrás devolverlo al estado anterior.
        </Text>
        <Button testID="p32a-confirm-yes" fullWidth label={`Sí, marcar como ${target?.toLowerCase() ?? ''}`} onPress={() => { if (target) void save(target); }} />
        <Button testID="p32a-confirm-no" fullWidth variant="secondary" label="Cancelar" onPress={() => setConfirming(false)} />
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  intro: { gap: 4 },
  list: { paddingHorizontal: 16, paddingVertical: 4 },
  option: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  optionCopy: { flex: 1, minWidth: 0, gap: 2 },
  radio: { width: 20, height: 20, borderRadius: RADII.pill, borderWidth: 2 },
  radioChecked: { borderWidth: 6 },
  semibold: { fontWeight: '600' },
  cta: { minHeight: 50 },
  note: { textAlign: 'center' },
  historyRow: { minHeight: 44, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
});
