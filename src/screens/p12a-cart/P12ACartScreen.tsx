import React, { useMemo, useState } from 'react';
import type { ViewStyle } from 'react-native';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { BuyerIcon, BuyerPageLayout } from '../../components/buyer';
import { Button } from '../../components/ui/Button';
import { DrawCheck, ExitRow } from '../../components/ui/Effects';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { PopIn } from '../../components/ui/Reveal';
import { EmptyState } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useExitList } from '../../hooks/useExitList';
import { useResponsive } from '../../hooks/useResponsive';
import { createBuyerCheckoutQuote } from '../../services/buyerCheckoutService';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { CartItem } from '../../types/buyer';
import type { P12ACartScreenProps } from '../../types/navigation';
import { formatCop } from '../../utils/formatters';
import { CartConfirmDialog } from './components/CartConfirmDialog';
import { PersonalizationSheet } from './components/PersonalizationSheet';
import { CartItemRow } from './components/CartItemRow';

const WEB_STICKY_STYLE: ViewStyle = Platform.OS === 'web'
  ? ({ position: 'sticky', top: 88, alignSelf: 'flex-start' } as unknown as ViewStyle)
  : {};

type ConfirmAction =
  | { readonly kind: 'clear' }
  | { readonly kind: 'remove'; readonly item: CartItem };

