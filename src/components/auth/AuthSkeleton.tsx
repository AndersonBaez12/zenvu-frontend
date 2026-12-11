import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { RADII, SPACING } from '../../theme/tokens';
import { Skeleton } from '../ui/Skeleton';
import { SurfaceCard } from '../ui/SurfaceCard';

export type AuthSkeletonVariant =
  | 'landing'
  | 'login'
  | 'register'
  | 'recovery'
  | 'reset';

export type AuthSkeletonLayoutMode = 'editorial-cover' | 'anchored-sheet';

export interface AuthSkeletonProps {
  readonly variant?: AuthSkeletonVariant;
  readonly mobileLayout?: AuthSkeletonLayoutMode;
  readonly testID?: string;
}

/**
 * Skeleton estructural `CLS = 0` adaptado a las nuevas geometrías Auth:
 * - Móvil: barras con la silueta del mostrador (la vitrina la dibuja `AuthMobileLayout`).
 * - Desktop (`>= 768px`): tarjeta `SurfaceCard` alineada al split derecho.
 */
export function AuthSkeleton({
  variant = 'login',
  testID = 'auth-skeleton',
}: AuthSkeletonProps): React.JSX.Element {
  const responsive = useResponsive();
  const isMobile = responsive.isMobileLayout;
  const cardPadding = responsive.isCompact ? 16 : responsive.width >= 1024 ? 26 : 20;

  const fieldsBody = (
    <>
      {variant === 'register' ? (
        <View style={styles.stepperRow}>
          <Skeleton width={68} height={22} borderRadius={RADII.pill} />
          <Skeleton width={82} height={22} borderRadius={RADII.pill} />
          <Skeleton width={64} height={22} borderRadius={RADII.pill} />
        </View>
      ) : null}

      {!isMobile || variant === 'landing' || variant === 'recovery' ? (
        <View style={styles.headingBlock}>
          <Skeleton width="66%" height={variant === 'landing' ? 32 : 28} borderRadius={8} />
          <Skeleton width="88%" height={16} borderRadius={6} />
        </View>
      ) : null}

      {variant === 'landing' ? (
        <View style={styles.sectionGap}>
          <Skeleton width="100%" height={54} borderRadius={RADII.pill} />
          <Skeleton width="100%" height={52} borderRadius={RADII.pill} />
          <View style={styles.auxRow}>
            <Skeleton width={116} height={20} borderRadius={6} />
            <Skeleton width={116} height={20} borderRadius={6} />
          </View>
        </View>
      ) : null}

      {variant === 'login' ? (
        <View style={styles.sectionGap}>
          <View style={styles.fieldGroup}>
            <Skeleton width={76} height={14} borderRadius={6} />
            <Skeleton width="100%" height={52} borderRadius={RADII.category} />
          </View>
          <View style={styles.fieldGroup}>
            <Skeleton width={96} height={14} borderRadius={6} />
            <Skeleton width="100%" height={52} borderRadius={RADII.category} />
          </View>
          <View style={styles.auxRow}>
            <Skeleton width={108} height={22} borderRadius={6} />
            <Skeleton width={132} height={22} borderRadius={6} />
          </View>
          <Skeleton width="100%" height={54} borderRadius={RADII.pill} />
          <View style={styles.socialRow}>
            <Skeleton width="30%" height={48} borderRadius={RADII.pill} style={styles.flexOne} />
            <Skeleton width="30%" height={48} borderRadius={RADII.pill} style={styles.flexOne} />
            <Skeleton width="30%" height={48} borderRadius={RADII.pill} style={styles.flexOne} />
          </View>
        </View>
      ) : null}

      {variant === 'register' ? (
        <View style={styles.sectionGap}>
          <Skeleton width="100%" height={52} borderRadius={RADII.pill} />
          <View style={styles.fieldGroup}>
            <Skeleton width={116} height={14} borderRadius={6} />
            <Skeleton width="100%" height={52} borderRadius={RADII.category} />
          </View>
          <View style={styles.fieldGroup}>
            <Skeleton width={80} height={14} borderRadius={6} />
            <Skeleton width="100%" height={52} borderRadius={RADII.category} />
          </View>
          <View style={styles.fieldGroup}>
            <Skeleton width={96} height={14} borderRadius={6} />
            <Skeleton width="100%" height={52} borderRadius={RADII.category} />
            <Skeleton width="100%" height={6} borderRadius={RADII.pill} />
          </View>
          <Skeleton width="100%" height={54} borderRadius={RADII.pill} />
        </View>
      ) : null}

      {variant === 'recovery' ? (
        <View style={styles.sectionGap}>
          <View style={styles.fieldGroup}>
            <Skeleton width={76} height={14} borderRadius={6} />
            <Skeleton width="100%" height={52} borderRadius={RADII.category} />
          </View>
          <Skeleton width="92%" height={14} borderRadius={6} />
          <Skeleton width="78%" height={14} borderRadius={6} />
          <Skeleton width="100%" height={54} borderRadius={RADII.pill} />
          <Skeleton width="58%" height={24} borderRadius={RADII.pill} style={styles.centered} />
        </View>
      ) : null}

      {variant === 'reset' ? (
        <View style={styles.sectionGap}>
          {isMobile ? (
            <View testID={`${testID}-otp-grid-3x2`} style={styles.otpGrid}>
              <View style={styles.otpRow}>
                {[0, 1, 2].map((cell) => (
                  <Skeleton
                    key={cell}
                    width={42}
                    height={50}
                    borderRadius={RADII.lg}
                    style={styles.flexOne}
                  />
                ))}
              </View>
              <View style={styles.otpRow}>
                {[3, 4, 5].map((cell) => (
                  <Skeleton
                    key={cell}
                    width={42}
                    height={50}
                    borderRadius={RADII.lg}
                    style={styles.flexOne}
                  />
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.otpRow}>
              {[0, 1, 2, 3, 4, 5].map((cell) => (
                <Skeleton
                  key={cell}
                  width={42}
                  height={52}
                  borderRadius={RADII.lg}
                  style={styles.flexOne}
                />
              ))}
            </View>
          )}
          <View style={styles.fieldGroup}>
            <Skeleton width={124} height={14} borderRadius={6} />
            <Skeleton width="100%" height={52} borderRadius={RADII.category} />
            <Skeleton width="100%" height={6} borderRadius={RADII.pill} />
          </View>
          <View style={styles.fieldGroup}>
            <Skeleton width={144} height={14} borderRadius={6} />
            <Skeleton width="100%" height={52} borderRadius={RADII.category} />
          </View>
          <Skeleton width="100%" height={54} borderRadius={RADII.pill} />
        </View>
      ) : null}
    </>
  );

  if (isMobile) {
    return (
      <View testID={testID} style={styles.mobileContainer}>
        {fieldsBody}
      </View>
    );
  }

  return (
    <SurfaceCard
      testID={testID}
      variant="surface"
      borderRadius={RADII.sheet + 4}
      elevation="card"
      contentStyle={{ padding: cardPadding, gap: SPACING[3] }}
    >
      {fieldsBody}
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  mobileContainer: {
    width: '100%',
    gap: SPACING[4],
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING[2],
  },
  headingBlock: {
    gap: SPACING[2],
  },
  sectionGap: {
    gap: SPACING[3],
  },
  fieldGroup: {
    gap: 6,
  },
  auxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING[2],
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
  },
  otpGrid: {
    width: '100%',
    gap: 8,
  },
  otpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  flexOne: {
    flex: 1,
  },
  centered: {
    alignSelf: 'center',
  },
});
