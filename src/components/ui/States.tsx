import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { IconName } from '../icons/Icons';
import { Icon } from '../icons/Icons';
import { Button } from './Button';
import { Reveal } from './Reveal';
import { SurfaceCard } from './SurfaceCard';

export {
  ProductCardSkeleton,
  Skeleton,
  type ProductCardSkeletonProps,
  type SkeletonProps,
} from './Skeleton';

export interface EmptyStateProps {
  readonly title: string;
  readonly description: string;
  readonly icon?: IconName;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
  readonly testID?: string;
}

export function EmptyState({
  title,
  description,
  icon = 'search',
  actionLabel,
  onAction,
  testID = 'empty-state',
}: EmptyStateProps): React.JSX.Element {
  const { colors, typography } = useTheme();

  return (
    <SurfaceCard
      testID={testID}
      borderRadius={RADII.card}
      contentStyle={styles.stateContainer}
    >
      <View
        style={[styles.iconCircle, { backgroundColor: colors.bgAccentSoft }]}
      >
        <Icon name={icon} size={28} color={colors.accentIcon} />
      </View>
      <Text
        role={Platform.OS === 'web' ? 'heading' : undefined}
        aria-level={Platform.OS === 'web' ? 2 : undefined}
        accessibilityRole="header"
        style={[
          typography.sectionTitle,
          styles.stateTitle,
          { color: colors.textPrimary },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          typography.bodyDense,
          styles.stateDescription,
          { color: colors.textSecondary },
        ]}
      >
        {description}
      </Text>
      {actionLabel && onAction ? (
        <View style={styles.stateActions}>
          <Button label={actionLabel} onPress={onAction} variant="primary" />
        </View>
      ) : null}
    </SurfaceCard>
  );
}

export interface ErrorStateProps {
  readonly title: string;
  readonly message: string;
  readonly retryLabel?: string;
  readonly onRetry: () => void;
  readonly secondaryLabel?: string;
  readonly onSecondaryAction?: () => void;
  readonly testID?: string;
}

export function ErrorState({
  title,
  message,
  retryLabel = 'Reintentar',
  onRetry,
  secondaryLabel,
  onSecondaryAction,
  testID = 'error-state',
}: ErrorStateProps): React.JSX.Element {
  const { colors, components, typography } = useTheme();

  return (
    <View
      role={Platform.OS === 'web' ? 'alert' : undefined}
      accessibilityLiveRegion="assertive"
      style={styles.fullWidth}
    >
      <SurfaceCard
        testID={testID}
        borderRadius={RADII.card}
        contentStyle={styles.stateContainer}
      >
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: colors.statusDangerBg,
              borderColor: colors.statusDangerBorder,
              borderWidth: components.statusBorderWidth,
            },
          ]}
        >
          <Icon name="alert" size={28} color={colors.statusDanger} />
        </View>
        <Text
          role={Platform.OS === 'web' ? 'heading' : undefined}
          aria-level={Platform.OS === 'web' ? 2 : undefined}
          accessibilityRole="header"
          style={[
            typography.sectionTitle,
            styles.stateTitle,
            { color: colors.textPrimary },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            typography.bodyDense,
            styles.stateDescription,
            { color: colors.textSecondary },
          ]}
        >
          {message}
        </Text>
        <View style={styles.stateActions}>
          <Button
            label={retryLabel}
            onPress={onRetry}
            variant="primary"
            testID={`${testID}-retry`}
            leadingIcon={
              <Icon name="refresh" size={16} color={colors.accentOnBg} />
            }
          />
          {secondaryLabel && onSecondaryAction ? (
            <Button
              label={secondaryLabel}
              onPress={onSecondaryAction}
              variant="secondary"
            />
          ) : null}
        </View>
      </SurfaceCard>
    </View>
  );
}

export interface OfflineBannerProps {
  readonly message?: string;
  readonly onRetry?: () => void;
  readonly retryLabel?: string;
  readonly testID?: string;
}

export function OfflineBanner({
  message = 'Sin conexión a internet. Mostrando la última versión disponible.',
  onRetry,
  retryLabel = 'Reintentar',
  testID = 'offline-banner',
}: OfflineBannerProps): React.JSX.Element {
  const { colors, components, typography } = useTheme();

  return (
    <Reveal>
    <View
      testID={testID}
      role={Platform.OS === 'web' ? 'status' : undefined}
      accessibilityLiveRegion="polite"
      style={[
        styles.offlineBanner,
        {
          backgroundColor: colors.statusWarningBg,
          borderColor: colors.statusWarningBorder,
          borderWidth: Math.max(1, components.statusBorderWidth),
        },
      ]}
    >
      <View style={styles.offlineLead}>
        <Icon name="wifi-off" size={18} color={colors.statusWarning} />
        <Text
          style={[
            typography.bodyDense,
            styles.offlineText,
            { color: colors.statusWarning },
          ]}
        >
          {message}
        </Text>
      </View>
      {onRetry ? (
        <Button
          variant="secondary"
          label={retryLabel}
          onPress={onRetry}
          testID={`${testID}-retry`}
          style={styles.offlineButton}
        />
      ) : null}
    </View>
    </Reveal>
  );
}

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  stateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING[8],
    paddingHorizontal: SPACING[5],
    gap: SPACING[3],
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateTitle: {
    textAlign: 'center',
  },
  stateDescription: {
    textAlign: 'center',
    maxWidth: 420,
  },
  stateActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING[2],
    marginTop: SPACING[2],
  },
  offlineBanner: {
    borderRadius: RADII.category,
    paddingHorizontal: SPACING[4],
    paddingVertical: SPACING[2.5],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING[3],
  },
  offlineLead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2.5],
    flex: 1,
    minWidth: 180,
  },
  offlineText: {
    flex: 1,
    minWidth: 0,
    fontWeight: '600',
  },
  offlineButton: {
    paddingHorizontal: 14,
  },
});
