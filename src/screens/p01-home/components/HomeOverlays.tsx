import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { AccessibleModal, Button, Icon } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../../theme/tokens';
import type { Category, CategoryId } from '../../../types/domain';
import { HomeQuickFiltersContent } from './HomeQuickFiltersModal';

export type HomeOverlayKind =
  | 'none'
  | 'menu'
  | 'filters'
  | 'assistant'
  | 'bag'
  | 'profile';

export interface HomeOverlaysProps {
  readonly activeOverlay: HomeOverlayKind;
  readonly categories: readonly Category[];
  readonly selectedCategoryId: CategoryId;
  readonly onlyDiscounted: boolean;
  readonly favoriteCount: number;
  readonly onClose: () => void;
  readonly onOpenFiltersModal: () => void;
  readonly onSelectCategory: (categoryId: CategoryId) => void;
  readonly onApplyQuickFilters: (
    nextCategoryId: CategoryId,
    nextDiscounted: boolean,
  ) => void;
  readonly onClearFilters: () => void;
  readonly onViewAllCategories: () => void;
  readonly onViewAllOffers: () => void;
}

/**
 * Overlays accesibles de P01 en un único `<AccessibleModal>` (evita solapamiento de
 * dos `<Modal>` en el mismo tick en iOS al pasar de Asistente Z a Filtros rápidos).
 */
export function HomeOverlays({
  activeOverlay,
  categories,
  selectedCategoryId,
  onlyDiscounted,
  favoriteCount,
  onClose,
  onOpenFiltersModal,
  onSelectCategory,
  onApplyQuickFilters,
  onClearFilters,
  onViewAllCategories,
  onViewAllOffers,
}: HomeOverlaysProps): React.JSX.Element {
  const { colors, components, typography, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const innerSurfaceColor = colors.bgModalRow;

  const visible = activeOverlay !== 'none';
  const sheetPlacement = responsive.isDesktopHeader ? 'center' : 'sheet';

  const modalMeta = (() => {
    switch (activeOverlay) {
      case 'menu':
        return {
          title: 'Navegación ZENVU',
          subtitle: 'Explora secciones públicas y categorías curadas',
          testID: 'p01-menu-modal',
        };
      case 'filters':
        return {
          title: 'Filtros rápidos',
          subtitle: 'Ajusta las ofertas visibles en el inicio',
          testID: 'p01-filters-modal',
        };
      case 'assistant':
        return {
          title: 'Asistente ZENVU',
          subtitle: 'Accesos curados a la vitrina pública',
          testID: 'p01-assistant-modal',
        };
      case 'bag':
        return {
          title: 'Bolsa y guardados',
          subtitle: `Tienes ${favoriteCount} ${favoriteCount === 1 ? 'producto guardado' : 'productos guardados'}`,
          testID: 'p01-bag-modal',
        };
      case 'profile':
      default:
        return {
          title: 'Vista visitante',
          subtitle: 'Explora libremente antes de iniciar sesión',
          testID: 'p01-profile-modal',
        };
    }
  })();

  return (
    <AccessibleModal
      visible={visible}
      onClose={onClose}
      title={modalMeta.title}
      subtitle={modalMeta.subtitle}
      placement={sheetPlacement}
      testID={modalMeta.testID}
    >
      {activeOverlay === 'menu' ? (
        <>
          <View style={styles.menuList}>
            <Button
              variant="primary"
              fullWidth
              label="Explorar catálogo público"
              testID="p01-menu-catalog"
              onPress={() => {
                onClose();
                onViewAllOffers();
              }}
              trailingIcon={
                <Icon name="arrow-right" size={16} color={colors.accentOnBg} />
              }
            />
            <Button
              variant="secondary"
              fullWidth
              label="Ver todas las categorías"
              testID="p01-menu-categories"
              onPress={() => {
                onClose();
                onViewAllCategories();
              }}
              style={{ backgroundColor: innerSurfaceColor }}
            />
          </View>

          <View style={styles.section}>
            <Text
              style={[
                typography.bodyDense,
                { color: colors.textSecondary, fontWeight: '600' },
              ]}
            >
              Categorías destacadas
            </Text>
            <View style={styles.chipWrap}>
              {categories.slice(0, 5).map((cat) => {
                const selected = selectedCategoryId === cat.id;
                const keyId = `menu-${cat.id}`;
                const webPressed =
                  Platform.OS === 'web' ? { 'aria-pressed': selected } : {};
                return (
                  <Pressable
                    key={cat.id}
                    testID={`p01-menu-cat-${cat.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Filtrar por ${cat.label}`}
                    onPress={() => {
                      onSelectCategory(cat.id);
                      onClose();
                    }}
                    onFocus={() => setFocusedId(keyId)}
                    onBlur={() => setFocusedId(null)}
                    {...webPressed}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected
                          ? isHighContrast
                            ? colors.accentBg
                            : colors.bgAccentSoft
                          : innerSurfaceColor,
                        borderColor: selected
                          ? colors.accentIcon
                          : colors.borderSubtle,
                        borderWidth: components.borderWidth,
                      },
                      getWebFocusRingStyle(
                        focusedId === keyId,
                        colors.focusRing,
                      ),
                    ]}
                  >
                    <Icon
                      name={cat.icon}
                      size={16}
                      color={
                        selected && isHighContrast
                          ? colors.accentOnBg
                          : colors.accentIcon
                      }
                    />
                    <Text
                      style={[
                        typography.bodyDense,
                        {
                          color:
                            selected && isHighContrast
                              ? colors.accentOnBg
                              : colors.textPrimary,
                        },
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </>
      ) : activeOverlay === 'filters' ? (
        <HomeQuickFiltersContent
          visible={activeOverlay === 'filters'}
          categories={categories}
          selectedCategoryId={selectedCategoryId}
          onlyDiscounted={onlyDiscounted}
          onApply={(nextCat, nextDisc) => {
            onApplyQuickFilters(nextCat, nextDisc);
            onClose();
          }}
          onClearFilters={() => {
            onClearFilters();
            onClose();
          }}
        />
      ) : activeOverlay === 'assistant' ? (
        <>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            Productos con respaldo directo y vendedores verificados.
          </Text>
          <View style={styles.menuList}>
            <Button
              variant="primary"
              fullWidth
              label="Ir al catálogo público"
              testID="p01-assistant-catalog"
              onPress={() => {
                onClose();
                onViewAllOffers();
              }}
              trailingIcon={
                <Icon name="arrow-right" size={16} color={colors.accentOnBg} />
              }
            />
            <Button
              variant="secondary"
              fullWidth
              label="Abrir filtros rápidos"
              testID="p01-assistant-filters"
              onPress={onOpenFiltersModal}
              style={{ backgroundColor: innerSurfaceColor }}
            />
          </View>
        </>
      ) : (
        <>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            {activeOverlay === 'bag'
              ? 'Para reservar o completar una compra en ZENVU debes iniciar sesión desde el detalle del producto.'
              : 'Actualmente navegas en modo visitante público. Puedes explorar el catálogo, comparar precios y guardar favoritos.'}
          </Text>
          <Button
            variant="primary"
            fullWidth
            label="Ver catálogo público"
            onPress={() => {
              onClose();
              onViewAllOffers();
            }}
          />
        </>
      )}
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: SPACING[2],
  },
  menuList: {
    gap: SPACING[2.5],
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING[2],
  },
  chip: {
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
