import React, { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { ListCard, SegmentedTabs, StatusPill, TextAction } from '../../components/ui/ListParts';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { CompanyResult, CompanyReturn, ReturnCause, UploadedFileInfo } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { formatCop } from '../../utils/formatters';
import { pickWebFile } from '../../utils/pickWebFile';
import { reviewDaysLeft } from '../../utils/returns';
import { CauseList } from './components/CauseList';

export interface P37CompanyReturnsScreenProps {
  readonly uiState: UiAsyncState;
  readonly returns: readonly CompanyReturn[];
  readonly now: Date;
  readonly onConfirm: (returnId: string) => Promise<CompanyResult<CompanyReturn>>;
  readonly onObject: (returnId: string, cause: ReturnCause, evidence: UploadedFileInfo | null) => Promise<CompanyResult<CompanyReturn>>;
  readonly onRetry: () => void;
}

type Tab = 'open' | 'closed';

export function P37CompanyReturnsScreen({ uiState, returns, now, onConfirm, onObject, onRetry }: P37CompanyReturnsScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [tab, setTab] = useState<Tab>('open');
  const [objecting, setObjecting] = useState<CompanyReturn | null>(null);
  const [confirming, setConfirming] = useState<CompanyReturn | null>(null);
  const [cause, setCause] = useState<ReturnCause | null>(null);
  const [evidence, setEvidence] = useState<UploadedFileInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  if (uiState === 'loading') return <View testID="p37-loading" style={styles.content}><Skeleton height={64} /><Skeleton height={220} /></View>;
  if (uiState === 'error') return <ErrorState testID="p37-error" title="No pudimos cargar las devoluciones" message="Intenta cargarlas otra vez." onRetry={onRetry} />;
  if (uiState === 'empty' || returns.length === 0) return <EmptyState testID="p37-empty" title="No tienes devoluciones" description="Cuando un comprador pida devolver algo, aparecerá aquí." icon="package" actionLabel="Actualizar" onAction={onRetry} />;

  const offline = uiState === 'offline';
  const open = returns.filter((item) => item.status === 'Solicitada' || item.status === 'Enviada');
  const closed = returns.filter((item) => !open.includes(item));
  const visible = tab === 'open' ? open : closed;

  const startObjection = (item: CompanyReturn): void => { setObjecting(item); setCause(null); setEvidence(null); setError(null); };
  const attach = async (): Promise<void> => {
    if (Platform.OS !== 'web') { setError('Por ahora la evidencia se adjunta desde la web.'); return; }
    const file = await pickWebFile('application/pdf,image/jpeg,image/png');
    if (file) { setEvidence(file); setError(null); }
  };
  const sendObjection = async (): Promise<void> => {
    if (!objecting) return;
    if (!cause) { setError('Elige por qué la objetas.'); return; }
    const result = await onObject(objecting.id, cause, evidence);
    if (!result.ok) { setError(result.error.message); return; }
    setObjecting(null);
    setMessage('Objeción enviada. La resuelve el equipo de ZENVU.');
  };
  const confirmArrival = async (): Promise<void> => {
    const target = confirming;
    setConfirming(null);
    if (!target) return;
    const result = await onConfirm(target.id);
    setMessage(result.ok ? 'Devolución aprobada. El comprador recibe su reembolso.' : result.error.message);
  };

  return (
    <View testID="p37-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p37-offline" message="Sin conexión. Podrás responder cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Devoluciones" subtitle="Productos que vienen de vuelta" />
      <SegmentedTabs<Tab> testID="p37-tab" label="Devoluciones" value={tab} onChange={setTab} tabs={[{ id: 'open', label: 'Por revisar', count: open.length }, { id: 'closed', label: 'Resueltas', count: closed.length }]} />

      {visible.length === 0 ? <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>{tab === 'open' ? 'No tienes nada por revisar.' : 'Aún no has resuelto devoluciones.'}</Text> : (
        <ListCard testID="p37-list">
          {visible.map((item) => {
            const daysLeft = item.status === 'Enviada' && item.guideAtIso ? reviewDaysLeft(item.guideAtIso, now) : null;
            return (
              <View key={item.id} testID={`p37-${item.id}`} style={styles.row}>
                <View style={styles.head}>
                  <Text style={[typography.bodyDense, styles.name, { color: colors.textPrimary }]}>{item.productName}</Text>
                  {daysLeft !== null
                    ? <StatusPill tone="warn" label={daysLeft === 1 ? 'Queda 1 día' : `Quedan ${daysLeft} días`} />
                    : <StatusPill tone={item.status === 'Aprobada' ? 'ok' : 'muted'} label={item.status} />}
                </View>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>{item.orderCode} · {formatCop(item.amountCop)}</Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>{item.guide ? `Guía ${item.guide} · ${item.carrier ?? ''}` : 'El comprador aún no registra la guía'}</Text>
                {item.resolutionNote ? <Text style={[typography.micro, { color: colors.textPrimary }]}>Decisión de ZENVU: {item.resolutionNote}</Text> : null}
                {item.status === 'Enviada' ? (
                  <View style={styles.actions}>
                    <TextAction testID={`p37-confirm-${item.id}`} label="Confirmar que llegó" accessibilityLabel={`Confirmar que llegó ${item.productName}`} disabled={offline} onPress={() => setConfirming(item)} />
                    <TextAction testID={`p37-object-${item.id}`} danger label="Objetar" accessibilityLabel={`Objetar la devolución de ${item.productName}`} disabled={offline} onPress={() => startObjection(item)} />
                  </View>
                ) : null}
              </View>
            );
          })}
        </ListCard>
      )}
      <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>{message || 'Si no respondes en 8 días desde la guía, la devolución se aprueba sola.'}</Text>

      <AccessibleModal testID="p37-approve" visible={confirming !== null} placement="sheet" title="¿Ya recibiste el producto?" onClose={() => setConfirming(null)}>
        <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>Al confirmar se aprueba la devolución y se reembolsan {formatCop(confirming?.amountCop ?? 0)} al comprador.</Text>
        <Button testID="p37-approve-yes" fullWidth label="Sí, llegó" onPress={() => { void confirmArrival(); }} />
        <Button testID="p37-approve-no" fullWidth variant="secondary" label="Todavía no" onPress={() => setConfirming(null)} />
      </AccessibleModal>

      <AccessibleModal testID="p37-objection" visible={objecting !== null} placement="sheet" title="¿Por qué la objetas?" onClose={() => setObjecting(null)}>
        <CauseList value={cause} onChange={(next) => { setCause(next); setError(null); }} />
        <View style={styles.head}>
          <Text numberOfLines={1} style={[typography.micro, styles.name, { color: colors.textSecondary }]}>{evidence?.name ?? 'Evidencia: foto o PDF'}</Text>
          <TextAction testID="p37-attach" label={evidence ? 'Cambiar' : 'Adjuntar'} accessibilityLabel="Adjuntar evidencia" onPress={() => { void attach(); }} />
        </View>
        {error ? <Text testID="p37-objection-error" role="alert" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
        <Button testID="p37-send" fullWidth label="Enviar objeción" onPress={() => { void sendObjection(); }} />
        <Text style={[typography.micro, styles.note, { color: colors.textSecondary }]}>La resuelve el equipo de ZENVU.</Text>
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  row: { paddingVertical: 12, gap: 4 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, minWidth: 0, fontWeight: '600' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
  note: { textAlign: 'center' },
});
