import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BuyerAfterSalesFrame, BuyerAfterSalesStatePanel } from '../../components/buyer';
import { Icon } from '../../components/icons/Icons';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { CheckRow, ListCard, StatusPill } from '../../components/ui/ListParts';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { BuyerResult } from '../../types/buyer';
import type { P19AReturnScreenProps } from '../../types/navigation';
import { formatBogotaDate, formatCop } from '../../utils/formatters';
import { returnDeadline } from '../../utils/returns';

export function P19AReturnScreen({ uiState, errorInfo, order, now, cartSummary, onRequest, onRegisterGuide, onNavigateBuyer, onOpenCart, onSelectDockTab, onRetry }: P19AReturnScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [carrier, setCarrier] = useState('');
  const [guide, setGuide] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const offline = uiState === 'offline';
  const ready = uiState === 'ideal' || offline;

  const deadline = returnDeadline(order.deliveredAtIso);
  const expired = now > deadline;
  const returning = order.items.filter((item) => item.returnStatus);
  const refund = (returning.length > 0 ? returning : order.items.filter((item) => selected.includes(item.id))).reduce((total, item) => total + item.amountCop, 0);
  const awaitingGuide = returning.some((item) => item.returnStatus === 'Solicitada');

  const run = async (action: Promise<BuyerResult<unknown>>): Promise<void> => {
    setBusy(true);
    const result = await action;
    setBusy(false);
    setError(result.ok ? null : result.error.message);
  };

  const steps = [
    { title: 'Solicitud enviada', detail: 'La tienda ya lo sabe', done: true },
    { title: 'Envía el producto', detail: awaitingGuide ? 'Y registra aquí la guía' : `Guía ${returning[0]?.guide ?? ''}`, done: !awaitingGuide },
    { title: 'La tienda lo revisa', detail: 'Tiene 8 días; si no responde, se aprueba', done: false },
    { title: 'Reembolso', detail: 'Máximo 15 días desde la guía', done: false },
  ];

  return (
    <BuyerAfterSalesFrame testID="p19a" cartSummary={cartSummary} activeDockTab="bag" onNavigateBuyer={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab}>
      <View style={styles.content}>
        <PageHeading
          title={returning.length > 0 ? 'Tu devolución' : 'Devolver un producto'}
          subtitle={returning.length > 0
            ? `${returning.map((item) => item.name).join(', ')} · ${formatCop(refund)}`
            : `Pedido ${order.orderCode} · entregado el ${formatBogotaDate(new Date(order.deliveredAtIso))}. ${expired ? 'El plazo ya venció.' : `Tienes hasta el ${formatBogotaDate(deadline)}.`}`}
        />
        <BuyerAfterSalesStatePanel state={uiState} errorInfo={errorInfo} emptyTitle="No tienes pedidos para devolver" emptyDescription="Cuando recibas un pedido podrás devolverlo desde aquí." onRetry={onRetry} testID="p19a" />

        {ready && returning.length === 0 ? (
          <>
            <ListCard testID="p19a-items">
              {order.items.map((item) => (
                <CheckRow
                  key={item.id}
                  testID={`p19a-item-${item.id}`}
                  label={item.name}
                  detail={item.personalized ? 'Los productos personalizados no se devuelven.' : formatCop(item.amountCop)}
                  disabled={item.personalized || expired || offline}
                  checked={selected.includes(item.id)}
                  onChange={(next) => { setError(null); setSelected((current) => (next ? [...current, item.id] : current.filter((id) => id !== item.id))); }}
                />
              ))}
            </ListCard>
            <View style={styles.total}>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>Te devolvemos</Text>
              <Text style={[typography.sectionTitle, { color: colors.textPrimary }]}>{formatCop(refund)}</Text>
            </View>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>El envío de regreso lo pagas tú. El dinero llega a más tardar 15 días después de que registres la guía.</Text>
            <Button testID="p19a-request" fullWidth label="Pedir devolución" isSubmitting={busy} disabled={offline || busy || expired || selected.length === 0} onPress={() => { void run(onRequest(selected)); }} style={styles.cta} />
          </>
        ) : null}

        {ready && returning.length > 0 ? (
          <>
            <ListCard testID="p19a-steps">
              {steps.map((step, index) => (
                <View key={step.title} style={styles.step}>
                  <View style={[styles.num, { backgroundColor: step.done ? colors.bgAccentSoft : colors.bgSubtle, borderColor: step.done ? colors.accentIcon : colors.divider }]}>
                    {step.done ? <Icon name="check" size={14} color={colors.accentIcon} /> : <Text style={[typography.micro, styles.bold, { color: colors.textPrimary }]}>{index + 1}</Text>}
                  </View>
                  <View style={styles.copy}>
                    <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{step.title}</Text>
                    <Text style={[typography.micro, { color: colors.textSecondary }]}>{step.detail}</Text>
                  </View>
                  {index === 1 && awaitingGuide ? <StatusPill label="Te toca" tone="warn" /> : null}
                </View>
              ))}
            </ListCard>
            {returning.filter((item) => item.resolutionNote).map((item) => (
              <Text key={item.id} style={[typography.bodyDense, { color: colors.textPrimary }]}>Decisión de ZENVU sobre {item.name}: {item.resolutionNote}</Text>
            ))}
            {awaitingGuide ? (
              <>
                <GlassTextField testID="p19a-carrier" label="Transportadora" value={carrier} placeholder="Inter Rapidísimo" onChangeText={(value) => { setCarrier(value); setError(null); }} />
                <GlassTextField testID="p19a-guide" label="Número de guía" value={guide} placeholder="Ej.: 000091" onChangeText={(value) => { setGuide(value); setError(null); }} />
                <Button testID="p19a-save-guide" fullWidth label="Guardar guía" isSubmitting={busy} disabled={offline || busy} onPress={() => { void run(onRegisterGuide(carrier, guide)); }} style={styles.cta} />
              </>
            ) : null}
          </>
        ) : null}
        {error ? <Text testID="p19a-error-message" role="alert" style={[typography.micro, styles.note, { color: colors.statusDanger }]}>{error}</Text> : null}
      </View>
    </BuyerAfterSalesFrame>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingVertical: 10 },
  num: { width: 28, height: 28, borderRadius: RADII.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  cta: { minHeight: 50 },
  note: { textAlign: 'center' },
  semibold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
});
