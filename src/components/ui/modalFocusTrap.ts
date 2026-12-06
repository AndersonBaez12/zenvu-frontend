import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[role="button"]:not([aria-disabled="true"])',
  '[role="radio"]:not([aria-disabled="true"])',
  '[role="switch"]:not([aria-disabled="true"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const nodes = container.querySelectorAll(FOCUSABLE_SELECTOR);
  const result: HTMLElement[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    if (
      node instanceof HTMLElement &&
      node.getAttribute('tabindex') !== '-1' &&
      !node.hasAttribute('disabled') &&
      node.getAttribute('aria-hidden') !== 'true'
    ) {
      result.push(node);
    }
  }
  return result;
}

/**
 * Focus trap accesible WCAG 2.2 para `AccessibleModal` en web:
 * - Captura el foco anterior al abrir (`false -> true`) y lo restaura de inmediato al cerrar o desmontar.
 * - Mantiene `Tab` / `Shift+Tab` ciclando dentro del diálogo y cierra con `Escape`.
 */
export function useWebModalFocusTrap(
  visible: boolean,
  dialogId: string,
  onClose: () => void,
): void {
  const onCloseRef = useRef(onClose);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasVisibleRef = useRef<boolean>(false);

  onCloseRef.current = onClose;

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      wasVisibleRef.current = visible;
      return undefined;
    }

    const restoreFocus = (): void => {
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    };

    if (visible && !wasVisibleRef.current) {
      const active = document.activeElement;
      if (active instanceof HTMLElement) {
        previousFocusRef.current = active;
      }
    }
    wasVisibleRef.current = visible;

    if (!visible) {
      restoreFocus();
      return undefined;
    }

    const focusTimer = setTimeout(() => {
      const dialogNode = document.getElementById(dialogId);
      if (dialogNode instanceof HTMLElement) {
        const focusables = getFocusableElements(dialogNode);
        const firstFocusable = focusables[0];
        if (firstFocusable) {
          firstFocusable.focus();
        } else {
          dialogNode.setAttribute('tabindex', '-1');
          dialogNode.focus();
        }
      }
    }, 0);

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === 'Tab') {
        const dialogNode = document.getElementById(dialogId);
        if (!(dialogNode instanceof HTMLElement)) {
          return;
        }
        const focusables = getFocusableElements(dialogNode);
        if (focusables.length === 0) {
          event.preventDefault();
          dialogNode.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) {
          return;
        }
        const active = document.activeElement;
        if (event.shiftKey) {
          if (active === first || !dialogNode.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogNode.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [visible, dialogId]);

  useEffect(() => {
    return () => {
      if (
        Platform.OS === 'web' &&
        wasVisibleRef.current &&
        previousFocusRef.current
      ) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    };
  }, []);
}
