import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import React from 'react';
import { Dimensions, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CompanyTopbar } from '../../src/components/company/CompanyTopbar';
import { AccessibleModal } from '../../src/components/ui/AccessibleModal';
import { CompanyPreviewRouter } from '../../src/preview/CompanyPreviewRouter';
import { PreviewSwitcher } from '../../src/preview/PreviewSwitcher';
import { MOCK_COMPANY_MEDIA_LIBRARY, MOCK_COMPANY_PRODUCTS, MOCK_COMPANY_SESSION, MOCK_COMPANY_DASHBOARD } from '../../src/data/companyMock';
import { P30CompanyDashboardScreen } from '../../src/screens/p30-company-dashboard';
import { P31CompanyInventoryScreen } from '../../src/screens/p31-company-inventory';
import { P31AProductFormScreen } from '../../src/screens/p31a-product-form';
import { P31BProductMediaScreen } from '../../src/screens/p31b-product-media';
import { P31CStockControlScreen } from '../../src/screens/p31c-stock-control';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { CompanyImage, CompanyPreviewScreenId, CompanyProduct, CompanyProductDraft, CompanyResult } from '../../src/types/company';

function setViewport(width: number, height: number): void {
  act(() => {
    Dimensions.set({ window: { width, height, scale: 1, fontScale: 1 }, screen: { width, height, scale: 1, fontScale: 1 } });
  });
}

