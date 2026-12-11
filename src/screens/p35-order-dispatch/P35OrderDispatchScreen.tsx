import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { PageHeading, PickerField } from '../../components/ui/FormParts';
import { CompanyOrderCard } from '../../components/company/CompanyOrderCard';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { CompanyDispatch, CompanyDispatchMethod, CompanyOrderSummary, CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { nextOrderStatuses } from '../../utils/companyOrderStatus';

const METHODS: readonly { readonly id: CompanyDispatchMethod; readonly label: string; readonly detail: string }[] = [
  { id: 'carrier', label: 'Transportadora', detail: 'Empresa de envíos con número de guía.' },
  { id: 'courier', label: 'Mensajería local', detail: 'Domicilio dentro de tu ciudad.' },
  { id: 'own', label: 'Alguien de tu equipo', detail: 'Lo entrega tu propio personal.' },
];

export interface P35OrderDispatchScreenProps {
  readonly uiState: UiAsyncState;
  readonly order: CompanyOrderSummary | null;
  readonly carriers: readonly string[];
  readonly onDispatch: (orderId: string, dispatch: CompanyDispatch) => Promise<CompanyResult<CompanyOrderSummary>>;
  readonly onDispatched: () => void;
  readonly onViewOrders: () => void;
  readonly onRetry: () => void;
}

export function P35OrderDispatchScreen({ uiState, order, carriers, onDispatch, onDispatched, onViewOrders, onRetry }: P35OrderDispatchScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [method, setMethod] = useState<CompanyDispatchMethod>('carrier');
  const [carrier, setCarrier] = useState(carriers[0] ?? '');
  const [guide, setGuide] = useState('');
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focused, setFocused] = useState<CompanyDispatchMethod | null>(null);

  if (uiState === 'loading') {
    return <View testID="p35-loading" style={styles.content}><Skeleton height={102} /><Skeleton height={260} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p35-error" title="No pudimos abrir el despacho" message="Intenta cargarlo otra vez." onRetry={onRetry} />;
  }
  if (uiState === 'empty' || !order || !nextOrderStatuses(order.status).includes('Enviado')) {
    return <EmptyState testID="p35-empty" title="No hay nada por despachar" description="Este pedido ya salió o no existe." icon="package" actionLabel="Ver pedidos" onAction={onViewOrders} />;
  }

  const offline = uiState === 'offline';

  const confirm = async (): Promise<void> => {
    if (method === 'carrier' && !guide.trim()) {
      setError('Escribe el número de guía.');
      return;
    }
    setSaving(true);
    const result = await onDispatch(order.id, { method, carrier, guide });
    setSaving(false);
    if (result.ok) onDispatched();
    else setError(result.error.message);
  };

  return (
    <View testID="p35-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p35-offline" message="Sin conexión. Podrás confirmar cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Despachar pedido" subtitle="¿Cómo lo vas a entregar?" />
      <CompanyOrderCard testID="p35-order" order={order} />

      <SurfaceCard borderRadius={RADII.card} contentStyle={styles.list}>
        <View role={Platform.OS === 'web' ? 'radiogroup' : undefined} accessibilityLabel="Forma de entrega">
          {METHODS.map((item, index) => {
            const checked = item.id === method;
            return (
              <Pressable
                key={item.id}
                testID={`p35-method-${item.id}`}
                {...(Platform.OS === 'web' ? ({ role: 'radio', 'aria-checked': checked } as object) : { accessibilityRole: 'radio' as const })}
                accessibilityState={{ checked }}
                onPress={() => { setMethod(item.id); setError(null); }}
                onFocus={() => setFocused(item.id)}
                onBlur={() => setFocused(null)}
                style={[styles.option, index < METHODS.length - 1 ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider } : null, getWebFocusRingStyle(focused === item.id, colors.focusRing)]}
              >
                <View style={[styles.radio, { borderColor: checked ? colors.accentIcon : colors.textSecondary }, checked ? styles.radioChecked : null]} />
                <View style={styles.copy}>
                  <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{item.label}</Text>
                  <Text style={[typography.micro, { color: colors.textSecondary }]}>{item.detail}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </SurfaceCard>

      {method === 'carrier' ? (
        <>
          <PickerField testID="p35-carrier" label="Empresa" value={carrier} onPress={() => setPicking(true)} />
          <GlassTextField testID="p35-guide" label="Número de guía" value={guide} onChangeText={(text) => { setGuide(text); setError(null); }} placeholder="Ej.: 000091" error={error} errorTestID="p35-guide-error" />
        </>
      ) : null}

      <Button testID="p35-confirm" fullWidth label={saving ? 'Confirmando…' : 'Confirmar envío'} disabled={offline || saving} onPress={() => { void confirm(); }} style={styles.cta} />
      <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>
        {method !== 'carrier' && error ? error : 'El pedido quedará como enviado y no se puede devolver.'}
      </Text>

      <AccessibleModal testID="p35-picker" visible={picking} placement="sheet" title="Elige la transportadora" onClose={() => setPicking(false)}>
        {carriers.map((item) => (
          <Button key={item} testID={`p35-pick-${item}`} fullWidth variant={item === carrier ? 'primary' : 'secondary'} label={item} onPress={() => { setCarrier(item); setPicking(false); }} />
        ))}
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  list: { paddingHorizontal: 16, paddingVertical: 4 },
  option: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  radio: { width: 20, height: 20, borderRadius: RADII.pill, borderWidth: 2 },
  radioChecked: { borderWidth: 6 },
  semibold: { fontWeight: '600' },
  cta: { minHeight: 50 },
  note: { textAlign: 'center' },
});
