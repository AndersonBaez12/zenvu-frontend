import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BuyerAfterSalesFrame, BuyerAfterSalesStatePanel, BuyerIcon } from '../../components/buyer';
import { Icon } from '../../components/icons/Icons';
import { Button } from '../../components/ui/Button';
import { DrawCheck } from '../../components/ui/Effects';
import { PopIn } from '../../components/ui/Reveal';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { EmptyState } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { BuyerReservationPaymentMethod } from '../../types/buyer';
import type { P14AReservationPaymentScreenProps } from '../../types/navigation';
import { formatCop } from '../../utils/formatters';

const PAYMENT_METHODS: readonly { readonly id: BuyerReservationPaymentMethod; readonly label: string }[] = [
  { id: 'card', label: 'Tarjeta' },
  { id: 'wompi', label: 'Wompi' },
  { id: 'pse', label: 'PSE' },
];

let paymentSequence = 0;

export function P14AReservationPaymentScreen({
  uiState,
  errorInfo,
  reservation,
  cartSummary,
  onSubmitPayment,
  onBackToReservations,
  onNavigateBuyer,
  onOpenCart,
  onSelectDockTab,
  onRetry,
}: P14AReservationPaymentScreenProps): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast, reduceTransparency } = useTheme();
  const [amountText, setAmountText] = useState(() => (reservation ? String(reservation.remainingCop) : ''));
  const [method, setMethod] = useState<BuyerReservationPaymentMethod>('card');
  const [focusedMethod, setFocusedMethod] = useState<BuyerReservationPaymentMethod | null>(null);
  const [threeDS, setThreeDS] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const idempotencyKey = useRef('');
  const previousReservationId = useRef(reservation?.id);

  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;
  const inactiveChipBg =
    isHighContrast || reduceTransparency || isDark
      ? colors.bgSubtle
      : 'rgba(255, 255, 255, 0.62)';

  useEffect(() => {
    if (previousReservationId.current === reservation?.id && idempotencyKey.current) return;
    previousReservationId.current = reservation?.id;
    setAmountText(reservation ? String(reservation.remainingCop) : '');
    setThreeDS(false);
    setAttempted(false);
    setError(null);
    setSuccess(false);
    paymentSequence += 1;
    idempotencyKey.current = `buyer-reservation-payment-${paymentSequence}`;
  }, [reservation]);

  const amountCop = Number(amountText);
  const validAmount = Boolean(
    reservation && Number.isInteger(amountCop) && amountCop > 0 && amountCop <= reservation.remainingCop,
  );
  const submit = async (): Promise<void> => {
    setAttempted(true);
    if (!reservation || !validAmount || !threeDS || isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const accepted = await onSubmitPayment({
        reservationId: reservation.id,
        amountCop,
        method,
        threeDSAuthenticated: true,
        idempotencyKey: idempotencyKey.current,
      });
      if (accepted) setSuccess(true);
      else setError('No pudimos registrar el abono. Revisa el saldo e inténtalo de nuevo.');
    } catch {
      setError('No pudimos registrar el abono. Puedes intentarlo de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BuyerAfterSalesFrame
      testID="p14a"
      cartSummary={cartSummary}
      onNavigateBuyer={onNavigateBuyer}
      onOpenCart={onOpenCart}
      onSelectDockTab={onSelectDockTab}
    >
      <View style={styles.content}>
        <Text testID="p14a-heading" role="heading" aria-level={1} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
          {success ? 'Abono registrado' : 'Realizar abono'}
        </Text>
        <BuyerAfterSalesStatePanel
          state={uiState === 'offline' ? 'ideal' : uiState}
          errorInfo={errorInfo}
          emptyTitle="No encontramos la reserva"
          emptyDescription="Vuelve a reservas para elegir un saldo pendiente."
          onRetry={onRetry}
          testID="p14a"
        />

        {!reservation ? (
          <EmptyState
            title="No encontramos la reserva"
            description="Vuelve a reservas para elegir un saldo pendiente."
            actionLabel="Volver a reservas"
            onAction={onBackToReservations}
            icon="bag"
          />
        ) : success ? (
          <SurfaceCard testID="p14a-success" contentStyle={styles.card}>
            <Text style={[typography.sectionTitle, { color: colors.textPrimary }]}>Abono registrado</Text>
            <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
              {reservation.reservationCode} · {formatCop(amountCop)}. El saldo pendiente ya está actualizado.
            </Text>
            <Button fullWidth label="Volver a reservas" onPress={onBackToReservations} style={styles.primaryCta} />
          </SurfaceCard>
        ) : uiState === 'ideal' ? (
          <SurfaceCard testID="p14a-payment-card" contentStyle={styles.card}>
            <Text style={[typography.sectionTitle, { color: colors.textPrimary }]}>
              {reservation.reservationCode} · {reservation.productName}
            </Text>
            <AmountRow label="Monto restante" value={formatCop(reservation.remainingCop)} />

            <GlassTextField
              testID="p14a-amount"
              label="Monto a pagar"
              value={amountText}
              onChangeText={(value) => {
                setAmountText(value.replace(/[^0-9]/g, ''));
                setThreeDS(false);
                setError(null);
              }}
              prefixText="$"
              leadingIcon={(focused) => (
                <BuyerIcon name="wallet" size={18} color={focused ? colors.accentIcon : colors.textSecondary} />
              )}
              keyboardType="number-pad"
              returnKeyType="done"
              error={attempted && !validAmount ? 'Ingresa un monto mayor a cero y no superior al saldo restante.' : null}
              errorTestID="p14a-amount-error"
              ariaInvalid={attempted && !validAmount}
            />

            <View style={[styles.divider, { backgroundColor: colors.divider }]} />

            <View style={styles.methodSection}>
              <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>Método de pago</Text>
              <View accessibilityRole="radiogroup" style={styles.methods}>
                {PAYMENT_METHODS.map((item) => {
                  const selected = method === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      testID={`p14a-method-${item.id}`}
                      accessibilityRole="radio"
                      accessibilityState={{ selected, checked: selected }}
                      {...(Platform.OS === 'web' ? ({ 'aria-checked': selected } as object) : null)}
                      onPress={() => {
                        setMethod(item.id);
                        setThreeDS(false);
                        setError(null);
                      }}
                      onFocus={() => setFocusedMethod(item.id)}
                      onBlur={() => setFocusedMethod(null)}
                      style={[
                        styles.method,
                        {
                          backgroundColor: selected
                            ? isHighContrast
                              ? colors.accentBg
                              : colors.bgAccentSoft
                            : inactiveChipBg,
                          borderColor: selected
                            ? isHighContrast
                              ? colors.borderInteractive
                              : colors.accentIcon
                            : subtleBorder,
                          borderWidth: selected ? (isHighContrast ? 2 : 1.5) : components.borderWidth,
                        },
                        getWebFocusRingStyle(focusedMethod === item.id, colors.focusRing),
                      ]}
                    >
                      <Text style={[typography.micro, { color: selected && isHighContrast ? colors.accentOnBg : colors.textPrimary, fontWeight: selected ? '700' : '500' }]}>
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>
                No ingreses aquí los datos completos de tu tarjeta ni el código de seguridad.
              </Text>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.divider }]} />

            <View style={styles.challenge}>
              <View style={styles.challengeHeader}>
                <Icon name="lock" size={16} color={colors.accentIcon} />
                <View style={styles.challengeCopy}>
                  <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>
                    Verificación 3DS
                  </Text>
                  <Text style={[typography.micro, { color: colors.textSecondary }]}>
                    Autoriza la verificación de seguridad antes de procesar el abono.
                  </Text>
                </View>
              </View>
              {threeDS ? (
                <View style={styles.verifiedRow}>
                  <PopIn burst><DrawCheck size={17} color={colors.statusSuccess} /></PopIn>
                  <Text testID="p14a-3ds-complete" style={[typography.micro, { color: colors.statusSuccess, fontWeight: '600' }]}>
                    3DS confirmado
                  </Text>
                </View>
              ) : (
                <Button testID="p14a-complete-3ds" variant="secondary" label="Completar verificación 3DS" onPress={() => setThreeDS(true)} />
              )}
            </View>

            {error ? <Text testID="p14a-error" role="alert" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}

            <View style={styles.actions}>
              <Button variant="secondary" label="Volver a reservas" disabled={isSubmitting} onPress={onBackToReservations} style={styles.action} />
              <Button testID="p14a-submit" label="Procesar abono" disabled={!threeDS || isSubmitting} isSubmitting={isSubmitting} onPress={() => void submit()} style={styles.action} />
            </View>
          </SurfaceCard>
        ) : uiState === 'offline' && reservation ? (
          <SurfaceCard contentStyle={styles.card}>
            <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
              Mostramos el saldo guardado en esta sesión. Conéctate para procesar el abono.
            </Text>
            <Button variant="secondary" label="Reintentar conexión" onPress={onRetry} />
            <Button variant="secondary" label="Volver a reservas" onPress={onBackToReservations} />
          </SurfaceCard>
        ) : null}
      </View>
    </BuyerAfterSalesFrame>
  );
}

function AmountRow({ label, value }: { readonly label: string; readonly value: string }): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.amountRow}>
      <Text style={[typography.micro, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[typography.bodyDense, { color: colors.priceTextOnSurface, fontWeight: '700' }, TABULAR_NUMS_STYLE]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: SPACING[4] },
  card: { gap: 14, padding: SPACING[4] },
  amountRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  divider: { height: 1, width: '100%' },
  methodSection: { gap: 10 },
  methods: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  method: { minWidth: 88, minHeight: 44, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  challenge: { gap: 10 },
  challengeHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  challengeCopy: { flex: 1, minWidth: 0, gap: 2 },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  action: { flex: 1, minWidth: 140, minHeight: 48 },
  primaryCta: { minHeight: 50 },
});
