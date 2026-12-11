import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../components/icons/Icons';
import { CompanyStatusBadge } from '../../components/company/CompanyStatusBadge';
import { HideProductSheet } from '../../components/company/HideProductSheet';
import { StatusPill, TextAction } from '../../components/ui/ListParts';
import { Button } from '../../components/ui/Button';
import { FlashOnChange } from '../../components/ui/Effects';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SafeImage } from '../../components/ui/SafeImage';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { CompanyPreviewScreenId, CompanyProduct, CompanyProductStatus, CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { formatCop } from '../../utils/formatters';

export interface P31CompanyInventoryScreenProps {
  readonly uiState: UiAsyncState;
  readonly products: readonly CompanyProduct[];
  readonly onNavigate: (screen: CompanyPreviewScreenId) => void;
  readonly onEditProduct: (productId: string) => void;
  readonly onRetry: () => void;
  readonly onSetActive?: (productId: string, isActive: boolean) => Promise<CompanyResult<CompanyProduct>>;
}

interface ShortcutItem {
  readonly id: CompanyPreviewScreenId;
  readonly label: string;
  readonly detail: string;
  readonly icon: 'package' | 'grid' | 'sliders';
}

function inventoryStatus(stock: number): CompanyProductStatus {
  return stock === 0 ? 'out_of_stock' : stock <= 5 ? 'low_stock' : 'available';
}

export function P31CompanyInventoryScreen({
  uiState,
  products,
  onNavigate,
  onEditProduct,
  onRetry,
  onSetActive,
}: P31CompanyInventoryScreenProps): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const [hiding, setHiding] = React.useState<CompanyProduct | null>(null);
  if (uiState === 'loading') {
    return (
      <View style={styles.loading}>
        <Skeleton height={112} />
        <Skeleton height={220} />
      </View>
    );
  }
  if (uiState === 'error') {
    return (
      <ErrorState
        testID="p31-error"
        title="No pudimos cargar el inventario"
        message="Intenta cargar el catálogo de tu tienda de nuevo."
        onRetry={onRetry}
      />
    );
  }
  if (uiState === 'empty' || products.length === 0) {
    return (
      <EmptyState
        testID="p31-empty"
        title="Tu catálogo está listo para empezar"
        description="Registra el primer producto para organizar tus existencias."
        icon="package"
        actionLabel="Registrar producto"
        onAction={() => onNavigate('p31a-product-form')}
      />
    );
  }

  const lowStockCount = products.filter((product) => inventoryStatus(product.stock) === 'low_stock').length;
  const primaryShortcut: ShortcutItem = {
    id: 'p31a-product-form',
    label: 'Registrar o modificar',
    detail: 'Datos, precios y publicación',
    icon: 'package',
  };
  const secondaryShortcuts: readonly ShortcutItem[] = [
    { id: 'p31b-product-media', label: 'Multimedia', detail: 'Ordenar galería', icon: 'grid' },
    { id: 'p31c-stock-control', label: 'Control de stock', detail: 'Buscar y actualizar', icon: 'sliders' },
  ];

  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  const headingLevel = responsive.isMobileLayout ? 1 : 2;
  const subHeadingLevel = responsive.isMobileLayout ? 2 : 3;

  return (
    <View testID="p31-content" style={styles.content}>
      {uiState === 'offline' ? (
        <OfflineBanner
          testID="p31-offline"
          message="Sin conexión. Puedes revisar los datos guardados en esta sesión de demostración."
          onRetry={onRetry}
        />
      ) : null}

      <View style={styles.intro}>
        <Text
          role={Platform.OS === 'web' ? 'heading' : undefined}
          aria-level={Platform.OS === 'web' ? headingLevel : undefined}
          accessibilityRole="header"
          style={[
            responsive.isMobileLayout ? typography.pageTitle : typography.sectionTitle,
            { color: colors.textPrimary },
          ]}
        >
          Controla tu catálogo
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          Productos y existencias de TechStore.
        </Text>
      </View>

      <View style={styles.shortcutStack}>
        <PressableShortcut
          item={primaryShortcut}
          featured
          borderColor={subtleBorder}
          borderWidth={components.borderWidth}
          backgroundColor={colors.bgSurface}
          onPress={() => onNavigate(primaryShortcut.id)}
        />
        <View style={styles.shortcutRow}>
          {secondaryShortcuts.map((item) => (
            <PressableShortcut
              key={item.id}
              item={item}
              featured={false}
              borderColor={subtleBorder}
              borderWidth={components.borderWidth}
              backgroundColor={colors.bgSurface}
              onPress={() => onNavigate(item.id)}
            />
          ))}
        </View>
      </View>

      <View style={styles.summaryRow}>
        <SurfaceCard testID="p31-product-count" elevation="card" style={styles.summarySurface} contentStyle={styles.summaryCard}>
          <Text style={[typography.sectionTitle, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]}>
            {products.length}
          </Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>Productos</Text>
        </SurfaceCard>
        <SurfaceCard testID="p31-low-stock-count" elevation="card" style={styles.summarySurface} contentStyle={styles.summaryCard}>
          <Text style={[typography.sectionTitle, { color: colors.statusWarning }, TABULAR_NUMS_STYLE]}>
            {lowStockCount}
          </Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>Stock bajo</Text>
        </SurfaceCard>
      </View>

      <View style={styles.listHeading}>
        <Text
          role={Platform.OS === 'web' ? 'heading' : undefined}
          aria-level={Platform.OS === 'web' ? subHeadingLevel : undefined}
          accessibilityRole="header"
          style={[typography.sectionTitle, { color: colors.textPrimary }]}
        >
          Productos recientes
        </Text>
        <Button
          testID="p31-view-stock"
          variant="ghost"
          label="Ver inventario"
          onPress={() => onNavigate('p31c-stock-control')}
        />
      </View>

      <View style={styles.productList}>
        {products.slice(0, 4).map((product) => (
          <SurfaceCard
            key={product.id}
            testID={`p31-product-${product.id}`}
            elevation="card"
            contentStyle={styles.productRow}
          >
            <SafeImage
              source={product.images[0]?.source ?? { artwork: 'laptop-z15' }}
              alt={product.images[0]?.alt ?? product.name}
              width={72}
              height={54}
              aspectRatio="4/3"
              fitMode="contain"
              borderRadius={RADII.sm}
              style={styles.productImage}
            />
            <View style={styles.productCopy}>
              <Text numberOfLines={2} style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '700' }]}>
                {product.name}
              </Text>
              <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>
                {formatCop(product.priceCop)}
              </Text>
              <View style={styles.badges}>
                <CompanyStatusBadge status={inventoryStatus(product.stock)} />
                <StatusPill label={product.isActive === false ? 'Oculto' : 'Visible'} tone={product.isActive === false ? 'muted' : 'ok'} />
              </View>
            </View>
            <View style={styles.productActions}>
            <Button
              testID={`p31-edit-${product.id}`}
              variant="secondary"
              label="Editar"
              accessibilityLabel={`Editar ${product.name}`}
              onPress={() => onEditProduct(product.id)}
              style={styles.editButton}
            />
              {onSetActive ? (
                <TextAction
                  testID={`p31-visibility-${product.id}`}
                  label={product.isActive === false ? 'Mostrar' : 'Ocultar'}
                  accessibilityLabel={`${product.isActive === false ? 'Mostrar' : 'Ocultar'} ${product.name}`}
                  disabled={uiState === 'offline'}
                  onPress={() => (product.isActive === false ? void onSetActive(product.id, true) : setHiding(product))}
                />
              ) : null}
            </View>
            <FlashOnChange value={`${product.stock}|${product.isActive}`} borderRadius={RADII.card} />
          </SurfaceCard>
        ))}
      </View>
      <HideProductSheet product={hiding} onClose={() => setHiding(null)} onConfirm={async (productId) => onSetActive?.(productId, false)} />
    </View>
  );
}

