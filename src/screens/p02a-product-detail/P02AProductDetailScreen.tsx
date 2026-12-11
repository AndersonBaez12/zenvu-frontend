import React, { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AccessibleModal,
  AppHeader,
  Button,
  EmptyState,
  ErrorState,
  Icon,
  OfflineBanner,
  ScreenContainer,
} from '../../components';
import { ReviewList } from '../../components/ui/ReviewList';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import type { P02AProductDetailScreenProps } from '../../types/navigation';
import { GuestPurchaseCard } from './components/GuestPurchaseCard';
import { ProductDescriptionCard } from './components/ProductDescriptionCard';
import { ProductDetailSkeleton } from './components/ProductDetailSkeleton';
import { ProductLegalNoticeCard } from './components/ProductLegalNoticeCard';
import { ProductMediaStage } from './components/ProductMediaStage';

const WEB_STICKY_CARD_STYLE: StyleProp<ViewStyle> =
  Platform.OS === 'web'
    ? ({ position: 'sticky', top: 84 } as unknown as ViewStyle)
    : undefined;

/**
 * P02A · Detalle de producto · Vista pública (aislada, sin acoplamiento a router ni red).
 * - SIN BottomDock en ningún viewport.
 * - `< 768px`: header contextual con retorno + layout vertical en 1 columna.
 * - `>= 768px`: header único 1 fila (64px) + retorno accesible + 2 columnas asimétricas (56% / 44% sticky).
 * - Cumplimiento íntegro de Ley 1480/2011 y Ley 2439/2024 + 5 estados UI.
 */
