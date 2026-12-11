import React, { useEffect, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { BuyerNoticeBanner, BuyerPageLayout, BuyerSkeleton } from '../../components/buyer';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { ErrorState, EmptyState, OfflineBanner } from '../../components/ui/States';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { BuyerOrderTab, BuyerReservationSummary } from '../../types/buyer';
import type { P12BuyerOrdersScreenProps } from '../../types/navigation';
import { formatCop } from '../../utils/formatters';
import { SafeImage } from '../../components/ui/SafeImage';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { BuyerOrderCard } from './components/BuyerOrderCard';
import { BuyerReservationCard } from './components/BuyerReservationCard';
import { BuyerOrderTabs } from './components/BuyerOrderTabs';
import { OrderDetailModal } from './components/OrderDetailModal';

const WEB_STICKY_STYLE: StyleProp<ViewStyle> = Platform.OS === 'web'
  ? ({ position: 'sticky', top: 84, alignSelf: 'flex-start' } as unknown as ViewStyle)
  : undefined;

export function P12BuyerOrdersScreen({
  uiState,
  errorInfo,
  activeTab,
  orders,
  reservations,
  cartSummary,
  initialOrderId,
  isSubmittingActionId,
  bannerNotice,
  activeDockTab = 'bag',
  onTabChange,
  onSelectProduct,
  onCancelReservation,
  onExploreCatalog,
  onReturnOrder,
  onCancelOrder,
  returnableOrderCode, reviews, onReview,
  onOpenCart,
  onNavigateBuyer,
  onSelectDockTab,
  onRetry,
}: P12BuyerOrdersScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BuyerReservationSummary | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const activeOrders = orders.filter((order) => order.status === 'preparing' || order.status === 'in_transit');
  const historyOrders = orders.filter((order) => order.status === 'delivered' || order.status === 'cancelled');
  const activeReservations = reservations.filter((item) => item.status === 'active' || item.status === 'pending_deposit');
  const selectedOrder = orders.find((order) => order.id === selectedOrderId) ?? null;
  const counts: Readonly<Record<BuyerOrderTab, number>> = { active: activeOrders.length, history: historyOrders.length, reservations: activeReservations.length };
  const visibleOrders = activeTab === 'active' ? activeOrders : historyOrders;
  const sectionTitle = activeTab === 'active' ? 'Pedidos recientes' : activeTab === 'history' ? 'Historial de compras' : 'Tus reservas';

  useEffect(() => {
    if (initialOrderId) setSelectedOrderId(initialOrderId);
  }, [initialOrderId]);

  const confirmCancel = async (): Promise<void> => {
    if (!cancelTarget) return;
    const cancelled = await onCancelReservation(cancelTarget.id);
    if (cancelled) {
      setCancelTarget(null);
      setCancelError(null);
    } else {
      setCancelError('No pudimos cancelar la reserva en este momento.');
    }
  };

  const orderPanel = (
    <View nativeID="p12-order-tabs-panel" role={Platform.OS === 'web' ? 'tabpanel' : undefined} aria-labelledby={`p12-order-tabs-${activeTab}-tab`} style={styles.orderPanel}>
      <View style={styles.sectionHeading}>
        <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>{sectionTitle}</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{activeTab === 'reservations' ? `${activeReservations.length} reservas` : `${visibleOrders.length} pedidos`}</Text>
      </View>
      {activeTab === 'reservations' ? (
        activeReservations.length > 0 ? activeReservations.slice(0, 5).map((reservation) => <BuyerReservationCard key={reservation.id} reservation={reservation} isSubmitting={isSubmittingActionId === reservation.id} onSelectProduct={onSelectProduct} onCancel={(id) => { setCancelTarget(activeReservations.find((item) => item.id === id) ?? null); setCancelError(null); }} />) : (
          <EmptyState testID="p12-empty-reservations" title="No tienes reservas registradas" description="Explora productos que puedas reservar con condiciones claras." actionLabel="Ver productos reservables" onAction={onExploreCatalog} icon="bag" />
        )
      ) : (
        visibleOrders.length > 0 ? visibleOrders.slice(0, 5).map((order) => <BuyerOrderCard key={order.id} order={order} onPress={setSelectedOrderId} />) : (
          <EmptyState testID={`p12-empty-${activeTab}`} title={activeTab === 'active' ? 'No tienes pedidos activos' : 'Aún no tienes compras completadas'} description="Cuando haya movimientos en esta sección, podrás revisarlos aquí." actionLabel="Explorar catálogo" onAction={onExploreCatalog} icon="bag" />
        )
      )}
    </View>
  );

  let content: React.ReactNode;
  if (uiState === 'loading') {
    content = <BuyerSkeleton variant="orders" testID="p12-skeleton" />;
  } else if (uiState === 'error') {
    content = <ErrorState testID="p12-error-state" title={errorInfo?.title ?? 'No pudimos cargar tus pedidos y compras'} message={errorInfo?.message ?? 'Inténtalo de nuevo en unos instantes.'} onRetry={onRetry} />;
  } else if (uiState === 'empty') {
    content = <EmptyState testID="p12-empty-state" title="Aún no hay movimientos" description="Tus pedidos y reservas aparecerán aquí cuando realices una compra." actionLabel="Explorar catálogo" onAction={onExploreCatalog} icon="bag" />;
  } else {
    content = (
      <>
        {uiState === 'offline' ? <OfflineBanner testID="p12-offline-banner" message="Sin conexión a internet. Mostrando tus pedidos y reservas recientes." onRetry={onRetry} /> : null}
        <BuyerNoticeBanner notice={bannerNotice} testID="p12-banner-notice" />
        <View style={styles.titleBlock}>
          <Text testID="p12-heading" role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 1 : undefined} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>Pedidos y compras</Text>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>Revisa tu carrito listo, el estado de tus envíos y tus reservas.</Text>
        </View>
        <View style={[styles.columns, responsive.width >= 1024 ? styles.desktopColumns : null]}>
          <View style={[styles.cartColumn, responsive.width >= 1024 ? styles.stickyCart : null, responsive.width >= 1024 ? WEB_STICKY_STYLE : null]}>
            <CartReadyCard summary={cartSummary} onOpenCart={onOpenCart} onExploreCatalog={onExploreCatalog} />
          </View>
          <View style={styles.listColumn}>
            <BuyerOrderTabs value={activeTab} counts={counts} onChange={onTabChange} />
            {orderPanel}
          </View>
        </View>
      </>
    );
  }

  return (
    <>
      <BuyerPageLayout testID="p12" activeDestination="orders" activeDockTab={activeDockTab} bagCount={cartSummary.totalItems} onNavigate={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab}>
        {content}
      </BuyerPageLayout>
      <OrderDetailModal visible={Boolean(selectedOrder)} order={selectedOrder} activeTab={activeTab} onClose={() => setSelectedOrderId(null)} onSelectProduct={onSelectProduct} onReturn={selectedOrder?.status === 'delivered' && selectedOrder.orderCode === returnableOrderCode ? onReturnOrder : undefined} onCancelOrder={selectedOrder?.status === 'preparing' && onCancelOrder && uiState !== 'offline' ? () => onCancelOrder(selectedOrder.id) : undefined} reviewedProductIds={(reviews ?? []).filter((review) => review.orderId === selectedOrder?.id).map((review) => review.productId)} onReview={selectedOrder && onReview && uiState !== 'offline' ? (productId, rating, comment) => onReview(selectedOrder.id, productId, rating, comment) : undefined} />
      <AccessibleModal visible={Boolean(cancelTarget)} onClose={() => setCancelTarget(null)} title="Cancelar esta reserva?" subtitle="La cancelación se registra solo en esta previsualización." placement={responsive.isMobileLayout ? 'sheet' : 'center'} maxWidth={420} testID="p12-cancel-reservation-modal">
        <View style={styles.cancelModal}>
          <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>{cancelTarget?.reservationCode} · {cancelTarget?.productName}</Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>Podrás volver a revisar el producto en el catálogo. No se guardan datos de pago en este flujo.</Text>
          {cancelError ? <Text role="alert" style={[typography.micro, { color: colors.statusDanger }]}>{cancelError}</Text> : null}
          <View style={styles.cancelActions}><Button variant="secondary" label="Conservar reserva" onPress={() => setCancelTarget(null)} style={styles.cancelButton} /><Button variant="primary" label="Confirmar cancelación" isSubmitting={isSubmittingActionId === cancelTarget?.id} onPress={() => void confirmCancel()} style={styles.cancelButton} /></View>
        </View>
      </AccessibleModal>
    </>
  );
}

