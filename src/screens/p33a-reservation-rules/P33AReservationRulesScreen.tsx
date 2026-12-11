import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../components/icons/Icons';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { SafeImage } from '../../components/ui/SafeImage';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { SwitchSettingRow } from '../../components/ui/SwitchSettingRow';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { CompanyProduct, CompanyReservationRule, CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { formatCop } from '../../utils/formatters';

export interface P33AReservationRulesScreenProps {
  readonly uiState: UiAsyncState;
  readonly products: readonly CompanyProduct[];
  readonly rules: readonly CompanyReservationRule[];
  readonly initialProductId?: string;
  readonly onSave: (rule: Omit<CompanyReservationRule, 'tenantId'>) => Promise<CompanyResult<CompanyReservationRule>>;
  readonly onRetry: () => void;
}

export function P33AReservationRulesScreen({ uiState, products, rules, initialProductId, onSave, onRetry }: P33AReservationRulesScreenProps): React.JSX.Element {
  const [productId, setProductId] = useState<string | null>(initialProductId ?? rules[0]?.productId ?? null);
  const product = products.find((item) => item.id === productId) ?? products[0];

  if (uiState === 'loading') {
    return (
      <View testID="p33a-loading" style={styles.content}>
        <Skeleton height={420} />
      </View>
    );
  }
  if (uiState === 'error') {
    return <ErrorState testID="p33a-error" title="No pudimos cargar las condiciones" message="Intenta cargarlas otra vez." onRetry={onRetry} />;
  }
  if (uiState === 'empty' || !product) {
    return <EmptyState testID="p33a-empty" title="Aún no hay productos" description="Registra un producto para poder ofrecer reservas." icon="package" actionLabel="Actualizar" onAction={onRetry} />;
  }

  return (
    // `key` reinicia el formulario al cambiar de producto
    <RuleForm
      key={product.id}
      product={product}
      products={products}
      rule={rules.find((item) => item.productId === product.id)}
      offline={uiState === 'offline'}
      onSelectProduct={setProductId}
      onSave={onSave}
      onRetry={onRetry}
    />
  );
}

interface RuleFormProps {
  readonly product: CompanyProduct;
  readonly products: readonly CompanyProduct[];
  readonly rule: CompanyReservationRule | undefined;
  readonly offline: boolean;
  readonly onSelectProduct: (productId: string) => void;
  readonly onSave: P33AReservationRulesScreenProps['onSave'];
  readonly onRetry: () => void;
}

function RuleForm({ product, products, rule, offline, onSelectProduct, onSave, onRetry }: RuleFormProps): React.JSX.Element {
  const { colors, typography, components } = useTheme();
  const [enabled, setEnabled] = useState(rule?.enabled ?? false);
  const [deposit, setDeposit] = useState(rule?.depositCop ? String(rule.depositCop) : '');
  const [conditions, setConditions] = useState(rule?.conditions ?? '');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [picking, setPicking] = useState(false);
  const [focused, setFocused] = useState(false);
  const image = product.images[0];

  const save = async (): Promise<void> => {
    const depositCop = Number(deposit || 0);
    if (enabled && (depositCop < 1 || depositCop >= product.priceCop)) {
      setError(`Escribe un abono mayor que cero y menor que ${formatCop(product.priceCop)}.`);
      return;
    }
    setError(null);
    setSaving(true);
    const result = await onSave({ productId: product.id, enabled, depositCop, conditions: conditions.trim() });
    setSaving(false);
    setMessage(result.ok ? 'Configuración guardada.' : result.error.message);
  };

  return (
    <View testID="p33a-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p33a-offline" message="Sin conexión. Podrás guardar cuando vuelva." onRetry={onRetry} /> : null}

      <View style={styles.intro}>
        <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 1 : undefined} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
          Condiciones de reserva
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>Define cómo se aparta este producto.</Text>
      </View>

      <SurfaceCard borderRadius={RADII.card} contentStyle={styles.form}>
        <SwitchSettingRow
          title="Habilitar modalidad de reserva"
          description="Tus clientes podrán apartarlo con un abono."
          value={enabled}
          onValueChange={(next) => { setEnabled(next); setError(null); setMessage(null); }}
          switchTestID="p33a-enabled"
          accessibilityLabel="Habilitar modalidad de reserva"
        />

        <View style={styles.field}>
          <Text style={[typography.micro, styles.label, { color: colors.textPrimary }]}>Producto</Text>
          <Pressable
            testID="p33a-product"
            accessibilityRole="button"
            accessibilityLabel={`Producto: ${product.name}. Cambiar`}
            onPress={() => setPicking(true)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={[styles.select, { backgroundColor: colors.bgInput, borderColor: colors.divider, borderWidth: components.borderWidth }, getWebFocusRingStyle(focused, colors.focusRing)]}
          >
            {image ? <SafeImage source={image.source} alt="" width={34} height={34} aspectRatio="1/1" fitMode="contain" borderRadius={RADII.sm} style={styles.thumb} /> : null}
            <Text numberOfLines={1} style={[typography.input, styles.selectText, { color: colors.textPrimary }]}>{product.name}</Text>
            <Icon name="chevron-down" size={17} color={colors.textSecondary} />
          </Pressable>
        </View>

        <View style={styles.field}>
          <GlassTextField
            testID="p33a-deposit"
            label="Monto de abono exigido (COP)"
            value={deposit}
            onChangeText={(text) => { setDeposit(text.replace(/\D/g, '')); setError(null); setMessage(null); }}
            prefixText="$"
            placeholder="200000"
            keyboardType="numeric"
            error={error}
            errorTestID="p33a-deposit-error"
          />
          <Text style={[typography.micro, { color: colors.textSecondary }]}>Menor que el precio del producto: {formatCop(product.priceCop)}.</Text>
        </View>

        <GlassTextField
          testID="p33a-conditions"
          label="Condiciones"
          value={conditions}
          onChangeText={(text) => { setConditions(text); setMessage(null); }}
          placeholder="Ej.: el saldo se paga antes del envío."
          multiline
        />

        <Button testID="p33a-save" fullWidth label={saving ? 'Guardando…' : 'Guardar configuración'} disabled={offline || saving} onPress={() => { void save(); }} style={styles.cta} />
      </SurfaceCard>

      <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>
        {message ?? 'Los cambios aplican a las reservas nuevas.'}
      </Text>

      <AccessibleModal testID="p33a-picker" visible={picking} placement="sheet" title="Elige un producto" onClose={() => setPicking(false)}>
        {products.map((item) => (
          <Button
            key={item.id}
            testID={`p33a-pick-${item.id}`}
            fullWidth
            variant={item.id === product.id ? 'primary' : 'secondary'}
            label={item.name}
            onPress={() => { setPicking(false); onSelectProduct(item.id); }}
          />
        ))}
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  intro: { gap: 4 },
  form: { padding: 16, gap: 16 },
  field: { gap: 6 },
  label: { fontWeight: '700' },
  select: { minHeight: 50, borderRadius: RADII.md, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  thumb: { width: 34, height: 34, flexShrink: 0 },
  selectText: { flex: 1, minWidth: 0 },
  cta: { minHeight: 50 },
  note: { textAlign: 'center' },
});
