import React, { useEffect, useRef, useState } from 'react';
import type { ViewStyle } from 'react-native';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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
import { RADII, SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import { ZenvuLogo } from '../brand/ZenvuLogo';
import { Icon } from '../icons/Icons';
import { Button } from '../ui/Button';

interface WebFloatingButtonStyle extends ViewStyle {
  readonly backdropFilter?: string;
  readonly WebkitBackdropFilter?: string;
}

export interface AuthShellHeaderProps {
  readonly backLabel: string;
  readonly shellMaxWidth: number;
  readonly showBrandInMobileHeader?: boolean;
  readonly floatingOverMedia?: boolean;
  /** Cabecera de las pantallas sin mostrador: marca centrada y controles redondos suaves */
  readonly canvas?: boolean;
  readonly onBack: () => void;
  readonly onOpenA11y: () => void;
  readonly testID: string;
}

/**
 * Cabecera editorial única del marco Auth:
 * - `< 768px`: transparente sobre lienzo (o controles circulares `44×44` con vidrio `bgDock`
 *   flotando sobre fotografía en `P03`), marca compacta opcional `Z ZENVU` y tema + accesibilidad.
 * - `>= 768px`: topbar minimalista única de 56px sin buscador ni duplicación de marca.
 */
export function AuthShellHeader({
  backLabel,
  shellMaxWidth,
  showBrandInMobileHeader = false,
  floatingOverMedia = false,
  canvas = false,
  onBack,
  onOpenA11y,
  testID,
}: AuthShellHeaderProps): React.JSX.Element {
  const {
    colors,
    components,
    typography,
    isDark,
    isHighContrast,
    reduceMotion,
    toggleTheme,
  } = useTheme();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();

  const [backFocused, setBackFocused] = useState<boolean>(false);
  const themeRotate = useRef(new Animated.Value(0)).current;
  const prevDarkRef = useRef<boolean>(isDark);

  useEffect(() => {
    const prev = prevDarkRef.current;
    prevDarkRef.current = isDark;
    if (prev === isDark) return undefined;

    if (reduceMotion) {
      themeRotate.setValue(0);
      return undefined;
    }

    themeRotate.setValue(isDark ? -1 : 1);
    const anim = Animated.timing(themeRotate, {
      toValue: 0,
      duration: getDuration(MOTION_DURATION.pill, reduceMotion),
      easing: MOTION_EASING.easeOutCubic,
      useNativeDriver: NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [isDark, reduceMotion, themeRotate]);

  const themeRotateDeg = themeRotate.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-18deg', '0deg', '18deg'],
  });

  const themeToggleLabel = isDark
    ? 'Cambiar a modo claro'
    : 'Cambiar a modo oscuro';

  const floatingIconStyle: WebFloatingButtonStyle | undefined =
    floatingOverMedia
      ? {
          backgroundColor: colors.bgDock,
          borderColor: isHighContrast
            ? colors.borderInteractive
            : colors.borderSubtle,
          ...(Platform.OS === 'web' && components.useBlur
            ? {
                backdropFilter: 'blur(16px) saturate(160%)',
                WebkitBackdropFilter: 'blur(16px) saturate(160%)',
              }
            : {}),
        }
      : canvas && responsive.isMobileLayout
        ? {
            backgroundColor: colors.bgSubtle,
            borderColor: isHighContrast ? colors.borderInteractive : colors.borderSubtle,
          }
        : undefined;
  const canvasTop = Math.max(responsive.height >= 640 ? 16 : 8, insets.top + 6);

  const renderControls = (gap: number): React.JSX.Element => (
    <View style={[styles.controlsRow, { gap }]}>
      <Button
        variant="icon"
        testID={`${testID}-theme-toggle`}
        accessibilityLabel={themeToggleLabel}
        onPress={toggleTheme}
        style={floatingIconStyle}
        leadingIcon={
          <Animated.View style={{ transform: [{ rotate: themeRotateDeg }] }}>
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
        onPress={onOpenA11y}
        style={floatingIconStyle}
        leadingIcon={
          <Icon
            name="accessibility"
            size={20}
            color={canvas && responsive.isMobileLayout ? colors.textPrimary : colors.accentIcon}
          />
        }
      />
    </View>
  );

  if (responsive.isMobileLayout) {
    return (
      <View
        testID={`${testID}-mobile-header`}
        role={Platform.OS === 'web' ? 'banner' : undefined}
        style={[
          floatingOverMedia ? styles.floatingHeader : styles.mobileHeader,
          floatingOverMedia
            ? { top: Math.max(10, insets.top + 6) }
            : {
                paddingTop: Math.max(8, insets.top + 6),
                paddingHorizontal: responsive.horizontalPadding,
              },
          canvas
            ? { paddingTop: canvasTop, paddingBottom: responsive.height >= 640 ? 16 : 4 }
            : null,
        ]}
      >
        {showBrandInMobileHeader && canvas ? (
          // Centrada respecto a la pantalla, no al hueco entre botones
          <View
            testID={`${testID}-header-brand`}
            pointerEvents="none"
            style={[styles.canvasBrand, { top: canvasTop }]}
          >
            <ZenvuLogo
              variant="editorial"
              compact={responsive.width < 360}
              showTagline={responsive.width >= 360}
            />
          </View>
        ) : null}
        <View style={styles.mobileHeaderLeft}>
          <Button
            variant="icon"
            testID={`${testID}-back`}
            accessibilityLabel={backLabel}
            onPress={onBack}
            style={floatingIconStyle}
            leadingIcon={
              <Icon name="arrow-left" size={20} color={colors.textPrimary} />
            }
          />
        </View>

        <View style={styles.mobileHeaderCenter}>
          {showBrandInMobileHeader && !floatingOverMedia && !canvas ? (
            <View
              testID={`${testID}-header-brand`}
              style={styles.mobileBrandWrap}
            >
              <ZenvuLogo variant="stacked" compact showTagline={responsive.width >= 360} />
            </View>
          ) : null}
        </View>

        {renderControls(responsive.isCompact ? 6 : 8)}
      </View>
    );
  }

  return (
    <View
      testID={`${testID}-desktop-header`}
      role={Platform.OS === 'web' ? 'banner' : undefined}
      style={[
        styles.desktopHeaderOuter,
        {
          paddingTop: Math.max(6, insets.top + 4),
          paddingHorizontal: responsive.horizontalPadding,
        },
      ]}
    >
      <View style={[styles.desktopHeaderInner, { maxWidth: shellMaxWidth }]}>
        <Pressable
          testID={`${testID}-back`}
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          onPress={onBack}
          onFocus={() => setBackFocused(true)}
          onBlur={() => setBackFocused(false)}
          style={[
            styles.desktopBackPill,
            {
              backgroundColor: colors.bgSubtle,
              borderColor: isHighContrast
                ? colors.borderInteractive
                : isDark
                  ? colors.borderSubtle
                  : colors.divider,
              borderWidth: components.borderWidth,
            },
            getWebFocusRingStyle(backFocused, colors.focusRing),
          ]}
        >
          <Icon name="arrow-left" size={18} color={colors.textPrimary} />
          <Text
            style={[
              typography.bodyDense,
              { color: colors.textPrimary, fontWeight: '600' },
            ]}
          >
            {backLabel}
          </Text>
        </Pressable>

        {renderControls(8)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mobileHeader: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 4,
    gap: 8,
  },
  canvasBrand: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: TOUCH_TARGETS.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingHeader: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 10,
    minHeight: TOUCH_TARGETS.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  mobileHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  mobileHeaderCenter: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileBrandWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  desktopHeaderOuter: {
    width: '100%',
    minHeight: 56,
    paddingBottom: 6,
  },
  desktopHeaderInner: {
    width: '100%',
    alignSelf: 'center',
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING[3],
  },
  desktopBackPill: {
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
});
