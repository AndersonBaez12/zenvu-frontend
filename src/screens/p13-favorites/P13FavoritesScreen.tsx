import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BuyerAfterSalesFrame, BuyerAfterSalesStatePanel } from '../../components/buyer';
import { Icon } from '../../components/icons/Icons';
import { Button } from '../../components/ui/Button';
import { SafeImage } from '../../components/ui/SafeImage';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import type { ArchivedBuyerFavorite } from '../../data/buyerAfterSalesMock';
import { MOCK_BUYER_ARCHIVED_FAVORITES } from '../../data/buyerAfterSalesMock';
import { useResponsive } from '../../hooks/useResponsive';
import { getFloatingContactShadowStyle } from '../../theme/shadows';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { Product } from '../../types/domain';
import type { P13FavoritesScreenProps } from '../../types/navigation';
import { formatCop } from '../../utils/formatters';

interface FavoriteCardData extends ArchivedBuyerFavorite {
  readonly image: Product['media'][number] | null;
  readonly unavailable: boolean;
}

export function P13FavoritesScreen({
  uiState,
  errorInfo,
  favoriteProductIds,
  products,
  cartSummary,
  onToggleFavorite,
  onNavigateBuyer,
  onOpenCart,
  onSelectDockTab,
  onRetry,
}: P13FavoritesScreenProps): React.JSX.Element {
  const { colors, typography, components, accessibility, isDark, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const [managing, setManaging] = useState(false);
  const [lastRemoved, setLastRemoved] = useState<FavoriteCardData | null>(null);

  const columns =
    responsive.isCompact && accessibility.fontScaleMultiplier >= 1.5
      ? 1
      : responsive.productGridColumns;
  const availableWidth =
    Math.min(responsive.width, responsive.containerMaxWidth) -
    responsive.horizontalPadding * 2;
  const cardWidth = Math.max(
    0,
    Math.floor((availableWidth - responsive.gridGap * (columns - 1)) / columns),
  );
  const contactShadowStyle = getFloatingContactShadowStyle(isDark, 'card');
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  const cards = useMemo(
    () =>
      favoriteProductIds.flatMap((id): FavoriteCardData[] => {
        const product = products.find((item) => item.id === id);
        if (product) {
          const image = product.media[0] ?? null;
          return [
            {
              id,
              name: product.name,
              sellerName: product.seller.commercialName,
              priceCop: product.priceCop,
              image,
              unavailable: false,
            },
          ];
        }
        const archived = MOCK_BUYER_ARCHIVED_FAVORITES.find((item) => item.id === id);
        return archived ? [{ ...archived, image: null, unavailable: true }] : [];
      }),
    [favoriteProductIds, products],
  );

  const removeFavorite = (id: string): void => {
    setLastRemoved(cards.find((item) => item.id === id) ?? null);
    onToggleFavorite(id);
  };
  const undoRemove = (): void => {
    if (lastRemoved && !favoriteProductIds.includes(lastRemoved.id)) {
      onToggleFavorite(lastRemoved.id);
    }
    setLastRemoved(null);
  };

  return (
    <BuyerAfterSalesFrame
      testID="p13"
      cartSummary={cartSummary}
      activeDockTab="profile"
      onNavigateBuyer={onNavigateBuyer}
      onOpenCart={onOpenCart}
      onSelectDockTab={onSelectDockTab}
    >
      <View style={styles.content}>
        <View style={styles.heading}>
          <View style={styles.titleCopy}>
            <Text
              testID="p13-heading"
              role="heading"
              aria-level={1}
              accessibilityRole="header"
              style={[typography.pageTitle, { color: colors.textPrimary }]}
            >
              Mis favoritos
            </Text>
            <Text testID="p13-count" style={[typography.bodyDense, { color: colors.textSecondary }]}>
              {favoriteProductIds.length} guardados
            </Text>
          </View>
          <Button
            testID="p13-manage"
            variant="secondary"
            label={managing ? 'Listo' : 'Gestionar'}
            onPress={() => setManaging((value) => !value)}
          />
        </View>

        <BuyerAfterSalesStatePanel
          state={uiState}
          errorInfo={errorInfo}
          emptyTitle="Aún no guardas favoritos"
          emptyDescription="Toca el corazón de un producto para tenerlo a mano."
          onRetry={onRetry}
          testID="p13"
        />

        {uiState === 'ideal' && cards.length === 0 ? (
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            No hay productos guardados en esta lista.
          </Text>
        ) : null}

        {uiState === 'ideal' && lastRemoved ? (
          <View
            testID="p13-undo-notice"
            accessibilityLiveRegion="polite"
            style={[
              styles.undo,
              {
                backgroundColor: colors.bgAccentSoft,
                borderColor: subtleBorder,
                borderWidth: components.borderWidth,
              },
            ]}
          >
            <Text style={[typography.micro, { color: colors.textPrimary, flex: 1 }]}>
              {lastRemoved.name} se quitó de favoritos.
            </Text>
            <Button testID="p13-undo" variant="secondary" label="Deshacer" onPress={undoRemove} />
          </View>
        ) : null}

        {uiState === 'ideal' ? (
          <View testID="p13-favorites-grid" style={[styles.grid, { gap: responsive.gridGap }]}>
            {cards.map((item) => {
              const selected = favoriteProductIds.includes(item.id);
              const imageSource =
                item.image && isDark && item.image.darkSource
                  ? item.image.darkSource
                  : item.image?.source;
              return (
                <SurfaceCard
                  key={item.id}
                  testID={`p13-favorite-${item.id}`}
                  borderRadius={RADII.card}
                  style={{ width: columns === 1 ? '100%' : cardWidth }}
                  contentStyle={styles.card}
                >
                  {item.image && imageSource ? (
                    <View style={styles.imageZone}>
                      <View pointerEvents="none" style={[styles.contactShadow, contactShadowStyle]} />
                      <SafeImage
                        source={imageSource}
                        alt={item.image.alt}
                        width={item.image.width}
                        height={item.image.height}
                        aspectRatio="4/3"
                        fitMode="contain"
                        padding={4}
                        style={styles.image}
                      />
                    </View>
                  ) : (
                    <View style={[styles.archived, { backgroundColor: colors.bgSubtle }]}>
                      <Icon name="heart" size={18} color={colors.textSecondary} />
                      <Text style={[typography.micro, { color: colors.textSecondary }]}>
                        Producto guardado
                      </Text>
                    </View>
                  )}

                  <Text numberOfLines={2} style={[typography.bodyDense, styles.productTitle, { color: colors.textPrimary }]}>
                    {item.name}
                  </Text>
                  <Text numberOfLines={1} style={[typography.micro, { color: colors.textSecondary }]}>
                    {item.unavailable ? 'Ya no está disponible' : item.sellerName}
                  </Text>
                  <Text style={[typography.bodyDense, { color: colors.priceTextOnSurface, fontWeight: '700' }, TABULAR_NUMS_STYLE]}>
                    {formatCop(item.priceCop)}
                  </Text>

                  <Pressable
                    testID={`p13-toggle-${item.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={`${selected ? 'Quitar' : 'Guardar'} ${item.name} ${selected ? 'de' : 'en'} favoritos`}
                    accessibilityState={{ selected }}
                    onPress={() => removeFavorite(item.id)}
                    style={[
                      styles.toggle,
                      {
                        borderColor: selected
                          ? isHighContrast
                            ? colors.borderInteractive
                            : colors.accentIcon
                          : subtleBorder,
                        backgroundColor: selected ? colors.bgAccentSoft : colors.bgSubtle,
                        borderWidth: selected ? (isHighContrast ? 2 : 1.5) : components.borderWidth,
                      },
                    ]}
                  >
                    <Icon
                      name={selected ? 'heart-filled' : 'heart'}
                      size={15}
                      color={selected ? colors.accentIcon : colors.textSecondary}
                    />
                    <Text style={[typography.micro, { color: selected ? colors.accentText : colors.textPrimary, fontWeight: '600' }]}>
                      {selected ? 'Guardado' : 'Guardar'}
                    </Text>
                  </Pressable>

                  {managing ? (
                    <Button variant="ghost" label="Quitar" onPress={() => removeFavorite(item.id)} />
                  ) : null}
                </SurfaceCard>
              );
            })}
          </View>
        ) : null}
      </View>
    </BuyerAfterSalesFrame>
  );
}

const styles = StyleSheet.create({
  content: { gap: SPACING[4] },
  heading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  titleCopy: { gap: 4 },
  grid: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'stretch' },
  card: { width: '100%', gap: 7, padding: 12 },
  imageZone: { width: '100%', position: 'relative', paddingTop: 2 },
  contactShadow: { position: 'absolute', left: '18%', right: '18%', bottom: 2, height: 12, borderRadius: RADII.pill },
  image: { width: '100%' },
  archived: { minHeight: 96, alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: RADII.md },
  productTitle: { fontWeight: '600', minHeight: 38 },
  toggle: {
    minHeight: 44,
    borderRadius: RADII.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  undo: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: 10, borderRadius: RADII.md },
});
