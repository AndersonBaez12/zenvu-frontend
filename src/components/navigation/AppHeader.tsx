import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import {
  getDuration,
  MOTION_DURATION,
  MOTION_EASING,
  NATIVE_DRIVER,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../theme/tokens';
import type { DockTabId } from '../../types/navigation';
import { ZenvuLogo } from '../brand/ZenvuLogo';
import { Icon } from '../icons/Icons';
import { AccessibilityPopover } from '../ui/AccessibilityPopover';
import { Button } from '../ui/Button';
import { DesktopHeaderBar } from './DesktopHeaderBar';
import type { SearchBarProps } from './SearchBar';

export interface AppHeaderProps {
  /** 'default' para P01/P02; 'detail' muestra retorno y título contextual en < 768px */
  readonly variant?: 'default' | 'detail';
  readonly contextTitle?: string;
  readonly activeTab?: DockTabId;
  readonly onOpenMenu?: () => void;
  readonly onBack?: () => void;
  readonly onPressBrand?: () => void;
  readonly onSelectNavTab?: (tab: 'home' | 'categories') => void;
  /** Buscador integrado exclusivamente en la cabecera única de >= 768px */
  readonly desktopSearchProps?: Omit<SearchBarProps, 'compactHeight'>;
  readonly onOpenAccessibility?: () => void;
  readonly testID?: string;
}

/**
 * Cabecera adaptable ZENVU con renderizado condicional estricto:
 * - < 768px: header móvil de 3 zonas (menú/volver | marca centrada | tema + accesibilidad)
 * - >= 768px: cabecera única sticky de 1 fila (64px) integrando navegación, buscador único y controles
 * Nunca duplica encabezados, buscadores ni superficies translúcidas, ni renderiza botones muertos.
 */
export function AppHeader({
  variant = 'default',
  contextTitle = 'Detalle de producto',
  activeTab = 'home',
  onOpenMenu,
  onBack,
  onPressBrand,
  onSelectNavTab,
  desktopSearchProps,
  onOpenAccessibility,
  testID = 'zenvu-app-header',
}: AppHeaderProps): React.JSX.Element {
  const { colors, typography, isDark, reduceMotion, toggleTheme } = useTheme();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const [a11yOpen, setA11yOpen] = useState<boolean>(false);
  const [brandFocused, setBrandFocused] = useState<boolean>(false);

  const themeIconRotate = useRef(new Animated.Value(0)).current;
  const themeIconOpacity = useRef(new Animated.Value(1)).current;
  const themeIconScale = useRef(new Animated.Value(1)).current;
  const prevDarkRef = useRef<boolean>(isDark);

  useEffect(() => {
    const prev = prevDarkRef.current;
    prevDarkRef.current = isDark;
    if (prev === isDark) {
      return undefined;
    }

    if (reduceMotion) {
      themeIconRotate.setValue(0);
      themeIconOpacity.setValue(1);
      themeIconScale.setValue(1);
      return undefined;
    }

    themeIconRotate.setValue(isDark ? -1 : 1);
    themeIconOpacity.setValue(0.35);
    themeIconScale.setValue(0.9);

    const dur = getDuration(MOTION_DURATION.pill, reduceMotion);
    const anim = Animated.parallel([
      Animated.timing(themeIconRotate, {
        toValue: 0,
        duration: dur,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(themeIconOpacity, {
        toValue: 1,
        duration: dur,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(themeIconScale, {
        toValue: 1,
        duration: dur,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);
    anim.start();

    return () => {
      anim.stop();
    };
  }, [isDark, reduceMotion, themeIconOpacity, themeIconRotate, themeIconScale]);

  const themeIconRotateDeg = themeIconRotate.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-18deg', '0deg', '18deg'],
  });

  const handleOpenA11y = (): void => {
    if (onOpenAccessibility) {
      onOpenAccessibility();
      return;
    }
    setA11yOpen(true);
  };

  const themeToggleLabel = isDark
    ? 'Cambiar a modo claro'
    : 'Cambiar a modo oscuro';

  const renderBrand = (
    logoVariant: 'stacked' | 'horizontal',
    showTagline: boolean,
  ): React.JSX.Element => {
    const logo = (
      <ZenvuLogo
        variant={logoVariant}
        compact={responsive.isCompact}
        showTagline={showTagline}
      />
    );
    const baseStyle =
      logoVariant === 'horizontal'
        ? styles.brandPressable
        : styles.brandPressableCenter;

    if (!onPressBrand) {
      return (
        <View testID={`${testID}-brand`} style={baseStyle}>
          {logo}
        </View>
      );
    }

    return (
      <Pressable
        testID={`${testID}-brand`}
        accessibilityRole="button"
        accessibilityLabel="Ir al inicio de ZENVU"
        onPress={onPressBrand}
        onFocus={() => setBrandFocused(true)}
        onBlur={() => setBrandFocused(false)}
        style={[
          baseStyle,
          styles.brandRadius,
          getWebFocusRingStyle(brandFocused, colors.focusRing),
        ]}
      >
        {logo}
      </Pressable>
    );
  };

  const renderControls = (gap: number): React.JSX.Element => (
    <View style={[styles.controlsRow, { gap }]}>
      <Button
        variant="icon"
        testID={`${testID}-theme-toggle`}
        accessibilityLabel={themeToggleLabel}
        onPress={toggleTheme}
        leadingIcon={
          <Animated.View
            style={{
              opacity: themeIconOpacity,
              transform: [
                { rotate: themeIconRotateDeg },
                { scale: themeIconScale },
              ],
            }}
          >
            <Icon
              name={isDark ? 'moon' : 'sun'}
              size={19}
              color={colors.textPrimary}
            />
          </Animated.View>
        }
      />
      <Button
        variant="icon"
        testID={`${testID}-a11y-trigger`}
        accessibilityLabel="Opciones de accesibilidad"
        onPress={handleOpenA11y}
        leadingIcon={
          <Icon name="accessibility" size={20} color={colors.accentIcon} />
        }
      />
    </View>
  );

  return (
    <>
      {responsive.isDesktopHeader ? (
        <DesktopHeaderBar
          testID={testID}
          topInset={insets.top}
          maxWidth={responsive.containerMaxWidth}
          horizontalPadding={responsive.horizontalPadding}
          activeTab={activeTab}
          brandNode={renderBrand('horizontal', responsive.width >= 1024)}
          controlsNode={renderControls(8)}
          onSelectNavTab={onSelectNavTab}
          desktopSearchProps={desktopSearchProps}
        />
      ) : (
        <View
          testID={`${testID}-mobile`}
          role={Platform.OS === 'web' ? 'banner' : undefined}
          style={[
            styles.mobileRoot,
            {
              paddingTop: Math.max(8, insets.top + 6),
              paddingHorizontal: responsive.horizontalPadding,
            },
          ]}
        >
          <View style={styles.mobileLeft}>
            {variant === 'detail' ? (
              onBack ? (
                <Button
                  variant="icon"
                  testID={`${testID}-back`}
                  accessibilityLabel="Volver al catálogo"
                  onPress={onBack}
                  leadingIcon={
                    <Icon
                      name="arrow-left"
                      size={20}
                      color={colors.textPrimary}
                    />
                  }
                />
              ) : (
                <View style={styles.leftPlaceholder} />
              )
            ) : onOpenMenu ? (
              <Button
                variant="icon"
                testID={`${testID}-menu`}
                accessibilityLabel="Abrir menú de navegación"
                onPress={onOpenMenu}
                leadingIcon={
                  <Icon name="menu" size={20} color={colors.textPrimary} />
                }
              />
            ) : (
              <View style={styles.leftPlaceholder} />
            )}
          </View>

          <View style={styles.mobileCenter}>
            {variant === 'detail' ? (
              <Text
                numberOfLines={1}
                style={[
                  typography.sectionTitle,
                  { color: colors.textPrimary, textAlign: 'center' },
                ]}
              >
                {contextTitle}
              </Text>
            ) : (
              renderBrand('stacked', true)
            )}
          </View>

          {renderControls(responsive.isCompact ? 6 : 8)}
        </View>
      )}

      {!onOpenAccessibility ? (
        <AccessibilityPopover
          visible={a11yOpen}
          onClose={() => setA11yOpen(false)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  mobileRoot: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
    gap: 8,
  },
  mobileLeft: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    flexShrink: 0,
  },
  leftPlaceholder: {
    width: TOUCH_TARGETS.min,
    height: TOUCH_TARGETS.min,
  },
  mobileCenter: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandRadius: {
    borderRadius: RADII.md,
    paddingHorizontal: 4,
  },
  brandPressable: {
    minHeight: TOUCH_TARGETS.min,
    justifyContent: 'center',
    flexShrink: 0,
  },
  brandPressableCenter: {
    minHeight: TOUCH_TARGETS.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
});
