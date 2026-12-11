import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BuyerPageLayout } from '../../components/buyer';
import { Icon } from '../../components/icons/Icons';
import { Button } from '../../components/ui/Button';
import { DrawCheck } from '../../components/ui/Effects';
import { PopIn } from '../../components/ui/Reveal';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { BuyerPaymentConfirmation, BuyerPaymentMethod } from '../../types/buyer';
import type { P12CPaymentScreenProps } from '../../types/navigation';
import { formatCop } from '../../utils/formatters';
import { PaymentInfoRow, PaymentMethodSelector } from './components/PaymentMethodSelector';

let paymentAttemptSequence = 0;

function createPaymentAttemptKey(): string {
  paymentAttemptSequence += 1;
  return `buyer-p12c-${Date.now()}-${paymentAttemptSequence}`;
}

export function P12CPaymentScreen({
  checkout,
  deliveryDetails,
  cartItemCount,
  confirmation,
  errorInfo,
  onSubmitPayment,
  onBackToCheckout,
  onViewOrders,
  onNavigateBuyer,
  onOpenCart,
  onSelectDockTab,
  onRetry,
  uiState,
}: P12CPaymentScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [threeDSAuthenticated, setThreeDSAuthenticated] = useState(false);
  const [stepUpKycApproved, setStepUpKycApproved] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<BuyerPaymentMethod>('card');
  const [paymentAttemptKey, setPaymentAttemptKey] = useState(createPaymentAttemptKey);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [localConfirmation, setLocalConfirmation] = useState<BuyerPaymentConfirmation | null>(confirmation);
  const quoteIdentity = checkout ? JSON.stringify(checkout) : 'no-checkout';
  const quoteIdentityRef = useRef(quoteIdentity);

  useEffect(() => setLocalConfirmation(confirmation), [confirmation]);
  useEffect(() => {
    if (quoteIdentityRef.current === quoteIdentity) return;
    quoteIdentityRef.current = quoteIdentity;
    setPaymentAttemptKey(createPaymentAttemptKey());
    setThreeDSAuthenticated(false);
    setStepUpKycApproved(false);
    setErrorMessage(null);
    setLocalConfirmation(null);
  }, [quoteIdentity]);

  const selectPaymentMethod = (method: BuyerPaymentMethod): void => {
    if (method === selectedMethod) return;
    setSelectedMethod(method);
    setPaymentAttemptKey(createPaymentAttemptKey());
    setThreeDSAuthenticated(false);
    setStepUpKycApproved(false);
    setErrorMessage(null);
  };

  const submitPayment = async (): Promise<void> => {
    if (!checkout || isSubmitting || localConfirmation) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const result = await onSubmitPayment({
        totalCop: checkout.totalCop,
        paymentMethod: selectedMethod,
        threeDSAuthenticated,
        stepUpKycApproved,
        idempotencyKey: paymentAttemptKey,
        ...(deliveryDetails ? { deliveryDetails } : {}),
      });
      if (result.ok) setLocalConfirmation(result.data);
      else setErrorMessage(result.error.message);
    } catch {
      setErrorMessage('No pudimos confirmar el pago. Puedes intentarlo de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const canPay = Boolean(
    checkout &&
      !checkout.hasPendingShippingQuote &&
      threeDSAuthenticated &&
      (!checkout.requiresStepUpKyc || stepUpKycApproved) &&
      uiState !== 'offline' &&
      uiState !== 'error' &&
      uiState !== 'loading',
  );
  const checkoutQuantity = checkout?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;

  return (
    <BuyerPageLayout
      testID="p12c"
      activeDestination="orders"
      activeDockTab="bag"
      bagCount={cartItemCount}
      onNavigate={onNavigateBuyer}
      onOpenCart={onOpenCart}
      onSelectDockTab={onSelectDockTab}
    >
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text testID="p12c-heading" role="heading" aria-level={1} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
            {localConfirmation ? 'Pago confirmado' : 'Pago'}
          </Text>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            {localConfirmation
              ? 'La compra quedó registrada en tu sesión actual.'
              : 'Elige cómo pagar y confirma tu compra con tu banco.'}
          </Text>
        </View>

        {localConfirmation ? (
          <SurfaceCard testID="p12c-payment-success" contentStyle={styles.card}>
            <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
              Compra lista
            </Text>
            <PaymentInfoRow label="Referencia de pago" value={localConfirmation.paymentReference} />
            <PaymentInfoRow label="Pedido" value={localConfirmation.order.orderCode} />
            <PaymentInfoRow label="Total" value={formatCop(localConfirmation.order.totalCop)} />
            {localConfirmation.order.deliveryDetails ? (
              <View testID="p12c-confirmed-delivery-details" style={styles.deliveryDetails}>
                <PaymentInfoRow label="Recibe" value={localConfirmation.order.deliveryDetails.name} />
                <PaymentInfoRow label="Dirección" value={localConfirmation.order.deliveryDetails.shippingAddress} />
                <PaymentInfoRow label="Correo" value={localConfirmation.order.deliveryDetails.email} />
              </View>
            ) : null}
            <Text style={[typography.micro, { color: colors.textSecondary }]}>
              {localConfirmation.deliveryPinRequired
                ? 'Por el total de la compra, se solicitará un PIN al momento de la entrega.'
                : 'Este pedido no requiere PIN de entrega.'}
            </Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>
              {localConfirmation.stepUpKycCompleted
                ? 'Verificación de identidad completada.'
                : 'No hizo falta verificar tu identidad.'}
            </Text>
            <Button testID="p12c-view-orders" fullWidth label="Ver mis pedidos" onPress={onViewOrders} style={styles.primaryCta} />
          </SurfaceCard>
        ) : checkout ? (
          <SurfaceCard testID="p12c-payment-panel" contentStyle={styles.card}>
            <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
              Resumen del pago
            </Text>
            <PaymentInfoRow label="Total a pagar" value={formatCop(checkout.totalCop)} strong />
            {deliveryDetails ? (
              <View testID="p12c-delivery-details" style={styles.deliveryDetails}>
                <PaymentInfoRow label="Recibe" value={deliveryDetails.name} />
                <PaymentInfoRow label="Dirección" value={deliveryDetails.shippingAddress} />
                <PaymentInfoRow label="Correo" value={deliveryDetails.email} />
              </View>
            ) : null}
            <Text style={[typography.micro, { color: colors.textSecondary }]}>
              {checkout.vatTreatment === 'included' ? 'IVA incluido' : checkout.vatTreatment === 'added' ? 'IVA añadido' : 'IVA incluido + añadido'} · {formatCop(checkout.estimatedVatCop)}
            </Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>
              {checkout.sellers.length} {checkout.sellers.length === 1 ? 'vendedor' : 'vendedores'} · {checkoutQuantity} {checkoutQuantity === 1 ? 'producto' : 'productos'}
            </Text>

            <View style={[styles.divider, { backgroundColor: colors.divider }]} />
            <PaymentMethodSelector selectedMethod={selectedMethod} onSelectMethod={selectPaymentMethod} />
            <View style={[styles.divider, { backgroundColor: colors.divider }]} />

            <View style={styles.securityRow}>
              <Icon name="shield" size={17} color={colors.accentIcon} />
              <View style={styles.securityCopy}>
                <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>
                  Pago protegido
                </Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>
                  No ingreses aquí los datos completos de tu tarjeta ni el código de seguridad.
                </Text>
              </View>
            </View>

            {checkout.requiresStepUpKyc ? (
              <>
                <View style={[styles.divider, { backgroundColor: colors.divider }]} />
                <View style={styles.challengeBlock}>
                  <View style={styles.securityRow}>
                    <Icon name="lock" size={16} color={colors.accentIcon} />
                    <View style={styles.securityCopy}>
                      <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>
                        Verificación rápida de identidad
                      </Text>
                      <Text style={[typography.micro, { color: colors.textSecondary }]}>
                        {checkout.stepUpKycReason === 'new_account_amount'
                          ? 'Por el monto de esta compra, confirma tus datos antes de continuar.'
                          : 'Confirma tus datos para proteger esta compra.'}
                      </Text>
                    </View>
                  </View>
                  {stepUpKycApproved ? (
                    <View style={styles.verifiedRow}>
                      <PopIn burst><DrawCheck size={17} color={colors.statusSuccess} /></PopIn>
                      <Text testID="p12c-kyc-complete" style={[typography.micro, { color: colors.statusSuccess, fontWeight: '600' }]}>
                        Verificación completada
                      </Text>
                    </View>
                  ) : (
                    <Button testID="p12c-complete-kyc" variant="secondary" label="Continuar verificación" onPress={() => setStepUpKycApproved(true)} />
                  )}
                </View>
              </>
            ) : null}

            <View style={[styles.divider, { backgroundColor: colors.divider }]} />

            <View style={styles.challengeBlock}>
              <View style={styles.securityRow}>
                <Icon name="lock" size={16} color={colors.accentIcon} />
                <View style={styles.securityCopy}>
                  <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>
                    Autenticación 3DS
                  </Text>
                  <Text style={[typography.micro, { color: colors.textSecondary }]}>
                    Confirma la validación solicitada por tu banco para terminar el pago.
                  </Text>
                </View>
              </View>
              {threeDSAuthenticated ? (
                <View style={styles.verifiedRow}>
                  <PopIn burst><DrawCheck size={17} color={colors.statusSuccess} /></PopIn>
                  <Text testID="p12c-3ds-complete" style={[typography.micro, { color: colors.statusSuccess, fontWeight: '600' }]}>
                    Validación con tu banco completada
                  </Text>
                </View>
              ) : (
                <Button testID="p12c-complete-3ds" variant="secondary" label="Continuar con la validación" onPress={() => setThreeDSAuthenticated(true)} />
              )}
            </View>

            {checkout.requiresDeliveryPin ? (
              <Text testID="p12c-pin-required" style={[typography.micro, { color: colors.textSecondary }]}>
                El total supera $ 300.000 COP; el PIN se utilizará únicamente para validar la entrega.
              </Text>
            ) : null}
            {checkout.hasPendingShippingQuote ? (
              <Text role="alert" style={[typography.micro, { color: colors.statusDanger }]}>
                Falta confirmar el costo de envío. Vuelve al checkout para revisar el valor antes de pagar.
              </Text>
            ) : null}
            {uiState === 'offline' ? (
              <Text role="alert" style={[typography.micro, { color: colors.statusWarning }]}>
                Sin conexión. Conéctate para confirmar el pago.
              </Text>
            ) : null}
            {uiState === 'error' ? (
              <Text role="alert" style={[typography.micro, { color: colors.statusDanger }]}>
                {errorInfo?.message ?? 'No pudimos verificar la sesión de pago.'}
              </Text>
            ) : null}
            {uiState === 'offline' || uiState === 'error' ? (
              <Button testID="p12c-state-retry" variant="secondary" label="Reintentar conexión" onPress={onRetry} />
            ) : null}
            {errorMessage ? (
              <Text testID="p12c-payment-error" role="alert" style={[typography.micro, { color: colors.statusDanger }]}>
                {errorMessage}
              </Text>
            ) : null}

            <View style={styles.actions}>
              <Button testID="p12c-back" variant="secondary" label="Volver al checkout" disabled={isSubmitting} onPress={onBackToCheckout} style={styles.actionButton} />
              <Button
                testID="p12c-pay"
                label={errorMessage ? 'Reintentar' : 'Confirmar pago'}
                disabled={!canPay}
                isSubmitting={isSubmitting}
                onPress={() => void submitPayment()}
                style={styles.actionButton}
              />
            </View>
          </SurfaceCard>
        ) : (
          <SurfaceCard contentStyle={styles.card}>
            <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
              No encontramos un resumen confirmado. Vuelve a checkout para revisar la compra.
            </Text>
            <Button label="Volver al checkout" onPress={onBackToCheckout} />
          </SurfaceCard>
        )}
      </View>
    </BuyerPageLayout>
  );
}

const styles = StyleSheet.create({
  content: { gap: SPACING[4] },
  heading: { gap: 5 },
  card: { gap: SPACING[3], padding: SPACING[4] },
  deliveryDetails: { gap: 6 },
  divider: { height: 1, width: '100%' },
  securityRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  securityCopy: { flex: 1, minWidth: 0, gap: 2 },
  challengeBlock: { gap: 10 },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  actionButton: { flex: 1, minWidth: 150, minHeight: 48 },
  primaryCta: { minHeight: 50 },
});
