import React, { useState } from 'react';
import type { ViewStyle } from 'react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthIcon } from '../../components/auth';
import { BuyerIcon, BuyerPageLayout } from '../../components/buyer';
import { AddressFormSheet, EMPTY_ADDRESS } from '../../components/buyer/AddressFormSheet';
import { PurchaseConditionsModal } from '../../components/catalog/PurchaseConditionsModal';
import { Icon } from '../../components/icons/Icons';
import { Button } from '../../components/ui/Button';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { EmptyState } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { P12BCheckoutScreenProps } from '../../types/navigation';
import { formatCop } from '../../utils/formatters';
import { resolvePurchaseConditions } from '../../utils/resolvePurchaseConditions';
import { CheckoutAddressPicker } from './components/CheckoutAddressPicker';
import { CheckoutSellerCard, CheckoutStepper, CheckoutSummaryRow } from './components/CheckoutParts';

const WEB_STICKY_STYLE: ViewStyle = Platform.OS === 'web'
  ? ({ position: 'sticky', top: 88, alignSelf: 'flex-start' } as unknown as ViewStyle)
  : {};
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function P12BCheckoutScreen({
  uiState,
  checkout,
  cartItemCount,
  onBackToCart,
  onConfirmSummary,
  onNavigateBuyer,
  onOpenCart,
  onSelectDockTab,
  onRetry,
  addresses,
  onSaveAddress,
}: P12BCheckoutScreenProps): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast, reduceTransparency } = useTheme();
  const responsive = useResponsive();
  const [isSummaryConfirmed, setIsSummaryConfirmed] = useState(false);
  const [isConfirmFocused, setIsConfirmFocused] = useState(false);
  const [name, setName] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [email, setEmail] = useState('');
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [conditionsOpen, setConditionsOpen] = useState(false);
  const [addressId, setAddressId] = useState<string | null>(null);
  const [addingAddress, setAddingAddress] = useState(false);
  // Sin elección explícita se usa la principal
  const selectedAddress = addresses?.find((item) => item.id === addressId) ?? addresses?.find((item) => item.isPrimary) ?? null;

  const nameError = name.trim().length >= 2 ? null : 'Escribe tu nombre completo.';
  const addressError = addresses
    ? selectedAddress ? null : 'Elige o agrega una dirección de envío.'
    : shippingAddress.trim().length >= 5 ? null : 'Escribe una dirección de envío válida.';
  const emailError = EMAIL_PATTERN.test(email.trim()) ? null : 'Escribe un correo válido.';
  const isFormValid = !nameError && !addressError && !emailError;
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;
  const checkboxUncheckedBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? 'rgba(255, 255, 255, 0.28)'
      : 'rgba(27, 27, 25, 0.28)';

  const vatLabel =
    checkout?.vatTreatment === 'included'
      ? 'IVA incluido'
      : checkout?.vatTreatment === 'added'
        ? 'IVA añadido (19 %)'
        : 'IVA incluido + añadido';
  const conditionEntries = checkout
    ? checkout.items.map(({ product }) => {
        const { isPersonalized, preparationTime, withdrawalNotice } =
          resolvePurchaseConditions(product);
        return {
          id: product.id,
          productName: product.name,
          sellerName: product.seller.commercialName,
          city: product.seller.city,
          verified: product.seller.verified,
          deliveryPromiseText: product.seller.deliveryPromiseText,
          maxDeliveryCalendarDays: product.seller.maxDeliveryCalendarDays,
          isPersonalized,
          preparationTime,
          preparationTimePending: isPersonalized && !preparationTime,
          withdrawalNotice,
        };
      })
    : [];

  const continueToPayment = async (): Promise<void> => {
    setHasAttemptedSubmit(true);
    if (!checkout || !isFormValid || !isSummaryConfirmed || checkout.hasPendingShippingQuote || uiState === 'offline' || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await Promise.resolve(onConfirmSummary({
        name: name.trim(),
        shippingAddress: selectedAddress ? [selectedAddress.line, selectedAddress.city, selectedAddress.department, selectedAddress.reference].filter(Boolean).join(', ') : shippingAddress.trim(),
        email: email.trim(),
        ...(selectedAddress ? { addressId: selectedAddress.id } : {}),
      }));
    } catch {
      setSubmitError('No pudimos confirmar los datos de envío. Revísalos e inténtalo de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
    <BuyerPageLayout
      testID="p12b"
      activeDestination="orders"
      activeDockTab="bag"
      bagCount={cartItemCount}
      onNavigate={onNavigateBuyer}
      onOpenCart={onOpenCart}
      onSelectDockTab={onSelectDockTab}
    >
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text testID="p12b-heading" role="heading" aria-level={1} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
            Revisa tu pedido
          </Text>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            Revisa quién lo envía y cuándo llega.
          </Text>
        </View>
        {!checkout ? (
          <EmptyState
            testID="p12b-no-checkout"
            title="El resumen necesita actualizarse"
            description="Vuelve al carrito para confirmar de nuevo los productos y el costo de envío."
            actionLabel="Volver al carrito"
            onAction={onBackToCart}
            icon="bag"
          />
        ) : (
          <>
            <CheckoutStepper />
            <View style={[styles.checkoutColumns, responsive.width >= 1024 ? styles.desktopColumns : null]}>
              <View style={styles.detailsColumn}>
                <View style={styles.sellers}>
                  {checkout.sellers.map((seller) => (
                    <CheckoutSellerCard
                      key={seller.sellerId}
                      seller={seller}
                      sellerItems={checkout.items.filter((item) => item.product.seller.id === seller.sellerId)}
                      onOpenConditions={() => setConditionsOpen(true)}
                    />
                  ))}
                </View>

                <SurfaceCard testID="p12b-billing-form" contentStyle={styles.formCard}>
                  <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
                    Datos de entrega
                  </Text>
                  <GlassTextField
                    label="Nombre"
                    value={name}
                    onChangeText={setName}
                    placeholder="Nombre completo"
                    error={hasAttemptedSubmit ? nameError : null}
                    autoComplete="name"
                    returnKeyType="next"
                    leadingIcon={(focused) => <AuthIcon name="user" size={18} color={focused ? colors.accentIcon : colors.textSecondary} />}
                    testID="p12b-name"
                  />
                  {addresses ? (
                    <CheckoutAddressPicker addresses={addresses} selectedId={selectedAddress?.id ?? null} onSelect={setAddressId} onAdd={() => setAddingAddress(true)} error={hasAttemptedSubmit ? addressError : null} />
                  ) : (
                  <GlassTextField
                    label="Dirección de envío"
                    value={shippingAddress}
                    onChangeText={setShippingAddress}
                    placeholder="Calle, número y ciudad"
                    error={hasAttemptedSubmit ? addressError : null}
                    autoComplete="street-address"
                    returnKeyType="next"
                    leadingIcon={(focused) => <BuyerIcon name="map-pin" size={18} color={focused ? colors.accentIcon : colors.textSecondary} />}
                    testID="p12b-address"
                  />
                  )}
                  <GlassTextField
                    label="Correo"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="nombre@correo.com"
                    error={hasAttemptedSubmit ? emailError : null}
                    autoComplete="email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    returnKeyType="done"
                    leadingIcon={(focused) => <AuthIcon name="mail" size={18} color={focused ? colors.accentIcon : colors.textSecondary} />}
                    testID="p12b-email"
                  />
                  <Text style={[typography.micro, { color: colors.textSecondary }]}>
                    Revisa que el correo y la dirección estén correctos.
                  </Text>
                </SurfaceCard>
              </View>

              <View style={[styles.summaryColumn, responsive.width >= 1024 ? [styles.desktopSummaryColumn, WEB_STICKY_STYLE] : null]}>
                <SurfaceCard testID="p12b-confirmed-summary" contentStyle={styles.summary}>
                  <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
                    Resumen confirmado
                  </Text>
                  {checkout.items.map((item) => (
                    <CheckoutSummaryRow key={item.lineId ?? item.productId} label={`${item.quantity} × ${item.product.name}${item.variantLabel ? ` (${item.variantLabel})` : ''}`} value={formatCop(item.lineTotalCop)} />
                  ))}
                  <CheckoutSummaryRow label="Productos" value={formatCop(checkout.subtotalCop)} />
                  {checkout.discountCop > 0 ? <CheckoutSummaryRow label={`Cupón ${checkout.couponCode}`} value={`− ${formatCop(checkout.discountCop)}`} /> : null}
                  <CheckoutSummaryRow label={vatLabel} value={formatCop(checkout.estimatedVatCop)} />
                  <CheckoutSummaryRow label="Envío" value={checkout.hasPendingShippingQuote ? 'Por confirmar' : formatCop(checkout.estimatedShippingCop)} />
                  <View style={[styles.divider, { backgroundColor: colors.divider }]} />
                  <CheckoutSummaryRow label="Total a pagar" value={formatCop(checkout.totalCop)} strong />
                  {uiState === 'offline' ? (
                    <>
                      <Text style={[typography.micro, { color: colors.statusWarning }]}>Sin conexión: revisa conexión antes de continuar al pago.</Text>
                      <Button testID="p12b-retry" variant="secondary" label="Reintentar conexión" onPress={onRetry} />
                    </>
                  ) : null}
                  {checkout.requiresDeliveryPin ? (
                    <Text style={[typography.micro, { color: colors.textSecondary }]}>
                      Por superar $ 300.000 COP, este pedido requerirá PIN de entrega.
                    </Text>
                  ) : null}

                  <Pressable
                    testID="p12b-summary-confirm-checkbox"
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isSummaryConfirmed }}
                    onFocus={() => setIsConfirmFocused(true)}
                    onBlur={() => setIsConfirmFocused(false)}
                    onPress={() => setIsSummaryConfirmed((current) => !current)}
                    style={[
                      styles.confirmRow,
                      {
                        backgroundColor:
                          isHighContrast || reduceTransparency || isDark
                            ? colors.bgSubtle
                            : 'rgba(255, 255, 255, 0.56)',
                        borderColor: isSummaryConfirmed
                          ? isHighContrast
                            ? colors.borderInteractive
                            : colors.accentIcon
                          : subtleBorder,
                        borderWidth: isSummaryConfirmed ? (isHighContrast ? 2 : 1.5) : components.borderWidth,
                      },
                      getWebFocusRingStyle(isConfirmFocused, colors.focusRing),
                    ]}
                  >
                    <View
                      style={[
                        styles.check,
                        {
                          borderColor: isSummaryConfirmed
                            ? isHighContrast
                              ? colors.borderInteractive
                              : colors.accentBg
                            : checkboxUncheckedBorder,
                          backgroundColor: isSummaryConfirmed ? colors.accentBg : 'transparent',
                        },
                      ]}
                    >
                      {isSummaryConfirmed ? <Icon name="check" size={14} color={colors.accentOnBg} strokeWidth={2.4} /> : null}
                    </View>
                    <Text style={[typography.bodyDense, { color: colors.textPrimary, flex: 1 }]}>
                      Revisé mi pedido y acepto las condiciones de envío y devolución.
                    </Text>
                  </Pressable>

                  {hasAttemptedSubmit && !isFormValid ? (
                    <Text testID="p12b-form-error" role="alert" style={[typography.micro, { color: colors.statusDanger }]}>
                      Completa nombre, dirección y correo para continuar.
                    </Text>
                  ) : null}
                  {submitError ? <Text role="alert" style={[typography.micro, { color: colors.statusDanger }]}>{submitError}</Text> : null}
                  <View style={styles.actions}>
                    <Button testID="p12b-back-to-cart" variant="secondary" label="Volver al carrito" disabled={isSubmitting} onPress={onBackToCart} style={styles.actionButton} />
                    <Button
                      testID="p12b-continue-payment"
                      label="Ir a pagar"
                      disabled={!isSummaryConfirmed || checkout.hasPendingShippingQuote || uiState === 'offline' || isSubmitting}
                      isSubmitting={isSubmitting}
                      onPress={() => void continueToPayment()}
                      style={styles.actionButton}
                    />
                  </View>
                </SurfaceCard>
              </View>
            </View>
          </>
        )}
      </View>
    </BuyerPageLayout>
    <AddressFormSheet
      testID="p12b-new"
      title="Nueva dirección"
      initial={addingAddress ? EMPTY_ADDRESS : null}
      onClose={() => setAddingAddress(false)}
      onSubmit={async (draft) => {
        if (!onSaveAddress) return { ok: false, error: { code: 'VALIDATION_ERROR', message: 'No pudimos guardar la dirección.' } };
        const result = await onSaveAddress(draft);
        // La recién creada queda al final y se elige sola
        if (result.ok) setAddressId(result.data[result.data.length - 1]?.id ?? null);
        return result;
      }}
    />
    <PurchaseConditionsModal
      visible={conditionsOpen}
      onClose={() => setConditionsOpen(false)}
      entries={conditionEntries}
      testID="p12b-conditions-modal"
    />
    </>
  );
}

const styles = StyleSheet.create({
  content: { gap: SPACING[4] },
  heading: { gap: 5 },
  checkoutColumns: { width: '100%', gap: SPACING[4] },
  desktopColumns: { flexDirection: 'row', alignItems: 'flex-start' },
  detailsColumn: { flex: 1, minWidth: 0, gap: SPACING[4] },
  sellers: { gap: SPACING[3] },
  formCard: { gap: 12, padding: SPACING[4] },
  summaryColumn: { width: '100%' },
  desktopSummaryColumn: { width: '42%', maxWidth: 520, flexShrink: 0 },
  summary: { gap: 12, padding: SPACING[4] },
  divider: { height: 1, width: '100%' },
  confirmRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: RADII.lg, padding: 12 },
  check: { width: 20, height: 20, borderWidth: 1.5, borderRadius: 6, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionButton: { flex: 1, minWidth: 150, minHeight: 48 },
});
