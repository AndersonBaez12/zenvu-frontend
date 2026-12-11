import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { getPressFeedbackStyle, MOTION_SCALE } from '../../../theme/motion';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { BuyerDashboardKpis, BuyerOrderTab } from '../../../types/buyer';
import { BuyerIcon, type BuyerIconName } from '../../../components/buyer/BuyerIcons';
import { Icon } from '../../../components/icons/Icons';
import { CountUp } from '../../../components/ui/CountUp';
import { SurfaceCard } from '../../../components/ui/SurfaceCard';

export interface BuyerKpiStripProps {
  readonly kpis: BuyerDashboardKpis;
  readonly onOpenOrdersTab: (tab: BuyerOrderTab) => void;
  readonly onOpenCatalog: () => void;
  readonly compact?: boolean;
  readonly singleColumn?: boolean;
  readonly testID?: string;
}

export function BuyerKpiStrip({ kpis, onOpenOrdersTab, onOpenCatalog, compact = false, singleColumn = false, testID = 'p10-kpi-strip' }: BuyerKpiStripProps): React.JSX.Element {
  const { colors, typography, reduceMotion } = useTheme();
  const [focusedTile, setFocusedTile] = React.useState<string | null>(null);
  const [hoveredTile, setHoveredTile] = React.useState<string | null>(null);
  const tiles: readonly { label: string; value: number; icon: BuyerIconName | 'heart'; action?: () => void; detail?: string; tone: 'accent' | 'warning' }[] = [
    { label: 'En camino', value: kpis.inTransitCount, icon: 'truck', action: () => onOpenOrdersTab('active'), tone: 'accent' },
    { label: 'Favoritos', value: kpis.favoritesCount, icon: 'heart', action: onOpenCatalog, tone: 'accent' },
    { label: 'Reservas', value: kpis.pendingReservationsCount, icon: 'calendar', action: () => onOpenOrdersTab('reservations'), tone: 'warning' },
    { label: 'Notificaciones', value: kpis.unreadNotificationsCount, icon: 'bell', detail: 'Sin leer', tone: 'accent' },
  ];
  return (
    <View testID={testID} style={[styles.grid, compact ? styles.compactGrid : null, singleColumn ? styles.singleColumn : null]}>
      {tiles.map((item, index) => {
        const tile = (
          <SurfaceCard borderRadius={RADII.card} elevation="card" style={styles.tileSurface} contentStyle={[styles.tile, compact ? styles.compactTile : { minHeight: 112 }]}>
            {compact ? null : <View style={[styles.iconWrap, { backgroundColor: item.tone === 'warning' ? colors.statusWarningBg : colors.bgAccentSoft }]}>
              {item.icon === 'heart' ? <Icon name="heart-filled" size={18} color={colors.accentIcon} /> : <BuyerIcon name={item.icon} size={18} color={item.tone === 'warning' ? colors.statusWarning : colors.accentIcon} />}
            </View>}
            <CountUp value={item.value} style={[typography.sectionTitle, styles.value, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]} />
            <Text style={[typography.micro, styles.label, { color: colors.textSecondary }]}>{compact && item.label === 'Notificaciones' ? 'Avisos' : item.label}</Text>
            {item.detail ? <Text style={[typography.micro, styles.label, { color: colors.textSecondary }]}>{item.detail}</Text> : null}
          </SurfaceCard>
        );
        return item.action ? (
          <Pressable
            key={item.label}
            testID={`${testID}-item-${index}`}
            accessibilityRole="button"
            accessibilityLabel={`${item.value} ${item.label}`}
            onPress={item.action}
            onFocus={() => setFocusedTile(item.label)}
            onBlur={() => setFocusedTile((current) => current === item.label ? null : current)}
            onHoverIn={Platform.OS === 'web' ? () => setHoveredTile(item.label) : undefined}
            onHoverOut={Platform.OS === 'web' ? () => setHoveredTile(null) : undefined}
            style={({ pressed }) => [styles.tilePressable, compact ? styles.compactPressable : null, getPressFeedbackStyle(pressed, reduceMotion, MOTION_SCALE.cardPress, hoveredTile === item.label), getWebFocusRingStyle(focusedTile === item.label, colors.focusRing)]}
          >
            {tile}
          </Pressable>
        ) : (
          <View key={item.label} testID={`${testID}-item-${index}`} accessible accessibilityLabel={`${item.value} ${item.label}. ${item.detail ?? ''}`} style={[styles.tilePressable, compact ? styles.compactPressable : null]}>
            {tile}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  compactGrid: { gap: 10 },
  singleColumn: { flexDirection: 'column' },
  tilePressable: { width: '48%', flexGrow: 1, minWidth: 130, borderRadius: RADII.card },
  pressed: { opacity: 0.82 },
  tileSurface: { flex: 1 },
  tile: { gap: 6, padding: 14, alignItems: 'flex-start' },
  compactTile: { gap: 0, paddingVertical: 10, paddingHorizontal: 4, alignItems: 'center' },
  compactPressable: { width: '22%', minWidth: 0, flexBasis: 0 },
  iconWrap: { width: 32, height: 32, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  value: { fontSize: 24, lineHeight: 28, fontWeight: '700' },
  label: { fontWeight: '500' },
});
