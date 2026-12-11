import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { ChoiceChips, PageHeading } from '../../components/ui/FormParts';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { AdminCoupon, AdminCouponDraft, AdminResult } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';
import { normalizeCouponCode } from '../../utils/couponCode';
import { formatShortDate, parseShortDate } from '../../utils/shortDate';

const TYPES: readonly { readonly id: AdminCoupon['discountType']; readonly label: string }[] = [
  { id: 'percent', label: 'Porcentaje' },
  { id: 'fixed', label: 'Valor fijo' },
];

const digits = (text: string): number => Number(text.replace(/\D/g, ''));

export interface P56AAdminCouponFormScreenProps {
  readonly uiState: UiAsyncState;
  readonly now: Date;
  readonly onCreate: (draft: AdminCouponDraft) => AdminResult<AdminCoupon>;
  readonly onCreated: () => void;
  readonly onRetry: () => void;
}

export function P56AAdminCouponFormScreen({ uiState, now, onCreate, onCreated, onRetry }: P56AAdminCouponFormScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<AdminCoupon['discountType']>('percent');
  const [value, setValue] = useState('');
  const [maxUses, setMaxUses] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [starts, setStarts] = useState(() => formatShortDate(now.toISOString()));
  const [ends, setEnds] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (uiState === 'loading') {
    return <View testID="p56a-loading" style={styles.content}><Skeleton height={64} /><Skeleton height={360} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p56a-error" title="No pudimos abrir el formulario" message="Intenta cargarlo otra vez." onRetry={onRetry} />;
  }
  const offline = uiState === 'offline';
  const change = (set: (text: string) => void) => (text: string): void => { set(text); setError(null); };

  const create = (): void => {
    const startsAtIso = parseShortDate(starts, 'start');
    const endsAtIso = parseShortDate(ends, 'end');
    if (!startsAtIso || !endsAtIso) {
      setError('Escribe las fechas como día/mes/año, por ejemplo 28/02/2027.');
      return;
    }
    const result = onCreate({ code, discountType, value: digits(value), maxUses: digits(maxUses), minAmountCop: digits(minAmount), startsAtIso, endsAtIso });
    if (result.ok) onCreated();
    else setError(result.error.message);
  };

  return (
    <View testID="p56a-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p56a-offline" message="Sin conexión. Podrás crearlo cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Nuevo cupón" subtitle="Se aplica después de las promociones." />
      <GlassTextField testID="p56a-code" label="Código" placeholder="VERANO-2027" autoCapitalize="characters" value={code} onChangeText={change((text) => setCode(normalizeCouponCode(text)))} />
      <ChoiceChips testID="p56a-type" label="Descuento" options={TYPES} value={discountType} onChange={(next) => { setDiscountType(next); setValue(''); setError(null); }} />
      <View style={styles.pair}>
        <GlassTextField testID="p56a-value" label={discountType === 'fixed' ? 'Valor en pesos' : 'Porcentaje'} keyboardType="number-pad" value={value} onChangeText={change(setValue)} style={styles.half} />
        <GlassTextField testID="p56a-max" label="Usos máximos" keyboardType="number-pad" value={maxUses} onChangeText={change(setMaxUses)} style={styles.half} />
      </View>
      <GlassTextField testID="p56a-min" label="Compra mínima en pesos" placeholder="0" keyboardType="number-pad" value={minAmount} onChangeText={change(setMinAmount)} />
      <View style={styles.pair}>
        <GlassTextField testID="p56a-starts" label="Desde" placeholder="dd/mm/aaaa" value={starts} onChangeText={change(setStarts)} style={styles.half} />
        <GlassTextField testID="p56a-ends" label="Hasta" placeholder="dd/mm/aaaa" value={ends} onChangeText={change(setEnds)} style={styles.half} />
      </View>
      {error ? <Text testID="p56a-message" accessibilityLiveRegion="polite" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
      <Button testID="p56a-create" fullWidth label="Crear cupón" disabled={offline} onPress={create} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: SPACING[3] },
  pair: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING[1] },
  half: { flexGrow: 1, flexBasis: 130, minWidth: 0 },
});
