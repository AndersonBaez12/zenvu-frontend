import { useCallback, useState } from 'react';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web' && typeof window !== 'undefined';

function readParam(key: string): string | null {
  return isWeb ? new URLSearchParams(window.location.search).get(key) : null;
}

function writeParam(key: string, value: string | null): void {
  if (!isWeb) return;
  const params = new URLSearchParams(window.location.search);
  if (value === null) params.delete(key);
  else params.set(key, value);
  const query = params.toString();
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
}

/**
 * Estado sincronizado con la URL en la web (filtros y página se pueden compartir
 * y sobreviven a recargar). Solo acepta valores de la lista permitida.
 */
export function useUrlState<T extends string>(key: string, fallback: T, allowed: readonly T[]): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(() => {
    const raw = readParam(key);
    return raw !== null && (allowed as readonly string[]).includes(raw) ? (raw as T) : fallback;
  });
  const update = useCallback((next: T) => {
    setValue(next);
    writeParam(key, next === fallback ? null : next);
  }, [key, fallback]);
  return [value, update];
}

/** Número entero positivo en la URL, como la página actual de una tabla. */
export function useUrlNumber(key: string, fallback: number): [number, (next: number) => void] {
  const [value, setValue] = useState<number>(() => {
    const parsed = Number(readParam(key));
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
  });
  const update = useCallback((next: number) => {
    setValue(next);
    writeParam(key, next === fallback ? null : String(next));
  }, [key, fallback]);
  return [value, update];
}
