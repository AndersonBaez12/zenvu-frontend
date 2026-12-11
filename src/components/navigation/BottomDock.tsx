import { BlurView } from 'expo-blur';
import React, { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDockMotion } from '../../hooks/useDockMotion';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import {
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING_CSS,
  MOTION_SCALE,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import type { DockTabId } from '../../types/navigation';
import { ZenvuLogo } from '../brand/ZenvuLogo';
import { DockTabButton } from './DockTabButton';

const WEB_FIXED_DOCK_STYLE: StyleProp<ViewStyle> =
  Platform.OS === 'web'
    ? ({ position: 'fixed' } as unknown as ViewStyle)
    : undefined;

interface WebGlassCapsuleStyle extends ViewStyle {
  readonly backdropFilter?: string;
  readonly WebkitBackdropFilter?: string;
  readonly boxShadow?: string;
}

export interface BottomDockProps {
  readonly activeTab: DockTabId;
  readonly onSelectTab: (tab: DockTabId) => void;
  readonly bagCount?: number;
  readonly hidden?: boolean;
  readonly testID?: string;
}

/**
 * GlassBottomDock flotante en cápsula de 5 acciones exactas (`DESIGN.md` §5.6):
 * Inicio | Categorías | Botón central circular Z (centrado al 50% exacto) | Bolsa | Perfil.
 * - En web aplica `backdropFilter: blur(24px) saturate(180%)` directamente en el nodo DOM
 *   de la cápsula sin fondos duplicados ni `backdropFilter` anidado; en nativo usa `BlurView intensity={65}`.
 * - Degrada determinísticamente a fondo sólido únicamente bajo `reducedTransparency || isHighContrast`.
 */
export function BottomDock({
  activeTab,
  onSelectTab,
  bagCount = 0,
  hidden = false,
  testID = 'zenvu-bottom-dock',
}: BottomDockProps): React.JSX.Element | null {
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const {
    colors,
    components,
    accessibility,
    isDark,
    isHighContrast,
    reduceTransparency,
    reduceMotion,
  } = useTheme();
  const [centerFocused, setCenterFocused] = useState<boolean>(false);
  const [centerHovered, setCenterHovered] = useState<boolean>(false);
  const dockMotion = useDockMotion(activeTab, bagCount, reduceMotion);

  if (hidden || !responsive.showBottomDock) {
    return null;
  }

  const sideInset = responsive.isCompact ? 12 : 16;
  const bottomInset = 16 + insets.bottom;
  const collapseActiveLabel =
    responsive.isCompact && accessibility.fontScaleMultiplier >= 1.3;
  const useGlass = !reduceTransparency && !isHighContrast;

  const dockCapsuleBg = colors.bgDock;
  const dockCapsuleBorder = useGlass
    ? isDark
      ? 'rgba(255, 255, 255, 0.22)'
      : colors.borderSubtle
    : colors.borderSubtle;

  const webDockGlassStyle: WebGlassCapsuleStyle =
    Platform.OS === 'web' && useGlass
      ? {
          backdropFilter: `blur(${components.blurDockPx}px) saturate(180%)`,
          WebkitBackdropFilter: `blur(${components.blurDockPx}px) saturate(180%)`,
          boxShadow: isDark
            ? 'inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 12px 30px rgba(0, 0, 0, 0.36)'
            : 'inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 10px 26px rgba(27, 27, 25, 0.09)',
        }
      : {};

  const centerHoverTransition = getWebTransitionStyle(
    ['transform', 'opacity'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );

  return (
    <View
      testID={testID}
      pointerEvents="box-none"
      role={Platform.OS === 'web' ? 'navigation' : undefined}
      accessibilityLabel="Navegación inferior"
      style={[
        styles.floatingContainer,
        WEB_FIXED_DOCK_STYLE,
        { left: sideInset, right: sideInset, bottom: bottomInset },
      ]}
    >
      <View
        testID={`${testID}-capsule`}
        style={[
          styles.dockCapsule,
          responsive.isCompact ? styles.dockCapsuleCompact : null,
          {
            backgroundColor: dockCapsuleBg,
            borderColor: dockCapsuleBorder,
            borderWidth: components.borderWidth,
          },
          Platform.OS !== 'web' ? components.elevation.dock : null,
          webDockGlassStyle,
        ]}
      >
        {Platform.OS !== 'web' && useGlass ? (
          <BlurView
            intensity={components.blurDockIntensity}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ) : null}

        {Platform.OS !== 'web' && useGlass ? (
          <View
            pointerEvents="none"
            style={[
              styles.dockSheen,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.26)'
                  : 'rgba(255, 255, 255, 0.72)',
              },
            ]}
          />
        ) : null}

        <View style={styles.sideGroup}>
          <DockTabButton
            tabId="home"
            iconName="home"
            label="Inicio"
            isActive={activeTab === 'home'}
            isCompact={responsive.isCompact}
            collapseActiveLabel={collapseActiveLabel}
            testID={testID}
            dockMotion={dockMotion}
            onSelect={onSelectTab}
          />
          <DockTabButton
            tabId="categories"
            iconName="grid"
            label="Categorías"
            compactLabel="Catálogo"
            isActive={activeTab === 'categories'}
            isCompact={responsive.isCompact}
            collapseActiveLabel={collapseActiveLabel || responsive.width < 360}
            testID={testID}
            dockMotion={dockMotion}
            onSelect={onSelectTab}
          />
        </View>

        <Pressable
          testID={`${testID}-tab-zenvu`}
          accessibilityRole="button"
          accessibilityLabel="Explorar catálogo ZENVU"
          onPress={() => onSelectTab('zenvu')}
          onPressIn={dockMotion.onCenterPressIn}
          onPressOut={dockMotion.onCenterPressOut}
          onHoverIn={
            Platform.OS === 'web' ? () => setCenterHovered(true) : undefined
          }
          onHoverOut={
            Platform.OS === 'web' ? () => setCenterHovered(false) : undefined
          }
          onFocus={() => setCenterFocused(true)}
          onBlur={() => setCenterFocused(false)}
          style={({ pressed }) => [
            responsive.isCompact
              ? styles.centerButtonCompact
              : styles.centerButton,
            {
              opacity: pressed ? (reduceMotion ? 0.88 : 0.92) : 1,
              transform:
                centerHovered && !pressed && !reduceMotion
                  ? [{ scale: MOTION_SCALE.dockCenterHover }]
                  : [{ scale: 1 }],
            },
            centerHoverTransition,
            getWebFocusRingStyle(centerFocused, colors.focusRing),
          ]}
        >
          <Animated.View
            style={{ transform: [{ scale: dockMotion.centerScale }] }}
          >
            <ZenvuLogo variant="dockBadge" compact={responsive.isCompact} />
          </Animated.View>
        </Pressable>

        <View style={styles.sideGroup}>
          <DockTabButton
            tabId="bag"
            iconName="bag-filled"
            label="Bolsa"
            isActive={activeTab === 'bag'}
            isCompact={responsive.isCompact}
            collapseActiveLabel={collapseActiveLabel}
            bagCount={bagCount}
            testID={testID}
            dockMotion={dockMotion}
            onSelect={onSelectTab}
          />
          <DockTabButton
            tabId="profile"
            iconName="profile"
            label="Perfil"
            isActive={activeTab === 'profile'}
            isCompact={responsive.isCompact}
            collapseActiveLabel={collapseActiveLabel}
            testID={testID}
            dockMotion={dockMotion}
            onSelect={onSelectTab}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingContainer: { position: 'absolute', zIndex: 50 },
  dockCapsule: {
    width: '100%',
    height: 64,
    borderRadius: RADII.pill,
    overflow: 'hidden',
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  dockSheen: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1,
    borderRadius: RADII.pill,
  },
  dockCapsuleCompact: { paddingHorizontal: 6, gap: 2 },
  sideGroup: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  centerButton: {
    width: 50,
    height: 50,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  centerButtonCompact: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
