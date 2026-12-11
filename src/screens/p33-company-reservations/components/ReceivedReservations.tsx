import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ListCard, StatusPill, TextAction } from '../../../components/ui/ListParts';
import { ProgressFill } from '../../../components/ui/Reveal';
import { EmptyState } from '../../../components/ui/States';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import type { CompanyReservation } from '../../../types/company';
import { formatBogotaDate, formatCop } from '../../../utils/formatters';

export function ReceivedReservations({ reservations, offline, onCancel }: {
  readonly reservations: readonly CompanyReservation[];
  readonly offline: boolean;
  readonly onCancel: (reservation: CompanyReservation) => void;
}): React.JSX.Element {
  const { colors, typography } = useTheme();
  if (reservations.length === 0) {
    return <EmptyState testID="p33-received-empty" title="Nadie ha apartado todavía" description="Cuando un comprador abone por un producto, la reserva aparecerá aquí." icon="package" />;
  }
  return (
    <ListCard testID="p33-received">
      {reservations.map((item) => {
        const percent = Math.round((item.paidCop / item.totalCop) * 100);
        return (
          <View key={item.id} testID={`p33-reservation-${item.id}`} style={styles.row}>
            <View style={styles.head}>
              <Text style={[typography.bodyDense, styles.name, { color: colors.textPrimary }]}>{item.productName}</Text>
              <StatusPill label={item.status} tone={item.status === 'Vigente' ? 'ok' : 'muted'} />
            </View>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>{item.code} · {item.buyerName}</Text>
            {item.status === 'Vigente' ? (
              <>
                <Text style={[typography.micro, { color: colors.textPrimary }]}>Abonado {formatCop(item.paidCop)} de {formatCop(item.totalCop)}</Text>
                <View accessibilityRole="progressbar" accessibilityLabel={`Abonado de ${item.code}`} accessibilityValue={{ min: 0, max: 100, now: percent }} style={[styles.bar, { backgroundColor: colors.bgSubtle, borderColor: colors.divider }]}>
                  <ProgressFill percent={percent} style={[styles.fill, { backgroundColor: colors.accentBg }]} />
                </View>
                <View style={styles.head}>
                  <Text style={[typography.micro, styles.due, { color: colors.textSecondary }]}>Vence el {formatBogotaDate(new Date(item.dueAtIso))}</Text>
                  <TextAction testID={`p33-cancel-${item.id}`} danger label="Cancelar" accessibilityLabel={`Cancelar la reserva ${item.code}`} disabled={offline} onPress={() => onCancel(item)} />
                </View>
              </>
            ) : (
              <Text style={[typography.micro, { color: colors.textSecondary }]}>{item.status === 'Cancelada' ? `${formatCop(item.paidCop)} por reembolsar` : `Pagado ${formatCop(item.totalCop)}`}</Text>
            )}
          </View>
        );
      })}
    </ListCard>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 12, gap: 4 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, minWidth: 0, fontWeight: '600' },
  due: { flex: 1, minWidth: 0 },
  bar: { height: 8, borderRadius: RADII.pill, borderWidth: 1, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: RADII.pill },
});
