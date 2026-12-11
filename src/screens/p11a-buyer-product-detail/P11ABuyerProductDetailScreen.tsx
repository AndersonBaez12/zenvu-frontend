import React, { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { BuyerNoticeBanner, BuyerPageLayout, BuyerSkeleton } from '../../components/buyer';
import { ErrorState, EmptyState, OfflineBanner } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { Button } from '../../components/ui/Button';
import { ReviewList } from '../../components/ui/ReviewList';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import type { P11ABuyerProductDetailScreenProps } from '../../types/navigation';
import { BuyerProductGallery } from './components/BuyerProductGallery';
import { BuyerPurchasePanel } from './components/BuyerPurchasePanel';
import { PurchaseOptions } from './components/PurchaseOptions';
import { SharedChatSheet } from './components/SharedChatSheet';
import { ReservationModal } from './components/ReservationModal';

const WEB_STICKY_STYLE: StyleProp<ViewStyle> = Platform.OS === 'web'
  ? ({ position: 'sticky', top: 84, alignSelf: 'flex-start' } as unknown as ViewStyle)
  : undefined;

export function P11ABuyerProductDetailScreen({
  uiState,
  errorInfo,
  product,
  isFavorite, reviews = [], sharedChat = null, onStartSharedChat, onSendSharedMessage, onToggleSharedLink,
  cartQuantityForProduct: _cartQuantityForProduct,
  cartSummary,
  isSubmittingCart = false,
  isSubmittingReservation = false,
  bannerNotice,
  onBack,
  onNavigateBuyer,
  onToggleFavorite,
  onAddToCart,
  onCreateReservation,
  onOpenCart,
  onOpenReservations,
  onSelectDockTab,
  onRetry,
  variants = [],
}: P11ABuyerProductDetailScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const [quantity, setQuantity] = useState(1);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string>();
  const isOffline = uiState === 'offline';
  const [variantId, setVariantId] = useState<string>();
  const [text, setText] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [fileName, setFileName] = useState<string>();
  const variant = variants.find((item) => item.id === variantId) ?? variants.find((item) => item.stock > 0);
  // El panel muestra el precio y las existencias de la variante elegida
  const offered = product && variant
    ? { ...product, priceCop: product.priceCop + variant.extraPriceCop, stockAvailable: variant.stock, ...(variant.extraPriceCop > 0 ? { originalPriceCop: undefined } : {}) }
    : product;
  const missingText = Boolean(product?.isPersonalized) && !text.trim();

  const handleAdd = async (): Promise<void> => {
    if (!product || isOffline) return;
    const options = {
      ...(variant ? { variantId: variant.id } : {}),
      ...(product.isPersonalized ? { personalization: { text: text.trim(), ...(fileName ? { fileName } : {}) } } : {}),
    };
    const added = await (variant || product.isPersonalized ? onAddToCart(product.id, quantity, options) : onAddToCart(product.id, quantity));
    if (added) setSuccessMessage(`Añadiste ${quantity} ${quantity === 1 ? 'unidad' : 'unidades'} al carrito.`);
  };

  const handleCreateReservation = async (payload: Parameters<typeof onCreateReservation>[0]): Promise<boolean> => {
    const created = await onCreateReservation(payload);
    if (created) {
      setSuccessMessage('Reserva lista. Puedes verla en Pedidos.');
      onOpenReservations();
    }
    return created;
  };

  const purchaseOptions = product && (variants.length > 0 || product.isPersonalized) ? (
    <PurchaseOptions
      variants={variants}
      selected={variant}
      onSelect={(next) => { setVariantId(next); setQuantity(1); }}
      personalized={product.isPersonalized}
      text={text}
      onChangeText={setText}
      fileName={fileName}
      onChangeFile={setFileName}
    />
  ) : undefined;

  const shareButton = onStartSharedChat ? <Button testID="p11a-share-chat" variant="ghost" fullWidth label="Compartir y conversar" disabled={isOffline} onPress={() => { onStartSharedChat(); setChatOpen(true); }} /> : null;

  let body: React.ReactNode;
  if (uiState === 'loading') {
    body = <BuyerSkeleton variant="detail" testID="p11a-skeleton" />;
  } else if (uiState === 'error') {
    body = <ErrorState testID="p11a-error-state" title={errorInfo?.title ?? 'No pudimos cargar el detalle del producto'} message={errorInfo?.message ?? 'Inténtalo de nuevo o vuelve al catálogo.'} onRetry={onRetry} secondaryLabel="Volver al catálogo" onSecondaryAction={onBack} />;
  } else if (uiState === 'empty' || !product) {
    body = <EmptyState testID="p11a-empty-state" title="Producto no disponible" description="Ya no está en el catálogo." actionLabel="Volver al catálogo" onAction={onBack} icon="bag" />;
  } else {
    body = (
      <>
        {isOffline ? <OfflineBanner testID="p11a-offline-banner" message="Sin conexión. Puedes ver el producto, pero conéctate para comprar." onRetry={onRetry} /> : null}
        <BuyerNoticeBanner notice={bannerNotice} testID="p11a-banner-notice" />
        {responsive.width >= 768 ? (
          <View testID="p11a-detail-layout" style={styles.desktopLayout}>
            <View style={styles.leftColumn}>
              <BuyerProductGallery product={product} isFavorite={isFavorite} onToggleFavorite={onToggleFavorite} />
              <SurfaceCard borderRadius={RADII.hero} contentStyle={styles.descriptionCard}>
                <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>Descripción</Text>
                <Text style={[typography.bodyDense, styles.description, { color: colors.textSecondary }]}>{product.description}</Text>
                {product.specs?.length ? <View style={styles.specs}><Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>Especificaciones</Text>{product.specs.map((spec) => <View key={spec.label} style={[styles.specRow, { borderBottomColor: colors.divider }]}><Text style={[typography.micro, { color: colors.textSecondary, flex: 1 }]}>{spec.label}</Text><Text style={[typography.micro, { color: colors.textPrimary, flex: 1, textAlign: 'right' }]}>{spec.value}</Text></View>)}</View> : null}
              </SurfaceCard>
              <ReviewList testID="p11a-reviews" rating={product.rating} reviewCount={product.reviewCount} reviews={reviews} />
            </View>
            <View style={[styles.rightColumn, WEB_STICKY_STYLE]}>
              <BuyerPurchasePanel product={offered ?? product} options={purchaseOptions} missingText={missingText} quantity={quantity} onQuantityChange={setQuantity} onAddToCart={() => void handleAdd()} onReserve={() => setReservationOpen(true)} isSubmittingCart={isSubmittingCart} isSubmittingReservation={isSubmittingReservation} isOffline={isOffline} successMessage={successMessage} onOpenCart={onOpenCart} />
              {shareButton}
            </View>
          </View>
        ) : (
          <View testID="p11a-detail-layout" style={styles.mobileLayout}>
            <BuyerProductGallery product={product} isFavorite={isFavorite} onToggleFavorite={onToggleFavorite} />
            <BuyerPurchasePanel product={offered ?? product} options={purchaseOptions} missingText={missingText} quantity={quantity} onQuantityChange={setQuantity} onAddToCart={() => void handleAdd()} onReserve={() => setReservationOpen(true)} isSubmittingCart={isSubmittingCart} isSubmittingReservation={isSubmittingReservation} isOffline={isOffline} successMessage={successMessage} onOpenCart={onOpenCart} />
              {shareButton}
            <SurfaceCard borderRadius={RADII.hero} contentStyle={styles.descriptionCard}>
              <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>Descripción</Text>
              <Text style={[typography.bodyDense, styles.description, { color: colors.textSecondary }]}>{product.description}</Text>
              {product.specs?.length ? <View style={styles.specs}><Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>Especificaciones</Text>{product.specs.map((spec) => <View key={spec.label} style={[styles.specRow, { borderBottomColor: colors.divider }]}><Text style={[typography.micro, { color: colors.textSecondary, flex: 1 }]}>{spec.label}</Text><Text style={[typography.micro, { color: colors.textPrimary, flex: 1, textAlign: 'right' }]}>{spec.value}</Text></View>)}</View> : null}
            </SurfaceCard>
            <ReviewList testID="p11a-reviews" rating={product.rating} reviewCount={product.reviewCount} reviews={reviews} />
          </View>
        )}
        <SharedChatSheet visible={chatOpen} productName={product.name} chat={sharedChat} onSend={(message) => onSendSharedMessage?.(message) ?? null} onToggleLink={(enabled) => onToggleSharedLink?.(enabled)} onClose={() => setChatOpen(false)} />
        <ReservationModal visible={reservationOpen} product={offered ?? product} quantity={quantity} options={{ ...(variant ? { variantId: variant.id } : {}), ...(product.isPersonalized ? { personalization: { text: text.trim(), ...(fileName ? { fileName } : {}) } } : {}) }} optionsLabel={[variant ? `${variant.color} · ${variant.size}` : '', product.isPersonalized && text.trim() ? `Personalización: ${text.trim()}` : ''].filter(Boolean).join(' · ') || undefined} isSubmitting={isSubmittingReservation} onClose={() => setReservationOpen(false)} onConfirm={handleCreateReservation} testID="p11a-reservation-modal" />
      </>
    );
  }

  return (
    <BuyerPageLayout
      testID="p11a"
      activeDestination="catalog"
      bagCount={cartSummary.totalItems}
      hasDock={false}
      variant="detail"
      contextTitle="Producto"
      fitContent={false}
      onNavigate={onNavigateBuyer}
      onOpenCart={onOpenCart}
      onBack={onBack}
      onSelectDockTab={onSelectDockTab}
    >
      {body}
    </BuyerPageLayout>
  );
}

const styles = StyleSheet.create({
  desktopLayout: { width: '100%', flexDirection: 'row', alignItems: 'flex-start', gap: 18 },
  mobileLayout: { width: '100%', gap: 14 },
  leftColumn: { flex: 1.12, minWidth: 0, gap: 14 },
  rightColumn: { flex: 0.88, minWidth: 0 },
  descriptionCard: { padding: 18, gap: 12 },
  description: { lineHeight: 23 },
  specs: { gap: 5, paddingTop: 8 },
  specRow: { flexDirection: 'row', gap: 12, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
});
