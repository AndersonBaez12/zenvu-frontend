import type { ViewStyle } from 'react-native';
import { Platform } from 'react-native';
import { BORDER_WIDTH } from './tokens';

let listenersBound = false;
let keyboardModalityActive = false;

function ensureWebFocusModalityTracking(): void {
  if (
    Platform.OS !== 'web' ||
    listenersBound ||
    typeof window === 'undefined' ||
    typeof document === 'undefined'
  ) {
    return;
  }

  listenersBound = true;

  const markKeyboard = (event: KeyboardEvent): void => {
    if (
      event.key === 'Tab' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight' ||
      event.key === 'Enter' ||
      event.key === ' ' ||
      event.key === 'Escape'
    ) {
      keyboardModalityActive = true;
    }
  };

  const markPointer = (): void => {
    keyboardModalityActive = false;
  };

  window.addEventListener('keydown', markKeyboard, true);
  window.addEventListener('pointerdown', markPointer, true);
  window.addEventListener('mousedown', markPointer, true);
  window.addEventListener('touchstart', markPointer, {
    capture: true,
    passive: true,
  });

  if (!document.getElementById('zenvu-focus-visible-style')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'zenvu-focus-visible-style';
    styleEl.textContent =
      '[role="button"]:focus:not(:focus-visible),[role="radio"]:focus:not(:focus-visible),[role="link"]:focus:not(:focus-visible),[role="switch"]:focus:not(:focus-visible),button:focus:not(:focus-visible),a:focus:not(:focus-visible){outline:none!important;}';
    document.head.appendChild(styleEl);
  }
}

/**
 * Anillo de foco visible WCAG 2.2 (2.4.7 / 2.4.11 / 2.4.13) reutilizable para
 * todos los elementos interactivos en web (`react-native-web`).
 * Se muestra únicamente en navegación por teclado (`:focus-visible`), evitando
 * aros fijos tras clics de ratón o toques táctiles.
 */
export function getWebFocusRingStyle(
  isFocused: boolean,
  focusRingColor: string,
  options?: { readonly disabled?: boolean; readonly offset?: number },
): ViewStyle {
  if (Platform.OS !== 'web') {
    return {};
  }

  ensureWebFocusModalityTracking();

  const base: ViewStyle = {
    cursor: options?.disabled ? 'auto' : 'pointer',
    outlineWidth: 0,
  };

  const isProgrammaticFocusVisible =
    typeof document !== 'undefined' &&
    typeof document.activeElement?.matches === 'function' &&
    document.activeElement.matches(':focus-visible');

  if (!isFocused || (!keyboardModalityActive && !isProgrammaticFocusVisible)) {
    return base;
  }

  return {
    ...base,
    outlineWidth: BORDER_WIDTH.focus,
    outlineStyle: 'solid',
    outlineColor: focusRingColor,
    outlineOffset: options?.offset ?? 2,
  };
}
