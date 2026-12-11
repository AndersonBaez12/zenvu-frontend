import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { CompanyOrderCard } from '../../components/company/CompanyOrderCard';
import { CompanyOrderTable } from '../../components/company/CompanyOrderTable';
import { Button } from '../../components/ui/Button';
import { PAGE_SIZES, Pagination, paginate, type PageSize } from '../../components/ui/Pagination';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useResponsive } from '../../hooks/useResponsive';
import { useUrlNumber, useUrlState } from '../../hooks/useUrlState';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { CompanyOrderSummary } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { formatBogotaDate } from '../../utils/formatters';

type OrderStatus = CompanyOrderSummary['status'];

const TABS: readonly { readonly id: OrderStatus; readonly label: string; readonly heading: string }[] = [
  { id: 'Pendiente', label: 'Entrantes', heading: 'Por atender' },
  { id: 'En preparación', label: 'En preparación', heading: 'En preparación' },
  { id: 'Enviado', label: 'Enviados', heading: 'Enviados' },
];

export interface P32CompanyOrdersScreenProps {
  readonly uiState: UiAsyncState;
  readonly orders: readonly CompanyOrderSummary[];
  readonly storeName: string;
  readonly onOpenOrder: (orderId: string) => void;
  readonly onRetry: () => void;
  readonly initialStatus?: OrderStatus;
  readonly onStatusChange?: (status: OrderStatus) => void;
  readonly selectedOrderId?: string;
  /** Detalle del pedido elegido; en escritorio se muestra al lado de la tabla. */
  readonly detail?: React.ReactNode;
  readonly onCloseDetail?: () => void;
  readonly onOpenGuides?: () => void;
  readonly onOpenReturns?: () => void;
}

