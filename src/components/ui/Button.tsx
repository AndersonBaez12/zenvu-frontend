import type { ReactNode } from 'react';
import React, { useEffect, useRef, useState } from 'react';
import type {
  GestureResponderEvent,
  Insets,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getWebFocusRingStyle } from '../../theme/focus';
import {
  getHoverLiftStyle,
  getWebTransitionStyle,
  HOVER_HIGHLIGHT_COLOR,
  IS_TEST_ENV,
  MOTION_DURATION,
  MOTION_EASING_CSS,
  MOTION_EFFECT,
  MOTION_OFFSET,
  MOTION_SCALE,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../theme/tokens';
import { DrawCheck } from './Effects';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon';

interface WebGlassButtonStyle extends ViewStyle {
  readonly backdropFilter?: string;
  readonly WebkitBackdropFilter?: string;
  readonly boxShadow?: string;
}

export interface ButtonProps {
  readonly label?: string;
  readonly onPress?: (event: GestureResponderEvent) => void;
  readonly variant?: ButtonVariant;
  readonly disabled?: boolean;
  readonly isSubmitting?: boolean;
  readonly fullWidth?: boolean;
  readonly leadingIcon?: ReactNode;
  readonly trailingIcon?: ReactNode;
  readonly accessibilityLabel?: string;
  readonly accessibilityHint?: string;
  /** Estado de botón toggle (aria-pressed en web; evita aria-selected inválido en role="button") */
  readonly isPressed?: boolean;
  /** Desliza sutilmente `trailingIcon` (+2px) en hover web (ej. CTA `Ver →` del Hero) */
  readonly animateTrailingArrowOnHover?: boolean;
  /** Tras pulsar, muestra un check dibujado sobre el botón (~900 ms). La acción ocurre al instante. */
  readonly confirmOnPress?: boolean;
  /** Texto breve junto al check mientras dura la confirmación (p. ej. "Añadido"). */
  readonly confirmLabel?: string;
  /** `highlight`: en hover solo resalta el fondo, sin elevar (ítems de menú lateral). */
  readonly hoverEffect?: 'lift' | 'highlight';
  readonly hitSlop?: Insets;
  readonly style?: StyleProp<ViewStyle>;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly testID?: string;
}

/**
 * Botón accesible ZENVU (>= 44x44px, formato oración obligatorio, foco visible y motion GPU).
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  isSubmitting = false,
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  accessibilityLabel,
  accessibilityHint,
  isPressed,
  animateTrailingArrowOnHover = false,
  confirmOnPress = false,
  confirmLabel,
  hoverEffect = 'lift',
  hitSlop,
  style,
  textStyle,
  testID,
}: ButtonProps): React.JSX.Element {
  const {
    colors,
    components,
    typography,
    isDark,
    reduceMotion,
    reduceTransparency,
    isHighContrast,
  } = useTheme();
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isConfirmed, setIsConfirmed] = useState<boolean>(false);
  const confirmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (confirmTimerRef.current !== null) {
        clearTimeout(confirmTimerRef.current);
      }
    },
    [],
  );

  const handlePress = (event: GestureResponderEvent): void => {
    onPress?.(event);
    // Decoración paralela: nunca en pruebas ni con movimiento reducido (sin timers pendientes).
    if (!confirmOnPress || reduceMotion || IS_TEST_ENV) {
      return;
    }
    if (confirmTimerRef.current !== null) {
      clearTimeout(confirmTimerRef.current);
    }
    setIsConfirmed(true);
    confirmTimerRef.current = setTimeout(() => {
      confirmTimerRef.current = null;
      setIsConfirmed(false);
    }, MOTION_EFFECT.confirmHold);
  };

  const isDisabled = disabled || isSubmitting;

  const secondaryBg = isHighContrast
    ? colors.bgSubtle
    : reduceTransparency
      ? colors.bgSurface
      : isDark
        ? colors.bgSubtle
        : 'rgba(255, 255, 255, 0.62)';

  const secondaryBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  const backgroundColor =
    variant === 'primary'
      ? isDisabled
        ? colors.bgSubtle
        : colors.accentBg
      : variant === 'icon'
        ? colors.bgSurface
        : variant === 'secondary'
          ? secondaryBg
          : 'transparent';

  const borderColor =
    variant === 'primary'
      ? isHighContrast
        ? colors.borderInteractive
        : 'transparent'
      : variant === 'secondary'
        ? secondaryBorder
        : variant === 'icon'
          ? colors.borderSubtle
          : 'transparent';

  const webSecondaryGlass: WebGlassButtonStyle =
    Platform.OS === 'web' &&
    variant === 'secondary' &&
    !isHighContrast &&
    !reduceTransparency
      ? {
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          boxShadow: isDark
            ? 'inset 0 1px 0 rgba(255, 255, 255, 0.08)'
            : '0 2px 10px rgba(27, 27, 25, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.75)',
        }
      : {};

  const borderWidth =
    variant === 'primary'
      ? isHighContrast
        ? components.borderWidth
        : 0
      : variant === 'ghost'
        ? 0
        : components.borderWidth;

  const textColor =
    variant === 'primary'
      ? isDisabled
        ? colors.textSecondary
        : colors.accentOnBg
      : colors.textPrimary;

  const webFocusStyle = getWebFocusRingStyle(isFocused, colors.focusRing, {
    disabled: isDisabled,
  });

  const webAriaProps =
    Platform.OS === 'web' && isPressed !== undefined
      ? { 'aria-pressed': isPressed }
      : {};

  const pressScale =
    variant === 'icon' ? MOTION_SCALE.iconPress : MOTION_SCALE.buttonPress;
  const hoverScale =
    variant === 'icon' && isHovered && !isDisabled && !reduceMotion
      ? MOTION_SCALE.iconHover
      : 1;
  // Soltar/salir de hover: retorno suave con leve sobrepaso (equivalente CSS de `tactileReturn`).
  const webTransition = getWebTransitionStyle(
    ['transform', 'opacity', 'background-color', 'border-color', 'box-shadow'],
    isHovered ? MOTION_DURATION.hover : MOTION_DURATION.release,
    isHovered ? MOTION_EASING_CSS.easeOutCubic : MOTION_EASING_CSS.softSpring,
    reduceMotion,
  );
  const isHoveredActive = isHovered && !isDisabled && !reduceMotion;
  const isLifted = isHoveredActive && hoverEffect === 'lift';
  const webHoverStyle: ViewStyle = Platform.OS === 'web' && !isDisabled
    ? {
        ...(isLifted && variant !== 'secondary' ? getHoverLiftStyle() : {}),
        ...(isHoveredActive && hoverEffect === 'highlight' ? { backgroundColor: HOVER_HIGHLIGHT_COLOR } : {}),
        ...({ cursor: 'pointer' } as ViewStyle),
      }
    : {};
  const webPressTransition = getWebTransitionStyle(
    ['transform', 'opacity'],
    MOTION_DURATION.press,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );
  const arrowHoverTransition = getWebTransitionStyle(
    ['transform'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );

  return (
    <Pressable
      testID={testID}
      onPress={isDisabled ? undefined : confirmOnPress ? handlePress : onPress}
      disabled={isDisabled}
      hitSlop={hitSlop}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      onHoverIn={Platform.OS === 'web' ? () => setIsHovered(true) : undefined}
      onHoverOut={Platform.OS === 'web' ? () => setIsHovered(false) : undefined}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{
        disabled: isDisabled,
        busy: isSubmitting,
      }}
      {...webAriaProps}
      style={({ pressed }) => [
        styles.base,
        variant === 'icon' ? styles.iconButton : styles.textButton,
        fullWidth ? styles.fullWidth : null,
        {
          backgroundColor,
          borderColor,
          borderWidth,
          opacity: isDisabled
            ? 0.65
            : pressed
              ? reduceMotion
                ? 0.85
                : 0.92
              : isHovered && variant !== 'icon' && !reduceMotion
                ? 0.94
                : 1,
          transform:
            pressed && !isDisabled && !reduceMotion
              ? [{ scale: pressScale }]
              : isLifted
                ? [{ translateY: MOTION_OFFSET.cardHoverY }, { scale: hoverScale }]
                : [{ scale: hoverScale }],
        },
        webHoverStyle,
        pressed ? webPressTransition : webTransition,
        variant === 'icon' ? components.elevation.headerButton : null,
        webSecondaryGlass,
        webFocusStyle,
        style,
      ]}
    >
      {isSubmitting ? (
        <ActivityIndicator
          testID={testID ? `${testID}-spinner` : 'button-spinner'}
          size="small"
          color={textColor}
        />
      ) : (
        <View style={[styles.innerRow, isConfirmed ? styles.hiddenWhileConfirmed : null]}>
          {leadingIcon ? <View style={styles.iconSlot}>{leadingIcon}</View> : null}
          {label ? (
            <Text
              style={[
                typography.bodyDense,
                styles.label,
                { color: textColor },
                textStyle,
              ]}
            >
              {label}
            </Text>
          ) : null}
          {trailingIcon ? (
            <View
              style={[
                styles.iconSlot,
                arrowHoverTransition,
                animateTrailingArrowOnHover &&
                isHovered &&
                !isDisabled &&
                !reduceMotion
                  ? { transform: [{ translateX: MOTION_OFFSET.ctaArrowHoverX }] }
                  : null,
              ]}
            >
              {trailingIcon}
            </View>
          ) : null}
        </View>
      )}
      {isConfirmed ? (
        <View pointerEvents="none" style={styles.confirmLayer}>
          <DrawCheck size={20} color={textColor} />
          {confirmLabel ? (
            <Text style={[typography.bodyDense, styles.label, { color: textColor }]}>
              {confirmLabel}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TOUCH_TARGETS.min,
    minWidth: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  iconButton: {
    width: TOUCH_TARGETS.min,
    height: TOUCH_TARGETS.min,
    padding: 0,
  },
  fullWidth: {
    width: '100%',
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexShrink: 1,
  },
  /** El contenido original sigue en el árbol (accesible y medible); solo se oculta mientras dura el check. */
  hiddenWhileConfirmed: {
    opacity: 0,
  },
  confirmLayer: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  iconSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  label: {
    fontWeight: '600',
    textAlign: 'center',
  },
});
