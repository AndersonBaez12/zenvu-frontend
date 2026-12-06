import React, { useEffect, useState } from 'react';
import type { ImageProps, StyleProp, ViewStyle } from 'react-native';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import { ProductArtwork } from '../../assets/products/ProductArtwork';
import { useTheme } from '../../theme/ThemeContext';
import type {
  ImageFitMode,
  MediaAspectRatio,
  MediaAssetSource,
  ProductArtworkId,
} from '../../types/domain';
import { Icon } from '../icons/Icons';

export interface SafeImageProps {
  readonly source: MediaAssetSource;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly aspectRatio: MediaAspectRatio;
  readonly fitMode: ImageFitMode;
  readonly priority?: 'high' | 'normal';
  readonly borderRadius?: number;
  readonly padding?: number;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

interface WebImageHints {
  readonly loading?: 'eager' | 'lazy';
  readonly fetchPriority?: 'high' | 'auto';
}

function getNumericAspectRatio(ratio: MediaAspectRatio): number {
  switch (ratio) {
    case '16/10':
      return 16 / 10;
    case '1/1':
      return 1;
    case '4/3':
    default:
      return 4 / 3;
  }
}

function isArtworkSource(
  source: MediaAssetSource,
): source is { readonly artwork: ProductArtworkId } {
  return (
    typeof source === 'object' &&
    source !== null &&
    'artwork' in source &&
    typeof source.artwork === 'string'
  );
}

/**
 * Componente obligatorio para toda imagen en ZENVU.
 * Exige dimensiones explícitas, aspectRatio fijo en el contenedor (CLS = 0), alt accesible,
 * prioridad de carga web y fallback seguro ante error.
 */
export function SafeImage({
  source,
  alt,
  width: _width,
  height: _height,
  aspectRatio,
  fitMode,
  priority = 'normal',
  borderRadius = 0,
  padding = 0,
  style,
  testID,
}: SafeImageProps): React.JSX.Element {
  const { colors, isDark, typography } = useTheme();
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    setHasError(false);
  }, [source]);

  const numericRatio = getNumericAspectRatio(aspectRatio);

  if (isArtworkSource(source)) {
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={alt}
        testID={testID}
        style={[
          styles.container,
          {
            aspectRatio: numericRatio,
            borderRadius,
            padding: fitMode === 'contain' ? padding : 0,
          },
          style,
        ]}
      >
        <ProductArtwork
          artwork={source.artwork}
          isDark={isDark}
          fitMode={fitMode}
        />
      </View>
    );
  }

  if (hasError) {
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={alt}
        testID={testID ? `${testID}-fallback` : 'safe-image-fallback'}
        style={[
          styles.container,
          styles.fallback,
          {
            aspectRatio: numericRatio,
            borderRadius,
            backgroundColor: colors.bgSubtle,
            borderColor: colors.borderSubtle,
          },
          style,
        ]}
      >
        <Icon name="package" size={28} color={colors.textSecondary} />
        <Text
          numberOfLines={2}
          style={[
            typography.micro,
            styles.fallbackText,
            { color: colors.textSecondary },
          ]}
        >
          Imagen no disponible
        </Text>
      </View>
    );
  }

  const webHints: Partial<ImageProps> =
    Platform.OS === 'web'
      ? ({
          loading: priority === 'high' ? 'eager' : 'lazy',
          fetchPriority: priority === 'high' ? 'high' : 'auto',
        } as WebImageHints as Partial<ImageProps>)
      : {};

  return (
    <View
      style={[
        styles.container,
        {
          aspectRatio: numericRatio,
          borderRadius,
          backgroundColor:
            fitMode === 'cover' ? colors.bgSubtle : 'transparent',
          padding: fitMode === 'contain' ? padding : 0,
        },
        style,
      ]}
    >
      <Image
        testID={testID}
        source={source}
        alt={alt}
        accessibilityLabel={alt}
        accessible
        resizeMode={fitMode}
        onError={() => setHasError(true)}
        style={styles.image}
        {...webHints}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    borderWidth: 1,
    padding: 12,
    gap: 6,
  },
  fallbackText: {
    textAlign: 'center',
  },
});
