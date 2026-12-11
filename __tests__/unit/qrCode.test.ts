import { encodeQr } from '../../src/utils/qrCode';

describe('encodeQr', () => {
  it('elige la versión más pequeña donde cabe el texto', () => {
    expect(encodeQr('ZENVU')?.length).toBe(21);
    expect(encodeQr('https://didit.example/v/zenvu-tenant-techstore-natural')?.length).toBe(33);
  });

  it('dibuja los tres patrones de esquina', () => {
    const m = encodeQr('hola')!;
    const n = m.length;
    for (const [x, y] of [[0, 0], [n - 7, 0], [0, n - 7]] as const) {
      expect(m[y]![x]).toBe(true);
      expect(m[y + 1]![x + 1]).toBe(false);
      expect(m[y + 3]![x + 3]).toBe(true);
    }
  });

  it('rechaza textos que no caben', () => {
    expect(encodeQr('x'.repeat(200))).toBeNull();
  });
});
