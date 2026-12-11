import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { BuyerReservationSummary } from '../../../types/buyer';
import { formatBogotaDate, formatCop } from '../../../utils/formatters';
import { OrderStatusBadge } from '../../../components/buyer/OrderStatusBadge';
import { Button } from '../../../components/ui/Button';
import { SafeImage } from '../../../components/ui/SafeImage';
import { SurfaceCard } from '../../../components/ui/SurfaceCard';

export interface BuyerReservationCardProps {
  readonly reservation: BuyerReservationSummary;
  readonly isSubmitting?: boolean;
  readonly onSelectProduct: (productId: string) => void;
  readonly onCancel: (reservationId: string) => void;
  readonly testID?: string;
}

export function BuyerReservationCard({ reservation, isSubmitting = false, onSelectProduct, onCancel, testID }: BuyerReservationCardProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const isActive = reservation.status === 'active' || reservation.status === 'pending_deposit';
  return (
    <SurfaceCard testID={testID ?? `p12-reservation-card-${reservation.id}`} borderRadius={RADII.card} contentStyle={styles.card}>
      <View style={styles.row}>
        <SafeImage source={reservation.thumbnail.source} alt={reservation.thumbnail.alt} width={68} height={68} aspectRatio="1/1" fitMode="contain" borderRadius={RADII.md} padding={2} style={styles.image} />
        <View style={styles.copy}>
          <View style={styles.topLine}><Text style={[typography.micro, { color: colors.textPrimary, fontWeight: '700' }, TABULAR_NUMS_STYLE]}>{reservation.reservationCode}</Text><OrderStatusBadge status={reservation.status} /></View>
          <Text numberOfLines={2} style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{reservation.productName}</Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>{reservation.sellerName}</Text>
          <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>Vigente hasta {formatBogotaDate(new Date(reservation.expiresAtIso))}</Text>
        </View>
      </View>
      <View style={[styles.amounts, { borderTopColor: colors.divider }]}>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>Abono {formatCop(reservation.depositCop)} · Saldo {formatCop(reservation.remainingCop)}</Text>
        <Text style={[typography.micro, { color: colors.priceTextOnSurface, fontWeight: '700' }, TABULAR_NUMS_STYLE]}>Total {formatCop(reservation.totalCop)}</Text>
      </View>
      <View style={styles.actions}>
        <Button variant="secondary" label="Ver producto" onPress={() => onSelectProduct(reservation.productId)} style={styles.actionButton} />
        {isActive ? <Button variant="ghost" label="Cancelar reserva" disabled={isSubmitting} isSubmitting={isSubmitting} onPress={() => onCancel(reservation.id)} style={styles.actionButton} textStyle={{ color: colors.statusDanger }} /> : null}
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({ card: { padding: 14, gap: 10 }, row: { flexDirection: 'row', alignItems: 'center', gap: 10 }, image: { width: 66, height: 66, flexShrink: 0 }, copy: { flex: 1, minWidth: 0, gap: 4 }, topLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 5 }, amounts: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6, paddingTop: 10, borderTopWidth: 1 }, actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, actionButton: { flex: 1, minWidth: 130 } });
