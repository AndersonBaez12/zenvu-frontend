import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableRow } from '../../components/admin/AdminListParts';
import { Icon } from '../../components/icons/Icons';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { ListCard, SegmentedTabs, StatusPill } from '../../components/ui/ListParts';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { AdminResult, AdminReturnCase, AdminReturnCause } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';
import { formatBogotaDate, formatCop } from '../../utils/formatters';
import { refundDeadline } from '../../utils/returns';

const CAUSE: Record<AdminReturnCause, { readonly short: string; readonly detail: string }> = {
  Usado: { short: 'llegó usado', detail: 'Tiene señales de uso' },
  Danado: { short: 'llegó dañado', detail: 'No estaba así al enviarlo' },
  Incompleto: { short: 'está incompleto', detail: 'Faltan partes o accesorios' },
  Distinto: { short: 'no es el producto', detail: 'Enviaron otra cosa' },
  NoRecibido: { short: 'no ha llegado', detail: 'La guía no muestra entrega' },
};

type Decision = 'Aprobada' | 'Rechazada';
type Tab = 'open' | 'closed';

export interface P55AdminReturnsScreenProps {
  readonly uiState: UiAsyncState;
  readonly cases: readonly AdminReturnCase[];
  readonly now: Date;
  readonly onResolve: (caseId: string, decision: Decision, note: string) => AdminResult<AdminReturnCase>;
  readonly onRetry: () => void;
}

