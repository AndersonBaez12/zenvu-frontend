import React, { useEffect, useRef } from 'react';
import type { DimensionValue, StyleProp, ViewStyle } from 'react-native';
import { Animated, StyleSheet, View } from 'react-native';
import { MOTION_EASING, NATIVE_DRIVER } from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { SurfaceCard } from './SurfaceCard';

export interface SkeletonProps {
  readonly width?: DimensionValue;
  readonly height: number;
  readonly borderRadius?: number;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

/** Placeholder estructural sin saltos CLS. Estático cuando `reduceMotion === true`. */
export function Skeleton({
  width = '100%',
  height,
  borderRadius = RADII.md,
  style,
  testID,
}: SkeletonProps): React.JSX.Element {
  const { colors, reduceMotion } = useTheme();
  const opacity = useRef(new Animated.Value(reduceMotion ? 0.65 : 0.5)).current;

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(0.65);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 600,
          easing: MOTION_EASING.easeInOutSine,
          useNativeDriver: NATIVE_DRIVER,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 600,
          easing: MOTION_EASING.easeInOutSine,
          useNativeDriver: NATIVE_DRIVER,
        }),
      ]),
    );
    loop.start();

    return () => {
      loop.stop();
    };
  }, [opacity, reduceMotion]);

  return (
    <Animated.View
      testID={testID ?? 'zenvu-skeleton'}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.bgSubtle,
          opacity,
        },
        style,
      ]}
    />
  );
}

export interface ProductCardSkeletonProps {
  readonly aspectRatio?: '4/3' | '16/10';
  readonly testID?: string;
}

/** Skeleton de ProductCard con idéntico radio (20px) y proporción para garantizar CLS = 0 */
export function ProductCardSkeleton({
  aspectRatio = '4/3',
  testID = 'product-card-skeleton',
}: ProductCardSkeletonProps): React.JSX.Element {
  const ratio = aspectRatio === '16/10' ? 16 / 10 : 4 / 3;

  return (
    <SurfaceCard
      testID={testID}
      borderRadius={RADII.card}
      elevation="none"
      style={styles.skeletonCard}
    >
      <View style={{ width: '100%', aspectRatio: ratio, padding: 12 }}>
        <Skeleton height={110} borderRadius={RADII.md} style={styles.flexFill} />
      </View>
      <View style={styles.skeletonCardBody}>
        <Skeleton width="84%" height={16} borderRadius={6} />
        <Skeleton width="52%" height={12} borderRadius={6} />
        <Skeleton width="44%" height={12} borderRadius={6} />
        <Skeleton width="64%" height={18} borderRadius={6} />
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  flexFill: {
    flex: 1,
    height: '100%',
  },
  skeletonCard: {
    width: '100%',
  },
  skeletonCardBody: {
    paddingHorizontal: SPACING[3],
    paddingBottom: SPACING[3],
    gap: 8,
  },
});