function PressableShortcut({
  item,
  featured,
  borderColor,
  borderWidth,
  backgroundColor,
  onPress,
}: {
  readonly item: ShortcutItem;
  readonly featured: boolean;
  readonly borderColor: string;
  readonly borderWidth: number;
  readonly backgroundColor: string;
  readonly onPress: () => void;
}): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [focused, setFocused] = React.useState(false);

  return (
    <Pressable
      testID={`p31-shortcut-${item.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${item.label}. ${item.detail}`}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        featured ? styles.featuredShortcut : styles.secondaryShortcut,
        { backgroundColor, borderColor, borderWidth, opacity: pressed ? 0.86 : 1 },
        getWebFocusRingStyle(focused, colors.focusRing),
      ]}
    >
      <View style={[featured ? styles.featuredIcon : styles.shortcutIcon, { backgroundColor: colors.bgAccentSoft }]}>
        <Icon name={item.icon} size={featured ? 20 : 18} color={colors.accentIcon} />
      </View>
      <View style={featured ? styles.featuredCopy : styles.secondaryCopy}>
        <Text numberOfLines={2} style={[typography.bodyDense, styles.shortcutTitle, { color: colors.textPrimary }]}>
          {item.label}
        </Text>
        <Text numberOfLines={2} style={[typography.micro, { color: colors.textSecondary }]}>
          {item.detail}
        </Text>
      </View>
      {featured ? <Icon name="chevron-right" size={18} color={colors.textSecondary} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[4] },
  loading: { gap: SPACING[3] },
  intro: { gap: 4 },
  shortcutStack: { width: '100%', gap: 10 },
  shortcutRow: { width: '100%', flexDirection: 'row', gap: 10 },
  featuredShortcut: {
    width: '100%',
    minHeight: 74,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: RADII.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featuredIcon: { width: 38, height: 38, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  featuredCopy: { flex: 1, minWidth: 0, gap: 2 },
  secondaryShortcut: {
    flex: 1,
    minWidth: 0,
    minHeight: 108,
    padding: 13,
    borderRadius: RADII.card,
    justifyContent: 'center',
    gap: 6,
  },
  secondaryCopy: { gap: 2 },
  shortcutIcon: { width: 32, height: 32, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  shortcutTitle: { fontSize: 13.5, lineHeight: 18, fontWeight: '700' },
  summaryRow: { width: '100%', flexDirection: 'row', gap: 10 },
  summarySurface: { flex: 1, minWidth: 0 },
  summaryCard: { minHeight: 78, padding: 13, gap: 2 },
  listHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  productList: { gap: 10 },
  productRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  productImage: { width: 64, height: 52, flexShrink: 0 },
  productCopy: { flex: 1, minWidth: 0, gap: 4 },
  editButton: { minWidth: 64, paddingHorizontal: 10 },
  productActions: { alignItems: 'center', flexShrink: 0 },
});
