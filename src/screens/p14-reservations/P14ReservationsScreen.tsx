import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BuyerAfterSalesFrame, BuyerAfterSalesStatePanel } from '../../components/buyer';
import { Icon } from '../../components/icons/Icons';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ProgressFill } from '../../components/ui/Reveal';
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
                      width={48}
                      height={48}
                      aspectRatio="1/1"
                      fitMode="contain"
                      padding={2}
                      borderRadius={RADII.md}
                      style={styles.thumbnail}
                    />
                    <View style={styles.productCopy}>
                      <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.bodyDense, styles.name, { color: colors.textPrimary }]}>
                        {reservation.productName}{reservation.variantLabel ? ` · ${reservation.variantLabel}` : ''}
                      </Text>
                      <View style={styles.codeRow}>
                        <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{reservation.reservationCode}</Text>
                        <Badge variant={paid ? 'success' : 'warning'} label={paid ? 'Pagada' : 'Pendiente'} />
                      </View>
                      <Text numberOfLines={1} style={[typography.micro, { color: reservation.sellerVerified ? colors.accentText : colors.textSecondary }]}>
                        {reservation.sellerName}{reservation.sellerVerified ? ' · Verificado' : ''}
                      </Text>
                    </View>
                  </View>

                  {!paid ? (
                    <>
                      <View
                        testID={`p14-progress-${reservation.reservationCode}`}
                        accessibilityRole="progressbar"
                        accessibilityLabel={`Progreso de pago de ${reservation.reservationCode}`}
                        accessibilityValue={{ min: 0, max: reservation.totalCop, now: paidCop }}
                        style={[styles.progressTrack, { backgroundColor: colors.bgSubtle }]}
                      >
                        <ProgressFill percent={progress} style={[styles.progressFill, { backgroundColor: colors.accentBg }]} />
                      </View>
                      <View style={styles.payRow}>
                        <View style={styles.productCopy}>
                          <Text style={[typography.bodyDense, styles.name, { color: colors.priceTextOnSurface }, TABULAR_NUMS_STYLE]}>Faltan {formatCop(reservation.remainingCop)}</Text>
                          <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>Abonaste {formatCop(paidCop)}</Text>
                        </View>
                        <Button
                          testID={`p14-pay-remaining-${reservation.reservationCode}`}
                          label="Pagar restante"
                          onPress={() => onPayRemaining(reservation.id)}
                        />
                      </View>
                    </>
                  ) : (
                    <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>Pago completo · Confirmada</Text>
                  )}

                  <Pressable
                    testID={`p14-conditions-${reservation.reservationCode}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Ver condiciones de la reserva ${reservation.reservationCode}`}
                    onPress={() => setConditionsReservation(reservation)}
                    style={[styles.conditionsRow, { borderTopColor: colors.divider }]}
                  >
                    <Text numberOfLines={1} style={[typography.micro, styles.conditionsText, { color: colors.textSecondary }]}>
                      Condiciones de la empresa: {reservation.sellerConditions}
                    </Text>
                    <Icon name="chevron-right" size={16} color={colors.textSecondary} />
                  </Pressable>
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

const styles = StyleSheet.create({
  content: { gap: SPACING[3] },
  heading: { gap: 5 },
  card: { gap: 10, padding: 14 },
  productRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumbnail: { width: 48, height: 48, flexShrink: 0 },
  productCopy: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontWeight: '700' },
  codeRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  progressTrack: { height: 6, borderRadius: RADII.pill, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: RADII.pill },
  payRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  conditionsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, borderTopWidth: StyleSheet.hairlineWidth },
  conditionsText: { flex: 1, minWidth: 0 },
  conditionsModal: { gap: 12 },
});
