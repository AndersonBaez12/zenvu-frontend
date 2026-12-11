import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import type { CompanyProductStatus } from '../../types/company';
import { Icon } from '../icons/Icons';

export interface CompanyStatusBadgeProps {
  readonly status: CompanyProductStatus;
  readonly testID?: string;
}

const STATUS_COPY: Readonly<Record<CompanyProductStatus, string>> = {
  available: 'Disponible',
  low_stock: 'Bajo',
  out_of_stock: 'Agotado',
};

export function CompanyStatusBadge({ status, testID }: CompanyStatusBadgeProps): React.JSX.Element {
  const { colors, typography, components } = useTheme();
  const tone = status === 'available'
    ? { foreground: colors.statusSuccess, background: colors.statusSuccessBg, border: colors.statusSuccessBorder, icon: 'check' as const }
    : status === 'low_stock'
      ? { foreground: colors.statusWarning, background: colors.statusWarningBg, border: colors.statusWarningBorder, icon: 'alert' as const }
      : { foreground: colors.statusDanger, background: colors.statusDangerBg, border: colors.statusDangerBorder, icon: 'alert' as const };

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Estado de inventario: ${STATUS_COPY[status]}`}
      role={Platform.OS === 'web' ? 'status' : undefined}
      style={[styles.badge, { backgroundColor: tone.background, borderColor: tone.border, borderWidth: components.statusBorderWidth }]}
    >
      <Icon name={tone.icon} size={13} color={tone.foreground} />
      <Text style={[typography.micro, styles.label, { color: tone.foreground }]}>{STATUS_COPY[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { minHeight: 28, alignSelf: 'flex-start', borderRadius: RADII.pill, paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center', gap: 4 },
  label: { fontWeight: '700' },
});
