import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import type { PreviewScreenId } from '../types/navigation';

/** El botón "atrás" del navegador vuelve a la pantalla anterior. Solo web; no cambia la dirección. */
export function useScreenHistory(screen: PreviewScreenId, onBack: (screen: PreviewScreenId) => void): void {
  const started = useRef(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.history?.pushState) return;
    if ((window.history.state as { screen?: string } | null)?.screen === screen) return;
    window.history[started.current ? 'pushState' : 'replaceState']({ screen }, '');
    started.current = true;
  }, [screen]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.addEventListener) return;
    const restore = (event: PopStateEvent): void => {
      const previous = (event.state as { screen?: PreviewScreenId } | null)?.screen;
      if (previous) onBack(previous);
    };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [onBack]);
}