export function P55AdminReturnsScreen({ uiState, cases, now, onResolve, onRetry }: P55AdminReturnsScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [tab, setTab] = useState<Tab>('open');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (uiState === 'loading') return <View testID="p55-loading" style={styles.content}><Skeleton height={64} /><Skeleton height={220} /></View>;
  if (uiState === 'error') return <ErrorState testID="p55-error" title="No pudimos cargar las devoluciones" message="Intenta cargarlas otra vez." onRetry={onRetry} />;
  if (uiState === 'empty' || cases.length === 0) return <EmptyState testID="p55-empty" title="No hay devoluciones objetadas" description="Cuando una tienda objete una devolución, la decidirás aquí." icon="package" actionLabel="Actualizar" onAction={onRetry} />;

  const offline = uiState === 'offline';
  const selected = cases.find((item) => item.id === selectedId) ?? null;
  const daysLeft = (item: AdminReturnCase): number => Math.max(0, Math.ceil((refundDeadline(item.guideAtIso).getTime() - now.getTime()) / 86_400_000));
  const open = cases.filter((item) => item.status === 'Objetada').sort((a, b) => daysLeft(a) - daysLeft(b));
  const closed = cases.filter((item) => item.status !== 'Objetada');
  const visible = tab === 'open' ? open : closed;

  const ask = (next: Decision): void => { setDecision(next); setNote(''); setError(null); };
  const confirm = (): void => {
    if (!selected || !decision) return;
    const result = onResolve(selected.id, decision, note);
    if (!result.ok) { setError(result.error.message); return; }
    setDecision(null);
  };

  if (selected) {
    return (
      <View testID="p55-detail" style={styles.content}>
        {offline ? <OfflineBanner testID="p55-offline" message="Sin conexión. Podrás decidir cuando vuelva." onRetry={onRetry} /> : null}
        <PageHeading title={selected.productName} subtitle={`${selected.orderCode} · ${formatCop(selected.amountCop)}`} />
        <ListCard>
          <View style={styles.fact}>
            <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{selected.storeName} dice: {CAUSE[selected.cause].short}</Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>{CAUSE[selected.cause].detail}</Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>Evidencia: {selected.evidenceName}</Text>
          </View>
          <View style={styles.fact}>
            <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{selected.buyerName} envió el producto</Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>{selected.carrier} · guía {selected.guide}</Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>{formatBogotaDate(new Date(selected.guideAtIso))}</Text>
          </View>
          <View style={styles.fact}>
            <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>Pedido entregado</Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>{formatBogotaDate(new Date(selected.deliveredAtIso))}</Text>
          </View>
        </ListCard>

        {selected.status === 'Objetada' ? (
          <>
            <View style={styles.total}>
              <Text style={[typography.micro, styles.grow, { color: colors.textSecondary }]}>Reembolso antes del {formatBogotaDate(refundDeadline(selected.guideAtIso))}</Text>
              <Text style={[typography.sectionTitle, { color: colors.textPrimary }]}>{formatCop(selected.amountCop)}</Text>
            </View>
            <Button testID="p55-approve" fullWidth label="Aprobar devolución" disabled={offline} onPress={() => ask('Aprobada')} style={styles.cta} />
            <Button testID="p55-reject" fullWidth variant="secondary" label="Rechazar devolución" disabled={offline} onPress={() => ask('Rechazada')} />
          </>
        ) : (
          <View testID="p55-resolution" style={styles.resolution}>
            <StatusPill label={selected.status} tone={selected.status === 'Aprobada' ? 'ok' : 'muted'} />
            <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>{selected.resolutionNote}</Text>
          </View>
        )}
        <Button testID="p55-back" fullWidth variant="ghost" label="Volver a la lista" onPress={() => setSelectedId(null)} />

        <AccessibleModal testID="p55-decision" visible={decision !== null} placement="sheet" title={decision === 'Aprobada' ? '¿Aprobar la devolución?' : '¿Rechazar la devolución?'} onClose={() => setDecision(null)}>
          <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>
            {decision === 'Aprobada'
              ? `Se reembolsan ${formatCop(selected.amountCop)} a ${selected.buyerName}`
              : `No habrá reembolso de ${formatCop(selected.amountCop)} para ${selected.buyerName}`} No se puede deshacer.
          </Text>
          <GlassTextField testID="p55-note" label="Motivo de tu decisión" value={note} placeholder="Qué viste en la evidencia" multiline numberOfLines={3} onChangeText={(value) => { setNote(value); setError(null); }} />
          <Text style={[typography.micro, { color: colors.textSecondary }]}>Lo verán el comprador y la tienda.</Text>
          {error ? <Text testID="p55-note-error" role="alert" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
          <Button testID="p55-confirm" fullWidth label={decision === 'Aprobada' ? 'Sí, aprobar' : 'Sí, rechazar'} onPress={confirm} style={styles.cta} />
          <Button testID="p55-cancel" fullWidth variant="secondary" label="Volver a revisar" onPress={() => setDecision(null)} />
        </AccessibleModal>
      </View>
    );
  }

  return (
    <View testID="p55-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p55-offline" message="Sin conexión. Mostrando los últimos datos." onRetry={onRetry} /> : null}
      <PageHeading title="Devoluciones" subtitle="La tienda las objetó; decides tú" />
      <SegmentedTabs<Tab> testID="p55-tab" label="Devoluciones" value={tab} onChange={setTab} tabs={[{ id: 'open', label: 'Por resolver', count: open.length }, { id: 'closed', label: 'Resueltas', count: closed.length }]} />
      {visible.length === 0 ? <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>{tab === 'open' ? 'No tienes nada por resolver.' : 'Aún no has resuelto devoluciones.'}</Text> : (
        <ListCard testID="p55-list">
          {visible.map((item) => (
            <PressableRow key={item.id} testID={`p55-${item.id}`} accessibilityLabel={`${item.productName}, ${item.storeName}. Ver detalle`} onPress={() => setSelectedId(item.id)}>
              <View style={styles.row}>
                <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{item.productName}</Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>{item.storeName} · {formatCop(item.amountCop)}</Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>Objeción: {CAUSE[item.cause].short}</Text>
              </View>
              {item.status === 'Objetada'
                ? <StatusPill tone="warn" label={daysLeft(item) === 1 ? 'Queda 1 día' : `Quedan ${daysLeft(item)} días`} />
                : <StatusPill tone={item.status === 'Aprobada' ? 'ok' : 'muted'} label={item.status} />}
              <Icon name="chevron-right" size={17} color={colors.textSecondary} />
            </PressableRow>
          ))}
        </ListCard>
      )}
      {tab === 'open' ? <Text style={[typography.micro, { color: colors.textSecondary }]}>El plazo del reembolso corre desde la guía: 15 días.</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  fact: { paddingVertical: 12, gap: 3 },
  row: { flex: 1, minWidth: 0, gap: 3 },
  grow: { flex: 1, minWidth: 0 },
  total: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 },
  resolution: { gap: 8, alignItems: 'flex-start' },
  cta: { minHeight: 50 },
  semibold: { fontWeight: '600' },
});
