import React, { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { BuyerPageLayout, BuyerScoringBadge, BuyerSkeleton, BuyerNoticeBanner, HelpAndPrivacyModal } from '../../components/buyer';
import { Icon } from '../../components/icons/Icons';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ErrorState, EmptyState, OfflineBanner } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import type { P10BuyerDashboardScreenProps } from '../../types/navigation';
import { BuyerKpiStrip } from './components/BuyerKpiStrip';
import { BuyerQuickActionsCard } from './components/BuyerQuickActionsCard';
import { BuyerRecentOrdersCard } from './components/BuyerRecentOrdersCard';

export function P10BuyerDashboardScreen({
  uiState,
  errorInfo,
  summary,
  cartSummary,
  bannerNotice,
  activeDockTab = 'home',
  onNavigateBuyer,
  onSelectOrder,
  onOpenOrdersTab,
  onOpenCart,
  onSelectDockTab,
  onRetry,
}: P10BuyerDashboardScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const fitDesktop = responsive.fitDesktopViewport && uiState === 'ideal';
  const emptyAction = (): void => onNavigateBuyer('catalog');

  let body: React.ReactNode;
  if (uiState === 'loading') {
    body = <BuyerSkeleton variant="dashboard" testID="p10-skeleton" />;
  } else if (uiState === 'error') {
    body = <ErrorState testID="p10-error-state" title={errorInfo?.title ?? 'No pudimos cargar tu inicio'} message={errorInfo?.message ?? 'Intenta de nuevo en un momento.'} onRetry={onRetry} />;
  } else if (uiState === 'offline' && !summary) {
    body = (
      <View style={styles.offlineUnavailable}>
        <OfflineBanner testID="p10-offline-banner" message="Sin conexión. No hay información reciente disponible en esta sesión." onRetry={onRetry} />
        <EmptyState testID="p10-offline-unavailable" title="Información no disponible" description="Vuelve a conectarte e inténtalo de nuevo para consultar tu actividad." actionLabel="Reintentar" onAction={onRetry} icon="bag" />
      </View>
    );
  } else if (uiState === 'empty' || !summary) {
    body = <EmptyState testID="p10-empty-state" title="Todavía no tienes actividad" description="Aquí verás tus pedidos, reservas y favoritos." actionLabel="Explorar catálogo" onAction={emptyAction} icon="bag" />;
  } else {
    const quickActions = (
  <BuyerQuickActionsCard compact={responsive.isMobileLayout} cartCount={cartSummary.totalItems} inTransitCount={summary.kpis.inTransitCount} onNavigate={onNavigateBuyer} onOpenCart={onOpenCart} onOpenProfile={() => setProfileOpen(true)} />
    );
    body = (
      <>
        {uiState === 'offline' ? <OfflineBanner testID="p10-offline-banner" message="Sin conexión. Mostramos la información disponible en esta sesión." onRetry={onRetry} /> : null}
        <BuyerNoticeBanner notice={bannerNotice} testID="p10-banner-notice" />
        <View testID="p10-dashboard-content" style={[styles.columns, responsive.isMobileLayout ? styles.mobileColumns : null, fitDesktop ? styles.fitColumns : null, responsive.width >= 1024 && !fitDesktop ? styles.wideColumns : null]}>
          <View style={[styles.leftColumn, responsive.isMobileLayout ? styles.mobileColumn : null]}>
            <SurfaceCard testID="p10-welcome-card" borderRadius={RADII.hero} elevation="card" contentStyle={[styles.welcomeCard, responsive.isMobileLayout ? styles.mobileWelcomeCard : null]}>
              <View style={styles.badges}>
                <Badge
                  variant={summary.profile.verifiedEmail ? 'success' : 'neutral'}
                  label={summary.profile.verifiedEmail ? 'Correo verificado' : 'Correo sin verificar'}
                />
              </View>
              <Text testID="p10-heading" role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 1 : undefined} accessibilityRole="header" style={[typography.pageTitle, styles.heading, { color: colors.textPrimary }]}>{summary.greeting}</Text>
              <View style={[styles.divider, { backgroundColor: colors.divider }]} />
              <BuyerScoringBadge scoring={summary.scoring} />
              <Text style={[typography.micro, { color: colors.textSecondary }]}>{summary.scoring.completedOrdersCount} compras · {Math.round(summary.scoring.onTimePaymentsRatio * 100)} % de pagos a tiempo</Text>
            </SurfaceCard>
            <BuyerKpiStrip
              kpis={summary.kpis}
              onOpenOrdersTab={onOpenOrdersTab}
              onOpenCatalog={() => onNavigateBuyer('catalog')}
              compact={responsive.isMobileLayout}
            />
          </View>
          <View style={[styles.rightColumn, responsive.isMobileLayout ? styles.mobileColumn : null]}>
            {responsive.isMobileLayout ? null : quickActions}
            <BuyerRecentOrdersCard orders={summary.recentOrders} onSelectOrder={onSelectOrder} onOpenOrdersTab={onOpenOrdersTab} onExploreCatalog={emptyAction} />
            {responsive.isMobileLayout ? quickActions : null}
          </View>
        </View>
        <AccessibleModal visible={profileOpen} onClose={() => setProfileOpen(false)} title="Tu cuenta" placement={responsive.isMobileLayout ? 'sheet' : 'center'} maxWidth={420} testID="p10-profile-modal">
          <View style={styles.profileModal}>
            <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{summary.profile.displayName}</Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>{summary.profile.city} · {summary.profile.verifiedEmail ? 'Correo verificado' : 'Correo pendiente de verificación'}</Text>
            <Button
              testID="p10-profile-privacy-trigger"
              variant="secondary"
              fullWidth
              label="Centro de ayuda y privacidad"
              trailingIcon={<Icon name="chevron-right" size={16} color={colors.textSecondary} />}
              onPress={() => {
                setProfileOpen(false);
                setHelpOpen(true);
              }}
            />
            <Button fullWidth label="Entendido" onPress={() => setProfileOpen(false)} />
          </View>
        </AccessibleModal>
        <HelpAndPrivacyModal
          visible={helpOpen}
          onClose={() => setHelpOpen(false)}
          testID="p10-help-privacy-modal"
        />
      </>
    );
  }

  return (
    <BuyerPageLayout
      testID="p10"
      activeDestination="dashboard"
      activeDockTab={activeDockTab}
      bagCount={cartSummary.totalItems}
      fitContent={fitDesktop}
      onNavigate={onNavigateBuyer}
      onOpenCart={onOpenCart}
      onSelectDockTab={onSelectDockTab}
    >
      {body}
    </BuyerPageLayout>
  );
}

const styles = StyleSheet.create({
  offlineUnavailable: { gap: 12 },
  columns: { width: '100%', gap: 16 },
  mobileColumns: { gap: 12 },
  fitColumns: { flex: 1, flexDirection: 'row', alignItems: 'stretch' },
  wideColumns: { flexDirection: 'row', alignItems: 'flex-start' },
  leftColumn: { flex: 1.15, minWidth: 0, gap: 14 },
  rightColumn: { flex: 0.85, minWidth: 0, gap: 14 },
  mobileColumn: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', gap: 12 },
  welcomeCard: { padding: 18, gap: 11 },
  mobileWelcomeCard: { padding: 16, gap: 10 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  heading: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.5 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 1 },
  profileModal: { gap: 12 },
});
