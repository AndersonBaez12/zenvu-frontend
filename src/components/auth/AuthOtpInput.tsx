import React, { useEffect, useId, useRef, useState } from 'react';
import type {
  NativeSyntheticEvent,
  StyleProp,
  TextInputKeyPressEventData,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { Animated, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import {
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING_CSS,
  NATIVE_DRIVER,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../theme/tokens';
import { FONT_FAMILIES, TABULAR_NUMS_STYLE } from '../../theme/typography';
import { sanitizeOtpInput } from '../../utils/authValidation';
import { Icon } from '../icons/Icons';

export interface AuthOtpInputProps {
  readonly value: string;
  readonly onChange: (nextCode: string) => void;
  readonly onComplete?: (code: string) => void;
  readonly label?: string;
  readonly error?: string | null;
  readonly hint?: string;
  readonly disabled?: boolean;
  readonly style?: StyleProp<ViewStyle>;
  /** `showcase`: teclas grandes siempre en 3+3 (P04B móvil) */
  readonly variant?: 'default' | 'showcase';
  readonly cellHeight?: number;
  readonly testID?: string;
}

interface WebOtpAriaProps {
  readonly 'aria-describedby'?: string;
  readonly 'aria-invalid'?: 'true' | 'false';
}

const OTP_LENGTH = 6;
const OTP_INDICES = [0, 1, 2, 3, 4, 5] as const;

function toSixSlots(rawValue: string): string[] {
  const clean = sanitizeOtpInput(rawValue);
  return OTP_INDICES.map((i) => clean.charAt(i));
}

/** La celda hace `scale 0.96 -> 1` en 120ms al recibir un dígito */
function DigitPop({
  digit,
  enabled,
  children,
}: {
  readonly digit: string;
  readonly enabled: boolean;
  readonly children: React.ReactNode;
}): React.JSX.Element {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!enabled || digit === '') return undefined;
    scale.setValue(0.96);
    const anim = Animated.timing(scale, {
      toValue: 1,
      duration: 120,
      useNativeDriver: NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [digit, enabled, scale]);

  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}

/**
 * Entrada OTP de 6 dígitos accesible con `tabular-nums`:
 * - Celdas >= 44x48px en todos los viewports.
 * - Cuadrícula automática `3 + 3` en `320px` o `fontScale >= 1.5` (0 overflow horizontal).
 * - Pegado rápido de 6 dígitos, avance/retroceso automático y `aria-describedby` + `aria-invalid`.
 */
export function AuthOtpInput({
  value,
  onChange,
  onComplete,
  label,
  error,
  hint,
  disabled = false,
  style,
  variant = 'default',
  cellHeight: showcaseCellHeight = 64,
  testID = 'auth-otp-input',
}: AuthOtpInputProps): React.JSX.Element {
  const {
    colors,
    components,
    typography,
    accessibility,
    reduceMotion,
    isHighContrast,
  } = useTheme();
  const responsive = useResponsive();
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const inputRefs = useRef<Array<TextInput | null>>([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);

  const errorId = useId();
  const hintId = useId();
  const hasError = Boolean(error);
  const slots = toSixSlots(value);

  const isShowcase = variant === 'showcase';
  const useTwoByThreeGrid =
    isShowcase ||
    responsive.isCompact ||
    responsive.width < 360 ||
    accessibility.fontScaleMultiplier >= 1.5;

  const describedBy = hasError
    ? hint
      ? `${errorId} ${hintId}`
      : errorId
    : hint
      ? hintId
      : undefined;

  const cellAriaProps: Partial<TextInputProps> = {
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
    ...(hasError ? { 'aria-invalid': 'true' as const } : {}),
  } as WebOtpAriaProps as Partial<TextInputProps>;

  const cellHeight = isShowcase
    ? showcaseCellHeight
    : responsive.isCompact
      ? 48
      : 52;

  const focusCell = (index: number): void => {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
    inputRefs.current[clamped]?.focus();
  };

  const emitCode = (nextSlots: readonly string[]): void => {
    const joined = sanitizeOtpInput(nextSlots.join(''));
    onChange(joined);
    if (joined.length === OTP_LENGTH) {
      onComplete?.(joined);
    }
  };

  const handleChangeText = (index: number, rawText: string): void => {
    if (disabled) return;
    const cleaned = sanitizeOtpInput(rawText);
    const previousDigit = slots[index] ?? '';

    // Edición sobre celda ocupada: reemplaza solo esa posición sin borrar las celdas siguientes
    if (previousDigit.length === 1 && cleaned.length === 2) {
      const nextDigit =
        cleaned.charAt(0) === previousDigit
          ? cleaned.charAt(1)
          : cleaned.charAt(0);
      const nextSlots = [...slots];
      nextSlots[index] = nextDigit;
      emitCode(nextSlots);
      if (index < OTP_LENGTH - 1) {
        focusCell(index + 1);
      }
      return;
    }

    // Pegado rápido o autocompletado `one-time-code` de múltiples dígitos
    if (cleaned.length > 1) {
      const nextSlots = OTP_INDICES.map((i) => cleaned.charAt(i));
      emitCode(nextSlots);
      focusCell(Math.min(cleaned.length - 1, OTP_LENGTH - 1));
      return;
    }

    const nextSlots = [...slots];
    nextSlots[index] = cleaned;
    emitCode(nextSlots);

    if (cleaned.length === 1 && index < OTP_LENGTH - 1) {
      focusCell(index + 1);
    }
  };

  const handleKeyPress = (
    index: number,
    event: NativeSyntheticEvent<TextInputKeyPressEventData>,
  ): void => {
    if (disabled) return;
    const key = event.nativeEvent.key;

    if (key === 'Backspace' && slots[index] === '' && index > 0) {
      const nextSlots = [...slots];
      nextSlots[index - 1] = '';
      emitCode(nextSlots);
      focusCell(index - 1);
      return;
    }
    if (key === 'ArrowLeft' && index > 0) focusCell(index - 1);
    if (key === 'ArrowRight' && index < OTP_LENGTH - 1) focusCell(index + 1);
  };

  const webCellTransition = getWebTransitionStyle(
    ['border-color', 'background-color'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );

  const renderCell = (index: number): React.JSX.Element => {
    const digit = slots[index] ?? '';
    const isFocused = focusedIndex === index;
    const hasDigit = digit.length > 0;

    const borderColor = hasError
      ? colors.statusDangerBorder
      : isFocused
        ? colors.focusRing
        : hasDigit
          ? isHighContrast
            ? colors.borderInteractive
            : colors.accentIcon
          : isHighContrast
            ? colors.borderInteractive
            : colors.divider;

    const borderWidth =
      hasError || isFocused
        ? 2
        : isHighContrast
          ? components.borderWidth
          : hasDigit
            ? 1.5
            : 1;

    const backgroundColor = hasError
      ? colors.statusDangerBg
      : isShowcase
        ? colors.bgSheetSolid
        : isFocused || hasDigit
          ? colors.bgInputFocused
          : colors.bgInput;

    return (
      <View
        key={index}
        style={[
          styles.cellWrapper,
          !useTwoByThreeGrid && index === 3 ? styles.midGroupGap : null,
        ]}
      >
        <DigitPop digit={digit} enabled={isShowcase && !reduceMotion}>
        <TextInput
          ref={(node) => {
            inputRefs.current[index] = node;
          }}
          testID={`${testID}-cell-${index}`}
          value={digit}
          onChangeText={(text) => handleChangeText(index, text)}
          onKeyPress={(event) => handleKeyPress(index, event)}
          onFocus={() => setFocusedIndex(index)}
          onBlur={() =>
            setFocusedIndex((prev) => (prev === index ? null : prev))
          }
          editable={!disabled}
          keyboardType="number-pad"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          textContentType={index === 0 ? 'oneTimeCode' : 'none'}
          selectTextOnFocus
          accessibilityLabel={`Dígito ${index + 1} de 6 del código de verificación`}
          accessibilityHint={error ?? hint}
          accessibilityState={{ disabled }}
          {...cellAriaProps}
          style={[
            styles.cellInput,
            isShowcase ? styles.cellShowcase : null,
            TABULAR_NUMS_STYLE,
            {
              minHeight: cellHeight,
              backgroundColor,
              borderColor,
              borderWidth,
              color: colors.textPrimary,
              opacity: disabled ? 0.65 : 1,
            },
            webCellTransition,
            getWebFocusRingStyle(isFocused, colors.focusRing, { disabled }),
          ]}
        />
        </DigitPop>
      </View>
    );
  };

  return (
    <View testID={testID} style={[styles.root, style]}>
      {label ? (
        <Text style={[typography.bodyDense, styles.label, { color: colors.textPrimary }]}>
          {label}
        </Text>
      ) : null}

      {useTwoByThreeGrid ? (
        <View testID={`${testID}-grid-3x2`} style={styles.gridRows}>
          <View style={styles.row}>{[0, 1, 2].map(renderCell)}</View>
          <View style={styles.row}>{[3, 4, 5].map(renderCell)}</View>
        </View>
      ) : (
        <View testID={`${testID}-row-single`} style={styles.row}>
          {OTP_INDICES.map(renderCell)}
        </View>
      )}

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
          <Text style={[typography.micro, styles.errorText, { color: colors.statusDanger }]}>
            {error}
          </Text>
        </View>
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
  root: { width: '100%', gap: 8 },
  label: { fontWeight: '600' },
  gridRows: { width: '100%', gap: 8 },
  row: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 8 },
  cellWrapper: { flex: 1, minWidth: TOUCH_TARGETS.min },
  midGroupGap: { marginLeft: 4 },
  cellInput: {
    width: '100%',
    minWidth: TOUCH_TARGETS.min,
    borderRadius: RADII.lg,
    fontFamily: FONT_FAMILIES.headingBold,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  cellShowcase: { fontSize: 32, borderRadius: 20 },
  errorRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  errorIconWrap: { marginTop: 1, flexShrink: 0 },
  errorText: { flex: 1, minWidth: 0, fontWeight: '500' },
});
