import { BlurView } from 'expo-blur';
import React, { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDockMotion } from '../../hooks/useDockMotion';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import { ZenvuLogo } from '../brand/ZenvuLogo';
import { DockTabButton } from '../navigation/DockTabButton';

const WEB_FIXED_DOCK_STYLE: StyleProp<ViewStyle> =
  Platform.OS === 'web'
    ? ({ position: 'fixed' } as unknown as ViewStyle)
    : undefined;

interface WebGlassCapsuleStyle extends ViewStyle {
  readonly backdropFilter?: string;
  readonly WebkitBackdropFilter?: string;
  readonly boxShadow?: string;
}

export interface RoleDockTab<T extends string> {
  readonly id: T;
  readonly icon: 'home' | 'grid' | 'package' | 'profile' | 'shield';
  readonly label: string;
  /** Etiqueta larga: en pantallas angostas la pestaña activa muestra solo el ícono. */
  readonly iconOnlyWhenCompact?: boolean;
}

export interface RoleDockProps<T extends string> {
  readonly left: readonly RoleDockTab<T>[];
  readonly right: readonly RoleDockTab<T>[];
  readonly activeTab: T;
  readonly onSelectTab: (tab: T) => void;
  readonly centerLabel: string;
  readonly onCenterPress: () => void;
  readonly navLabel: string;
  readonly testID: string;
}

/**
 * Misma cápsula de vidrio que `BottomDock` (`P01`), con los destinos de cada rol de trabajo:
 * dos pestañas | botón Z | dos pestañas.
 */
export function RoleDock<T extends string>({
  left,
  right,
  activeTab,
  onSelectTab,
  centerLabel,
  onCenterPress,
  navLabel,
  testID,
}: RoleDockProps<T>): React.JSX.Element {
  const { colors, components, accessibility, isDark, isHighContrast, reduceTransparency, reduceMotion } = useTheme();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const [centerFocused, setCenterFocused] = useState(false);
  const dockMotion = useDockMotion(activeTab, 0, reduceMotion);

  const sideInset = responsive.isCompact ? 12 : 16;
  const useGlass = !reduceTransparency && !isHighContrast;
  const webGlassStyle: WebGlassCapsuleStyle =
    Platform.OS === 'web' && useGlass
      ? {
          backdropFilter: `blur(${components.blurDockPx}px) saturate(180%)`,
          WebkitBackdropFilter: `blur(${components.blurDockPx}px) saturate(180%)`,
          boxShadow: isDark
            ? 'inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 12px 30px rgba(0, 0, 0, 0.36)'
            : 'inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 10px 26px rgba(27, 27, 25, 0.09)',
        }
      : {};

  const tab = (item: RoleDockTab<T>) => (
    <DockTabButton
      key={item.id}
      tabId={item.id}
      iconName={item.icon}
      label={item.label}
      isActive={activeTab === item.id}
      isCompact={responsive.isCompact}
      collapseActiveLabel={responsive.isCompact && (item.iconOnlyWhenCompact === true || accessibility.fontScaleMultiplier >= 1.3)}
      testID={testID}
      dockMotion={dockMotion}
      onSelect={onSelectTab}
    />
  );

  return (
    <View
      testID={testID}
      pointerEvents="box-none"
      role={Platform.OS === 'web' ? 'navigation' : undefined}
      accessibilityLabel={navLabel}
      style={[styles.floatingWrap, WEB_FIXED_DOCK_STYLE, { left: sideInset, right: sideInset, bottom: 16 + insets.bottom }]}
    >
      <View
        style={[
          styles.capsule,
          responsive.isCompact ? styles.capsuleCompact : null,
          {
            backgroundColor: colors.bgDock,
            borderColor: useGlass && isDark ? 'rgba(255, 255, 255, 0.22)' : colors.borderSubtle,
            borderWidth: components.borderWidth,
          },
          Platform.OS !== 'web' ? components.elevation.dock : null,
          webGlassStyle,
        ]}
      >
        {Platform.OS !== 'web' && useGlass ? (
          <>
            <BlurView intensity={components.blurDockIntensity} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            <View pointerEvents="none" style={[styles.sheen, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.26)' : 'rgba(255, 255, 255, 0.72)' }]} />
          </>
        ) : null}

        <View style={styles.sideGroup}>
          {left.map(tab)}
        </View>
        <Pressable
          testID={`${testID}-tab-zenvu`}
          accessibilityRole="button"
          accessibilityLabel={centerLabel}
          onPress={onCenterPress}
          onPressIn={dockMotion.onCenterPressIn}
          onPressOut={dockMotion.onCenterPressOut}
          onFocus={() => setCenterFocused(true)}
          onBlur={() => setCenterFocused(false)}
          style={[responsive.isCompact ? styles.centerCompact : styles.center, getWebFocusRingStyle(centerFocused, colors.focusRing)]}
        >
          <Animated.View style={{ transform: [{ scale: dockMotion.centerScale }] }}>
            <ZenvuLogo variant="dockBadge" compact={responsive.isCompact} />
          </Animated.View>
        </Pressable>
        <View style={styles.sideGroup}>
          {right.map(tab)}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingWrap: { position: 'absolute', zIndex: 50 },
  capsule: { width: '100%', height: 64, borderRadius: RADII.pill, overflow: 'hidden', paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  capsuleCompact: { paddingHorizontal: 6, gap: 2 },
  sheen: { position: 'absolute', top: 0, left: 20, right: 20, height: 1, borderRadius: RADII.pill },
  sideGroup: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  center: { width: 50, height: 50, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  centerCompact: { width: 44, height: 44, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});
