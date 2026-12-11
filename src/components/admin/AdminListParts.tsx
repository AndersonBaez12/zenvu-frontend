import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import type { AdminCompany, AdminCompanyStatus, AdminEvent } from '../../types/admin';
import { Icon } from '../icons/Icons';
import { SurfaceCard } from '../ui/SurfaceCard';

export const COMPANY_STATUS_LABEL: Record<AdminCompanyStatus, string> = {
  active: 'Activa',
  pending: 'Pendiente',
  suspended: 'Suspendida',
  rejected: 'Rechazada',
};

export function CompanyStatusBadge({ status }: { readonly status: AdminCompanyStatus }): React.JSX.Element {
  const { colors, typography, components } = useTheme();
  const tone = status === 'active'
    ? [colors.statusSuccess, colors.statusSuccessBg, colors.statusSuccessBorder]
    : status === 'pending'
      ? [colors.statusWarning, colors.statusWarningBg, colors.statusWarningBorder]
      : [colors.statusDanger, colors.statusDangerBg, colors.statusDangerBorder];
  return (
    <View style={[styles.badge, { backgroundColor: tone[1], borderColor: tone[2], borderWidth: components.borderWidth }]}>
      <Text style={[typography.micro, styles.bold, { color: tone[0] }]}>{COMPANY_STATUS_LABEL[status]}</Text>
    </View>
  );
}

/** Inicial, nombre y NIT. Con `onPress`, toda la fila abre la ficha. */
export function CompanyIdentity({ company }: { readonly company: AdminCompany }): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <>
      <View style={[styles.initial, { backgroundColor: colors.bgAccentSoft }]}>
        <Text style={[typography.sectionTitle, { color: colors.textPrimary }]}>{company.name.charAt(0)}</Text>
      </View>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{company.name}</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>NIT {company.nit}</Text>
      </View>
    </>
  );
}

export interface PressableRowProps {
  readonly children: React.ReactNode;
  readonly accessibilityLabel: string;
  readonly onPress: () => void;
  readonly testID: string;
  readonly expanded?: boolean;
}

export function PressableRow({ children, accessibilityLabel, onPress, testID, expanded }: PressableRowProps): React.JSX.Element {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      {...(Platform.OS === 'web' && expanded !== undefined ? ({ 'aria-expanded': expanded } as object) : {})}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[styles.row, getWebFocusRingStyle(focused, colors.focusRing)]}
    >
      {children}
    </Pressable>
  );
}

/** Tarjeta con filas separadas por una línea fina. */
export function RowCard({ children }: { readonly children: React.ReactNode }): React.JSX.Element {
  const { colors } = useTheme();
  const rows = React.Children.toArray(children);
  return (
    <SurfaceCard borderRadius={RADII.card} contentStyle={styles.rowCard}>
      {rows.map((row, index) => (
        <View key={index} style={index < rows.length - 1 ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider } : null}>{row}</View>
      ))}
    </SurfaceCard>
  );
}

export function LinkRow({ title, detail, value, onPress, testID }: { readonly title: string; readonly detail: string; readonly value?: string; readonly onPress: () => void; readonly testID: string }): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <PressableRow testID={testID} accessibilityLabel={`${title}${value ? `: ${value}` : ''}. ${detail}`} onPress={onPress}>
      <View style={styles.copy}>
        <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>{detail}</Text>
      </View>
      {value ? <Text style={[typography.sectionTitle, { color: colors.textPrimary }]}>{value}</Text> : null}
      <Icon name="chevron-right" size={17} color={colors.textSecondary} />
    </PressableRow>
  );
}

const LEVEL_LABEL = { ok: 'Normal', warn: 'Atención', bad: 'Alerta' } as const;

export function EventRow({ event, time }: { readonly event: AdminEvent; readonly time: string }): React.JSX.Element {
  const { colors, typography } = useTheme();
  const tone = event.level === 'ok' ? colors.statusSuccess : event.level === 'warn' ? colors.statusWarning : colors.statusDanger;
  return (
    <View testID={`admin-event-${event.id}`} accessible accessibilityLabel={`${LEVEL_LABEL[event.level]}: ${event.title}. ${event.detail}. ${time}`} style={styles.event}>
      <View style={[styles.dot, { backgroundColor: tone }]} />
      <View style={styles.copy}>
        <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{event.title}</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>{event.detail}</Text>
      </View>
      <Text style={[typography.micro, { color: colors.textSecondary }]}>{time}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  rowCard: { paddingHorizontal: 16, paddingVertical: 4 },
  event: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  dot: { width: 10, height: 10, borderRadius: RADII.pill, flexShrink: 0 },
  badge: { borderRadius: RADII.pill, paddingHorizontal: 10, paddingVertical: 3 },
  bold: { fontWeight: '700' },
  semibold: { fontWeight: '600' },
  initial: { width: 40, height: 40, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: RADII.md },
});
