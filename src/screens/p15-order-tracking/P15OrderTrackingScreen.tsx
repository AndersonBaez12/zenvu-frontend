import React from 'react';
import { formatBogotaDate, formatBogotaTime } from '../../utils/formatters';
import { StyleSheet, Text, View } from 'react-native';
import { BuyerAfterSalesFrame, BuyerAfterSalesStatePanel } from '../../components/buyer';
import { BuyerIcon } from '../../components/buyer/BuyerIcons';
import { Icon } from '../../components/icons/Icons';
import { Button } from '../../components/ui/Button';
import { DrawLine, Pulse } from '../../components/ui/Effects';
import { EmptyState } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { BuyerTrackingStep } from '../../types/buyer';
import { requiresDeliveryPinForTotal } from '../../types/buyer';
import type { P15OrderTrackingScreenProps } from '../../types/navigation';

export function P15OrderTrackingScreen({
  uiState,
  errorInfo,
  order,
  tracking,
  cartSummary,
  onNavigateBuyer,
  onOpenCart,
  onSelectDockTab,
  onRetry,
}: P15OrderTrackingScreenProps): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast } = useTheme();
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  return (
    <BuyerAfterSalesFrame
      testID="p15"
      cartSummary={cartSummary}
      onNavigateBuyer={onNavigateBuyer}
      onOpenCart={onOpenCart}
      onSelectDockTab={onSelectDockTab}
    >
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text testID="p15-heading" role="heading" aria-level={1} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
            Seguimiento
          </Text>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            Consulta el recorrido y la guía de tu pedido.
          </Text>
        </View>

        <BuyerAfterSalesStatePanel
          state={uiState}
          errorInfo={errorInfo}
          emptyTitle="No hay un envío para consultar"
          emptyDescription="Cuando un pedido esté en preparación o camino, verás su seguimiento aquí."
          onRetry={onRetry}
          testID="p15"
        />

        {uiState === 'ideal' && order && tracking ? (
          <>
            <SurfaceCard testID="p15-order" contentStyle={styles.card}>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>Pedido</Text>
              <Text style={[typography.sectionTitle, { color: colors.textPrimary }]}>
                {tracking.orderCode} · {order.primaryProductName}
              </Text>
              <Text style={[typography.bodyDense, { color: colors.priceTextOnSurface }, TABULAR_NUMS_STYLE]}>
                {formatMoment(order.createdAtIso)}
              </Text>
            </SurfaceCard>

            <SurfaceCard testID="p15-timeline" contentStyle={styles.card}>
              <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
                Estado del envío
              </Text>
              {tracking.timeline.map((step, index) => (
                <TimelineRow key={step.id} step={step} isLast={index === tracking.timeline.length - 1} />
              ))}
              <Text style={[typography.micro, { color: colors.textSecondary }]}>
                Fechas en hora de Colombia.
              </Text>
            </SurfaceCard>

            <SurfaceCard testID="p15-carrier" contentStyle={styles.carrier}>
              <View style={[styles.carrierIconWrap, { backgroundColor: colors.bgAccentSoft }]}>
                <BuyerIcon name="truck" size={20} color={colors.accentIcon} />
              </View>
              <View style={styles.carrierCopy}>
                <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '700' }]}>
                  Transportadora / guía
                </Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>{tracking.carrierName}</Text>
                <Text testID="p15-tracking-number" selectable style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }, TABULAR_NUMS_STYLE]}>
                  {tracking.trackingNumber}
                </Text>
              </View>
            </SurfaceCard>

            {requiresDeliveryPinForTotal(order.totalCop) ? (
              <View
                testID="p15-pin-notice"
                style={[
                  styles.pin,
                  {
                    backgroundColor: colors.bgAccentSoft,
                    borderColor: subtleBorder,
                    borderWidth: components.borderWidth,
                  },
                ]}
              >
                <BuyerIcon name="pin-key" size={18} color={colors.accentIcon} />
                <Text style={[typography.micro, { color: colors.textPrimary, flex: 1 }]}>
                  El total supera $ 300.000 COP. El PIN se solicitará únicamente al recibir el pedido.
                </Text>
              </View>
            ) : null}
          </>
        ) : uiState === 'ideal' ? (
          <EmptyState
            title="No encontramos este pedido"
            description="Vuelve a tus compras para consultar otro envío."
            actionLabel="Ver mis compras"
            onAction={onNavigateBuyer.bind(null, 'orders')}
            icon="bag"
          />
        ) : null}

        {uiState === 'offline' ? (
          <Button variant="secondary" label="Reintentar conexión" onPress={onRetry} />
        ) : null}
      </View>
    </BuyerAfterSalesFrame>
  );
}

