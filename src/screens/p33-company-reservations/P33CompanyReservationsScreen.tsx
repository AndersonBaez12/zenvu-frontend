import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../components/icons/Icons';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { SegmentedTabs } from '../../components/ui/ListParts';
import { SafeImage } from '../../components/ui/SafeImage';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { CompanyProduct, CompanyReservation, CompanyReservationRule, CompanyResult } from '../../types/company';
import { ReceivedReservations } from './components/ReceivedReservations';
import type { UiAsyncState } from '../../types/ui';
import { formatCop } from '../../utils/formatters';

export interface P33CompanyReservationsScreenProps {
  readonly uiState: UiAsyncState;
  readonly rules: readonly CompanyReservationRule[];
  readonly products: readonly CompanyProduct[];
  readonly onConfigure: (productId?: string) => void;
  readonly onRetry: () => void;
  /** Con reservas recibidas se muestran las pestañas; sin ellas, solo las condiciones. */
  readonly reservations?: readonly CompanyReservation[];
  readonly onCancelReservation?: (reservationId: string) => Promise<CompanyResult<CompanyReservation>>;
}

export function P33CompanyReservationsScreen({ uiState, rules, products, onConfigure, onRetry, reservations, onCancelReservation }: P33CompanyReservationsScreenProps): React.JSX.Element {
  const { colors, typography, components } = useTheme();
  const [focused, setFocused] = useState<string | null>(null);
  const [tab, setTab] = useState<'received' | 'rules'>('received');
  const [cancelling, setCancelling] = useState<CompanyReservation | null>(null);
  const [message, setMessage] = useState('');

  if (uiState === 'loading') {
    return (
      <View testID="p33-loading" style={styles.content}>
        <Skeleton height={140} />
        <Skeleton height={92} />
        <Skeleton height={92} />
      </View>
    );
  }
  if (uiState === 'error') {
    return <ErrorState testID="p33-error" title="No pudimos cargar las reservas" message="Intenta cargarlas otra vez." onRetry={onRetry} />;
  }
  const tabs = reservations ? (
    <SegmentedTabs<'received' | 'rules'> testID="p33-tab" label="Reservas" value={tab} onChange={setTab} tabs={[{ id: 'received', label: 'Recibidas' }, { id: 'rules', label: 'Condiciones' }]} />
  ) : null;
  const buyerFirstName = cancelling?.buyerName.split(' ')[0] ?? '';

  const confirmCancel = async (): Promise<void> => {
    const target = cancelling;
    setCancelling(null);
    if (!target || !onCancelReservation) return;
    const result = await onCancelReservation(target.id);
    setMessage(result.ok ? `Reserva ${target.code} cancelada. Avisamos al comprador.` : result.error.message);
  };

  if (uiState !== 'empty' && reservations && tab === 'received') {
    return (
      <View testID="p33-content" style={styles.content}>
        {uiState === 'offline' ? <OfflineBanner testID="p33-offline" message="Sin conexión. Mostrando las reservas guardadas." onRetry={onRetry} /> : null}
        <PageHeading title="Reservas" subtitle="Lo que tus compradores apartaron" />
        {tabs}
        <ReceivedReservations reservations={reservations} offline={uiState === 'offline'} onCancel={setCancelling} />
        <Text accessibilityLiveRegion="polite" style={[typography.micro, { color: colors.textSecondary }]}>{message}</Text>
        <AccessibleModal testID="p33-cancel" visible={cancelling !== null} placement="sheet" title={`¿Cancelar la reserva ${cancelling?.code ?? ''}?`} onClose={() => setCancelling(null)}>
          <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>El producto vuelve a tu inventario y los {formatCop(cancelling?.paidCop ?? 0)} abonados quedan por reembolsar a {buyerFirstName}. Le avisamos.</Text>
          <Button testID="p33-cancel-keep" fullWidth label="Conservar la reserva" onPress={() => setCancelling(null)} />
          <Button testID="p33-cancel-confirm" fullWidth variant="secondary" label="Cancelar reserva" textStyle={{ color: colors.statusDanger }} onPress={() => { void confirmCancel(); }} />
        </AccessibleModal>
      </View>
    );
  }
  if (uiState === 'empty' || (rules.length === 0 && !reservations)) {
    return <EmptyState testID="p33-empty" title="Aún no tienes productos con reserva" description="Elige un producto y define cuánto se abona para apartarlo." icon="package" actionLabel="Configurar condiciones" onAction={() => onConfigure()} />;
  }

  const activeCount = rules.filter((rule) => rule.enabled).length;

  return (
    <View testID="p33-content" style={styles.content}>
      {uiState === 'offline' ? <OfflineBanner testID="p33-offline" message="Sin conexión. Mostrando las condiciones guardadas." onRetry={onRetry} /> : null}

      <View style={styles.intro}>
        <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 1 : undefined} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
          Reservas
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          {activeCount === 1 ? '1 producto se puede apartar con un abono.' : `${activeCount} productos se pueden apartar con un abono.`}
        </Text>
      </View>
      {tabs}

      <SurfaceCard borderRadius={RADII.card} contentStyle={styles.conditions}>
        <View style={styles.intro}>
          <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 2 : undefined} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
            Define tus condiciones
          </Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>Cuánto se abona y bajo qué reglas se aparta cada producto.</Text>
        </View>
        <Button testID="p33-configure" fullWidth label="Configurar condiciones" onPress={() => onConfigure()} style={styles.cta} />
      </SurfaceCard>

      <View style={styles.sectionHeading}>
        <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 2 : undefined} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
          Productos con reserva
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>{rules.length === 1 ? '1 producto' : `${rules.length} productos`}</Text>
      </View>

      {rules.map((rule) => {
        const product = products.find((item) => item.tenantId === rule.tenantId && item.id === rule.productId);
        if (!product) return null;
        const image = product.images[0];
        const status = rule.enabled ? 'Activa' : 'Inactiva';
        return (
          <SurfaceCard key={rule.productId} borderRadius={RADII.card}>
            <Pressable
              testID={`p33-rule-${rule.productId}`}
              accessibilityRole="button"
              accessibilityLabel={`${product.name}, abono de ${formatCop(rule.depositCop)}, reserva ${status.toLowerCase()}`}
              onPress={() => onConfigure(rule.productId)}
              onFocus={() => setFocused(rule.productId)}
              onBlur={() => setFocused(null)}
              style={[styles.card, getWebFocusRingStyle(focused === rule.productId, colors.focusRing)]}
            >
              {image ? <SafeImage source={image.source} alt={image.alt} width={68} height={68} aspectRatio="1/1" fitMode="contain" borderRadius={RADII.md} padding={2} style={styles.image} /> : null}
              <View style={styles.copy}>
                <Text numberOfLines={2} style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{product.name}</Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>{rule.depositCop > 0 ? `Abono de ${formatCop(rule.depositCop)}` : 'Sin abono definido'}</Text>
                <View style={[styles.badge, { backgroundColor: rule.enabled ? colors.bgAccentSoft : 'transparent', borderColor: rule.enabled ? colors.borderSubtle : colors.divider, borderWidth: components.borderWidth }]}>
                  <Text style={[styles.badgeLabel, { color: rule.enabled ? colors.accentText : colors.textSecondary }]}>{status}</Text>
                </View>
              </View>
              <Icon name="chevron-right" size={17} color={colors.textSecondary} />
            </Pressable>
          </SurfaceCard>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  intro: { gap: 4 },
  conditions: { padding: 16, gap: 12 },
  cta: { minHeight: 50 },
  sectionHeading: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 12, minWidth: 0, borderRadius: RADII.card },
  image: { width: 66, height: 66, flexShrink: 0 },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  badge: { alignSelf: 'flex-start', minHeight: 28, justifyContent: 'center', paddingHorizontal: 9, borderRadius: RADII.pill },
  badgeLabel: { fontSize: 12, fontWeight: '600' },
  semibold: { fontWeight: '600' },
});