function renderCompany(node: React.ReactNode) {
  return render(
    <SafeAreaProvider>
      <ThemeProvider
        initialThemeMode="light"
        initialAccessibility={{ reducedMotion: true }}
        disablePersistence
      >
        {node}
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

function CompanyRouterHarness({ initialScreen = 'p30-company-dashboard' }: { readonly initialScreen?: CompanyPreviewScreenId }): React.JSX.Element {
  const [activeScreen, setActiveScreen] = React.useState<CompanyPreviewScreenId>(initialScreen);
  return <CompanyPreviewRouter activeScreen={activeScreen} uiState="ideal" onSelectScreen={setActiveScreen} onRetry={jest.fn()} />;
}

const successfulSave = (draft: CompanyProductDraft, productId?: string): Promise<CompanyResult<CompanyProduct>> => Promise.resolve({
  ok: true,
  data: { ...MOCK_COMPANY_PRODUCTS[0]!, ...draft, id: productId ?? 'company-product-25', tenantId: MOCK_COMPANY_SESSION.tenantId, categoryLabel: 'Audio', updatedAtIso: '2026-12-06T10:00:00-05:00', images: draft.images ?? [] },
});

describe('pantallas B2B aisladas — contratos móviles', () => {
  beforeEach(() => setViewport(390, 844));

  test('P30 presenta los seis KPI y órdenes recientes de TechStore', () => {
    const view = renderCompany(<P30CompanyDashboardScreen uiState="ideal" dashboard={MOCK_COMPANY_DASHBOARD} onOpenInventory={jest.fn()} onViewAllOrders={jest.fn()} onRetry={jest.fn()} />);
    expect(view.getByText('TechStore')).toBeTruthy();
    expect(view.getByTestId('p30-kpis').children).toHaveLength(6);
    expect(view.getByTestId('p30-order-0')).toBeTruthy();
    expect(view.getByTestId('p30-order-3')).toBeTruthy();
  });

  test('el preview navega entre P30 y P31 con el dock móvil de empresa', async () => {
    const view = renderCompany(<CompanyRouterHarness />);
    await act(async () => { await new Promise<void>((resolve) => setTimeout(resolve, 0)); });
    expect(view.getByTestId('company-topbar')).toBeTruthy();
    expect(view.queryByTestId('company-demo-badge')).toBeNull();
    fireEvent.press(view.getByTestId('p30-open-inventory'));
    expect(view.getByText('Controla tu catálogo')).toBeTruthy();
    fireEvent.press(view.getByTestId('p31-company-inventory-dock-tab-dashboard'));
    expect(view.getByText('TechStore')).toBeTruthy();
  });

  test('el chip de preview F8 queda junto al logo en móvil, sin tapar los botones', () => {
    const renderPreviewChrome = () => renderCompany(<>
      <CompanyTopbar title="Panel comercial" session={MOCK_COMPANY_SESSION} showSidebarToggle={false} sidebarCollapsed onToggleSidebar={jest.fn()} />
      <PreviewSwitcher activeScreen="p30-company-dashboard" uiState="ideal" selectedProductId="demo-product-01" onSelectScreen={jest.fn()} onSelectUiState={jest.fn()} onSelectDemoProduct={jest.fn()} />
    </>);

    for (const [width, height] of [[320, 568], [390, 844]] as const) {
      setViewport(width, height);
      const mobileView = renderPreviewChrome();
      const mobileStyle = StyleSheet.flatten(mobileView.getByTestId('preview-switcher-trigger').props.style);
      expect(mobileStyle).toMatchObject({ top: expect.any(Number), left: expect.any(Number) });
      expect(mobileStyle.right).toBeUndefined();
      expect(mobileView.queryByTestId('company-tenant-context')).toBeNull();
      mobileView.unmount();
    }

    setViewport(1280, 900);
    const desktopView = renderPreviewChrome();
    const desktopStyle = StyleSheet.flatten(desktopView.getByTestId('preview-switcher-trigger').props.style);
    expect(desktopStyle).toMatchObject({ bottom: expect.any(Number), right: 12 });
    expect(desktopStyle.top).toBeUndefined();
    expect(desktopView.getByTestId('company-topbar')).toBeTruthy();
    expect(desktopView.queryByTestId('company-tenant-context')).toBeNull();
    expect(desktopView.queryByTestId('company-demo-badge')).toBeNull();
  });

  test('el selector móvil F8 conserva un scroll acotado y permite elegir P31', async () => {
    setViewport(320, 568);
    const onSelectScreen = jest.fn();
    const view = renderCompany(<PreviewSwitcher activeScreen="p30-company-dashboard" uiState="ideal" selectedProductId="demo-product-01" onSelectScreen={onSelectScreen} onSelectUiState={jest.fn()} onSelectDemoProduct={jest.fn()} />);
    fireEvent.press(view.getByTestId('preview-switcher-trigger'));

    const modal = view.UNSAFE_getByType(AccessibleModal);
    const modalContentStyle = StyleSheet.flatten(modal.props.contentStyle);
    expect(view.UNSAFE_getByType(ScrollView)).toBeTruthy();
    expect(modalContentStyle.height).toBeLessThan(568);
    expect(modalContentStyle.maxHeight).toBe(465);

    fireEvent.press(view.getByTestId('preview-screen-p31-company-inventory'));
    expect(onSelectScreen).toHaveBeenCalledWith('p31-company-inventory');
    await waitFor(() => expect(view.queryByTestId('preview-switcher-modal')).toBeNull());
  });

  test('el producto 25 permanece visible en P31, P31A y P31C tras refrescar', async () => {
    const view = renderCompany(<CompanyRouterHarness initialScreen="p31a-product-form" />);
    await waitFor(() => expect(view.getByTestId('p31a-select-company-product-24')).toBeTruthy());
    fireEvent.press(view.getByTestId('p31a-create-new'));
    fireEvent.changeText(view.getByTestId('p31a-name-input'), 'Producto de prueba 25');
    fireEvent.changeText(view.getByTestId('p31a-price-input'), '100000');
    fireEvent.changeText(view.getByTestId('p31a-stock-input'), '2');
    fireEvent.changeText(view.getByTestId('p31a-description-input'), 'Descripción completa del producto número 25.');
    fireEvent.press(view.getByTestId('p31a-save'));

    await act(async () => { await new Promise<void>((resolve) => setTimeout(resolve, 0)); });
    expect(view.getByTestId('p31a-select-company-product-25')).toBeTruthy();

    fireEvent.press(view.getByTestId('p31a-product-form-dock-tab-inventory'));
    await waitFor(() => expect(view.getByText('25')).toBeTruthy());
    fireEvent.press(view.getByTestId('p31-shortcut-p31c-stock-control'));
    fireEvent.changeText(view.getByTestId('p31c-search'), 'Producto de prueba 25');
    await waitFor(() => expect(view.getByTestId('p31c-product-company-product-25')).toBeTruthy());
  });

  test('P31 expone tres accesos y el resumen inicial de 24 productos y 3 de stock bajo', () => {
    const view = renderCompany(<P31CompanyInventoryScreen uiState="ideal" products={MOCK_COMPANY_PRODUCTS} onNavigate={jest.fn()} onEditProduct={jest.fn()} onRetry={jest.fn()} />);
    expect(view.getByTestId('p31-shortcut-p31a-product-form')).toBeTruthy();
    expect(view.getByTestId('p31-shortcut-p31b-product-media')).toBeTruthy();
    expect(view.getByTestId('p31-shortcut-p31c-stock-control')).toBeTruthy();
    expect(view.getByText('24')).toBeTruthy();
    expect(view.getByText('3')).toBeTruthy();
  });

  test('P31A guarda datos y exige tiempo de preparación para un artículo personalizado', async () => {
    const onSave = jest.fn(successfulSave);
    const view = renderCompany(<P31AProductFormScreen uiState="ideal" products={MOCK_COMPANY_PRODUCTS} selectedProduct={null} onSelectProduct={jest.fn()} onCreateNew={jest.fn()} onSave={onSave} onRetry={jest.fn()} />);
    fireEvent.changeText(view.getByTestId('p31a-name-input'), 'Audífonos artesanales');
    fireEvent.changeText(view.getByTestId('p31a-price-input'), '299000');
    fireEvent.changeText(view.getByTestId('p31a-stock-input'), '5');
    fireEvent.changeText(view.getByTestId('p31a-description-input'), 'Descripción completa para la ficha.');
    fireEvent(view.getByTestId('p31a-custom-switch'), 'valueChange', true);
    expect(view.getByTestId('p31a-preparation-time-input')).toBeTruthy();
    fireEvent.changeText(view.getByTestId('p31a-preparation-time-input'), '5 a 7 días hábiles');
    fireEvent.press(view.getByTestId('p31a-add-image'));
    fireEvent.press(view.getByTestId('p31a-save'));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0]?.[0]).toMatchObject({ name: 'Audífonos artesanales', priceCop: 299000, stock: 5, isCustom: true, tiempoPreparacion: '5 a 7 días hábiles' });
    expect(onSave.mock.calls[0]?.[0].images).toEqual([MOCK_COMPANY_MEDIA_LIBRARY[0]]);
  });

  test('P31A permite crear el primer producto y conserva stock cero explícito', async () => {
    const onSave = jest.fn(successfulSave);
    const onCreateNew = jest.fn();
    const view = renderCompany(<P31AProductFormScreen uiState="empty" products={[]} selectedProduct={null} onSelectProduct={jest.fn()} onCreateNew={onCreateNew} onSave={onSave} onRetry={jest.fn()} />);
    expect(view.getByText('Registra tu primer producto')).toBeTruthy();
    expect(view.getByTestId('p31a-form')).toBeTruthy();
    fireEvent.press(view.getByTestId('p31a-create-new'));
    expect(onCreateNew).toHaveBeenCalledTimes(1);

    fireEvent.changeText(view.getByTestId('p31a-name-input'), 'Producto inicial');
    fireEvent.changeText(view.getByTestId('p31a-price-input'), '100000');
    fireEvent.changeText(view.getByTestId('p31a-description-input'), 'Descripción inicial completa.');
    const saveButton = view.getByTestId('p31a-save');
    expect(saveButton.props.accessibilityState?.disabled).toBe(true);
    fireEvent.press(saveButton);
    expect(onSave).not.toHaveBeenCalled();

    fireEvent.changeText(view.getByTestId('p31a-stock-input'), '0');
    expect(view.getByTestId('p31a-save').props.accessibilityState?.disabled).toBe(false);
    fireEvent.press(view.getByTestId('p31a-save'));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0]?.[0].stock).toBe(0);
  });

  test('P31B pide confirmación antes de eliminar y conserva una imagen principal', async () => {
    const product = MOCK_COMPANY_PRODUCTS[3];
    if (!product) throw new Error('Falta producto demo con galería de dos imágenes');
    const onSaveMedia = jest.fn(async (_productId: string, images: readonly CompanyImage[]): Promise<CompanyResult<CompanyProduct>> => ({ ok: true, data: { ...product, images } }));
    const view = renderCompany(<P31BProductMediaScreen uiState="ideal" products={MOCK_COMPANY_PRODUCTS} selectedProduct={product} onSelectProduct={jest.fn()} onSaveMedia={onSaveMedia} onRetry={jest.fn()} />);
    expect(view.getByTestId('p31b-add-image').props.accessibilityLabel).toBe('Añadir imagen de muestra');
    const secondImage = product.images[1];
    if (!secondImage) throw new Error('Falta la imagen secundaria de prueba');
    fireEvent.press(view.getByTestId(`p31b-remove-${secondImage.id}`));
    expect(view.getByTestId('p31b-confirm-remove')).toBeTruthy();
    fireEvent.press(view.getByTestId('p31b-cancel-remove'));
    expect(view.getByTestId(`p31b-image-${secondImage.id}`)).toBeTruthy();
    await waitFor(() => expect(view.queryByTestId('p31b-confirm-remove')).toBeNull());
    fireEvent.press(view.getByTestId(`p31b-remove-${secondImage.id}`));
    fireEvent.press(view.getByTestId('p31b-confirm-remove-button'));
    expect(view.queryByTestId(`p31b-image-${secondImage.id}`)).toBeNull();
    await waitFor(() => expect(view.queryByTestId('p31b-confirm-remove')).toBeNull());
    fireEvent.press(view.getByTestId('p31b-save-gallery'));
    await waitFor(() => expect(onSaveMedia).toHaveBeenCalledTimes(1));
    expect(onSaveMedia.mock.calls[0]?.[1]).toHaveLength(1);
    expect(onSaveMedia.mock.calls[0]?.[1][0]?.isPrimary).toBe(true);
  });

  test('P31C filtra estados, busca con debounce y actualiza existencias', async () => {
    setViewport(320, 568);
    const first = MOCK_COMPANY_PRODUCTS[0];
    if (!first) throw new Error('Falta producto demo para ajustar stock');
    const onUpdateStock = jest.fn(async (productId: string, stock: number) => ({ ok: true as const, data: { ...first, id: productId, stock } }));
    const view = renderCompany(<P31CStockControlScreen uiState="ideal" products={MOCK_COMPANY_PRODUCTS} onUpdateStock={onUpdateStock} onRetry={jest.fn()} />);
    fireEvent.press(view.getByTestId('p31c-filter-low_stock'));
    expect(view.getByText('3 productos encontrados')).toBeTruthy();
    expect(view.getByTestId('p31c-product-company-product-01')).toBeTruthy();
    expect(view.queryByTestId('p31c-product-company-product-04')).toBeNull();
    fireEvent.press(view.getByTestId('p31c-filter-all'));
    fireEvent.changeText(view.getByTestId('p31c-search'), 'laptops');
    await waitFor(() => expect(view.getByText('5 productos encontrados')).toBeTruthy());
    fireEvent.changeText(view.getByTestId('p31c-stock-input'), '');
    expect(view.getByTestId('p31c-save-stock').props.accessibilityState?.disabled).toBe(true);
    fireEvent.press(view.getByTestId('p31c-save-stock'));
    expect(onUpdateStock).not.toHaveBeenCalled();
    fireEvent.changeText(view.getByTestId('p31c-stock-input'), '0');
    expect(view.getByTestId('p31c-save-stock').props.accessibilityState?.disabled).toBe(false);
    fireEvent.press(view.getByTestId('p31c-save-stock'));
    await waitFor(() => expect(onUpdateStock).toHaveBeenCalledWith(first.id, 0));
  });
});
