import type { ReactNode } from 'react';
import React, { useEffect, useId, useRef, useState } from 'react';
import type { PressableProps, StyleProp, TextInputProps, TextStyle, ViewStyle } from 'react-native';
import { Animated, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { getWebFocusRingStyle } from '../../theme/focus';
import {
  getDuration,
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_EASING_CSS,
  NATIVE_DRIVER,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../theme/tokens';
import { Icon } from '../icons/Icons';
import { Shake } from '../ui/Effects';
import { AuthIcon, isAuthIconName, type AuthIconName } from './AuthIcons';

export interface AuthTextFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  readonly placeholder?: string;
  readonly error?: string | null;
  readonly hint?: string;
  readonly disabled?: boolean;
  readonly editable?: boolean;
  readonly secureTextEntry?: boolean;
  readonly showPasswordToggle?: boolean;
  readonly leadingIcon?: ReactNode | AuthIconName;
  readonly autoComplete?: TextInputProps['autoComplete'];
  readonly textContentType?: TextInputProps['textContentType'];
  readonly keyboardType?: TextInputProps['keyboardType'];
  readonly autoCapitalize?: TextInputProps['autoCapitalize'];
  readonly returnKeyType?: TextInputProps['returnKeyType'];
  readonly submitBehavior?: TextInputProps['submitBehavior'];
  readonly maxLength?: number;
  readonly required?: boolean;
  readonly compact?: boolean;
  /** Caja con 16px de margen interior e icono de 20px (P03A móvil) */
  readonly roomy?: boolean;
  readonly accessibilityLabel?: string;
  readonly onSubmitEditing?: () => void;
  readonly onFocus?: () => void;
  readonly onBlur?: () => void;
  readonly inputRef?: React.Ref<TextInput>;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

interface WebTextInputAriaProps {
  readonly 'aria-describedby'?: string;
  readonly 'aria-invalid'?: 'true' | 'false';
  readonly 'aria-required'?: boolean;
}

interface WebToggleAriaProps {
  readonly 'aria-pressed'?: boolean;
}

const WEB_INPUT_NO_OUTLINE: StyleProp<TextStyle> =
  Platform.OS === 'web'
    ? ({ outlineStyle: 'none', outlineWidth: 0 } as unknown as TextStyle)
    : undefined;
const WEB_BOX_TEXT_CURSOR: StyleProp<ViewStyle> =
  Platform.OS === 'web' ? ({ cursor: 'text' } as unknown as ViewStyle) : undefined;
const WEB_BOX_AUTO_CURSOR: StyleProp<ViewStyle> =
  Platform.OS === 'web' ? ({ cursor: 'auto' } as unknown as ViewStyle) : undefined;

/**
 * Campo de texto accesible ZENVU para flujos Auth:
 * - Altura >= 48px (estándar), etiqueta persistente (`aria-labelledby`) y `fontSize >= 16`.
 * - Superficie cristalina elevada con borde suave en reposo, foco claro y toggle contraseña 44x44.
 */
export function AuthTextField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  hint,
  disabled = false,
  editable = true,
  secureTextEntry = false,
  showPasswordToggle = true,
  leadingIcon,
  autoComplete,
  textContentType,
  keyboardType,
  autoCapitalize = 'none',
  returnKeyType,
  submitBehavior,
  maxLength,
  required = false,
  compact = false,
  roomy = false,
  accessibilityLabel,
  onSubmitEditing,
  onFocus,
  onBlur,
  inputRef,
  style,
  testID = 'auth-text-field',
}: AuthTextFieldProps): React.JSX.Element {
  const {
    colors,
    components,
    typography,
    reduceMotion,
    isHighContrast,
  } = useTheme();
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [toggleFocused, setToggleFocused] = useState<boolean>(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);

  const labelId = useId();
  const errorId = useId();
  const hintId = useId();
  const errorOpacity = useRef(new Animated.Value(error ? 1 : 0)).current;
  const errorTranslateY = useRef(new Animated.Value(0)).current;

  const isDisabled = disabled || !editable;
  const hasError = Boolean(error);
  const [shakeCount, setShakeCount] = useState<number>(0);
  const prevErrorRef = useRef<string | null | undefined>(error);

  // Temblor corto cuando aparece un error nuevo (no al montar con un error ya presente).
  useEffect(() => {
    if (error && error !== prevErrorRef.current) {
      setShakeCount((count) => count + 1);
    }
    prevErrorRef.current = error;
  }, [error]);
  const hasPasswordToggle = secureTextEntry && showPasswordToggle;

  useEffect(() => {
    if (!hasError || reduceMotion) {
      errorOpacity.setValue(hasError ? 1 : 0);
      errorTranslateY.setValue(0);
      return undefined;
    }
    errorOpacity.setValue(0);
    errorTranslateY.setValue(-4);
    const dur = getDuration(MOTION_DURATION.fast, reduceMotion);
    const cfg = { duration: dur, easing: MOTION_EASING.easeOutCubic, useNativeDriver: NATIVE_DRIVER };
    const anim = Animated.parallel([
      Animated.timing(errorOpacity, { toValue: 1, ...cfg }),
      Animated.timing(errorTranslateY, { toValue: 0, ...cfg }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [hasError, error, reduceMotion, errorOpacity, errorTranslateY]);

  const describedBy = hasError
    ? hint ? `${errorId} ${hintId}` : errorId
    : hint ? hintId : undefined;

  const ariaInputProps: Partial<TextInputProps> = {
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
    ...(hasError ? { 'aria-invalid': 'true' as const } : {}),
    ...(required ? { 'aria-required': true } : {}),
  } as WebTextInputAriaProps as Partial<TextInputProps>;

  const toggleAriaProps: Partial<PressableProps> =
    Platform.OS === 'web'
      ? ({ 'aria-pressed': isPasswordVisible } as WebToggleAriaProps as Partial<PressableProps>)
      : {};

  const backgroundColor = isFocused ? colors.bgInputFocused : colors.bgInput;

  const borderColor = hasError
    ? colors.statusDangerBorder
    : isFocused
      ? colors.focusRing
      : isHighContrast
        ? colors.borderInteractive
        : colors.divider;
  const borderWidth =
    hasError || isFocused ? 2 : isHighContrast ? components.borderWidth : 1;

  const resolvedLeadingIcon = isAuthIconName(leadingIcon) ? (
    <AuthIcon
      name={leadingIcon}
      size={roomy ? 20 : 18}
      color={isFocused ? colors.accentIcon : colors.textSecondary}
    />
  ) : leadingIcon;

  const webFieldTransition = getWebTransitionStyle(
    ['border-color', 'background-color'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );

  return (
    <View testID={`${testID}-container`} style={[styles.root, style]}>
      <Text
        nativeID={labelId}
        testID={`${testID}-label`}
        style={[typography.bodyDense, styles.label, { color: colors.textPrimary }]}
      >
        {label}
      </Text>

      <Shake fire={shakeCount}>
      <View
        style={[
          styles.inputBox,
          roomy ? styles.inputBoxRoomy : null,
          {
            minHeight: compact ? 46 : 52,
            backgroundColor,
            borderColor,
            borderWidth,
            opacity: isDisabled ? 0.65 : 1,
          },
          webFieldTransition,
          getWebFocusRingStyle(isFocused, colors.focusRing, { disabled: isDisabled }),
          isDisabled ? WEB_BOX_AUTO_CURSOR : WEB_BOX_TEXT_CURSOR,
        ]}
      >
        {resolvedLeadingIcon ? (
          <View style={styles.leadingSlot}>{resolvedLeadingIcon}</View>
        ) : null}

        <TextInput
          ref={inputRef}
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          editable={!isDisabled}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          autoComplete={autoComplete}
          textContentType={textContentType}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          returnKeyType={returnKeyType}
          submitBehavior={submitBehavior}
          maxLength={maxLength}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => {
            setIsFocused(true);
            onFocus?.();
          }}
          onBlur={() => {
            setIsFocused(false);
            onBlur?.();
          }}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={error ?? hint}
          accessibilityState={{ disabled: isDisabled }}
          aria-labelledby={labelId}
          {...ariaInputProps}
          style={[typography.input, styles.input, WEB_INPUT_NO_OUTLINE, { color: colors.textPrimary }]}
        />

        {hasPasswordToggle ? (
          <Pressable
            testID={`${testID}-password-toggle`}
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            accessibilityState={{ disabled: isDisabled }}
            disabled={isDisabled}
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            onFocus={() => setToggleFocused(true)}
            onBlur={() => setToggleFocused(false)}
            {...toggleAriaProps}
            style={[
              styles.toggleButton,
              getWebFocusRingStyle(toggleFocused, colors.focusRing, { disabled: isDisabled }),
            ]}
          >
            <AuthIcon
              name={isPasswordVisible ? 'eye-off' : 'eye'}
              size={19}
              color={colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      </Shake>

      {hasError ? (
        <Animated.View
          nativeID={errorId}
          testID={`${testID}-error`}
          role={Platform.OS === 'web' ? 'alert' : undefined}
          accessibilityLiveRegion="polite"
          style={[
            styles.errorRow,
            { opacity: errorOpacity, transform: [{ translateY: errorTranslateY }] },
          ]}
        >
          <View style={styles.errorIconWrap}>
            <Icon name="alert" size={14} color={colors.statusDanger} />
          </View>
          <Text style={[typography.micro, styles.errorText, { color: colors.statusDanger }]}>
            {error}
          </Text>
        </Animated.View>
      ) : null}

      {hint ? (
        <Text
          nativeID={hintId}
          testID={`${testID}-hint`}
          style={[typography.micro, { color: colors.textSecondary }]}
        >
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: 5 },
  label: { fontWeight: '600' },
  inputBox: {
    width: '100%',
    borderRadius: RADII.category,
    paddingLeft: 14,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputBoxRoomy: { paddingLeft: 16, gap: 12 },
  leadingSlot: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  input: { flex: 1, minWidth: 0, minHeight: 40, paddingVertical: 8 },
  toggleButton: {
    minWidth: TOUCH_TARGETS.min,
    minHeight: TOUCH_TARGETS.min,
    marginRight: -4,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  errorRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  errorIconWrap: { marginTop: 1, flexShrink: 0 },
  errorText: { flex: 1, minWidth: 0, fontWeight: '500' },
});
