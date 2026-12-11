import { useCallback, useEffect, useRef, useState } from 'react';
import { IS_TEST_ENV, MOTION_EFFECT } from '../theme/motion';
import { useTheme } from '../theme/ThemeContext';

export interface ExitList {
  readonly isExiting: (id: string) => boolean;
  /**
   * Marca `id` como "saliendo" y ejecuta `commit` (la lógica real de borrado) al terminar la salida.
   * Con `reduceMotion` o en pruebas ejecuta `commit` de inmediato, sin timers.
   */
  readonly exit: (id: string, commit: () => void) => void;
}

/** Estado local de "saliendo" para animar la salida de filas sin cambiar la lógica externa. */
export function useExitList(): ExitList {
  const { reduceMotion } = useTheme();
  const [exiting, setExiting] = useState<readonly string[]>([]);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const exit = useCallback(
    (id: string, commit: () => void): void => {
      if (reduceMotion || IS_TEST_ENV) {
        commit();
        return;
      }
      setExiting((current) => (current.includes(id) ? current : [...current, id]));
      const timer = setTimeout(() => {
        timersRef.current.delete(timer);
        commit();
        setExiting((current) => current.filter((item) => item !== id));
      }, MOTION_EFFECT.remove);
      timersRef.current.add(timer);
    },
    [reduceMotion],
  );

  const isExiting = useCallback((id: string): boolean => exiting.includes(id), [exiting]);

  return { isExiting, exit };
}
