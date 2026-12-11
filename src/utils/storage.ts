import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import {
  DEFAULT_ACCESSIBILITY_SETTINGS,
  FONT_SCALE_OPTIONS,
  type AccessibilitySettings,
  type FontScaleMultiplier,
  type ThemeMode,
} from '../types/ui';

export const STORAGE_KEYS = {
  themeMode: 'zenvu.ui.themeMode',
  accessibility: 'zenvu.ui.accessibility',
} as const;

export type AllowedStorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export const ALLOWED_STORAGE_KEYS: readonly AllowedStorageKey[] = [
  STORAGE_KEYS.themeMode,
  STORAGE_KEYS.accessibility,
] as const;

const ALLOWED_KEYS_SET: ReadonlySet<string> = new Set(ALLOWED_STORAGE_KEYS);

const fallbackMemoryStorage = new Map<AllowedStorageKey, string>();

export function isAllowedStorageKey(key: string): key is AllowedStorageKey {
  return ALLOWED_KEYS_SET.has(key);
}

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function isFontScaleMultiplier(
  value: unknown,
): value is FontScaleMultiplier {
  return (
    typeof value === 'number' &&
    FONT_SCALE_OPTIONS.includes(value as FontScaleMultiplier)
  );
}

interface StoredAccessibilityPayload {
  readonly version: 1;
  readonly highContrast: boolean;
  readonly fontScaleMultiplier: FontScaleMultiplier;
  readonly reducedTransparency: boolean;
  readonly reducedMotion: boolean;
  readonly readingMode: boolean;
  readonly boldText: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseStoredAccessibility(
  raw: string | null,
): AccessibilitySettings | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1) {
      return null;
    }

    const {
      highContrast,
      fontScaleMultiplier,
      reducedTransparency,
      reducedMotion,
      readingMode = false,
      boldText = false,
    } = parsed;

    if (
      typeof highContrast !== 'boolean' ||
      !isFontScaleMultiplier(fontScaleMultiplier) ||
      typeof reducedTransparency !== 'boolean' ||
      typeof reducedMotion !== 'boolean' ||
      typeof readingMode !== 'boolean' ||
      typeof boldText !== 'boolean'
    ) {
      return null;
    }

    return {
      highContrast,
      fontScaleMultiplier,
      reducedTransparency,
      reducedMotion,
      readingMode,
      boldText,
    };
  } catch {
    return null;
  }
}

function getSafeBrowserLocalStorage(): Storage | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Lee un valor únicamente si la clave pertenece a la allowlist cerrada de preferencias UI.
 * Rechaza cualquier clave fuera de la allowlist (cumplimiento OWASP ASVS y Ley 1581).
 */
export async function readAllowedStorageItem(
  key: string,
): Promise<string | null> {
  if (!isAllowedStorageKey(key)) {
    return null;
  }

  const webStorage = getSafeBrowserLocalStorage();
  if (webStorage) {
    try {
      const value = webStorage.getItem(key);
      if (value !== null) {
        fallbackMemoryStorage.set(key, value);
      }
      return value;
    } catch {
      return fallbackMemoryStorage.get(key) ?? null;
    }
  }

  try {
    const value = await AsyncStorage.getItem(key);
    if (value !== null) {
      fallbackMemoryStorage.set(key, value);
    }
    return value;
  } catch {
    return fallbackMemoryStorage.get(key) ?? null;
  }
}

/**
 * Persiste un valor únicamente si la clave pertenece a la allowlist cerrada.
 * Retorna `false` si la clave está prohibida o si el backend de almacenamiento falla.
 */
export async function writeAllowedStorageItem(
  key: string,
  value: string,
): Promise<boolean> {
  if (!isAllowedStorageKey(key)) {
    return false;
  }

  const webStorage = getSafeBrowserLocalStorage();
  if (webStorage) {
    try {
      webStorage.setItem(key, value);
      fallbackMemoryStorage.set(key, value);
      return true;
    } catch {
      fallbackMemoryStorage.set(key, value);
      return false;
    }
  }

  try {
    await AsyncStorage.setItem(key, value);
    fallbackMemoryStorage.set(key, value);
    return true;
  } catch {
    fallbackMemoryStorage.set(key, value);
    return false;
  }
}

export async function removeAllowedStorageItem(key: string): Promise<boolean> {
  if (!isAllowedStorageKey(key)) {
    return false;
  }

  fallbackMemoryStorage.delete(key);

  const webStorage = getSafeBrowserLocalStorage();
  if (webStorage) {
    try {
      webStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export async function loadThemeMode(): Promise<ThemeMode | null> {
  const raw = await readAllowedStorageItem(STORAGE_KEYS.themeMode);
  return isThemeMode(raw) ? raw : null;
}

export async function saveThemeMode(mode: ThemeMode): Promise<boolean> {
  if (!isThemeMode(mode)) {
    return false;
  }
  return writeAllowedStorageItem(STORAGE_KEYS.themeMode, mode);
}

/** Devuelve `null` si no hay ajustes persistidos o son inválidos (evita pisar overrides iniciales) */
export async function loadStoredAccessibilitySettings(): Promise<AccessibilitySettings | null> {
  const raw = await readAllowedStorageItem(STORAGE_KEYS.accessibility);
  return parseStoredAccessibility(raw);
}

export async function loadAccessibilitySettings(): Promise<AccessibilitySettings> {
  return (
    (await loadStoredAccessibilitySettings()) ?? DEFAULT_ACCESSIBILITY_SETTINGS
  );
}

export async function saveAccessibilitySettings(
  settings: AccessibilitySettings,
): Promise<boolean> {
  const payload: StoredAccessibilityPayload = {
    version: 1,
    highContrast: settings.highContrast,
    fontScaleMultiplier: settings.fontScaleMultiplier,
    reducedTransparency: settings.reducedTransparency,
    reducedMotion: settings.reducedMotion,
    readingMode: settings.readingMode,
    boldText: settings.boldText,
  };
  return writeAllowedStorageItem(
    STORAGE_KEYS.accessibility,
    JSON.stringify(payload),
  );
}

export async function clearAllowedPreferences(): Promise<void> {
  await Promise.all([
    removeAllowedStorageItem(STORAGE_KEYS.themeMode),
    removeAllowedStorageItem(STORAGE_KEYS.accessibility),
  ]);
}
