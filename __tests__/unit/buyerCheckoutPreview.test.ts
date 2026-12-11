import { isBuyerScreenId, PREVIEW_SCREEN_OPTIONS } from '../../src/preview/previewConfig';
import type { PreviewScreenId } from '../../src/types/navigation';

describe('previsualización del checkout comprador', () => {
  test.each(['p12a-cart', 'p12b-checkout', 'p12c-payments'] as const)(
    '%s está en la allowlist y en el dominio buyer',
    (screen) => {
      expect(PREVIEW_SCREEN_OPTIONS.some((option) => option.id === screen)).toBe(true);
      expect(isBuyerScreenId(screen satisfies PreviewScreenId)).toBe(true);
    },
  );
});
