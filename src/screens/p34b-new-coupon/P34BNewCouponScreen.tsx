import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChoiceChips, PageHeading } from '../../components/ui/FormParts';
import { Button } from '../../components/ui/Button';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { SwitchSettingRow } from '../../components/ui/SwitchSettingRow';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { CompanyOffer, CompanyOfferDraft, CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { OFFER_DURATIONS, offerEndsAtIso, type OfferDuration } from '../../utils/companyOfferDates';
import { normalizeCouponCode } from '../../utils/couponCode';
import { formatBogotaDate } from '../../utils/formatters';

type Discount = '10' | '15' | '20';

const DISCOUNTS: readonly { readonly id: Discount; readonly label: string }[] = [
  { id: '10', label: '10%' },
  { id: '15', label: '15%' },
  { id: '20', label: '20%' },
];

// Sin O, 0, I ni 1 para que el código se pueda dictar
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomCode(): string {
  return `ZENVU-${Array.from({ length: 5 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('')}`;
}

export interface P34BNewCouponScreenProps {
  readonly uiState: UiAsyncState;
  readonly now: Date;
  readonly onCreate: (draft: CompanyOfferDraft) => Promise<CompanyResult<CompanyOffer>>;
  readonly onCreated: () => void;
  readonly onRetry: () => void;
}

export function P34BNewCouponScreen({ uiState, now, onCreate, onCreated, onRetry }: P34BNewCouponScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [code, setCode] = useState(randomCode);
  const [discount, setDiscount] = useState<Discount>('15');
  const [duration, setDuration] = useState<OfferDuration>('month');
  const [singleUse, setSingleUse] = useState(true);
  const [maxUses, setMaxUses] = useState('100');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (uiState === 'loading') {
    return <View testID="p34b-loading" style={styles.content}><Skeleton height={420} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p34b-error" title="No pudimos abrir el cupón" message="Intenta cargarlo otra vez." onRetry={onRetry} />;
  }

  const endsAtIso = offerEndsAtIso(duration, now);
  const offline = uiState === 'offline';

  const save = async (): Promise<void> => {
    setSaving(true);
    const result = await onCreate({ kind: 'coupon', code, percent: Number(discount), singleUse, endsAtIso, maxUses: Number(maxUses) });
    setSaving(false);
    if (result.ok) onCreated();
    else setError(result.error.message);
  };

  return (
    <View testID="p34b-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p34b-offline" message="Sin conexión. Podrás activarlo cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Nuevo cupón" subtitle="Un código que tus clientes escriben al pagar." />

      <SurfaceCard borderRadius={RADII.card} contentStyle={styles.ticket}>
        <View style={styles.line}>
          <Text testID="p34b-preview-code" style={[typography.sectionTitle, styles.code, { color: colors.textPrimary }]}>{code || 'TU-CÓDIGO'}</Text>
          <Text style={[typography.bodyDense, styles.bold, { color: colors.accentText }]}>{discount}% menos</Text>
        </View>
        <View style={[styles.cut, { borderColor: colors.divider }]} />
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          Válido hasta el {formatBogotaDate(new Date(endsAtIso))}{singleUse ? ' · un uso por cliente' : ''}
        </Text>
      </SurfaceCard>

      <View style={styles.codeField}>
        <GlassTextField
          testID="p34b-code"
          label="Código"
          value={code}
          onChangeText={(text) => { setCode(normalizeCouponCode(text)); setError(null); }}
          autoCapitalize="characters"
          error={error}
          errorTestID="p34b-error-text"
        />
        <Button testID="p34b-generate" variant="ghost" label="Generar otro" onPress={() => { setCode(randomCode()); setError(null); }} />
      </View>
      <ChoiceChips testID="p34b-discount" label="Descuento" options={DISCOUNTS} value={discount} onChange={setDiscount} />
      <ChoiceChips testID="p34b-duration" label="Dura hasta" options={OFFER_DURATIONS} value={duration} onChange={setDuration} />
      <GlassTextField testID="p34b-max" label="Usos máximos" value={maxUses} onChangeText={(text) => { setMaxUses(text.replace(/\D/g, '')); setError(null); }} keyboardType="number-pad" />
      <SurfaceCard borderRadius={RADII.card} contentStyle={styles.switchCard}>
        <SwitchSettingRow title="Un uso por cliente" description="Cada persona lo usa una sola vez." value={singleUse} onValueChange={setSingleUse} switchTestID="p34b-single" accessibilityLabel="Un uso por cliente" />
      </SurfaceCard>

      <Button testID="p34b-save" fullWidth label={saving ? 'Activando…' : 'Activar cupón'} disabled={code.length < 4 || offline || saving} onPress={() => { void save(); }} style={styles.cta} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  ticket: { padding: 14, gap: 10 },
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  code: { letterSpacing: 0.5 },
  bold: { fontWeight: '700' },
  cut: { borderTopWidth: 1.5, borderStyle: 'dashed', marginHorizontal: -14 },
  codeField: { gap: 4, alignItems: 'stretch' },
  switchCard: { paddingHorizontal: 12, paddingVertical: 4 },
  cta: { minHeight: 50 },
});
