import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import { formatBogotaTime } from '../../../utils/formatters';
import { encodeQr } from '../../../utils/qrCode';

const SIZE = 184;
const QUIET = 4;

/** Código QR para seguir la verificación en el celular. Siempre negro sobre blanco para que se pueda leer. */
export function QrLink({ url, expiresAtIso }: { readonly url: string; readonly expiresAtIso: string }): React.JSX.Element {
  const { colors, typography } = useTheme();
  const matrix = useMemo(() => encodeQr(url), [url]);
  const path = useMemo(() => {
    if (!matrix) return '';
    let d = '';
    matrix.forEach((row, y) => row.forEach((dark, x) => { if (dark) d += `M${x + QUIET} ${y + QUIET}h1v1h-1z`; }));
    return d;
  }, [matrix]);
  const span = (matrix?.length ?? 21) + QUIET * 2;

  return (
    <View style={styles.wrap}>
      {matrix ? (
        <View accessibilityRole="image" accessibilityLabel="Código QR con el enlace de verificación" style={styles.code}>
          <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${span} ${span}`}>
            <Path d={path} fill="#000000" />
          </Svg>
        </View>
      ) : null}
      <Text style={[typography.bodyDense, styles.center, { color: colors.textSecondary }]}>
        El enlace vence a las {formatBogotaTime(expiresAtIso)}. Cuando termines, el resultado aparece aquí.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 12 },
  code: { backgroundColor: '#FFFFFF', borderRadius: RADII.md, padding: 4 },
  center: { textAlign: 'center' },
});
