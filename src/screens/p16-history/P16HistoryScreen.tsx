import React, { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BuyerAfterSalesFrame, BuyerAfterSalesStatePanel } from '../../components/buyer';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { ListCard, PressableRow, StatusPill } from '../../components/ui/ListParts';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { BuyerOperationRecord, BuyerOrderSummary, BuyerPaymentRecord } from '../../types/buyer';
import type { P16HistoryScreenProps } from '../../types/navigation';
import { formatBogotaDate, formatCop } from '../../utils/formatters';

type HistoryTab = 'purchases' | 'payments' | 'operations';

const TAB_LABEL: Record<HistoryTab, string> = { purchases: 'Compras', payments: 'Pagos', operations: 'Operaciones' };
const PAYMENT_TONE = { Aprobado: 'ok', Pendiente: 'warn', 'En proceso': 'warn', Rechazado: 'muted', Reembolsado: 'muted' } as const;
type HistoryRow = {
  readonly id: string;
  readonly label: string;
  readonly reference: string;
  readonly status: string;
  readonly amountCop: number;
  readonly createdAtIso: string;
  readonly payment?: BuyerPaymentRecord;
};

export function P16HistoryScreen({
  uiState,
  errorInfo,
  orders,
  operations,
  payments = [],
  cartSummary,
  onNavigateBuyer,
  onOpenCart,
  onSelectDockTab,
  onRetry,
}: P16HistoryScreenProps): React.JSX.Element {
  const { colors, typography, components, accessibility, isDark, isHighContrast, reduceTransparency } = useTheme();
  const responsive = useResponsive();
  const [tab, setTab] = useState<HistoryTab>('purchases');
  const [month, setMonth] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState<BuyerPaymentRecord | null>(null);
  const [focusedTab, setFocusedTab] = useState<HistoryTab | null>(null);
  const pageSize = tab === 'payments' ? 5 : 2;

  const stackSummary = responsive.isCompact && accessibility.fontScaleMultiplier >= 1.5;
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;
  const inactiveChipBg =
    isHighContrast || reduceTransparency || isDark
      ? colors.bgSubtle
      : 'rgba(255, 255, 255, 0.62)';

  const rows = useMemo(
    () =>
      (tab === 'purchases' ? orders.map(toOrderRow) : tab === 'payments' ? payments.map(toPaymentRow) : operations.map(toOperationRow)).sort(
        (a, b) => new Date(b.createdAtIso).getTime() - new Date(a.createdAtIso).getTime(),
      ),
    [tab, orders, operations, payments],
  );
  const monthOptions = useMemo(() => [...new Set(rows.map((row) => getMonthKey(row.createdAtIso)))], [rows]);
  const filtered = month === 'all' ? rows : rows.filter((row) => getMonthKey(row.createdAtIso) === month);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const groups = [...new Set(visible.map((row) => formatMonth(row.createdAtIso)))];

  const changeTab = (next: HistoryTab): void => {
    setTab(next);
    setPage(1);
    setMonth('all');
  };
  const changeMonth = (next: string): void => {
    setMonth(next);
    setPage(1);
    setShowFilters(false);
  };
  const webTab = (selected: boolean): { 'aria-selected'?: boolean } => PlatformWebTab(selected);

  return (
    <BuyerAfterSalesFrame
      testID="p16"
      cartSummary={cartSummary}
      onNavigateBuyer={onNavigateBuyer}
      onOpenCart={onOpenCart}
      onSelectDockTab={onSelectDockTab}
    >
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text testID="p16-heading" role="heading" aria-level={1} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
            Historial
          </Text>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            Consulta tus compras y las operaciones de tu cuenta.
          </Text>
        </View>

        <View style={[styles.summaryRow, stackSummary ? styles.summaryStack : null]}>
          <SurfaceCard
            testID="p16-total-purchases"
            style={stackSummary ? styles.summaryFull : styles.summaryHalf}
            contentStyle={styles.summaryCard}
          >
            <Text style={[typography.sectionTitle, styles.kpiValue, { color: colors.priceTextOnSurface }, TABULAR_NUMS_STYLE]}>
              {formatCop(
                orders.reduce(
                  (total, order) =>
                    order.status === 'cancelled' ? total : total + order.totalCop,
                  0,
                ),
              )}
            </Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>Total compras</Text>
          </SurfaceCard>
          <SurfaceCard
            testID="p16-total-operations"
            style={stackSummary ? styles.summaryFull : styles.summaryHalf}
            contentStyle={styles.summaryCard}
          >
            <Text style={[typography.sectionTitle, styles.kpiValue, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]}>
              {operations.length}
            </Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>Operaciones</Text>
          </SurfaceCard>
        </View>

        <View testID="p16-tabs" accessibilityRole="tablist" style={[styles.tabs, stackSummary ? styles.tabsStacked : null]}>
          {(['purchases', 'payments', 'operations'] as const).map((tabId) => {
            const selected = tab === tabId;
            return (
              <Pressable
                key={tabId}
                testID={`p16-tab-${tabId}`}
                nativeID={`p16-tab-${tabId}-tab`}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                {...webTab(selected)}
                onFocus={() => setFocusedTab(tabId)}
                onBlur={() => setFocusedTab(null)}
                onPress={() => changeTab(tabId)}
                style={[
                  styles.tab,
                  {
                    borderColor: selected
                      ? isHighContrast
                        ? colors.borderInteractive
                        : colors.accentIcon
                      : subtleBorder,
                    backgroundColor: selected
                      ? isHighContrast
                        ? colors.accentBg
                        : colors.bgAccentSoft
                      : inactiveChipBg,
                    borderWidth: selected ? (isHighContrast ? 2 : 1.5) : components.borderWidth,
                  },
                  getWebFocusRingStyle(focusedTab === tabId, colors.focusRing),
                ]}
              >
                <Text style={[typography.bodyDense, { color: selected && isHighContrast ? colors.accentOnBg : colors.textPrimary, fontWeight: selected ? '700' : '500' }]}>
                  {TAB_LABEL[tabId]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.filterHeading}>
          <Text style={[typography.sectionTitle, { color: colors.textPrimary }]}>Movimientos</Text>
          <Button
            testID="p16-filter-trigger"
            variant="secondary"
            label="Filtrar"
            isPressed={showFilters}
            onPress={() => setShowFilters((value) => !value)}
          />
        </View>

        {showFilters ? (
          <View testID="p16-month-filters" style={styles.filters}>
            <MonthFilter label="Todos los meses" selected={month === 'all'} onPress={() => changeMonth('all')} />
            {monthOptions.map((key) => (
              <MonthFilter key={key} label={formatMonthKey(key)} selected={month === key} onPress={() => changeMonth(key)} />
            ))}
          </View>
        ) : null}

        <BuyerAfterSalesStatePanel
          state={uiState}
          errorInfo={errorInfo}
          emptyTitle="Aún no hay movimientos"
          emptyDescription="Tus compras y operaciones aparecerán aquí."
          onRetry={onRetry}
          testID="p16"
        />

        {uiState === 'ideal' ? (
          visible.length === 0 ? (
            <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
              No hay movimientos para este periodo.
            </Text>
          ) : (
            <View
              testID="p16-list"
              role={Platform.OS === 'web' ? 'tabpanel' : undefined}
              aria-labelledby={Platform.OS === 'web' ? `p16-tab-${tab}-tab` : undefined}
              style={styles.list}
            >
              {groups.map((group) => (
                <View key={group} style={styles.group}>
                  <Text style={[typography.micro, styles.monthHeading, { color: colors.textSecondary }]}>{group}</Text>
                  {visible
                    .filter((row) => formatMonth(row.createdAtIso) === group)
                    .map((row) => (
                      row.payment
                        ? <PaymentRowCard key={row.id} payment={row.payment} onPress={() => setSelectedPayment(row.payment ?? null)} />
                        : <HistoryRowCard key={row.id} row={row} />
                    ))}
                </View>
              ))}
            </View>
          )
        ) : null}

        {uiState === 'ideal' && filtered.length > 0 ? (
          <View testID="p16-pagination" style={styles.pagination}>
            <Button variant="secondary" label="Anterior" disabled={safePage <= 1} onPress={() => setPage((value) => Math.max(1, value - 1))} />
            <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>
              Página {safePage} de {pageCount}
            </Text>
            <Button variant="secondary" label="Siguiente" disabled={safePage >= pageCount} onPress={() => setPage((value) => Math.min(pageCount, value + 1))} />
          </View>
        ) : null}
      </View>

      <AccessibleModal testID="p16-payment-sheet" visible={selectedPayment !== null} placement="sheet" title={selectedPayment ? `Pago ${selectedPayment.status.toLocaleLowerCase('es-CO')}` : 'Pago'} onClose={() => setSelectedPayment(null)}>
        {selectedPayment ? (
          <>
            <View style={styles.sheetLine}>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>Valor</Text>
              <Text style={[typography.sectionTitle, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]}>{formatCop(selectedPayment.amountCop)}</Text>
            </View>
            {selectedPayment.status === 'Rechazado' ? (
              <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>No se hizo ningún cobro y el pedido no se creó.</Text>
            ) : null}
            <ListCard>
              {[
                <PaymentFact key="reference" title="Referencia" detail={selectedPayment.reference} />,
                <PaymentFact key="method" title="Medio y fecha" detail={`${selectedPayment.methodLabel} · ${formatDate(selectedPayment.createdAtIso)}`} />,
                selectedPayment.orders.length > 0 ? (
                  <PaymentFact key="orders" title={selectedPayment.orders.length === 1 ? 'Pedido' : `Cubre ${selectedPayment.orders.length} pedidos`} detail={selectedPayment.orders.map((order) => `${order.orderCode} · ${formatCop(order.amountCop)}`).join('\n')} />
                ) : null,
              ]}
            </ListCard>
            {selectedPayment.status === 'Rechazado' ? (
              <Button testID="p16-payment-retry" fullWidth label="Volver a intentar" onPress={() => { setSelectedPayment(null); onOpenCart(); }} />
            ) : selectedPayment.orders.length > 0 ? (
              <Button testID="p16-payment-orders" variant="secondary" fullWidth label="Ver pedidos" onPress={() => { setSelectedPayment(null); onNavigateBuyer('orders'); }} />
            ) : null}
          </>
        ) : null}
      </AccessibleModal>
    </BuyerAfterSalesFrame>
  );
}

function HistoryRowCard({ row }: { readonly row: HistoryRow }): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <SurfaceCard testID={`p16-row-${row.id}`} contentStyle={styles.rowCard}>
      <View style={styles.rowCopy}>
        <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{row.label}</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          {row.reference} · {row.status}
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>{formatDate(row.createdAtIso)}</Text>
      </View>
      <Text style={[typography.bodyDense, { color: colors.priceTextOnSurface, fontWeight: '700' }, TABULAR_NUMS_STYLE]}>
        {formatCop(row.amountCop)}
      </Text>
    </SurfaceCard>
  );
}

function PaymentRowCard({ payment, onPress }: { readonly payment: BuyerPaymentRecord; readonly onPress: () => void }): React.JSX.Element {
  const { colors, typography } = useTheme();
  const detail = `${payment.methodLabel} · ${formatDate(payment.createdAtIso)}`;
  return (
    <SurfaceCard contentStyle={styles.paymentCard}>
      <PressableRow testID={`p16-row-${payment.id}`} accessibilityLabel={`${formatCop(payment.amountCop)}, ${detail}, ${payment.status}. Ver detalle`} onPress={onPress}>
        <View style={styles.rowCopy}>
          <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '700' }, TABULAR_NUMS_STYLE]}>{formatCop(payment.amountCop)}</Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>{detail}</Text>
        </View>
        <StatusPill label={payment.status} tone={PAYMENT_TONE[payment.status]} />
      </PressableRow>
    </SurfaceCard>
  );
}

