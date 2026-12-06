import type { ReactNode } from 'react';
import React, { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getWebFocusRingStyle } from '../../theme/focus';
import {
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING_CSS,
  MOTION_SCALE,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import type { DockTabId } from '../../types/navigation';
import { SurfaceCard } from '../ui/SurfaceCard';
import type { SearchBarProps } from './SearchBar';
import { SearchBar } from './SearchBar';

const WEB_STICKY_HEADER_STYLE: StyleProp<ViewStyle> =
  Platform.OS === 'web'
    ? ({ position: 'sticky', top: 0 } as unknown as ViewStyle)
    : undefined;

export interface DesktopHeaderBarProps {
  readonly testID: string;
  readonly topInset: number;
  readonly maxWidth: number;
  readonly horizontalPadding: number;
  readonly activeTab: DockTabId;
  readonly brandNode: ReactNode;
  readonly controlsNode: ReactNode;
  readonly onSelectNavTab?: (tab: 'home' | 'categories') => void;
  readonly desktopSearchProps?: Omit<SearchBarProps, 'compactHeight'>;
}

/** Cabecera única de 1 fila (64px) para tablet y escritorio (>= 768px) */
export function DesktopHeaderBar({
  testID,
  topInset,
  maxWidth,
  horizontalPadding,
  activeTab,
  brandNode,
  controlsNode,
  onSelectNavTab,
  desktopSearchProps,
}: DesktopHeaderBarProps): React.JSX.Element {
  const { colors, components, typography, isDark, isHighContrast, reduceMotion } =
    useTheme();
  const [focusedNav, setFocusedNav] = useState<'home' | 'categories' | null>(
    null,
  );
  const navTransition = getWebTransitionStyle(
    ['transform', 'opacity', 'background-color', 'border-color'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );

  const innerMaxWidth = Math.min(1280, maxWidth);

  return (
    <View
      testID={`${testID}-desktop`}
      role={Platform.OS === 'web' ? 'banner' : undefined}
      style={[
        styles.desktopOuter,
        WEB_STICKY_HEADER_STYLE,
        {
          paddingTop: topInset,
          borderBottomWidth: components.borderWidth,
          borderBottomColor: colors.borderSubtle,
        },
      ]}
    >
      <SurfaceCard
        variant="dock"
        borderRadius={0}
        elevation="none"
        bordered={false}
        style={styles.desktopSurface}
        contentStyle={styles.desktopSurfaceContent}
      >
        <View
          testID={`${testID}-desktop-inner`}
          style={[
            styles.desktopInner,
            { maxWidth: innerMaxWidth, paddingHorizontal: horizontalPadding },
          ]}
        >
          {brandNode}

          {onSelectNavTab ? (
            <View
              style={styles.desktopNav}
              role={Platform.OS === 'web' ? 'navigation' : undefined}
              accessibilityLabel="Navegación principal"
            >
              {(
                [
                  { id: 'home', label: 'Inicio' },
                  { id: 'categories', label: 'Catálogo' },
                ] as const
              ).map((item) => {
                const isSelected = activeTab === item.id;
                const webAriaCurrent =
                  Platform.OS === 'web' && isSelected
                    ? { 'aria-current': 'page' as const }
                    : {};
                return (
                  <Pressable
                    key={item.id}
                    testID={`${testID}-nav-${item.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isSelected ? `${item.label}, sección actual` : item.label
                    }
                    onPress={() => onSelectNavTab(item.id)}
                    onFocus={() => setFocusedNav(item.id)}
                    onBlur={() => setFocusedNav(null)}
                    {...webAriaCurrent}
                    style={({ pressed }) => [
                      styles.desktopNavItem,
                      {
                        backgroundColor: isSelected
                          ? isHighContrast
                            ? colors.accentBg
                            : colors.bgAccentSoft
                          : 'transparent',
                        borderColor:
                          isSelected && isHighContrast
                            ? colors.borderInteractive
                            : 'transparent',
                        borderWidth: isSelected && isHighContrast ? 2 : 0,
                        opacity: pressed ? 0.88 : 1,
                        transform:
                          pressed && !reduceMotion
                            ? [{ scale: MOTION_SCALE.buttonPress }]
                            : [{ scale: 1 }],
                      },
                      navTransition,
                      getWebFocusRingStyle(
                        focusedNav === item.id,
                        colors.focusRing,
                      ),
                    ]}
                  >
                    <Text
                      style={[
                        typography.bodyDense,
                        {
                          color: isSelected
                            ? isHighContrast
                              ? colors.accentOnBg
                              : isDark
                                ? colors.accentText
                                : colors.textPrimary
                            : colors.textSecondary,
                          fontWeight: isSelected ? '600' : '500',
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {desktopSearchProps ? (
            <View style={styles.desktopSearchWrap}>
              <View style={styles.desktopSearchSlot}>
                <SearchBar
                  {...desktopSearchProps}
                  compactHeight
                  testID={desktopSearchProps.testID ?? 'desktop-header-search'}
                />
              </View>
            </View>
          ) : (
            <View style={styles.desktopSpacer} />
          )}

          {controlsNode}
        </View>
      </SurfaceCard>
    </View>
  );
}

const styles = StyleSheet.create({
  desktopOuter: {
    width: '100%',
    zIndex: 40,
  },
  desktopSurface: {
    width: '100%',
  },
  desktopSurfaceContent: {
    width: '100%',
    alignItems: 'center',
  },
  desktopInner: {
    height: 64,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[4],
  },
  desktopNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  desktopNavItem: {
    minHeight: TOUCH_TARGETS.min,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  desktopSearchWrap: {
    flex: 1,
    minWidth: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  desktopSearchSlot: {
    width: '100%',
    maxWidth: 460,
  },
  desktopSpacer: {
    flex: 1,
  },
});
