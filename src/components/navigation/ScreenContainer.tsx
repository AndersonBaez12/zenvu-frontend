import type { ReactNode } from 'react';
import React, { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';

export interface ScreenContainerProps {
  readonly children: ReactNode;
  readonly header?: ReactNode;
  readonly footer?: ReactNode;
  readonly hasBottomDock?: boolean;
  readonly contentStyle?: StyleProp<ViewStyle>;
  readonly backgroundColor?: ViewStyle['backgroundColor'];
  readonly testID?: string;
}

interface WebScrollPaddingStyle extends ViewStyle {
  readonly scrollPaddingBottom?: number;
}

/**
 * Contenedor de pantalla ZENVU: fondo `--bg-canvas`, contenedor max-w responsive,
 * landmark `main`, `scrollPaddingBottom` en web (WCAG 2.4.11) y skip-link accesible.
 */
export function ScreenContainer({
  children,
  header,
  footer,
  hasBottomDock = false,
  contentStyle,
  backgroundColor,
  testID = 'zenvu-screen-container',
}: ScreenContainerProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const [skipFocused, setSkipFocused] = useState<boolean>(false);

  const dockActive = hasBottomDock && responsive.showBottomDock;
  // Cuando hay BottomDock flotante, `main` llega hasta el borde inferior (paddingBottom: 0)
  // para que el ScrollView pase físicamente por detrás del vidrio del dock; cada pantalla
  // reserva `112 + insets.bottom` dentro de `contentContainerStyle` del ScrollView.
  const bottomPadding = dockActive ? 0 : 24 + insets.bottom;
  const webScrollPadding: WebScrollPaddingStyle =
    Platform.OS === 'web'
      ? { scrollPaddingBottom: dockActive ? 116 : 24 }
      : {};

  const handleSkipToMain = (): void => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const mainEl = document.getElementById('main-content');
      if (mainEl instanceof HTMLElement) {
        mainEl.setAttribute('tabindex', '-1');
        mainEl.focus();
      }
    }
  };

  return (
    <View
      testID={testID}
      style={[
        styles.root,
        {
          backgroundColor: backgroundColor ?? colors.bgCanvas,
        },
        webScrollPadding,
      ]}
    >
      {Platform.OS === 'web' ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Saltar al contenido principal"
          onFocus={() => setSkipFocused(true)}
          onBlur={() => setSkipFocused(false)}
          onPress={handleSkipToMain}
          style={[
            styles.skipLink,
            skipFocused ? styles.skipLinkVisible : styles.skipLinkHidden,
            {
              backgroundColor: colors.accentBg,
              borderColor: colors.borderInteractive,
            },
            getWebFocusRingStyle(skipFocused, colors.focusRing),
          ]}
        >
          <Text
            style={[
              typography.bodyDense,
              { color: colors.accentOnBg, fontWeight: '600' },
            ]}
          >
            Saltar al contenido principal
          </Text>
        </Pressable>
      ) : null}

      {header}

      <View
        nativeID="main-content"
        role={Platform.OS === 'web' ? 'main' : undefined}
        style={[
          styles.main,
          {
            maxWidth: responsive.containerMaxWidth,
            paddingHorizontal: responsive.horizontalPadding,
            paddingBottom: bottomPadding,
          },
          webScrollPadding,
          contentStyle,
        ]}
      >
        {children}
      </View>

      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
  },
  main: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    minWidth: 0,
  },
  skipLink: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 10000,
    elevation: 24,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    borderWidth: 2,
  },
  skipLinkHidden: {
    opacity: 0,
    transform: [{ translateY: -80 }],
  },
  skipLinkVisible: {
    opacity: 1,
    transform: [{ translateY: 0 }],
  },
});
