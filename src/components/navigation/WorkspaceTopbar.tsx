import React, { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import { ZenvuLogo } from '../brand/ZenvuLogo';
import { Icon } from '../icons/Icons';
import { AccessibilityPopover } from '../ui/AccessibilityPopover';
import { Button } from '../ui/Button';
import { SurfaceCard } from '../ui/SurfaceCard';

const WEB_STICKY_STYLE: StyleProp<ViewStyle> =
  Platform.OS === 'web'
    ? ({ position: 'sticky', top: 0 } as unknown as ViewStyle)
    : undefined;

export interface WorkspaceTopbarProps {
  readonly title: string;
  readonly subtitle: string;
  /** Prefijo de testID y nombre del menú: `company` o `admin`. */
  readonly idPrefix: string;
  readonly menuName: string;
  readonly showSidebarToggle: boolean;
  readonly sidebarCollapsed: boolean;
  readonly onToggleSidebar: () => void;
  readonly onBack?: () => void;
  /** Solo cuando la pantalla no trae su propio título principal. */
  readonly isPageHeading?: boolean;
}

/**
 * Cabecera de los paneles de trabajo, alineada con `AppHeader` (`P01`) y `BuyerHeader`:
 * - Móvil (`< 768px`): igual a `BuyerHeader`, logo centrado y botones de tema y accesibilidad.
 * - Escritorio (`>= 768px`): superficie `SurfaceCard variant="dock"` (64px) con toggle sidebar,
 *   `<h1>`, contexto de empresa y controles de tema/accesibilidad.
 */
export function WorkspaceTopbar({
  title,
  subtitle,
  idPrefix,
  menuName,
  showSidebarToggle,
  sidebarCollapsed,
  onToggleSidebar,
  onBack,
  isPageHeading = false,
}: WorkspaceTopbarProps): React.JSX.Element {
  const { colors, typography, components, isDark, toggleTheme } = useTheme();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const [a11yOpen, setA11yOpen] = useState(false);

  const themeToggleLabel = isDark
    ? 'Cambiar a modo claro'
    : 'Cambiar a modo oscuro';

  const controls = (
    <View
      style={[
        styles.controlsRow,
        responsive.isCompact ? styles.controlsRowCompact : null,
      ]}
    >
      <Button
        variant="icon"
        testID={`${idPrefix}-topbar-theme-toggle`}
        accessibilityLabel={themeToggleLabel}
        onPress={toggleTheme}
        leadingIcon={
          <Icon
            name={isDark ? 'moon' : 'sun'}
            size={19}
            color={colors.textPrimary}
          />
        }
        style={styles.iconBtn}
      />
      <Button
        variant="icon"
        testID={`${idPrefix}-topbar-a11y-trigger`}
        accessibilityLabel="Opciones de accesibilidad"
        onPress={() => setA11yOpen(true)}
        leadingIcon={
          <Icon name="accessibility" size={20} color={colors.accentIcon} />
        }
        style={styles.iconBtn}
      />
    </View>
  );

  return (
    <>
      {responsive.isMobileLayout ? (
        <View
          testID={`${idPrefix}-topbar`}
          role={Platform.OS === 'web' ? 'banner' : undefined}
          style={[
            styles.mobileOuter,
            {
              paddingTop: Math.max(8, insets.top + 6),
              paddingHorizontal: responsive.horizontalPadding,
            },
          ]}
        >
          <View style={styles.mobileSide}>
            {onBack ? (
              <Button variant="icon" testID={`${idPrefix}-topbar-back`} accessibilityLabel="Volver" onPress={onBack} leadingIcon={<Icon name="arrow-left" size={20} color={colors.textPrimary} />} style={styles.iconBtn} />
            ) : null}
          </View>
          <View style={styles.mobileCenter}>
            <ZenvuLogo variant="stacked" compact={responsive.isCompact} showTagline />
          </View>

          {controls}
        </View>
      ) : (
        <View
          testID={`${idPrefix}-topbar`}
          role={Platform.OS === 'web' ? 'banner' : undefined}
          style={[
            styles.desktopOuter,
            WEB_STICKY_STYLE,
            {
              paddingTop: insets.top,
              borderBottomColor: colors.borderSubtle,
              borderBottomWidth: components.borderWidth,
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
            <View style={styles.desktopInner}>
              {showSidebarToggle ? (
                <Button
                  testID={`${idPrefix}-sidebar-toggle`}
                  variant="secondary"
                  accessibilityLabel={
                    sidebarCollapsed
                      ? `Expandir menú de ${menuName}`
                      : `Contraer menú de ${menuName}`
                  }
                  label={sidebarCollapsed ? 'Expandir' : 'Contraer'}
                  onPress={onToggleSidebar}
                />
              ) : null}

              {onBack ? (
                <Button variant="icon" testID={`${idPrefix}-topbar-back`} accessibilityLabel="Volver" onPress={onBack} leadingIcon={<Icon name="arrow-left" size={20} color={colors.textPrimary} />} style={styles.iconBtn} />
              ) : null}

              <View style={styles.titleBlock}>
                {/* Si la pantalla trae su propio h1, aquí el título es solo contexto */}
                <Text
                  role={Platform.OS === 'web' && isPageHeading ? 'heading' : undefined}
                  aria-level={Platform.OS === 'web' && isPageHeading ? 1 : undefined}
                  accessibilityRole={isPageHeading ? 'header' : undefined}
                  style={[
                    typography.bodyDense,
                    { color: colors.textPrimary, fontWeight: '700' },
                  ]}
                >
                  {title}
                </Text>
                <Text
                  style={[typography.micro, { color: colors.textSecondary }]}
                >
                  {subtitle}
                </Text>
              </View>

              {controls}
            </View>
          </SurfaceCard>
        </View>
      )}

      <AccessibilityPopover
        visible={a11yOpen}
        onClose={() => setA11yOpen(false)}
        testID={`${idPrefix}-topbar-a11y-popover`}
      />
    </>
  );
}

const styles = StyleSheet.create({
  mobileOuter: {
    width: '100%',
    minHeight: 60,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  mobileSide: { width: TOUCH_TARGETS.min, flexShrink: 0 },
  mobileCenter: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center' },
  desktopOuter: { width: '100%', zIndex: 40 },
  desktopSurface: { width: '100%' },
  desktopSurfaceContent: { width: '100%', alignItems: 'center' },
  desktopInner: {
    width: '100%',
    maxWidth: 1280,
    height: 64,
    alignSelf: 'center',
    paddingHorizontal: SPACING[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titleBlock: { flex: 1, minWidth: 0, gap: 2 },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  controlsRowCompact: { gap: 6 },
  iconBtn: {
    width: TOUCH_TARGETS.min,
    height: TOUCH_TARGETS.min,
    minHeight: TOUCH_TARGETS.min,
  },
});
