import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { ListCard } from '../../components/ui/ListParts';
import { DeactivateSheet, OfferEditSheet, OfferRow } from '../../components/ui/OfferParts';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { CompanyOffer, CompanyOfferChanges, CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { formatBogotaDate } from '../../utils/formatters';

type OfferFilter = 'all' | CompanyOffer['kind'];

const TABS: readonly { readonly id: OfferFilter; readonly label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'promotion', label: 'Promociones' },
  { id: 'coupon', label: 'Cupones' },
];

export interface P34PromotionsCouponsScreenProps {
  readonly uiState: UiAsyncState;
  readonly offers: readonly CompanyOffer[];
  /** Fecha de referencia: lo vencido no se muestra. */
  readonly now: Date;
  readonly onRetry: () => void;
  readonly onNewPromotion?: () => void;
  readonly onNewCoupon?: () => void;
  readonly onUpdate?: (offerId: string, changes: CompanyOfferChanges) => Promise<CompanyResult<CompanyOffer>>;
  readonly onSetActive?: (offerId: string, isActive: boolean) => Promise<CompanyResult<CompanyOffer>>;
}

export function P34PromotionsCouponsScreen({ uiState, offers, now, onRetry, onNewPromotion, onNewCoupon, onUpdate, onSetActive }: P34PromotionsCouponsScreenProps): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast, reduceTransparency } = useTheme();
  const [filter, setFilter] = useState<OfferFilter>('all');
  const [focused, setFocused] = useState<OfferFilter | null>(null);
  const [editing, setEditing] = useState<CompanyOffer | null>(null);
  const [pausing, setPausing] = useState<CompanyOffer | null>(null);

  if (uiState === 'loading') {
    return (
      <View testID="p34-loading" style={styles.content}>
        <Skeleton height={52} />
        <Skeleton height={92} />
        <Skeleton height={92} />
      </View>
    );
  }
  if (uiState === 'error') {
    return <ErrorState testID="p34-error" title="No pudimos cargar las ofertas" message="Intenta cargarlas otra vez." onRetry={onRetry} />;
  }
  const active = offers.filter((offer) => new Date(offer.endsAtIso).getTime() >= now.getTime());
  if (uiState === 'empty' || active.length === 0) {
    return <EmptyState testID="p34-empty" title="No tienes ofertas activas" description="Cuando actives una promoción o un cupón, aparecerá aquí." icon="sparkle" actionLabel={onNewPromotion ? 'Nueva promoción' : 'Actualizar'} onAction={onNewPromotion ?? onRetry} />;
  }

  const running = active.filter((offer) => offer.isActive).length;
  const count = (id: OfferFilter): number => active.filter((offer) => id === 'all' || offer.kind === id).length;
  const visible = active.filter((offer) => filter === 'all' || offer.kind === filter);

  return (
    <View testID="p34-content" style={styles.content}>
      {uiState === 'offline' ? <OfflineBanner testID="p34-offline" message="Sin conexión. Mostrando las ofertas guardadas." onRetry={onRetry} /> : null}

      <View style={styles.intro}>
        <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 1 : undefined} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
          Activa tus ofertas
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          {running === 1 ? '1 activa en tu tienda.' : `${running} activas en tu tienda.`}
        </Text>
      </View>

      {onNewPromotion && onNewCoupon ? (
        <View style={styles.actions}>
          <Button testID="p34-new-promotion" label="Nueva promoción" onPress={onNewPromotion} style={styles.action} />
          <Button testID="p34-new-coupon" variant="secondary" label="Nuevo cupón" onPress={onNewCoupon} style={styles.action} />
        </View>
      ) : null}

      <View
        role={Platform.OS === 'web' ? 'tablist' : undefined}
        style={[
          styles.track,
          {
            backgroundColor: isHighContrast || reduceTransparency || isDark ? colors.bgSubtle : 'rgba(255, 255, 255, 0.56)',
            borderColor: isHighContrast ? colors.borderInteractive : isDark ? colors.borderSubtle : colors.divider,
            borderWidth: components.borderWidth,
          },
        ]}
      >
        {TABS.map((tab) => {
          const selected = tab.id === filter;
          return (
            <Pressable
              key={tab.id}
              testID={`p34-tab-${tab.id}`}
              {...(Platform.OS === 'web' ? ({ role: 'tab', 'aria-selected': selected } as object) : { accessibilityRole: 'tab' as const })}
              accessibilityState={{ selected }}
              onPress={() => setFilter(tab.id)}
              onFocus={() => setFocused(tab.id)}
              onBlur={() => setFocused(null)}
              style={[
                styles.tab,
                selected
                  ? {
                      backgroundColor: isHighContrast ? colors.accentBg : colors.bgAccentSoft,
                      borderColor: isHighContrast ? colors.borderInteractive : colors.accentIcon,
                      borderWidth: isHighContrast ? 2 : 1.5,
                    }
                  : null,
                getWebFocusRingStyle(focused === tab.id, colors.focusRing),
              ]}
            >
              <Text style={[typography.micro, { color: selected && isHighContrast ? colors.accentOnBg : colors.textPrimary, fontWeight: selected ? '700' : '500' }]}>{tab.label}</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{count(tab.id)}</Text>
            </Pressable>
          );
        })}
      </View>

      {visible.length > 0 ? (
        <ListCard>
          {visible.map((offer) => {
            const spent = offer.maxUses !== undefined && (offer.usedCount ?? 0) >= offer.maxUses;
            const feminine = offer.kind === 'promotion';
            const status = !offer.isActive ? (feminine ? 'Pausada' : 'Pausado') : spent ? 'Agotado' : feminine ? 'Activa' : 'Activo';
            const uses = offer.kind === 'coupon' ? ` · ${offer.maxUses === undefined ? `${offer.usedCount ?? 0} usos` : `${offer.usedCount ?? 0} de ${offer.maxUses} usos`}` : '';
            return (
              <OfferRow
                key={offer.id}
                testID={`p34-offer-${offer.id}`}
                title={offer.title}
                lines={[offer.detail, `Hasta el ${formatBogotaDate(new Date(offer.endsAtIso))}${uses}`]}
                status={status}
                tone={offer.isActive && !spent ? 'ok' : 'muted'}
                active={offer.isActive}
                onEdit={onUpdate && uiState !== 'offline' ? () => setEditing(offer) : undefined}
                onToggle={onSetActive && uiState !== 'offline' ? () => { if (offer.isActive) setPausing(offer); else void onSetActive(offer.id, true); } : undefined}
              />
            );
          })}
        </ListCard>
      ) : null}

      <DeactivateSheet
        testID="p34-deactivate"
        visible={pausing !== null}
        what={pausing?.kind === 'coupon' ? 'cupón' : 'promoción'}
        onClose={() => setPausing(null)}
        onConfirm={() => { if (pausing) void onSetActive?.(pausing.id, false); setPausing(null); }}
      />
      {editing && onUpdate ? (
        <OfferEditSheet
          key={editing.id}
          testID="p34-edit"
          target={{
            title: editing.title,
            hint: editing.kind === 'coupon' ? `El código no cambia. Se ha usado ${editing.usedCount ?? 0} veces.` : editing.detail,
            fixed: editing.discountType === 'fixed',
            value: editing.value,
            endsAtIso: editing.endsAtIso,
            isCoupon: editing.kind === 'coupon',
            maxUses: editing.maxUses,
            minAmountCop: editing.minAmountCop,
          }}
          onClose={() => setEditing(null)}
          onSave={async (edit) => { const result = await onUpdate(editing.id, edit); return result.ok ? null : result.error.message; }}
        />
      ) : null}

      <Text style={[typography.micro, styles.note, { color: colors.textSecondary }]}>Las ofertas vencidas dejan de mostrarse solas.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  intro: { gap: 4 },
  track: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 4, padding: 4, borderRadius: RADII.pill },
  tab: { flexGrow: 1, minHeight: TOUCH_TARGETS.min, borderRadius: RADII.pill, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  semibold: { fontWeight: '600' },
  note: { textAlign: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING[1] },
  action: { flexGrow: 1 },
});
