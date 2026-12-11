import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import {
  FONT_SCALE_OPTIONS,
  type FontScaleMultiplier,
  type ThemeMode,
} from '../../types/ui';
import { Icon } from '../icons/Icons';
import { AccessibleModal } from './AccessibleModal';
import { Button } from './Button';
import { SwitchSettingRow } from './SwitchSettingRow';

export interface AccessibilityPopoverProps {
  readonly visible: boolean;
  readonly onClose: () => void;
  readonly testID?: string;
}

const THEME_OPTIONS: readonly {
  readonly mode: ThemeMode;
  readonly label: string;
}[] = [
  { mode: 'light', label: 'Claro' },
  { mode: 'dark', label: 'Oscuro' },
  { mode: 'system', label: 'Sistema' },
];

function formatScalePercent(scale: FontScaleMultiplier): string {
  return `${Math.round(scale * 100)}%`;
}

/**
 * Panel rápido de accesibilidad en 1 clic desde el header (Estándar ZENVU v1.2 §7.3).
 * Permite ajustar tema, Alto Contraste, tamaño de texto (100%–200%), transparencia y movimiento.
 */
export function AccessibilityPopover({
  visible,
  onClose,
  testID = 'accessibility-popover',
}: AccessibilityPopoverProps): React.JSX.Element {
  const {
    themeMode,
    colors,
    components,
    typography,
    accessibility,
    isHighContrast,
    isTransparencyLockedByHighContrast,
    systemAccessibility,
    setThemeMode,
    updateAccessibility,
    setFontScaleMultiplier,
    resetAccessibility,
  } = useTheme();
  const responsive = useResponsive();
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const innerSurfaceColor = colors.bgModalRow;

  const highContrastDescription = systemAccessibility.systemHighContrast
    ? 'Activado por preferencia del sistema operativo'
    : 'Bordes sólidos de 2 px y contraste superior a 7:1';

  const transparencyDescription = isTransparencyLockedByHighContrast
    ? 'Se activa sola mientras uses alto contraste'
    : systemAccessibility.systemReducedTransparency
      ? 'Activada por preferencia del sistema operativo'
      : 'Reemplaza superficies translúcidas por fondos sólidos';

  const motionDescription = systemAccessibility.systemReducedMotion
    ? 'Activado por preferencia del sistema operativo'
    : 'Desactiva animaciones de escala y transiciones amplias';

  return (
    <AccessibleModal
      visible={visible}
      onClose={onClose}
      title="Accesibilidad y apariencia"
      subtitle="Ajustes visuales guardados en este dispositivo"
      placement={responsive.isDesktopHeader ? 'topRight' : 'sheet'}
      maxWidth={400}
      testID={testID}
    >
      <View testID="a11y-sample" style={[styles.sample, { borderColor: colors.borderSubtle }]}>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>Así se va a ver</Text>
        <Text style={[typography.cardTitle, { color: colors.textPrimary }]}>Laptop Gaming Z15</Text>
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
          Pantalla de 15 pulgadas, 16 GB de memoria y envío en dos días a todo el país.
        </Text>
      </View>

      <View style={styles.section}>
        <Text
          style={[
            typography.bodyDense,
            { color: colors.textPrimary, fontWeight: '600' },
          ]}
        >
          Tema visual
        </Text>
        <View style={styles.segmentedRow} accessibilityRole="radiogroup">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeMode === option.mode;
            const keyId = `theme-${option.mode}`;
            return (
              <Pressable
                key={option.mode}
                testID={`a11y-theme-${option.mode}`}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={`Tema ${option.label}`}
                onPress={() => setThemeMode(option.mode)}
                onFocus={() => setFocusedId(keyId)}
                onBlur={() => setFocusedId(null)}
                style={[
                  styles.segmentChip,
                  {
                    backgroundColor: isSelected
                      ? isHighContrast
                        ? colors.accentBg
                        : colors.bgAccentSoft
                      : innerSurfaceColor,
                    borderColor: isSelected
                      ? isHighContrast
                        ? colors.borderInteractive
                        : colors.accentIcon
                      : colors.borderSubtle,
                    borderWidth: components.borderWidth,
                  },
                  getWebFocusRingStyle(focusedId === keyId, colors.focusRing),
                ]}
              >
                {isSelected ? (
                  <Icon
                    name="check"
                    size={14}
                    color={
                      isHighContrast ? colors.accentOnBg : colors.accentIcon
                    }
                  />
                ) : null}
                <Text
                  style={[
                    typography.bodyDense,
                    {
                      color:
                        isSelected && isHighContrast
                          ? colors.accentOnBg
                          : colors.textPrimary,
                      fontWeight: isSelected ? '600' : '500',
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text
          style={[
            typography.bodyDense,
            { color: colors.textPrimary, fontWeight: '600' },
          ]}
        >
          Tamaño de texto
        </Text>
        <View style={styles.scaleGrid} accessibilityRole="radiogroup">
          {FONT_SCALE_OPTIONS.map((scaleOption) => {
            const isSelected = accessibility.fontScaleMultiplier === scaleOption;
            const percentLabel = formatScalePercent(scaleOption);
            const keyId = `scale-${scaleOption}`;
            return (
              <Pressable
                key={scaleOption}
                testID={`a11y-font-scale-${Math.round(scaleOption * 100)}`}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={`Tamaño de texto ${percentLabel}`}
                onPress={() => setFontScaleMultiplier(scaleOption)}
                onFocus={() => setFocusedId(keyId)}
                onBlur={() => setFocusedId(null)}
                style={[
                  styles.scaleChip,
                  {
                    backgroundColor: isSelected
                      ? colors.accentBg
                      : innerSurfaceColor,
                    borderColor: isSelected
                      ? colors.borderInteractive
                      : colors.borderSubtle,
                    borderWidth: components.borderWidth,
                  },
                  getWebFocusRingStyle(focusedId === keyId, colors.focusRing),
                ]}
              >
                <Text
                  style={[
                    typography.micro,
                    {
                      color: isSelected
                        ? colors.accentOnBg
                        : colors.textPrimary,
                      fontWeight: '600',
                      fontVariant: ['tabular-nums'],
                    },
                  ]}
                >
                  {percentLabel}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View
        style={[
          styles.switchGroup,
          {
            backgroundColor: innerSurfaceColor,
            borderColor: colors.borderSubtle,
            borderWidth: components.borderWidth,
          },
        ]}
      >
        <SwitchSettingRow
          title="Modo lectura"
          description="Más espacio entre líneas, letras y palabras"
          value={accessibility.readingMode}
          onValueChange={(value) => updateAccessibility({ readingMode: value })}
          switchTestID="a11y-switch-reading-mode"
          accessibilityLabel="Activar modo lectura"
        />

        <View style={[styles.rowDivider, { backgroundColor: colors.divider }]} />

        <SwitchSettingRow
          title="Texto grueso"
          description="Letras más marcadas"
          value={accessibility.boldText}
          onValueChange={(value) => updateAccessibility({ boldText: value })}
          switchTestID="a11y-switch-bold-text"
          accessibilityLabel="Activar texto grueso"
        />

        <View style={[styles.rowDivider, { backgroundColor: colors.divider }]} />

        <SwitchSettingRow
          title="Alto contraste"
          description={highContrastDescription}
          value={accessibility.highContrast}
          disabled={systemAccessibility.systemHighContrast}
          onValueChange={(value) => updateAccessibility({ highContrast: value })}
          switchTestID="a11y-switch-high-contrast"
          accessibilityLabel="Activar alto contraste"
        />

        <View style={[styles.rowDivider, { backgroundColor: colors.divider }]} />

        <SwitchSettingRow
          title="Transparencia reducida"
          description={transparencyDescription}
          value={accessibility.reducedTransparency}
          disabled={
            isTransparencyLockedByHighContrast ||
            systemAccessibility.systemReducedTransparency
          }
          onValueChange={(value) =>
            updateAccessibility({ reducedTransparency: value })
          }
          switchTestID="a11y-switch-reduced-transparency"
          accessibilityLabel="Activar transparencia reducida"
        />

        <View style={[styles.rowDivider, { backgroundColor: colors.divider }]} />

        <SwitchSettingRow
          title="Movimiento reducido"
          description={motionDescription}
          value={accessibility.reducedMotion}
          disabled={systemAccessibility.systemReducedMotion}
          onValueChange={(value) =>
            updateAccessibility({ reducedMotion: value })
          }
          switchTestID="a11y-switch-reduced-motion"
          accessibilityLabel="Activar movimiento reducido"
        />
      </View>

      <Button
        variant="secondary"
        fullWidth
        label="Restablecer preferencias"
        testID="a11y-reset-button"
        onPress={resetAccessibility}
        style={{ backgroundColor: innerSurfaceColor }}
        leadingIcon={
          <Icon name="refresh" size={16} color={colors.textPrimary} />
        }
      />
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  sample: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: RADII.category,
    padding: SPACING[3],
    gap: 6,
  },
  section: {
    gap: SPACING[2],
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: SPACING[2],
    flexWrap: 'wrap',
  },
  segmentChip: {
    flex: 1,
    minWidth: 86,
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING[3],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  scaleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING[2],
  },
  scaleChip: {
    minWidth: 60,
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.md,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  switchGroup: {
    borderRadius: RADII.category,
    paddingHorizontal: SPACING[4],
    paddingVertical: SPACING[2],
  },
  rowDivider: {
    height: 1,
    width: '100%',
  },
});