function TimelineRow({
  step,
  isLast,
}: {
  readonly step: BuyerTrackingStep;
  readonly isLast: boolean;
}): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast } = useTheme();
  const isComplete = step.status === 'complete';
  const isCurrent = step.status === 'current';
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  const markerBg = isComplete
    ? colors.accentBg
    : isCurrent
      ? colors.bgAccentSoft
      : colors.bgSubtle;
  const markerBorder = isComplete
    ? isHighContrast
      ? colors.borderInteractive
      : colors.accentBg
    : isCurrent
      ? isHighContrast
        ? colors.borderInteractive
        : colors.accentIcon
      : subtleBorder;
  const markerBorderWidth = isCurrent
    ? isHighContrast
      ? 2
      : 1.5
    : isHighContrast
      ? components.borderWidth
      : isComplete
        ? 0
        : 1;

  return (
    <View style={styles.timelineRow}>
      <View style={styles.markerColumn}>
        <View
          style={[
            styles.marker,
            {
              backgroundColor: markerBg,
              borderColor: markerBorder,
              borderWidth: markerBorderWidth,
            },
          ]}
        >
          {isComplete ? (
            <Icon name="check" size={15} color={colors.accentOnBg} strokeWidth={2.4} />
          ) : isCurrent ? (
            <Pulse><View style={[styles.currentDot, { backgroundColor: colors.accentIcon }]} /></Pulse>
          ) : (
            <View style={[styles.upcomingRing, { borderColor: colors.textSecondary }]} />
          )}
        </View>
        {!isLast ? (
          <DrawLine
            done={isComplete}
            doneColor={colors.accentIcon}
            idleColor={colors.divider}
            style={styles.connector}
          />
        ) : null}
      </View>
      <View style={styles.stepCopy}>
        <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: isCurrent ? '700' : '500' }]}>
          {step.label}
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          {step.status === 'upcoming' ? 'Fecha estimada' : 'Actualizado'} · {formatMoment(step.occurredAtIso)}
        </Text>
      </View>
    </View>
  );
}

function formatMoment(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Fecha por confirmar' : `${formatBogotaDate(date)}, ${formatBogotaTime(value)}`;
}

const styles = StyleSheet.create({
  content: { gap: SPACING[4], paddingBottom: SPACING[3] },
  heading: { gap: 5 },
  card: { gap: 12, padding: SPACING[4] },
  timelineRow: { flexDirection: 'row', gap: 12, minHeight: 68 },
  markerColumn: { alignItems: 'center', width: 34 },
  marker: { width: 30, height: 30, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  currentDot: { width: 10, height: 10, borderRadius: RADII.pill },
  upcomingRing: { width: 8, height: 8, borderRadius: RADII.pill, borderWidth: 1.5, opacity: 0.55 },
  connector: { width: 2, flex: 1, minHeight: 28, borderRadius: RADII.pill },
  stepCopy: { flex: 1, minWidth: 0, paddingTop: 2, gap: 3 },
  carrier: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: SPACING[4] },
  carrierIconWrap: { width: 42, height: 42, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  carrierCopy: { flex: 1, minWidth: 0, gap: 3 },
  pin: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: RADII.lg },
});
