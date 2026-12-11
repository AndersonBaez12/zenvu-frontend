import type { ReactNode } from 'react';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useColorScheme, useWindowDimensions } from 'react-native';
import {
  useAccessibilityPrefs,
  type SystemAccessibilityPrefs,
} from '../hooks/useAccessibilityPrefs';
import {
  DEFAULT_ACCESSIBILITY_SETTINGS,
  type AccessibilitySettings,
  type FontScaleMultiplier,
  type ResolvedColorScheme,
  type ThemeMode,
  type VisualMode,
} from '../types/ui';
import {
  loadStoredAccessibilitySettings,
  loadThemeMode,
  saveAccessibilitySettings,
  saveThemeMode,
} from '../utils/storage';
import {
  getComponentTokens,
  resolveThemeColors,
  type ComponentTokens,
  type ResolvedSemanticColors,
} from './tokens';
import { createTypographyScale, type TypographyScale } from './typography';

export interface ThemeContextValue {
  readonly themeMode: ThemeMode;
  readonly resolvedScheme: ResolvedColorScheme;
  readonly visualMode: VisualMode;
  readonly isDark: boolean;
  readonly isHighContrast: boolean;
  readonly reduceTransparency: boolean;
  readonly reduceMotion: boolean;
  readonly isTransparencyLockedByHighContrast: boolean;
  readonly systemAccessibility: SystemAccessibilityPrefs;
  readonly accessibility: AccessibilitySettings;
  readonly colors: ResolvedSemanticColors;
  readonly components: ComponentTokens;
  readonly typography: TypographyScale;
  readonly isHydrated: boolean;
  readonly setThemeMode: (mode: ThemeMode) => void;
  readonly toggleTheme: () => void;
  readonly updateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  readonly setFontScaleMultiplier: (multiplier: FontScaleMultiplier) => void;
  readonly resetAccessibility: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  readonly children: ReactNode;
  readonly initialThemeMode?: ThemeMode;
  readonly initialAccessibility?: Partial<AccessibilitySettings>;
  readonly disablePersistence?: boolean;
}

export function resolveVisualMode(
  scheme: ResolvedColorScheme,
  highContrast: boolean,
): VisualMode {
  if (scheme === 'dark') {
    return highContrast ? 'dark+high-contrast' : 'dark';
  }
  return highContrast ? 'light+high-contrast' : 'light';
}

