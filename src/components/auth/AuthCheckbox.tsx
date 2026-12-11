import React, { useEffect, useId, useRef, useState } from 'react';
import type { PressableProps, StyleProp, ViewStyle } from 'react-native';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getWebFocusRingStyle } from '../../theme/focus';
import {
  getDuration,
  MOTION_DURATION,
  MOTION_EASING,
  NATIVE_DRIVER,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import { Icon } from '../icons/Icons';

export interface AuthCheckboxProps {
  readonly checked: boolean;
  readonly onChange: (nextChecked: boolean) => void;
  readonly label: string;
  readonly description?: string;
  readonly error?: string | null;
  readonly disabled?: boolean;
  readonly required?: boolean;
  /** Enlace o acción secundaria independiente (ej. abrir modal ARCO/Términos) sin nested-interactive */
  readonly actionLabel?: string;
  readonly onActionPress?: () => void;
  readonly actionAccessibilityLabel?: string;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

interface WebCheckboxAriaProps {
  readonly 'aria-describedby'?: string;
  readonly 'aria-invalid'?: 'true' | 'false';
  readonly 'aria-required'?: boolean;
}

/**
 * Checkbox accesible ZENVU (Recordarme y consentimientos Ley 1581):
 * - Área táctil mínima >= 44x44px con foco visible AA.
 * - Cero `nested-interactive`: el contenedor externo es `<View>` no interactivo y la acción
 *   secundaria (`actionLabel`) vive como `<Pressable>` hermano independiente.
 * - Vincula errores inline mediante `aria-describedby` y `aria-invalid="true"`.
 */
export function AuthCheckbox({
  checked,
  onChange,
  label,
  description,
  error,
  disabled = false,
  required = false,
  actionLabel,
  onActionPress,
  actionAccessibilityLabel,
  style,
  testID = 'auth-checkbox',
}: AuthCheckboxProps): React.JSX.Element {
  const {
    colors,
    components,
    typography,
    isDark,
    reduceMotion,
    isHighContrast,
  } = useTheme();
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [actionFocused, setActionFocused] = useState<boolean>(false);

  const errorId = useId();
  const descriptionId = useId();

  const checkScale = useRef(new Animated.Value(checked ? 1 : 0.78)).current;
  const checkOpacity = useRef(new Animated.Value(checked ? 1 : 0)).current;
  const hasError = Boolean(error);

  useEffect(() => {
    if (reduceMotion) {
      checkScale.setValue(checked ? 1 : 0.78);
      checkOpacity.setValue(checked ? 1 : 0);
      return undefined;
    }

    const dur = getDuration(MOTION_DURATION.fast, reduceMotion);
    const anim = Animated.parallel([
      Animated.timing(checkScale, {
        toValue: checked ? 1 : 0.78,
        duration: dur,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(checkOpacity, {
        toValue: checked ? 1 : 0,
        duration: dur,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);
    anim.start();

    return () => {
      anim.stop();
    };
  }, [checked, reduceMotion, checkScale, checkOpacity]);

  const describedBy = hasError
    ? description
      ? `${errorId} ${descriptionId}`
      : errorId
    : description
      ? descriptionId
      : undefined;

  const checkboxAriaProps: Partial<PressableProps> = {
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
    ...(hasError ? { 'aria-invalid': 'true' as const } : {}),
    ...(required ? { 'aria-required': true } : {}),
  } as WebCheckboxAriaProps as Partial<PressableProps>;

  const boxBg = checked ? colors.accentBg : colors.bgInput;
  const boxBorder = hasError
    ? colors.statusDangerBorder
    : checked
      ? isHighContrast
        ? colors.borderInteractive
        : colors.accentBg
      : isHighContrast
        ? colors.borderInteractive
        : isDark
          ? 'rgba(255, 255, 255, 0.28)'
          : 'rgba(27, 27, 25, 0.28)';
  const boxBorderWidth = hasError
    ? 2
    : isHighContrast
      ? components.borderWidth
      : 1.5;

  return (
    <View testID={`${testID}-wrapper`} style={[styles.wrapper, style]}>
      <View style={styles.mainRow}>
        <Pressable
          testID={testID}
          role="checkbox"
          accessibilityRole="checkbox"
          accessibilityLabel={label}
          accessibilityHint={error ?? description}
          accessibilityState={{ checked, disabled }}
          aria-checked={checked}
          disabled={disabled}
          onPress={disabled ? undefined : () => onChange(!checked)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...checkboxAriaProps}
          style={[
            styles.checkboxHitArea,
            disabled ? styles.disabled : null,
            getWebFocusRingStyle(isFocused, colors.focusRing, { disabled }),
          ]}
        >
          <View
            style={[
              styles.box,
              {
                backgroundColor: boxBg,
                borderColor: boxBorder,
                borderWidth: boxBorderWidth,
              },
            ]}
          >
            <Animated.View
              style={{
                opacity: checkOpacity,
                transform: [{ scale: checkScale }],
              }}
            >
              <Icon
                name="check"
                size={14}
                color={colors.accentOnBg}
                strokeWidth={2.4}
              />
            </Animated.View>
          </View>

          <View style={styles.textBlock}>
            <Text
              style={[
                typography.bodyDense,
                styles.labelText,
                { color: colors.textPrimary },
              ]}
            >
              {label}
            </Text>
            {description ? (
              <Text
                nativeID={descriptionId}
                style={[typography.micro, { color: colors.textSecondary }]}
              >
                {description}
              </Text>
            ) : null}
          </View>
        </Pressable>
      </View>

      {actionLabel && onActionPress ? (
        <View style={styles.actionRow}>
          <Pressable
            testID={`${testID}-action`}
            accessibilityRole="button"
            accessibilityLabel={
              actionAccessibilityLabel ?? `${actionLabel}: ${label}`
            }
            onPress={onActionPress}
            onFocus={() => setActionFocused(true)}
            onBlur={() => setActionFocused(false)}
            style={[
              styles.actionButton,
              getWebFocusRingStyle(actionFocused, colors.focusRing),
            ]}
          >
            <Text
              style={[
                typography.micro,
                styles.actionLabel,
                {
                  color: colors.accentText,
                  textDecorationLine: isHighContrast ? 'underline' : 'none',
                },
              ]}
            >
              {actionLabel}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {hasError ? (
        <View
          nativeID={errorId}
          testID={`${testID}-error`}
          role={Platform.OS === 'web' ? 'alert' : undefined}
          accessibilityLiveRegion="polite"
          style={styles.errorRow}
        >
          <View style={styles.errorIconWrap}>
            <Icon name="alert" size={14} color={colors.statusDanger} />
          </View>
          <Text
            style={[
              typography.micro,
              styles.errorText,
              { color: colors.statusDanger },
            ]}
          >
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 2,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },
  checkboxHitArea: {
    flex: 1,
    minWidth: TOUCH_TARGETS.min,
    minHeight: TOUCH_TARGETS.min,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 2,
    borderRadius: RADII.sm,
  },
  disabled: {
    opacity: 0.65,
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: 6,
    marginTop: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  labelText: {
    fontWeight: '500',
  },
  actionRow: {
    paddingLeft: 32,
    alignItems: 'flex-start',
  },
  actionButton: {
    minHeight: TOUCH_TARGETS.min,
    minWidth: TOUCH_TARGETS.min,
    paddingHorizontal: 6,
    justifyContent: 'center',
    borderRadius: RADII.sm,
  },
  actionLabel: {
    fontWeight: '600',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    paddingLeft: 32,
    marginTop: SPACING[1],
  },
  errorIconWrap: {
    marginTop: 1,
    flexShrink: 0,
  },
  errorText: {
    flex: 1,
    minWidth: 0,
    fontWeight: '500',
  },
});
