import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../components/icons/Icons';
import { Button } from '../../components/ui/Button';
import { CountUp } from '../../components/ui/CountUp';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { CompanyDashboardData } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { formatCop } from '../../utils/formatters';

export interface P30CompanyDashboardScreenProps {
  readonly uiState: UiAsyncState;
  readonly dashboard: CompanyDashboardData;
  readonly onOpenInventory: () => void;
  readonly onViewAllOrders: () => void;
  readonly onOpenReservations?: () => void;
  readonly onOpenOffers?: () => void;
  readonly onRetry: () => void;
}

function compactRevenue(amountCop: number): string {
  const millions = amountCop / 1_000_000;
  const formatted = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 }).format(millions);
  return `$ ${formatted} M`;
}

export function P30CompanyDashboardScreen({
  uiState,
  dashboard,
  onOpenInventory,
  onViewAllOrders,
  onOpenReservations,
  onOpenOffers,
  onRetry,
}: P30CompanyDashboardScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const [focusedKpi, setFocusedKpi] = useState<string | null>(null);
  if (uiState === 'loading') {
    return (
      <View testID="p30-loading" style={styles.loading}>
        <Skeleton height={118} />
        <Skeleton height={196} />
      </View>
    );
  }
  if (uiState === 'error') {
    return (
      <ErrorState
        testID="p30-error"
        title="No pudimos cargar el panel"
        message="Intenta cargar los datos comerciales de nuevo."
        onRetry={onRetry}
      />
    );
  }
  if (uiState === 'empty') {
    return (
      <EmptyState
        testID="p30-empty"
        title="Aún no hay actividad"
        description="Cuando tu tienda reciba pedidos, verás aquí el resumen comercial."
        icon="bag"
        actionLabel="Abrir catálogo"
        onAction={onOpenInventory}
      />
    );
  }

  const kpis = [
    { label: responsive.isMobileLayout ? 'Ventas del mes' : 'Ingresos del mes', value: compactRevenue(dashboard.kpis.monthlyRevenueCop), icon: 'bag' as const },
    { label: responsive.isMobileLayout ? 'Por preparar' : 'Pedidos pendientes', value: String(dashboard.kpis.pendingOrders), icon: 'clock' as const },
    { label: responsive.isMobileLayout ? 'Pocas unidades' : 'Stock bajo', value: String(dashboard.kpis.lowStockProducts), icon: 'alert' as const },
    { label: 'Envíos', value: String(dashboard.kpis.shipments), icon: 'package' as const },
    { label: 'Promociones', value: String(dashboard.kpis.promotions), icon: 'sparkle' as const },
    { label: 'Con reserva', value: String(dashboard.kpis.reservations), icon: 'refresh' as const },
  ] as const;

  const headingLevel = responsive.isMobileLayout ? 1 : 2;
  const subHeadingLevel = responsive.isMobileLayout ? 2 : 3;
  const recentOrders = dashboard.recentOrders.slice(0, 4);

  return (
    <View testID="p30-content" style={styles.content}>
      {uiState === 'offline' ? (
        <OfflineBanner
          testID="p30-offline"
          message={responsive.isMobileLayout
            ? 'Sin conexión. Mostrando el resumen más reciente disponible.'
            : 'Sin conexión. Mostrando el último resumen de TechStore.'}
          onRetry={onRetry}
        />
      ) : null}

      <View style={styles.intro}>
        <Text
          role={Platform.OS === 'web' ? 'heading' : undefined}
          aria-level={Platform.OS === 'web' ? headingLevel : undefined}
          accessibilityRole="header"
          style={[
            responsive.isMobileLayout ? typography.pageTitle : typography.sectionTitle,
            { color: colors.textPrimary },
          ]}
        >
          TechStore
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          {responsive.isMobileLayout ? 'Resumen del mes' : 'Tienda verificada · Resumen comercial'}
        </Text>
      </View>

      <View testID="p30-kpis" style={styles.kpiGrid}>
        {kpis.map((item, index) => (
          <SurfaceCard
            key={item.label}
            testID={`p30-kpi-${index}`}
            elevation="card"
            borderRadius={RADII.card}
            style={[styles.kpiSurface, responsive.isMobileLayout ? null : styles.kpiSurfaceDesktop]}
            contentStyle={styles.kpiCard}
          >
            <View style={[styles.iconWrap, { backgroundColor: colors.bgAccentSoft }]}>
              <Icon name={item.icon} size={17} color={colors.accentIcon} />
            </View>
            <CountUp value={item.value} style={[typography.sectionTitle, styles.kpiValue, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]} />
            <Text style={[typography.micro, styles.kpiLabel, { color: colors.textSecondary }]}>
              {item.label}
            </Text>
            {(item.label === 'Con reserva' && onOpenReservations) || (item.label === 'Promociones' && onOpenOffers) ? (
              <Pressable
                testID={item.label === 'Con reserva' ? 'p30-open-reservations' : 'p30-open-offers'}
                accessibilityRole="button"
                accessibilityLabel={item.label === 'Con reserva' ? `Ver reservas, ${item.value} productos con reserva` : `Ver promociones, ${item.value}`}
                onPress={item.label === 'Con reserva' ? onOpenReservations : onOpenOffers}
                onFocus={() => setFocusedKpi(item.label)}
                onBlur={() => setFocusedKpi(null)}
                style={[StyleSheet.absoluteFill, styles.kpiHit, getWebFocusRingStyle(focusedKpi === item.label, colors.focusRing)]}
              />
            ) : null}
          </SurfaceCard>
        ))}
      </View>

      <SurfaceCard testID="p30-recent-orders" contentStyle={styles.ordersCard}>
        <View style={styles.sectionHeading}>
          <View style={styles.headingCopy}>
            <Text
              role={Platform.OS === 'web' ? 'heading' : undefined}
              aria-level={Platform.OS === 'web' ? subHeadingLevel : undefined}
              accessibilityRole="header"
              style={[typography.sectionTitle, { color: colors.textPrimary }]}
            >
              {responsive.isMobileLayout ? 'Pedidos recientes' : 'Órdenes recientes'}
            </Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>
              {responsive.isMobileLayout
                ? `${recentOrders.length} recientes`
                : `${recentOrders.length} órdenes prioritarias`}
            </Text>
          </View>
          <Button testID="p30-view-all-orders" variant="ghost" label="Ver todas" onPress={onViewAllOrders} />
        </View>
        <View style={styles.orderList}>
          {recentOrders.map((order, index) => (
            <View
              key={order.id}
              testID={`p30-order-${index}`}
              style={[
                styles.orderRow,
                index < recentOrders.length - 1
                  ? { borderBottomColor: colors.divider, borderBottomWidth: StyleSheet.hairlineWidth }
                  : null,
              ]}
            >
              <View style={styles.orderCopy}>
                <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '700' }]}>
                  {order.orderCode}
                </Text>
                <Text numberOfLines={1} style={[typography.micro, { color: colors.textSecondary }]}>
                  {order.customerLabel} · {order.status}
                </Text>
              </View>
              <Text style={[typography.micro, styles.orderTotal, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]}>
                {formatCop(order.totalCop)}
              </Text>
            </View>
          ))}
        </View>
      </SurfaceCard>

      <Button
        testID="p30-open-inventory"
        label={responsive.isMobileLayout ? 'Ver mi catálogo' : 'Abrir catálogo e inventario'}
        onPress={onOpenInventory}
        fullWidth
        style={styles.ctaButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[4] },
  loading: { gap: SPACING[3] },
  intro: { gap: 4 },
  kpiGrid: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiSurface: { width: '47%', flexGrow: 1, minWidth: 120 },
  kpiSurfaceDesktop: { width: '31%' },
  kpiCard: { width: '100%', minHeight: 98, padding: 13, gap: 6 },
  iconWrap: { width: 30, height: 30, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  kpiHit: { borderRadius: RADII.card },
  kpiValue: { fontSize: 19, lineHeight: 24, fontWeight: '700' },
  kpiLabel: { fontWeight: '600' },
  ordersCard: { gap: 10, padding: 16 },
  sectionHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  headingCopy: { flex: 1, minWidth: 130, gap: 2 },
  orderList: { width: '100%' },
  orderRow: { minHeight: 56, width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 8 },
  orderCopy: { flex: 1, minWidth: 0, gap: 3 },
  orderTotal: { flexShrink: 0, fontWeight: '600' },
  ctaButton: { minHeight: 50 },
});