export function P12ACartScreen({
  uiState,
  cartSummary,
  bannerNotice,
  onClearCart,
  onContinueToCheckout,
  onNavigateBuyer,
  onOpenCart,
  onSelectDockTab,
  onUpdateCartItemQuantity,
  onRemoveCartItem,
  onUpdatePersonalization,
  onRetry,
}: P12ACartScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const [couponDraft, setCouponDraft] = useState('');
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [editingText, setEditingText] = useState<CartItem | null>(null);
  const quoteResult = useMemo(
    () => createBuyerCheckoutQuote(cartSummary.items, couponCode),
    [cartSummary.items, couponCode],
  );
  const quote = quoteResult.ok ? quoteResult.data : null;

  const vatLabel =
    quote?.vatTreatment === 'included'
      ? 'IVA incluido'
      : quote?.vatTreatment === 'added'
        ? 'IVA añadido (19 %)'
        : 'IVA incluido + añadido';
  const vatDescription =
    quote?.vatTreatment === 'included'
      ? 'El IVA está incluido en los precios de los productos.'
      : quote?.vatTreatment === 'added'
        ? 'El IVA se calcula y añade al subtotal de productos.'
        : 'El IVA está incluido en algunos precios y se añade en otros.';

  const exitList = useExitList();

  const applyCoupon = (): void => {
    const result = createBuyerCheckoutQuote(cartSummary.items, couponDraft);
    if (result.ok) {
      setCouponCode(result.data.couponCode);
      setCouponError(null);
    } else {
      setCouponError(result.error.message);
    }
  };

  const confirmPendingAction = (): void => {
    if (confirmAction?.kind === 'clear') onClearCart();
    if (confirmAction?.kind === 'remove') {
      const removeId = confirmAction.item.lineId ?? confirmAction.item.productId;
      // La fila sale deslizando y plegándose; el borrado real corre al terminar (de inmediato con reduce-motion).
      exitList.exit(removeId, () => onRemoveCartItem?.(removeId));
    }
    setConfirmAction(null);
  };

  return (
    <>
      <BuyerPageLayout
        testID="p12a"
        activeDestination="orders"
        activeDockTab="bag"
        bagCount={cartSummary.totalItems}
        onNavigate={onNavigateBuyer}
        onOpenCart={onOpenCart}
        onSelectDockTab={onSelectDockTab}
      >
        <View style={styles.content}>
          <View style={styles.heading}>
            <Text
              testID="p12a-heading"
              role="heading"
              aria-level={1}
              accessibilityRole="header"
              style={[typography.pageTitle, { color: colors.textPrimary }]}
            >
              Tu carrito
            </Text>
            <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
              Revisa cantidades, cupón y valores antes de confirmar.
            </Text>
          </View>
          {bannerNotice ? (
            <View accessibilityLiveRegion="polite">
              <Text
                style={[
                  typography.micro,
                  { color: bannerNotice.tone === 'danger' ? colors.statusDanger : colors.textSecondary },
                ]}
              >
                {bannerNotice.title} · {bannerNotice.message}
              </Text>
            </View>
          ) : null}

          {cartSummary.items.length === 0 ? (
            <EmptyState
              testID="p12a-empty-cart"
              title="Tu carrito está vacío"
              description="Cuando agregues productos, aquí podrás revisar el total antes del pago."
              actionLabel="Volver al catálogo"
              onAction={() => onNavigateBuyer('catalog')}
              icon="bag"
            />
          ) : (
            <View style={[styles.columns, responsive.width >= 1024 ? styles.desktopColumns : null]}>
              <View style={styles.itemsColumn}>
                {cartSummary.items.map((item) => (
                  <ExitRow key={item.lineId ?? item.productId} exiting={exitList.isExiting(item.lineId ?? item.productId)}>
                    <CartItemRow
                      onEditText={onUpdatePersonalization ? setEditingText : undefined}
                      item={item}
                      onUpdateQuantity={onUpdateCartItemQuantity}
                      onRequestRemove={(target) => setConfirmAction({ kind: 'remove', item: target })}
                    />
                  </ExitRow>
                ))}

                <Button
                  testID="p12a-clear-cart"
                  variant="ghost"
                  label="Vaciar carrito"
                  onPress={() => setConfirmAction({ kind: 'clear' })}
                  textStyle={{ color: colors.textSecondary }}
                />
              </View>

              <View style={[styles.summaryColumn, responsive.width >= 1024 ? [styles.desktopSummaryColumn, WEB_STICKY_STYLE] : null]}>
                <SurfaceCard testID="p12a-totals" contentStyle={styles.summaryCard}>
                  <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
                    Resumen de compra
                  </Text>
                  <View style={styles.couponRow}>
                    <GlassTextField
                      testID="p12a-coupon-input"
                      accessibilityLabel="Código de cupón"
                      value={couponDraft}
                      onChangeText={(value) => {
                        setCouponDraft(value);
                        setCouponError(null);
                        setCouponCode(null);
                      }}
                      placeholder="Código de cupón"
                      autoCapitalize="characters"
                      returnKeyType="done"
                      onSubmitEditing={applyCoupon}
                      leadingIcon={(focused) => (
                        <BuyerIcon name="tag" size={18} color={focused ? colors.accentIcon : colors.textSecondary} />
                      )}
                      ariaInvalid={Boolean(couponError)}
                      ariaDescribedBy={couponError ? 'p12a-coupon-error' : undefined}
                      style={styles.couponFieldWrap}
                    />
                    <Button testID="p12a-apply-coupon" label="Aplicar" variant="secondary" disabled={!couponDraft.trim()} onPress={applyCoupon} style={styles.applyButton} />
                  </View>
                  {couponError ? <Text nativeID="p12a-coupon-error" role="alert" style={[typography.micro, { color: colors.statusDanger }]}>{couponError}</Text> : null}
                  {couponCode ? (
                    <View style={styles.couponApplied}>
                      <PopIn burst>
                        <DrawCheck size={16} color={colors.statusSuccess} />
                      </PopIn>
                      <Text testID="p12a-coupon-applied" style={[typography.micro, { color: colors.statusSuccess }]}>
                        Cupón {couponCode} aplicado · 5 % de descuento
                      </Text>
                    </View>
                  ) : (
                    <Text style={[typography.micro, { color: colors.textSecondary }]}>
                      Prueba el cupón ZENVU-PROMO-26 · 5 % sobre productos.
                    </Text>
                  )}
                  {couponCode ? (
                    <Button label="Quitar cupón" variant="ghost" onPress={() => { setCouponCode(null); setCouponDraft(''); }} />
                  ) : null}
                  <View style={[styles.divider, { backgroundColor: colors.divider }]} />
                  {quote ? (
                    <>
                      <TotalRow label="Productos" value={formatCop(quote.subtotalCop)} />
                      {quote.discountCop > 0 ? <TotalRow label="Descuento" value={`− ${formatCop(quote.discountCop)}`} /> : null}
                      <TotalRow label={vatLabel} value={formatCop(quote.estimatedVatCop)} />
                      <TotalRow label="Envío" value={quote.hasPendingShippingQuote ? 'Por confirmar antes de pagar' : formatCop(quote.estimatedShippingCop)} />
                      <View style={[styles.divider, { backgroundColor: colors.divider }]} />
                      <TotalRow strong label={quote.hasPendingShippingQuote ? 'Total parcial' : 'Total'} value={formatCop(quote.totalCop)} />
                    </>
                  ) : null}
                  {quote?.hasPendingShippingQuote ? (
                    <Text style={[typography.micro, { color: colors.textSecondary }]}>
                      El costo de envío se confirma antes del pago; aún no es posible continuar.
                    </Text>
                  ) : null}
                  <Text style={[typography.micro, { color: colors.textSecondary }]}>{vatDescription}</Text>
                  {uiState === 'offline' ? (
                    <>
                      <Text style={[typography.micro, { color: colors.statusWarning }]}>
                        Sin conexión: el pago requiere conexión para confirmar precio y disponibilidad.
                      </Text>
                      <Button testID="p12a-retry" variant="secondary" label="Reintentar conexión" onPress={onRetry} />
                    </>
                  ) : null}
                  <Button
                    testID="p12a-continue"
                    fullWidth
                    label="Ir a pagar"
                    disabled={!quote || quote.hasPendingShippingQuote || uiState === 'offline' || Boolean(couponError)}
                    onPress={() => onContinueToCheckout(couponCode)}
                    style={styles.primaryCta}
                  />
                </SurfaceCard>
              </View>
            </View>
          )}
        </View>
      </BuyerPageLayout>
      <PersonalizationSheet item={editingText} onClose={() => setEditingText(null)} onSave={(lineId, next) => { onUpdatePersonalization?.(lineId, next); setEditingText(null); }} />
      <CartConfirmDialog
        visible={confirmAction !== null}
        title={confirmAction?.kind === 'clear' ? '¿Vaciar el carrito?' : '¿Quitar este producto?'}
        message={
          confirmAction?.kind === 'clear'
            ? 'Se quitarán todos los productos de esta sesión de prueba.'
            : `Se quitará ${confirmAction?.kind === 'remove' ? confirmAction.item.product.name : ''} del carrito.`
        }
        confirmLabel={confirmAction?.kind === 'clear' ? 'Vaciar carrito' : 'Quitar producto'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={confirmPendingAction}
      />
    </>
  );
}

function TotalRow({ label, value, strong = false }: { readonly label: string; readonly value: string; readonly strong?: boolean }): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.totalRow}>
      <Text style={[strong ? typography.bodyDense : typography.micro, { color: strong ? colors.textPrimary : colors.textSecondary, fontWeight: strong ? '700' : '500' }]}>
        {label}
      </Text>
      <Text style={[strong ? typography.bodyDense : typography.micro, { color: strong ? colors.priceTextOnSurface : colors.textPrimary, fontWeight: strong ? '700' : '600' }, TABULAR_NUMS_STYLE]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: SPACING[4] },
  heading: { gap: 5 },
  columns: { width: '100%', gap: SPACING[4] },
  desktopColumns: { flexDirection: 'row', alignItems: 'flex-start' },
  itemsColumn: { gap: SPACING[3], flex: 1 },
  summaryColumn: { width: '100%', maxWidth: 520, alignSelf: 'stretch' },
  desktopSummaryColumn: { width: '42%', flexShrink: 0 },
  summaryCard: { gap: SPACING[3], padding: SPACING[4] },
  couponApplied: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  couponRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  couponFieldWrap: { flex: 1, minWidth: 160 },
  applyButton: { minWidth: 96, minHeight: 48 },
  divider: { height: 1, width: '100%' },
  totalRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  primaryCta: { minHeight: 50 },
});
