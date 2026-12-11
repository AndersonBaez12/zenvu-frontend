import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BuyerAfterSalesFrame, BuyerAfterSalesStatePanel } from '../../components/buyer';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { SafeImage } from '../../components/ui/SafeImage';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { P14ReservationsScreenProps } from '../../types/navigation';
import type { BuyerReservationSummary } from '../../types/buyer';
import { formatCop } from '../../utils/formatters';

export function P14ReservationsScreen({
  uiState,
  errorInfo,
  reservations,
  cartSummary,
  onPayRemaining,
  onNavigateBuyer,
  onOpenCart,
  onSelectDockTab,
  onRetry,
}: P14ReservationsScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [conditionsReservation, setConditionsReservation] = useState<BuyerReservationSummary | null>(null);
  return (
    <>
    <BuyerAfterSalesFrame
      testID="p14"
      cartSummary={cartSummary}
      onNavigateBuyer={onNavigateBuyer}
      onOpenCart={onOpenCart}
      onSelectDockTab={onSelectDockTab}
    >
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text testID="p14-heading" role="heading" aria-level={1} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
            Mis reservas
          </Text>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            Consulta los abonos y las condiciones de cada empresa.
          </Text>
        </View>

        <BuyerAfterSalesStatePanel
          state={uiState}
          errorInfo={errorInfo}
          emptyTitle="No tienes reservas registradas"
          emptyDescription="Las reservas disponibles aparecerán aquí con sus condiciones."
          onRetry={onRetry}
          testID="p14"
        />

        {uiState === 'ideal' && reservations.length === 0 ? (
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            Aún no tienes reservas.
          </Text>
        ) : null}

        {uiState === 'ideal'
          ? reservations.map((reservation) => {
              const paidCop =
                reservation.paidCop ?? Math.max(0, reservation.totalCop - reservation.remainingCop);
              const paid = reservation.remainingCop === 0;
              const progress = reservation.totalCop > 0
                ? Math.min(100, Math.max(0, (paidCop / reservation.totalCop) * 100))
                : 0;
              return (
                <SurfaceCard
                  key={reservation.id}
                  testID={`p14-reservation-${reservation.reservationCode}`}
                  contentStyle={styles.card}
                >
                  <View style={styles.productRow}>
                    <SafeImage
                      source={reservation.thumbnail.source}
                      alt={reservation.thumbnail.alt}
                      width={64}
                      height={64}
                      aspectRatio="1/1"
                      fitMode="contain"
                      padding={2}
                      borderRadius={RADII.md}
                      style={styles.thumbnail}
                    />
                    <View style={styles.productCopy}>
                      <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>
                        {reservation.reservationCode}
                      </Text>
                      <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
                        {reservation.productName}
                      </Text>
                      <Text style={[typography.micro, { color: reservation.sellerVerified ? colors.accentText : colors.textSecondary }]}>
                        {reservation.sellerName} · {reservation.sellerVerified ? 'Vendedor verificado' : 'Vendedor'}
                      </Text>
                    </View>
                  </View>

                  <Badge
                    variant={paid ? 'success' : 'warning'}
                    label={paid ? 'Pago completo · Confirmada' : 'Pendiente'}
                  />

                  <View style={styles.amountsGroup}>
                    <AmountRow label="Abonado" value={formatCop(paidCop)} />
                    <AmountRow label="Restante" value={formatCop(reservation.remainingCop)} strong={!paid} />
                  </View>

                  <View
                    testID={`p14-progress-${reservation.reservationCode}`}
                    accessibilityRole="progressbar"
                    accessibilityLabel={`Progreso de pago de ${reservation.reservationCode}`}
                    accessibilityValue={{ min: 0, max: reservation.totalCop, now: paidCop }}
                    style={[styles.progressTrack, { backgroundColor: colors.bgSubtle }]}
                  >
                    <View style={[styles.progressFill, { backgroundColor: colors.accentBg, width: `${progress}%` }]} />
                  </View>

                  <View style={[styles.divider, { backgroundColor: colors.divider }]} />

                  <Text style={[typography.micro, styles.conditions, { color: colors.textSecondary }]}>
                    Condiciones de la empresa: {reservation.sellerConditions}
                  </Text>
                  <Button
                    testID={`p14-conditions-${reservation.reservationCode}`}
                    variant="ghost"
                    label="Condiciones de la reserva"
                    onPress={() => setConditionsReservation(reservation)}
                  />

                  {!paid ? (
                    <Button
                      testID={`p14-pay-remaining-${reservation.reservationCode}`}
                      fullWidth
                      label="Pagar restante"
                      onPress={() => onPayRemaining(reservation.id)}
                      style={styles.primaryCta}
                    />
                  ) : null}
                </SurfaceCard>
              );
            })
          : null}

        {uiState === 'offline' ? (
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            Sin conexión. Mostramos la información disponible en esta sesión.
          </Text>
        ) : null}
      </View>
    </BuyerAfterSalesFrame>
    <AccessibleModal
      visible={conditionsReservation !== null}
      onClose={() => setConditionsReservation(null)}
      title="Condiciones de la reserva"
      subtitle={conditionsReservation?.reservationCode}
      placement="sheet"
      maxWidth={480}
      testID="p14-conditions-modal"
    >
      <View style={styles.conditionsModal}>
        <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>
          {conditionsReservation?.sellerConditions}
        </Text>
        <Button label="Entendido" fullWidth onPress={() => setConditionsReservation(null)} />
      </View>
    </AccessibleModal>
    </>
  );
}

function AmountRow({
  label,
  value,
  strong = false,
}: {
  readonly label: string;
  readonly value: string;
  readonly strong?: boolean;
}): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.amountRow}>
      <Text style={[typography.micro, { color: colors.textSecondary, flex: 1 }]}>{label}</Text>
      <Text style={[typography.bodyDense, { color: strong ? colors.priceTextOnSurface : colors.textPrimary, fontWeight: strong ? '700' : '500' }, TABULAR_NUMS_STYLE]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: SPACING[4] },
  heading: { gap: 5 },
  card: { gap: 12, padding: SPACING[4] },
  productRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumbnail: { width: 64, height: 64, flexShrink: 0 },
  productCopy: { flex: 1, minWidth: 0, gap: 4 },
  amountsGroup: { gap: 6 },
  amountRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  progressTrack: { height: 8, width: '100%', borderRadius: RADII.pill, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: RADII.pill },
  divider: { height: 1, width: '100%' },
  conditions: { lineHeight: 19 },
  conditionsModal: { gap: 16 },
  primaryCta: { minHeight: 48 },
});