export function ThemeProvider({
  children,
  initialThemeMode = 'system',
  initialAccessibility,
  disablePersistence = false,
}: ThemeProviderProps): React.JSX.Element {
  const systemScheme = useColorScheme();
  const systemA11y = useAccessibilityPrefs();
  const { width } = useWindowDimensions();

  const [themeMode, setThemeModeState] = useState<ThemeMode>(initialThemeMode);
  const [userAccessibility, setUserAccessibility] =
    useState<AccessibilitySettings>(() => ({
      ...DEFAULT_ACCESSIBILITY_SETTINGS,
      ...initialAccessibility,
    }));
  const [isHydrated, setIsHydrated] = useState<boolean>(disablePersistence);

  const userMutatedThemeRef = useRef<boolean>(false);
  const userMutatedA11yRef = useRef<boolean>(false);
  const pendingPersistA11yRef = useRef<boolean>(false);
  const pendingPersistThemeRef = useRef<boolean>(false);

  useEffect(() => {
    if (disablePersistence) {
      return;
    }

    let isMounted = true;
    const hydrate = async (): Promise<void> => {
      try {
        const [storedMode, storedA11y] = await Promise.all([
          loadThemeMode(),
          loadStoredAccessibilitySettings(),
        ]);

        if (!isMounted) {
          return;
        }

        if (storedMode !== null && !userMutatedThemeRef.current) {
          setThemeModeState(storedMode);
        }
        if (storedA11y !== null && !userMutatedA11yRef.current) {
          setUserAccessibility(storedA11y);
        }
      } catch {
        // Fallback silencioso a valores iniciales seguros si falla el storage
      } finally {
        if (isMounted) {
          setIsHydrated(true);
        }
      }
    };

    void hydrate();

    return () => {
      isMounted = false;
    };
  }, [disablePersistence]);

  useEffect(() => {
    if (disablePersistence || !pendingPersistThemeRef.current) {
      return;
    }
    pendingPersistThemeRef.current = false;
    void saveThemeMode(themeMode);
  }, [themeMode, disablePersistence]);

  useEffect(() => {
    if (disablePersistence || !pendingPersistA11yRef.current) {
      return;
    }
    pendingPersistA11yRef.current = false;
    void saveAccessibilitySettings(userAccessibility);
  }, [userAccessibility, disablePersistence]);

  const resolvedScheme: ResolvedColorScheme =
    themeMode === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : themeMode;

  const effectiveHighContrast =
    userAccessibility.highContrast || systemA11y.systemHighContrast;
  const effectiveReducedTransparency =
    userAccessibility.reducedTransparency ||
    systemA11y.systemReducedTransparency ||
    effectiveHighContrast;
  const effectiveReducedMotion =
    userAccessibility.reducedMotion || systemA11y.systemReducedMotion;

  const visualMode = resolveVisualMode(resolvedScheme, effectiveHighContrast);

  const effectiveAccessibility: AccessibilitySettings = useMemo(
    () => ({
      highContrast: effectiveHighContrast,
      fontScaleMultiplier: userAccessibility.fontScaleMultiplier,
      reducedTransparency: effectiveReducedTransparency,
      reducedMotion: effectiveReducedMotion,
      readingMode: userAccessibility.readingMode,
      boldText: userAccessibility.boldText,
    }),
    [
      effectiveHighContrast,
      userAccessibility.fontScaleMultiplier,
      effectiveReducedTransparency,
      effectiveReducedMotion,
      userAccessibility.readingMode,
      userAccessibility.boldText,
    ],
  );

  const setThemeMode = useCallback((nextMode: ThemeMode): void => {
    userMutatedThemeRef.current = true;
    pendingPersistThemeRef.current = true;
    setThemeModeState(nextMode);
  }, []);

  const toggleTheme = useCallback((): void => {
    const nextMode: ThemeMode = resolvedScheme === 'dark' ? 'light' : 'dark';
    setThemeMode(nextMode);
  }, [resolvedScheme, setThemeMode]);

  const updateAccessibility = useCallback(
    (patch: Partial<AccessibilitySettings>): void => {
      userMutatedA11yRef.current = true;
      pendingPersistA11yRef.current = true;
      setUserAccessibility((prev) => ({ ...prev, ...patch }));
    },
    [],
  );

  const setFontScaleMultiplier = useCallback(
    (multiplier: FontScaleMultiplier): void => {
      updateAccessibility({ fontScaleMultiplier: multiplier });
    },
    [updateAccessibility],
  );

  const resetAccessibility = useCallback((): void => {
    userMutatedA11yRef.current = true;
    pendingPersistA11yRef.current = true;
    setUserAccessibility(DEFAULT_ACCESSIBILITY_SETTINGS);
  }, []);

  const colors = useMemo(
    () => resolveThemeColors(visualMode, effectiveReducedTransparency),
    [visualMode, effectiveReducedTransparency],
  );

  const components = useMemo(
    () => getComponentTokens(visualMode, effectiveAccessibility),
    [visualMode, effectiveAccessibility],
  );

  const isCompactViewport = width < 390;
  const isDesktopViewport = width >= 768;

  const typography = useMemo(
    () =>
      createTypographyScale(effectiveAccessibility.fontScaleMultiplier, {
        readingMode: effectiveAccessibility.readingMode,
        boldText: effectiveAccessibility.boldText,
        isCompact: isCompactViewport,
        isDesktop: isDesktopViewport,
      }),
    [
      effectiveAccessibility.fontScaleMultiplier,
      isCompactViewport,
      isDesktopViewport,
      effectiveAccessibility.readingMode,
      effectiveAccessibility.boldText,
    ],
  );

  const value: ThemeContextValue = useMemo(
    () => ({
      themeMode,
      resolvedScheme,
      visualMode,
      isDark: resolvedScheme === 'dark',
      isHighContrast: effectiveHighContrast,
      reduceTransparency: effectiveReducedTransparency,
      reduceMotion: effectiveReducedMotion,
      isTransparencyLockedByHighContrast: effectiveHighContrast,
      systemAccessibility: systemA11y,
      accessibility: effectiveAccessibility,
      colors,
      components,
      typography,
      isHydrated,
      setThemeMode,
      toggleTheme,
      updateAccessibility,
      setFontScaleMultiplier,
      resetAccessibility,
    }),
    [
      themeMode,
      resolvedScheme,
      visualMode,
      effectiveHighContrast,
      effectiveReducedTransparency,
      effectiveReducedMotion,
      systemA11y,
      effectiveAccessibility,
      colors,
      components,
      typography,
      isHydrated,
      setThemeMode,
      toggleTheme,
      updateAccessibility,
      setFontScaleMultiplier,
      resetAccessibility,
    ],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (ctx === null) {
    throw new Error('useTheme debe usarse dentro de un <ThemeProvider>.');
  }
  return ctx;
}
