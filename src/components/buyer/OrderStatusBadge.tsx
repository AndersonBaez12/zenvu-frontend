import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import type { BuyerOrderStatus, BuyerReservationStatus } from '../../types/buyer';
import { BuyerIcon, type BuyerIconName } from './BuyerIcons';

type Status = BuyerOrderStatus | BuyerReservationStatus;

const STATUS_PRESENTATION: Record<Status, { label: string; icon: BuyerIconName; tone: 'info' | 'success' | 'warning' | 'danger' }> = {
  preparing: { label: 'En preparación', icon: 'calendar', tone: 'warning' },
  in_transit: { label: 'En tránsito', icon: 'truck', tone: 'info' },
  delivered: { label: 'Entregado', icon: 'bookmark-check', tone: 'success' },
  cancelled: { label: 'Cancelado', icon: 'info', tone: 'danger' },
  pending_deposit: { label: 'Abono pendiente', icon: 'calendar', tone: 'warning' },
  active: { label: 'Reserva activa', icon: 'bookmark-check', tone: 'success' },
  converted: { label: 'Convertida en pedido', icon: 'bookmark-check', tone: 'info' },
  expired: { label: 'Reserva vencida', icon: 'info', tone: 'danger' },
};

export interface OrderStatusBadgeProps {
  readonly status: Status;
  readonly testID?: string;
}

export function OrderStatusBadge({ status, testID }: OrderStatusBadgeProps): React.JSX.Element {
  const { colors, components } = useTheme();
  const presentation = STATUS_PRESENTATION[status];
  const tone = presentation.tone;
  const foreground = tone === 'success'
    ? colors.statusSuccess
    : tone === 'warning'
      ? colors.statusWarning
      : tone === 'danger'
        ? colors.statusDanger
        : colors.accentText;
  const background = tone === 'success'
    ? colors.statusSuccessBg
    : tone === 'warning'
      ? colors.statusWarningBg
      : tone === 'danger'
        ? colors.statusDangerBg
        : colors.bgAccentSoft;

  return (
    <View
      testID={testID}
      accessibilityLabel={`Estado: ${presentation.label}`}
      style={[styles.badge, { backgroundColor: background, borderColor: colors.borderSubtle, borderWidth: components.borderWidth }]}
    >
      <BuyerIcon name={presentation.icon} size={14} color={foreground} />
      <Text style={[styles.label, { color: foreground }]}>{presentation.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: RADII.pill, paddingHorizontal: 9, minHeight: 28, maxWidth: '100%' },
  label: { fontSize: 12, fontWeight: '600', flexShrink: 1 },
});