function PaymentFact({ title, detail }: { readonly title: string; readonly detail: string }): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.fact}>
      <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{title}</Text>
      <Text style={[typography.micro, { color: colors.textSecondary }]}>{detail}</Text>
    </View>
  );
}

function MonthFilter({ label, selected, onPress }: { readonly label: string; readonly selected: boolean; readonly onPress: () => void }): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast } = useTheme();
  const inactiveBorder = isHighContrast ? colors.borderInteractive : isDark ? colors.borderSubtle : colors.divider;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.monthFilter,
        {
          backgroundColor: selected ? colors.bgAccentSoft : colors.bgSubtle,
          borderColor: selected ? (isHighContrast ? colors.borderInteractive : colors.accentIcon) : inactiveBorder,
          borderWidth: selected ? (isHighContrast ? 2 : 1.5) : components.borderWidth,
        },
      ]}
    >
      <Text style={[typography.micro, { color: colors.textPrimary, fontWeight: selected ? '700' : '500' }]}>{label}</Text>
    </Pressable>
  );
}

function toOrderRow(order: BuyerOrderSummary): HistoryRow {
  const status = order.status === 'in_transit' ? 'En camino' : order.status === 'preparing' ? 'En preparación' : order.status === 'delivered' ? 'Entregado' : 'Cancelado';
  return { id: order.id, label: order.primaryProductName, reference: order.orderCode, status, amountCop: order.totalCop, createdAtIso: order.createdAtIso };
}
function toPaymentRow(payment: BuyerPaymentRecord): HistoryRow {
  return { id: payment.id, label: payment.methodLabel, reference: payment.reference, status: payment.status, amountCop: payment.amountCop, createdAtIso: payment.createdAtIso, payment };
}
function toOperationRow(operation: BuyerOperationRecord): HistoryRow {
  return { id: operation.id, label: operation.label, reference: operation.reference, status: operation.status, amountCop: operation.amountCop, createdAtIso: operation.createdAtIso };
}
function getMonthKey(value: string): string {
  const parts = new Intl.DateTimeFormat('en', { year: 'numeric', month: '2-digit', timeZone: 'America/Bogota' }).formatToParts(new Date(value));
  const year = parts.find((part) => part.type === 'year')?.value ?? '0000';
  const month = parts.find((part) => part.type === 'month')?.value ?? '00';
  return `${year}-${month}`;
}
function formatMonth(value: string): string {
  return new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric', timeZone: 'America/Bogota' }).format(new Date(value));
}
function formatMonthKey(value: string): string {
  return formatMonth(`${value}-01T12:00:00-05:00`);
}
function formatDate(value: string): string {
  return formatBogotaDate(new Date(value));
}
function PlatformWebTab(selected: boolean): { 'aria-selected'?: boolean } {
  return Platform.OS === 'web' ? { 'aria-selected': selected } : {};
}

