import React from 'react';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';

const STROKE =
  'M.5 8.2C14 5.4 31 3.6 52 3.1c17-.4 33 .1 47.2 1.6.9.1.8 1.5-.2 1.5-15-.6-31-.5-47 .3C33 7.4 16 8.8 1.4 10.4.1 10.5-.5 8.4.5 8.2Z';

export interface AuthGreetingProps {
  /** Primera línea del saludo */
  readonly line: string;
  /** Arranque de la segunda línea, antes de la palabra subrayada */
  readonly lead?: string;
  /** Palabra subrayada a mano; cierra el saludo con punto */
  readonly accent: string;
  readonly subtitle?: string;
  /** `welcome`: saludo mayor de la bienvenida */
  readonly size?: 'welcome' | 'default';
  readonly testID?: string;
}

/** Saludo móvil de Auth: titular en dos líneas con trazo a mano y una frase debajo. */
export function AuthGreeting({
  line,
  lead = '',
  accent,
  subtitle,
  size = 'default',
  testID,
}: AuthGreetingProps): React.JSX.Element {
  const { colors, typography, accessibility } = useTheme();
  const { width, height } = useWindowDimensions();
  const base = height < 700 || width < 360 ? 32 : size === 'welcome' ? 48 : 40;
  // Tope según el ancho para no partir "cualquiera" con texto ampliado
  const fontSize = Math.min(base * accessibility.fontScaleMultiplier, (width - 40) / 6.2);
  const textStyle = [
    typography.pageTitle,
    styles.title,
    {
      color: colors.textPrimary,
      fontSize,
      lineHeight: Math.round(fontSize * 1.15),
      letterSpacing: -fontSize * 0.035,
    },
  ];

  return (
    <View style={styles.root}>
      <View
        testID={testID}
        accessible
        role={Platform.OS === 'web' ? 'heading' : undefined}
        aria-level={Platform.OS === 'web' ? 1 : undefined}
        accessibilityRole="header"
        accessibilityLabel={`${line} ${lead}${accent}.`}
      >
        <Text style={textStyle}>{line}</Text>
        <View style={styles.lastLine}>
          {lead ? <Text style={textStyle}>{lead}</Text> : null}
          <View>
            <Text style={textStyle}>{`${accent}.`}</Text>
            <View style={styles.stroke} pointerEvents="none">
              <Svg width="100%" height="100%" viewBox="0 0 100 11" preserveAspectRatio="none">
                <Path d={STROKE} fill={colors.accentBg} />
              </Svg>
            </View>
          </View>
        </View>
      </View>
      {subtitle ? (
        <Text
          style={[
            typography.body,
            styles.subtitle,
            {
              color: colors.textSecondary,
              fontSize: 16 * accessibility.fontScaleMultiplier,
              lineHeight: 24 * accessibility.fontScaleMultiplier,
            },
          ]}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%' },
  title: { fontWeight: '600' },
  lastLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end' },
  stroke: { position: 'absolute', left: -3, right: -3, bottom: -6, height: 11 },
  subtitle: { marginTop: 18 },
});
