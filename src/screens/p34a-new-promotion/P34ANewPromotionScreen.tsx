import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChoiceChips, PageHeading, PickerField } from '../../components/ui/FormParts';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { SafeImage } from '../../components/ui/SafeImage';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { CompanyOffer, CompanyOfferDraft, CompanyProduct, CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { OFFER_DURATIONS, offerEndsAtIso, type OfferDuration } from '../../utils/companyOfferDates';
import { formatBogotaDate, formatCop } from '../../utils/formatters';

type Discount = '10' | '15' | '20' | 'other';

const DISCOUNTS: readonly { readonly id: Discount; readonly label: string }[] = [
  { id: '10', label: '10%' },
  { id: '15', label: '15%' },
  { id: '20', label: '20%' },
  { id: 'other', label: 'Otro' },
];

export interface P34ANewPromotionScreenProps {
  readonly uiState: UiAsyncState;
  readonly products: readonly CompanyProduct[];
  readonly now: Date;
  readonly onCreate: (draft: CompanyOfferDraft) => Promise<CompanyResult<CompanyOffer>>;
  readonly onCreated: () => void;
  readonly onRetry: () => void;
}

export function P34ANewPromotionScreen({ uiState, products, now, onCreate, onCreated, onRetry }: P34ANewPromotionScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [discount, setDiscount] = useState<Discount>('15');
  const [custom, setCustom] = useState('');
  const [duration, setDuration] = useState<OfferDuration>('month');
  const [productId, setProductId] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (uiState === 'loading') {
    return <View testID="p34a-loading" style={styles.content}><Skeleton height={420} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p34a-error" title="No pudimos abrir la promoción" message="Intenta cargarla otra vez." onRetry={onRetry} />;
  }

  const percent = discount === 'other' ? Number(custom || 0) : Number(discount);
  const validPercent = percent >= 1 && percent <= 90;
  const chosen = products.find((item) => item.id === productId);
  const sample = chosen ?? products[0];
  const image = sample?.images[0];
  const endsAtIso = offerEndsAtIso(duration, now);
  const offline = uiState === 'offline';

  const save = async (): Promise<void> => {
    setSaving(true);
    const result = await onCreate({ kind: 'promotion', percent, productId, endsAtIso });
    setSaving(false);
    if (result.ok) onCreated();
    else setError(result.error.message);
  };

  return (
    <View testID="p34a-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p34a-offline" message="Sin conexión. Podrás guardar cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Nueva promoción" subtitle="Baja el precio de tus productos por unos días." />

      <ChoiceChips testID="p34a-discount" label="Descuento" options={DISCOUNTS} value={discount} onChange={(next) => { setDiscount(next); setError(null); }} />
      {discount === 'other' ? (
        <GlassTextField testID="p34a-custom" label="Porcentaje (1 a 90)" value={custom} onChangeText={(text) => { setCustom(text.replace(/\D/g, '').slice(0, 2)); setError(null); }} placeholder="25" keyboardType="numeric" />
      ) : null}
      <ChoiceChips testID="p34a-duration" label="Dura hasta" options={OFFER_DURATIONS} value={duration} onChange={setDuration} />
      <PickerField testID="p34a-products" label="Productos" value={chosen?.name ?? 'Todo el catálogo'} onPress={() => setPicking(true)} />

      {sample && validPercent ? (
        <SurfaceCard borderRadius={RADII.card}>
          <View testID="p34a-preview" style={styles.preview}>
            {image ? <SafeImage source={image.source} alt={image.alt} width={66} height={66} aspectRatio="1/1" fitMode="contain" borderRadius={RADII.md} padding={2} style={styles.image} /> : null}
            <View style={styles.copy}>
              <Text numberOfLines={2} style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{sample.name}</Text>
              <Text style={[typography.micro, styles.was, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{formatCop(sample.priceCop)}</Text>
              <Text style={[typography.bodyDense, styles.bold, { color: colors.priceTextOnSurface }, TABULAR_NUMS_STYLE]}>{formatCop(Math.round(sample.priceCop * (100 - percent) / 100))}</Text>
            </View>
          </View>
        </SurfaceCard>
      ) : null}

      <Button testID="p34a-save" fullWidth label={saving ? 'Guardando…' : 'Guardar promoción'} disabled={!validPercent || offline || saving} onPress={() => { void save(); }} style={styles.cta} />
      <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>
        {error ?? `Termina el ${formatBogotaDate(new Date(endsAtIso))}.`}
      </Text>

      <AccessibleModal testID="p34a-picker" visible={picking} placement="sheet" title="¿A qué le aplicas el descuento?" onClose={() => setPicking(false)}>
        <Button testID="p34a-pick-all" fullWidth variant={productId === null ? 'primary' : 'secondary'} label="Todo el catálogo" onPress={() => { setProductId(null); setPicking(false); }} />
        {products.map((item) => (
          <Button key={item.id} testID={`p34a-pick-${item.id}`} fullWidth variant={item.id === productId ? 'primary' : 'secondary'} label={item.name} onPress={() => { setProductId(item.id); setPicking(false); }} />
        ))}
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 12 },
  image: { width: 66, height: 66, flexShrink: 0 },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  semibold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
  was: { textDecorationLine: 'line-through' },
  cta: { minHeight: 50 },
  note: { textAlign: 'center' },
});