const styles = StyleSheet.create({
  paymentCard: { paddingHorizontal: 14, paddingVertical: 4 },
  fact: { paddingVertical: 10, gap: 2 },
  sheetLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  content: { gap: SPACING[4] },
  heading: { gap: 5 },
  summaryRow: { width: '100%', flexDirection: 'row', gap: 10 },
  summaryStack: { flexDirection: 'column' },
  summaryHalf: { flex: 1, minWidth: 0, width: undefined },
  summaryFull: { width: '100%' },
  summaryCard: { gap: 4, padding: 14 },
  kpiValue: { fontSize: 19, lineHeight: 24, fontWeight: '700' },
  tabs: { flexDirection: 'row', gap: 8 },
  // Con letra grande en móvil las pestañas van una debajo de otra para no cortar el texto
  tabsStacked: { flexDirection: 'column' },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: RADII.pill, paddingHorizontal: 12 },
  filterHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  monthFilter: { minHeight: 40, justifyContent: 'center', borderRadius: RADII.pill, paddingHorizontal: 12 },
  list: { gap: 14 },
  group: { gap: 8 },
  monthHeading: { fontWeight: '700' },
  rowCard: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: 14 },
  rowCopy: { flex: 1, minWidth: 180, gap: 3 },
  pagination: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
});
