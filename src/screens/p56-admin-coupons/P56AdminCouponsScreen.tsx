import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { ListCard } from '../../components/ui/ListParts';
import { DeactivateSheet, OfferEditSheet, OfferRow } from '../../components/ui/OfferParts';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SPACING } from '../../theme/tokens';
import type { AdminCoupon, AdminCouponChanges, AdminResult } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';
import { formatBogotaDate, formatCop, formatIntegerCo } from '../../utils/formatters';

export interface P56AdminCouponsScreenProps {
  readonly uiState: UiAsyncState;
  readonly coupons: readonly AdminCoupon[];
  readonly now: Date;
  readonly onNew: () => void;
  readonly onUpdate: (couponId: string, changes: AdminCouponChanges) => AdminResult<AdminCoupon>;
  readonly onSetActive: (couponId: string, isActive: boolean) => void;
  readonly onRetry: () => void;
}

function couponStatus(coupon: AdminCoupon, now: Date): { readonly label: string; readonly tone: 'ok' | 'warn' | 'muted' } {
  if (new Date(coupon.endsAtIso).getTime() < now.getTime()) return { label: 'Vencido', tone: 'muted' };
  if (!coupon.isActive) return { label: 'Pausado', tone: 'muted' };
  if (coupon.usedCount >= coupon.maxUses) return { label: 'Agotado', tone: 'muted' };
  if (new Date(coupon.startsAtIso).getTime() > now.getTime()) return { label: 'Programado', tone: 'warn' };
  return { label: 'Activo', tone: 'ok' };
}

export function P56AdminCouponsScreen({ uiState, coupons, now, onNew, onUpdate, onSetActive, onRetry }: P56AdminCouponsScreenProps): React.JSX.Element {
  const [editing, setEditing] = useState<AdminCoupon | null>(null);
  const [pausing, setPausing] = useState<AdminCoupon | null>(null);

  if (uiState === 'loading') {
    return <View testID="p56-loading" style={styles.content}><Skeleton height={52} /><Skeleton height={220} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p56-error" title="No pudimos cargar los cupones" message="Intenta cargarlos otra vez." onRetry={onRetry} />;
  }
  if (uiState === 'empty' || coupons.length === 0) {
    return <EmptyState testID="p56-empty" title="Aún no hay cupones" description="Los cupones de la plataforma sirven en cualquier tienda." icon="sparkle" actionLabel="Nuevo cupón" onAction={onNew} />;
  }
  const offline = uiState === 'offline';

  return (
    <View testID="p56-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p56-offline" message="Sin conexión. Podrás cambiarlos cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Cupones" subtitle="Sirven en cualquier tienda." />
      <Button testID="p56-new" fullWidth label="Nuevo cupón" disabled={offline} onPress={onNew} />
      <ListCard>
        {coupons.map((coupon) => {
          const status = couponStatus(coupon, now);
          const amount = coupon.discountType === 'fixed' ? formatCop(coupon.value) : `${coupon.value}%`;
          const expired = status.label === 'Vencido';
          return (
            <OfferRow
              key={coupon.id}
              testID={`p56-coupon-${coupon.id}`}
              title={coupon.code}
              lines={[
                coupon.minAmountCop > 0 ? `${amount} · compra desde ${formatCop(coupon.minAmountCop)}` : amount,
                `${formatIntegerCo(coupon.usedCount)} de ${formatIntegerCo(coupon.maxUses)} usos · hasta el ${formatBogotaDate(new Date(coupon.endsAtIso))}`,
              ]}
              status={status.label}
              tone={status.tone}
              active={coupon.isActive}
              onEdit={offline || expired ? undefined : () => setEditing(coupon)}
              onToggle={offline || expired || status.label === 'Agotado' ? undefined : () => { if (coupon.isActive) setPausing(coupon); else onSetActive(coupon.id, true); }}
            />
          );
        })}
      </ListCard>

      <DeactivateSheet testID="p56-deactivate" visible={pausing !== null} what="cupón" onClose={() => setPausing(null)} onConfirm={() => { if (pausing) onSetActive(pausing.id, false); setPausing(null); }} />
      {editing ? (
        <OfferEditSheet
          key={editing.id}
          testID="p56-edit"
          target={{ title: editing.code, hint: `El código no cambia. Se ha usado ${formatIntegerCo(editing.usedCount)} veces.`, fixed: editing.discountType === 'fixed', value: editing.value, endsAtIso: editing.endsAtIso, isCoupon: true, maxUses: editing.maxUses, minAmountCop: editing.minAmountCop }}
          onClose={() => setEditing(null)}
          onSave={(edit) => {
            const result = onUpdate(editing.id, { value: edit.value, endsAtIso: edit.endsAtIso, maxUses: edit.maxUses ?? 0, minAmountCop: edit.minAmountCop ?? 0 });
            return result.ok ? null : result.error.message;
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
});