export function P32CompanyOrdersScreen({ uiState, orders, storeName, onOpenOrder, onRetry, initialStatus = 'Pendiente', onStatusChange, selectedOrderId, detail, onCloseDetail, onOpenGuides, onOpenReturns }: P32CompanyOrdersScreenProps): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast, reduceTransparency } = useTheme();
  const [status, setStatus] = useState<OrderStatus>(initialStatus);
  const [focused, setFocused] = useState<string | null>(null);
  const [page, setPage] = useUrlNumber('p32.pagina', 1);
  const [pageSize, setPageSizeValue] = useUrlState<PageSize>('p32.por', PAGE_SIZES[0], PAGE_SIZES);
  const setPageSize = (next: PageSize): void => { setPageSizeValue(next); setPage(1); };
  const { isMobileLayout } = useResponsive();
  const drawerRef = useRef<View>(null);
  const openOrderId = detail ? selectedOrderId : undefined;
  const openOrderCode = orders.find((order) => order.id === openOrderId)?.orderCode;
  const closeRef = useRef<() => void>(() => undefined);
  closeRef.current = () => {
    onCloseDetail?.();
    if (Platform.OS !== 'web') return;
    // El foco vuelve a la fila; si el pedido cambió de pestaña, a la pestaña actual
    setTimeout(() => {
      const row = document.querySelector<HTMLElement>(`[data-testid="p32-order-${openOrderCode}"]`);
      (row ?? document.querySelector<HTMLElement>(`[data-testid="p32-tab-${status}"]`))?.focus();
    }, 0);
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || !openOrderId) return undefined;
    const node = drawerRef.current as unknown as HTMLElement | null;
    if (!node) return undefined;
    node.tabIndex = -1;
    node.focus();
    const handleKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') closeRef.current();
    };
    node.addEventListener('keydown', handleKey);
    return () => node.removeEventListener('keydown', handleKey);
  }, [openOrderId]);

  if (uiState === 'loading') {
    return (
      <View testID="p32-loading" style={styles.content}>
        <Skeleton height={52} />
        <Skeleton height={102} />
        <Skeleton height={102} />
      </View>
    );
  }
  if (uiState === 'error') {
    return <ErrorState testID="p32-error" title="No pudimos cargar los pedidos" message="Intenta cargar los pedidos de tu tienda otra vez." onRetry={onRetry} />;
  }
  if (uiState === 'empty' || orders.length === 0) {
    return <EmptyState testID="p32-empty" title="Aún no tienes pedidos" description="Cuando alguien compre en tu tienda, el pedido aparecerá aquí." icon="package" actionLabel="Actualizar" onAction={onRetry} />;
  }

  // El pedido que más lleva esperando va primero.
  const sorted = [...orders].sort((a, b) => a.createdAtIso.localeCompare(b.createdAtIso));
  const pending = sorted.filter((order) => order.status === 'Pendiente');
  const inTab = (order: CompanyOrderSummary, tab: OrderStatus): boolean => order.status === tab || (tab === 'Enviado' && order.status === 'Entregado');
  const matching = sorted.filter((order) => inTab(order, status));
  const paged = paginate(matching, page, Number(pageSize));
  const visible = paged.rows;
  const current = TABS.find((tab) => tab.id === status);
  const oldest = pending[0];
  const summary = oldest
    ? `${pending.length} por atender. El más antiguo, del ${formatBogotaDate(new Date(oldest.createdAtIso))}.`
    : 'No tienes pedidos por atender.';

  const selectedOrder = detail ? orders.find((order) => order.id === selectedOrderId) : undefined;

  const list = (
    <View testID="p32-content" style={[styles.content, selectedOrder ? styles.main : null]}>
      {uiState === 'offline' ? <OfflineBanner testID="p32-offline" message="Sin conexión. Mostrando los últimos pedidos cargados." onRetry={onRetry} /> : null}

      <View style={styles.intro}>
        <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 1 : undefined} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
          Pedidos de tu tienda
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>{summary}</Text>
      </View>

      <View
        role={Platform.OS === 'web' ? 'tablist' : undefined}
        style={[
          styles.track,
          {
            backgroundColor: isHighContrast || reduceTransparency || isDark ? colors.bgSubtle : 'rgba(255, 255, 255, 0.56)',
            borderColor: isHighContrast ? colors.borderInteractive : isDark ? colors.borderSubtle : colors.divider,
            borderWidth: components.borderWidth,
          },
        ]}
      >
        {TABS.map((tab) => {
          const selected = tab.id === status;
          return (
            <Pressable
              key={tab.id}
              testID={`p32-tab-${tab.id}`}
              {...(Platform.OS === 'web' ? ({ role: 'tab', 'aria-selected': selected } as object) : { accessibilityRole: 'tab' as const })}
              accessibilityState={{ selected }}
              onPress={() => { setStatus(tab.id); setPage(1); onStatusChange?.(tab.id); }}
              onFocus={() => setFocused(tab.id)}
              onBlur={() => setFocused(null)}
              style={[
                styles.tab,
                selected
                  ? {
                      backgroundColor: isHighContrast ? colors.accentBg : colors.bgAccentSoft,
                      borderColor: isHighContrast ? colors.borderInteractive : colors.accentIcon,
                      borderWidth: isHighContrast ? 2 : 1.5,
                    }
                  : null,
                getWebFocusRingStyle(focused === tab.id, colors.focusRing),
              ]}
            >
              <Text style={[typography.micro, { color: selected && isHighContrast ? colors.accentOnBg : colors.textPrimary, fontWeight: selected ? '700' : '500' }]}>{tab.label}</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{sorted.filter((order) => inTab(order, tab.id)).length}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.sectionHeading}>
        <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 2 : undefined} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
          {current?.heading}
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>{visible.length === 1 ? '1 pedido' : `${visible.length} pedidos`}</Text>
      </View>

      {status === 'Enviado' && onOpenGuides ? (
        <Button testID="p32-open-guides" variant="secondary" fullWidth label="Seguimiento y guías" onPress={onOpenGuides} />
      ) : null}
      {onOpenReturns ? <Button testID="p32-open-returns" variant="ghost" fullWidth label="Devoluciones" onPress={onOpenReturns} textStyle={{ color: colors.accentText }} /> : null}

      {visible.length === 0 ? (
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>No hay pedidos en este estado.</Text>
      ) : null}

      {isMobileLayout
        ? visible.map((order) => (
          <CompanyOrderCard key={order.id} testID={`p32-order-${order.orderCode}`} order={order} onPress={onOpenOrder} />
        ))
        : visible.length > 0 ? <CompanyOrderTable key={status} orders={visible} selectedOrderId={selectedOrder?.id} onOpenOrder={onOpenOrder} /> : null}
      {matching.length ? <Pagination testID="p32-pagination" total={matching.length} page={paged.page} pageSize={pageSize} itemLabel="pedidos" onPageChange={setPage} onPageSizeChange={setPageSize} /> : null}

      <Text style={[typography.micro, styles.note, { color: colors.textSecondary }]}>Solo ves los pedidos de {storeName}.</Text>
    </View>
  );

  if (!selectedOrder) return list;

  return (
    <View style={styles.split}>
      {list}
      <SurfaceCard borderRadius={RADII.card} style={styles.drawer} contentStyle={styles.drawerContent}>
        <View ref={drawerRef} testID="p32-drawer" accessibilityLabel={`Pedido ${selectedOrder.orderCode}`} style={styles.content}>
          <View style={styles.sectionHeading}>
            <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 2 : undefined} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
              {selectedOrder.orderCode}
            </Text>
            <Button testID="p32-drawer-close" variant="ghost" label="Cerrar" onPress={() => closeRef.current()} />
          </View>
          {detail}
        </View>
      </SurfaceCard>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  intro: { gap: 4 },
  track: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 4, padding: 4, borderRadius: RADII.pill },
  tab: { flexGrow: 1, minHeight: TOUCH_TARGETS.min, borderRadius: RADII.pill, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  sectionHeading: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  note: { textAlign: 'center' },
  split: { width: '100%', flexDirection: 'row', alignItems: 'flex-start', gap: SPACING[3] },
  main: { width: undefined, flex: 1, minWidth: 0 },
  drawer: { width: 320, flexShrink: 0 },
  drawerContent: { padding: SPACING[2] },
});