export function P02AProductDetailScreen({
  uiState,
  errorInfo,
  product,
  isFavorite,
  isGuest = true,
  onBack,
  onSelectNavTab,
  onToggleFavorite,
  onLoginToBuy,
  onOpenMenu,
  onRetry,
  reviews = [],
}: P02AProductDetailScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const [backFocused, setBackFocused] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);

  const isTwoColumn = responsive.detailLayout === 'asymmetric-two-column';
  const hasRenderableProduct =
    (uiState === 'ideal' || uiState === 'offline') && product !== null;

  const handleLoginToBuy = (productId: string): void => {
    onLoginToBuy(productId);
    setAuthModalOpen(true);
  };

  return (
    <ScreenContainer
      testID="p02a-detail-screen"
      hasBottomDock={false}
      header={
        <AppHeader
          testID="p02a-header"
          variant="detail"
          contextTitle="Detalle de producto"
          activeTab="categories"
          onBack={onBack}
          onOpenMenu={onOpenMenu}
          onPressBrand={() =>
            onSelectNavTab ? onSelectNavTab('home') : onBack()
          }
          onSelectNavTab={(tab) =>
            onSelectNavTab ? onSelectNavTab(tab) : onBack()
          }
        />
      }
    >
      {!hasRenderableProduct ? (
        <Text
          role={Platform.OS === 'web' ? 'heading' : undefined}
          aria-level={Platform.OS === 'web' ? 1 : undefined}
          accessibilityRole="header"
          style={[styles.srOnly, { color: colors.textPrimary }]}
        >
          Detalle de producto
        </Text>
      ) : null}

      <ScrollView
        testID="p02a-scroll-view"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {responsive.isDesktopHeader ? (
          <View style={styles.desktopBreadcrumb}>
            <Pressable
              testID="p02a-desktop-back"
              accessibilityRole="button"
              accessibilityLabel="Volver al catálogo"
              onPress={onBack}
              onFocus={() => setBackFocused(true)}
              onBlur={() => setBackFocused(false)}
              style={[
                styles.backLink,
                getWebFocusRingStyle(backFocused, colors.focusRing),
              ]}
            >
              <Icon name="arrow-left" size={18} color={colors.textSecondary} />
              <Text
                style={[
                  typography.bodyDense,
                  { color: colors.textSecondary, fontWeight: '500' },
                ]}
              >
                Volver al catálogo
              </Text>
            </Pressable>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>
              / Detalle de producto
            </Text>
          </View>
        ) : null}

        {uiState === 'offline' ? (
          <OfflineBanner testID="p02a-offline-banner" onRetry={onRetry} />
        ) : null}

        {uiState === 'loading' ? (
          <ProductDetailSkeleton />
        ) : uiState === 'error' ? (
          <ErrorState
            testID="p02a-error-state"
            title={
              errorInfo?.title ?? 'No pudimos cargar el detalle del producto'
            }
            message={
              errorInfo?.message ??
              'Verifica tu conexión e inténtalo nuevamente.'
            }
            retryLabel={errorInfo?.retryLabel ?? 'Reintentar'}
            onRetry={onRetry}
            secondaryLabel="Volver al catálogo"
            onSecondaryAction={onBack}
          />
        ) : uiState === 'empty' || product === null ? (
          <EmptyState
            testID="p02a-empty-state"
            icon="package"
            title="Este producto no está disponible"
            description="Es posible que la publicación haya cambiado o ya no esté activa en el catálogo público."
            actionLabel="Volver al catálogo"
            onAction={onBack}
          />
        ) : isTwoColumn ? (
          <View testID="p02a-two-column-layout" style={styles.twoColumnRow}>
            <View style={styles.leftCol}>
              <ProductMediaStage
                product={product}
                isFavorite={isFavorite}
                onToggleFavorite={onToggleFavorite}
              />
              <ProductDescriptionCard product={product} />
              <ProductLegalNoticeCard product={product} />
              <ReviewList testID="p02a-reviews" rating={product.rating} reviewCount={product.reviewCount} reviews={reviews} />
            </View>

            <View style={[styles.rightCol, WEB_STICKY_CARD_STYLE]}>
              <GuestPurchaseCard
                product={product}
                isGuest={isGuest}
                onLoginToBuy={handleLoginToBuy}
              />
            </View>
          </View>
        ) : (
          <View testID="p02a-stacked-layout" style={styles.stackedCol}>
            <ProductMediaStage
              product={product}
              isFavorite={isFavorite}
              onToggleFavorite={onToggleFavorite}
            />
            <GuestPurchaseCard
              product={product}
              isGuest={isGuest}
              onLoginToBuy={handleLoginToBuy}
              beforeGuestNoticeSlot={
                <>
                  <ProductDescriptionCard product={product} embedded />
                  <ProductLegalNoticeCard product={product} />
                  <ReviewList embedded testID="p02a-reviews" rating={product.rating} reviewCount={product.reviewCount} reviews={reviews} />
                </>
              }
            />
          </View>
        )}
      </ScrollView>

      <AccessibleModal
        visible={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        title="Inicio de sesión requerido"
        subtitle="Acceso de comprador verificado ZENVU"
        placement={responsive.isDesktopHeader ? 'center' : 'sheet'}
        testID="p02a-auth-modal"
      >
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
          {product
            ? `Para comprar o reservar "${product.name}" debes iniciar sesión en tu cuenta ZENVU.`
            : 'Para continuar con la compra debes iniciar sesión en tu cuenta ZENVU.'}
        </Text>
        <Button
          variant="primary"
          fullWidth
          label="Entendido"
          testID="p02a-auth-modal-ok"
          onPress={() => setAuthModalOpen(false)}
        />
      </AccessibleModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: SPACING[3],
    gap: SPACING[4],
  },
  desktopBreadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
  },
  backLink: {
    minHeight: TOUCH_TARGETS.min,
    paddingHorizontal: 8,
    borderRadius: RADII.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  twoColumnRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 28,
    width: '100%',
  },
  leftCol: {
    flex: 56,
    minWidth: 0,
    gap: SPACING[4],
  },
  rightCol: {
    flex: 44,
    minWidth: 0,
  },
  stackedCol: {
    width: '100%',
    gap: SPACING[4],
  },
  srOnly: {
    position: 'absolute',
    left: -9999,
    width: 1,
    height: 1,
    overflow: 'hidden',
  },
});
