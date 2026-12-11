import React, { useEffect, useRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { AccessibleModal, Button, Icon } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { SPACING } from '../../../theme/tokens';
import type { DockTabId } from '../../../types/navigation';

export type CatalogOverlayKind = 'none' | 'menu' | 'assistant' | 'bag' | 'profile';

export interface CatalogOverlaysProps {
  readonly activeOverlay: CatalogOverlayKind;
  readonly favoriteCount: number;
  readonly onClose: () => void;
  readonly onOpenFilters: () => void;
  readonly onResetFilters: () => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
}

/**
 * Overlays accesibles de P02 consolidados en un único `<AccessibleModal>`.
 * Al abrir filtros desde menú/asistente en iOS, difiere la apertura para evitar
 * choque de animaciones nativas de `<Modal>` en el mismo tick.
 */
export function CatalogOverlays({
  activeOverlay,
  favoriteCount,
  onClose,
  onOpenFilters,
  onResetFilters,
  onSelectDockTab,
}: CatalogOverlaysProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const innerSurfaceColor = colors.bgModalRow;
  const placement = responsive.isDesktopHeader ? 'center' : 'sheet';
  const visible = activeOverlay !== 'none';
  const iosTransitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  useEffect(() => {
    return () => {
      if (iosTransitionTimerRef.current !== null) {
        clearTimeout(iosTransitionTimerRef.current);
        iosTransitionTimerRef.current = null;
      }
    };
  }, []);

  const handleTransitionToFilters = (): void => {
    onClose();
    if (Platform.OS === 'ios') {
      if (iosTransitionTimerRef.current !== null) {
        clearTimeout(iosTransitionTimerRef.current);
      }
      iosTransitionTimerRef.current = setTimeout(() => {
        iosTransitionTimerRef.current = null;
        onOpenFilters();
      }, 220);
      return;
    }
    onOpenFilters();
  };

  const meta = (() => {
    switch (activeOverlay) {
      case 'menu':
        return {
          title: 'Menú de catálogo',
          subtitle: 'Accesos rápidos de exploración pública',
          testID: 'p02-menu-modal',
        };
      case 'assistant':
        return {
          title: 'Asistente ZENVU',
          subtitle: 'Te ayudamos a encontrar el producto adecuado',
          testID: 'p02-assistant-modal',
        };
      case 'bag':
        return {
          title: 'Bolsa y guardados',
          subtitle: `Tienes ${favoriteCount} ${favoriteCount === 1 ? 'producto guardado' : 'productos guardados'}`,
          testID: 'p02-bag-modal',
        };
      case 'profile':
      default:
        return {
          title: 'Vista visitante',
          subtitle: 'Navegación pública sin sesión iniciada',
          testID: 'p02-profile-modal',
        };
    }
  })();

  return (
    <AccessibleModal
      visible={visible}
      onClose={onClose}
      title={meta.title}
      subtitle={meta.subtitle}
      placement={placement}
      testID={meta.testID}
    >
      {activeOverlay === 'menu' ? (
        <View style={styles.actionStack}>
          <Button
            variant="primary"
            fullWidth
            label="Ir a la página de inicio"
            testID="p02-menu-home"
            onPress={() => {
              onClose();
              onSelectDockTab('home');
            }}
          />
          <Button
            variant="secondary"
            fullWidth
            label="Abrir filtros avanzados"
            testID="p02-menu-filters"
            onPress={handleTransitionToFilters}
            style={{ backgroundColor: innerSurfaceColor }}
          />
          <Button
            variant="secondary"
            fullWidth
            label="Restablecer filtros"
            testID="p02-menu-reset"
            onPress={() => {
              onResetFilters();
              onClose();
            }}
            style={{ backgroundColor: innerSurfaceColor }}
          />
        </View>
      ) : activeOverlay === 'assistant' ? (
        <>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            Filtra por categoría, presupuesto en COP o disponibilidad inmediata.
            Todos los vendedores del catálogo público muestran información legal
            transparente antes de comprar.
          </Text>
          <Button
            variant="primary"
            fullWidth
            label="Configurar filtros avanzados"
            testID="p02-assistant-filters"
            onPress={handleTransitionToFilters}
            trailingIcon={
              <Icon name="sliders" size={16} color={colors.accentOnBg} />
            }
          />
        </>
      ) : (
        <>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            {activeOverlay === 'bag'
              ? 'Selecciona cualquier producto del catálogo para revisar stock, garantías y continuar con inicio de sesión.'
              : 'Puedes buscar, filtrar y guardar productos favoritos sin crear cuenta. El inicio de sesión se solicita solo al comprar.'}
          </Text>
          <Button
            variant="primary"
            fullWidth
            label="Seguir explorando"
            onPress={onClose}
          />
        </>
      )}
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  actionStack: {
    gap: SPACING[2.5],
  },
});
