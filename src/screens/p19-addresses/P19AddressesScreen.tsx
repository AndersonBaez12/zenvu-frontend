import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BuyerAfterSalesFrame, BuyerAfterSalesStatePanel } from '../../components/buyer';
import { AddressFormSheet, EMPTY_ADDRESS } from '../../components/buyer/AddressFormSheet';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { ListCard, StatusPill, TextAction } from '../../components/ui/ListParts';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { BuyerAddress, BuyerAddressDraft, BuyerResult } from '../../types/buyer';
import type { P19AddressesScreenProps } from '../../types/navigation';

export function P19AddressesScreen({ uiState, errorInfo, addresses, cartSummary, onSave, onSetPrimary, onRemove, onNavigateBuyer, onOpenCart, onSelectDockTab, onRetry }: P19AddressesScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [editing, setEditing] = useState<{ readonly id?: string; readonly draft: BuyerAddressDraft } | null>(null);
  const [removing, setRemoving] = useState<BuyerAddress | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const offline = uiState === 'offline';
  const ready = uiState === 'ideal' || offline;

  const run = async (action: Promise<BuyerResult<unknown>>, done: string): Promise<boolean> => {
    setBusy(true);
    const result = await action;
    setBusy(false);
    if (!result.ok) { setMessage(result.error.message); return false; }
    setMessage(done);
    return true;
  };
  const open = (address?: BuyerAddress): void => {
    setEditing(address ? { id: address.id, draft: address } : { draft: EMPTY_ADDRESS });
  };
  return (
    <BuyerAfterSalesFrame testID="p19" cartSummary={cartSummary} activeDockTab="profile" onNavigateBuyer={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab}>
      <View style={styles.content}>
        <PageHeading title="Mis direcciones" subtitle="A dónde enviamos tus pedidos" />
        <BuyerAfterSalesStatePanel state={uiState} errorInfo={errorInfo} emptyTitle="Aún no tienes direcciones" emptyDescription="Agrega la primera para recibir tus pedidos." onRetry={onRetry} testID="p19" />

        {ready && addresses.length > 0 ? (
          <ListCard testID="p19-list">
            {addresses.map((address) => (
              <View key={address.id} testID={`p19-${address.id}`} style={styles.row}>
                <View style={styles.rowHead}>
                  <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{address.name}</Text>
                  {address.isPrimary ? <StatusPill label="Principal" tone="ok" /> : null}
                </View>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>{address.line}</Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>{[`${address.city}, ${address.department}`, address.postalCode].filter(Boolean).join(' · ')}</Text>
                {address.inProgress ? <Text style={[typography.micro, { color: colors.textSecondary }]}>Tiene un pedido en camino: por ahora no se puede cambiar.</Text> : (
                  <View style={styles.actions}>
                    <TextAction testID={`p19-edit-${address.id}`} label="Editar" accessibilityLabel={`Editar ${address.name}`} disabled={offline} onPress={() => open(address)} />
                    {!address.isPrimary ? <TextAction testID={`p19-primary-${address.id}`} label="Hacer principal" accessibilityLabel={`Hacer principal ${address.name}`} disabled={offline || busy} onPress={() => { void run(onSetPrimary(address.id), `${address.name} es tu dirección principal.`); }} /> : null}
                    {!address.isPrimary && !address.used ? <TextAction testID={`p19-remove-${address.id}`} danger label="Eliminar" accessibilityLabel={`Eliminar ${address.name}`} disabled={offline} onPress={() => setRemoving(address)} /> : null}
                  </View>
                )}
              </View>
            ))}
          </ListCard>
        ) : null}

        {ready || uiState === 'empty' ? <Button testID="p19-add" fullWidth label="Agregar dirección" disabled={offline} onPress={() => open()} style={styles.cta} /> : null}
        <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>{editing ? '' : message}</Text>
      </View>

      <AddressFormSheet testID="p19" title={editing?.id ? 'Editar dirección' : 'Nueva dirección'} initial={editing?.draft ?? null} onClose={() => setEditing(null)} onSubmit={async (draft) => {
        const result = await onSave(draft, editing?.id);
        if (result.ok) setMessage('Dirección guardada.');
        return result;
      }} />

      <AccessibleModal testID="p19-confirm" visible={removing !== null} placement="sheet" title={`¿Eliminar ${removing?.name ?? 'esta dirección'}?`} onClose={() => setRemoving(null)}>
        <Button testID="p19-confirm-keep" fullWidth label="Conservarla" onPress={() => setRemoving(null)} />
        <Button testID="p19-confirm-remove" fullWidth variant="secondary" label="Eliminar dirección" textStyle={{ color: colors.statusDanger }} onPress={() => { const target = removing; setRemoving(null); if (target) void run(onRemove(target.id), 'Dirección eliminada.'); }} />
      </AccessibleModal>
    </BuyerAfterSalesFrame>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  row: { paddingVertical: 12, gap: 3 },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
  cta: { minHeight: 50 },
  note: { textAlign: 'center' },
  semibold: { fontWeight: '600' },
});