function CartReadyCard({ summary, onOpenCart, onExploreCatalog }: { readonly summary: P12BuyerOrdersScreenProps['cartSummary']; readonly onOpenCart: () => void; readonly onExploreCatalog: () => void }): React.JSX.Element {
  const { colors, typography } = useTheme();
  const item = summary.items[0];
  return (
    <SurfaceCard testID="p12-cart-ready" borderRadius={RADII.hero} elevation="card" contentStyle={styles.cartCard}>
      <View style={styles.cartHeading}><Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>Compra actual</Text><Text style={[typography.micro, styles.cartPill, { color: colors.textPrimary, backgroundColor: colors.bgAccentSoft }]}>Carrito listo</Text></View>
      {item ? (
        <View style={styles.cartItem}>
          <SafeImage source={item.product.media[0].source} alt={item.product.media[0].alt} width={52} height={52} aspectRatio="1/1" fitMode="contain" borderRadius={RADII.md} padding={2} style={styles.cartImage} />
          <View style={styles.cartCopy}><Text numberOfLines={2} style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{summary.totalItems} {summary.totalItems === 1 ? 'unidad' : 'unidades'} en tu carrito</Text><Text style={[typography.micro, { color: colors.textSecondary }]}>IVA incluido · Envío calculado al confirmar</Text></View>
        </View>
      ) : <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>Aún no tienes productos en tu carrito.</Text>}
      <Text style={[typography.sectionTitle, styles.cartTotal, { color: colors.priceTextOnSurface }, TABULAR_NUMS_STYLE]}>{formatCop(summary.subtotalCop)}</Text>
      <Text style={[typography.micro, { color: colors.textSecondary }]}>Subtotal · IVA incluido</Text>
      <Button fullWidth variant={item ? 'primary' : 'secondary'} label={item ? 'Ir al carrito' : 'Explorar catálogo'} onPress={item ? onOpenCart : onExploreCatalog} />
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  titleBlock: { gap: 5 },
  columns: { width: '100%', gap: 16 },
  desktopColumns: { flexDirection: 'row', alignItems: 'flex-start' },
  cartColumn: { width: '100%' },
  stickyCart: { width: '36%' },
  listColumn: { flex: 1, minWidth: 0, gap: 14 },
  orderPanel: { width: '100%', gap: 12 },
  sectionHeading: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  cartCard: { padding: 18, gap: 10 },
  cartHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  cartPill: { borderRadius: RADII.pill, paddingHorizontal: 10, paddingVertical: 5, fontWeight: '600' },
  cartItem: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  cartImage: { width: 52, height: 52, flexShrink: 0 },
  cartCopy: { flex: 1, minWidth: 0, gap: 3 },
  cartTotal: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  cancelModal: { gap: 12 },
  cancelActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cancelButton: { flex: 1, minWidth: 130 },
});
