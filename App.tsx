import { MOCK_PRODUCT_REVIEWS } from './src/data/reviewsMock';
import { FontDisplay, useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ScreenLoader } from './src/components/ui/ScreenLoader';
import {
  MOCK_CATEGORIES,
  MOCK_HERO_SLIDES,
  MOCK_PRODUCTS,
} from './src/data/catalogMock';
// Fuentes recortadas al latín por scripts/subset-fonts.py
import Inter_400Regular from './assets/fonts/Inter_400Regular.ttf';
import Inter_500Medium from './assets/fonts/Inter_500Medium.ttf';
import Inter_600SemiBold from './assets/fonts/Inter_600SemiBold.ttf';
import Inter_700Bold from './assets/fonts/Inter_700Bold.ttf';
import PlusJakartaSans_600SemiBold from './assets/fonts/PlusJakartaSans_600SemiBold.ttf';
import PlusJakartaSans_700Bold from './assets/fonts/PlusJakartaSans_700Bold.ttf';
import {
  isAuthScreenId,
  isBuyerScreenId,
  isAdminScreenId,
  isCompanyScreenId,
  PREVIEW_SCREEN_OPTIONS,
  resolveInitialPreviewScreen,
} from './src/preview/previewConfig';
import { useScreenHistory } from './src/hooks/useScreenHistory';
import { P01HomeScreen } from './src/screens/p01-home';
import {
  DEFAULT_CATALOG_FILTERS,
  filterAndSortProducts,
} from './src/services/catalogService';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { PRIMITIVE_COLORS } from './src/theme/tokens';
import type { CatalogFilters, CategoryId, HeroSlide } from './src/types/domain';
import type { DockTabId, PreviewScreenId } from './src/types/navigation';
import type { UiAsyncState } from './src/types/ui';

// Solo P01 viaja en la primera carga; el resto se descarga al abrirlo
const AuthPreviewRouter = lazy(async () => ({ default: (await import('./src/preview/AuthPreviewRouter')).AuthPreviewRouter }));
const BuyerPreviewRouter = lazy(async () => ({ default: (await import('./src/preview/BuyerPreviewRouter')).BuyerPreviewRouter }));
const AdminPreviewRouter = lazy(async () => ({ default: (await import('./src/preview/AdminPreviewRouter')).AdminPreviewRouter }));
const CompanyPreviewRouter = lazy(async () => ({ default: (await import('./src/preview/CompanyPreviewRouter')).CompanyPreviewRouter }));
const PreviewSwitcher = lazy(async () => ({ default: (await import('./src/preview/PreviewSwitcher')).PreviewSwitcher }));
const P02CatalogScreen = lazy(async () => ({ default: (await import('./src/screens/p02-catalog')).P02CatalogScreen }));
const P02AProductDetailScreen = lazy(async () => ({ default: (await import('./src/screens/p02a-product-detail')).P02AProductDetailScreen }));

const HOME_BY_ROLE = { buyer: 'p10-buyer-dashboard', seller: 'p30-company-dashboard', admin: 'p50-admin-dashboard' } as const;
const HOME_CATEGORIES = MOCK_CATEGORIES.filter((c) => c.featuredInHome);

function ZenvuPreviewShell(): React.JSX.Element {
  const { isDark } = useTheme();

  const [activeScreen, setActiveScreen] = useState<PreviewScreenId>(() =>
    resolveInitialPreviewScreen(),
  );
  const [previousPublicScreen, setPreviousPublicScreen] = useState<
    'p01-home' | 'p02-catalog' | 'p02a-product-detail'
  >('p01-home');
  const [pendingAuthProductId, setPendingAuthProductId] = useState<
    string | null
  >(null);
  const [uiState, setUiState] = useState<UiAsyncState>('ideal');
  const [filters, setFilters] = useState<CatalogFilters>(
    DEFAULT_CATALOG_FILTERS,
  );
  const [selectedProductId, setSelectedProductId] =
    useState<string>('prod-laptop-z15');
  const [favoriteIds, setFavoriteIds] = useState<readonly string[]>([
    'prod-laptop-z15',
  ]);

  useScreenHistory(activeScreen, setActiveScreen);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const current = PREVIEW_SCREEN_OPTIONS.find((s) => s.id === activeScreen);
      if (current) {
        document.title = current.pageTitle;
      }
    }
  }, [activeScreen]);

  const featuredHomeProducts = useMemo(
    () => MOCK_PRODUCTS.filter((p) => p.isFeatured),
    [],
  );

  const catalogProducts = useMemo(
    () => filterAndSortProducts(MOCK_PRODUCTS, filters),
    [filters],
  );

  const selectedProduct = useMemo(
    () => MOCK_PRODUCTS.find((p) => p.id === selectedProductId) ?? null,
    [selectedProductId],
  );

  const authReturnContextLabel = useMemo(() => {
    if (!pendingAuthProductId) return undefined;
    const item = MOCK_PRODUCTS.find((p) => p.id === pendingAuthProductId);
    return item ? `Para comprar ${item.name}` : undefined;
  }, [pendingAuthProductId]);

  const handleToggleFavorite = (productId: string): void => {
    setFavoriteIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const handleOpenProduct = (productId: string): void => {
    if (activeScreen === 'p01-home' || activeScreen === 'p02-catalog') {
      setPreviousPublicScreen(activeScreen);
    }
    setSelectedProductId(productId);
    setActiveScreen('p02a-product-detail');
  };

  const handleOpenAuthFromProduct = (productId: string): void => {
    setPendingAuthProductId(productId);
    setPreviousPublicScreen('p02a-product-detail');
    setActiveScreen('p03-auth-landing');
  };

  const handleHeroCta = (slide: HeroSlide): void => {
    if (slide.targetProductId) {
      handleOpenProduct(slide.targetProductId);
      return;
    }
    if (slide.targetCategoryId) {
      setFilters((prev) => ({
        ...prev,
        categoryId: slide.targetCategoryId ?? 'all',
      }));
    }
    setActiveScreen('p02-catalog');
  };

  const handleSelectCategoryFromHome = (categoryId: CategoryId): void => {
    setFilters((prev) => ({ ...prev, categoryId }));
  };

  const handleDockTab = (tab: DockTabId): void => {
    if (tab === 'home') {
      setActiveScreen('p01-home');
    } else if (tab === 'categories') {
      setActiveScreen('p02-catalog');
    } else if (tab === 'profile') {
      if (activeScreen === 'p01-home' || activeScreen === 'p02-catalog') {
        setPreviousPublicScreen(activeScreen);
      }
      setPendingAuthProductId(null);
      setActiveScreen('p03-auth-landing');
    }
  };

  const handleRetry = (): void => {
    setUiState('ideal');
  };

  const handleExitAuth = (): void => {
    setPendingAuthProductId(null);
    setActiveScreen(previousPublicScreen);
  };

  return (
    <View style={styles.appRoot}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <ScreenLoader>
        {isAuthScreenId(activeScreen) ? (
          <AuthPreviewRouter
            activeScreen={activeScreen}
            uiState={uiState}
            returnContextLabel={authReturnContextLabel}
            onSelectScreen={setActiveScreen}
            onExitAuth={handleExitAuth}
            onRetry={handleRetry}
            onSignedIn={(role) => setActiveScreen(role === 'buyer' && pendingAuthProductId ? 'p11a-buyer-product-detail' : HOME_BY_ROLE[role])}
          />
        ) : isBuyerScreenId(activeScreen) ? (
          <BuyerPreviewRouter
            initialProductId={pendingAuthProductId ?? undefined}
            activeScreen={activeScreen}
            uiState={uiState}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onSelectScreen={setActiveScreen}
            onRetry={handleRetry}
          />
        ) : isAdminScreenId(activeScreen) ? (
          <AdminPreviewRouter
            activeScreen={activeScreen}
            uiState={uiState}
            onSelectScreen={setActiveScreen}
            onRetry={handleRetry}
            onSignOut={() => setActiveScreen('p03-auth-landing')}
          />
        ) : isCompanyScreenId(activeScreen) ? (
          <CompanyPreviewRouter
            activeScreen={activeScreen}
            uiState={uiState}
            onSelectScreen={setActiveScreen}
            onRetry={handleRetry}
            onSignOut={() => setActiveScreen('p03-auth-landing')}
          />
        ) : activeScreen === 'p01-home' ? (
          <P01HomeScreen
            uiState={uiState}
            heroSlides={MOCK_HERO_SLIDES}
            categories={HOME_CATEGORIES}
            featuredProducts={featuredHomeProducts}
            favoriteProductIds={favoriteIds}
            searchQuery={filters.searchQuery}
            activeDockTab="home"
            onSearchChange={(searchQuery) =>
              setFilters((prev) => ({ ...prev, searchQuery }))
            }
            onSearchSubmit={(searchQuery) => {
              setFilters((prev) => ({ ...prev, searchQuery }));
              setActiveScreen('p02-catalog');
            }}
            onOpenFilters={() => undefined}
            onOpenMenu={() => undefined}
            onHeroCtaPress={handleHeroCta}
            onSelectCategory={handleSelectCategoryFromHome}
            onViewAllCategories={() => setActiveScreen('p02-catalog')}
            onViewAllOffers={() => {
              setFilters(DEFAULT_CATALOG_FILTERS);
              setActiveScreen('p02-catalog');
            }}
            onSelectProduct={handleOpenProduct}
            onToggleFavorite={handleToggleFavorite}
            onSelectDockTab={handleDockTab}
            onRetry={handleRetry}
          />
        ) : activeScreen === 'p02-catalog' ? (
          <P02CatalogScreen
            uiState={uiState}
            products={catalogProducts}
            totalCount={catalogProducts.length}
            categories={MOCK_CATEGORIES}
            filters={filters}
            favoriteProductIds={favoriteIds}
            activeDockTab="categories"
            onFiltersChange={setFilters}
            onResetFilters={() => setFilters(DEFAULT_CATALOG_FILTERS)}
            onSelectProduct={handleOpenProduct}
            onToggleFavorite={handleToggleFavorite}
            onOpenMenu={() => undefined}
            onSelectDockTab={handleDockTab}
            onRetry={handleRetry}
          />
        ) : (
          <P02AProductDetailScreen
            reviews={MOCK_PRODUCT_REVIEWS.filter((review) => review.productId === selectedProductId)}
            uiState={uiState}
            product={selectedProduct}
            isFavorite={favoriteIds.includes(selectedProductId)}
            isGuest
            onBack={() =>
              setActiveScreen(
                previousPublicScreen === 'p02-catalog'
                  ? 'p02-catalog'
                  : 'p01-home',
              )
            }
            onSelectNavTab={(tab) =>
              setActiveScreen(tab === 'home' ? 'p01-home' : 'p02-catalog')
            }
            onToggleFavorite={handleToggleFavorite}
            onLoginToBuy={handleOpenAuthFromProduct}
            onOpenMenu={() => undefined}
            onRetry={handleRetry}
          />
        )}
      </ScreenLoader>

      {__DEV__ ? (
        <Suspense fallback={null}>
          <PreviewSwitcher
            activeScreen={activeScreen}
            uiState={uiState}
            selectedProductId={selectedProductId}
            onSelectScreen={setActiveScreen}
            onSelectUiState={setUiState}
            onSelectDemoProduct={(productId) => {
              setSelectedProductId(productId);
              setActiveScreen('p02a-product-detail');
            }}
          />
        </Suspense>
      ) : null}
    </View>
  );
}

const swappable = (asset: number) => (Platform.OS === 'web' ? { uri: asset, display: FontDisplay.SWAP } : asset);

export default function App(): React.JSX.Element {
  const systemScheme = useColorScheme();
  const [fontsLoaded, fontsError] = useFonts({
    PlusJakartaSans_600SemiBold: swappable(PlusJakartaSans_600SemiBold),
    PlusJakartaSans_700Bold: swappable(PlusJakartaSans_700Bold),
    Inter_400Regular: swappable(Inter_400Regular),
    Inter_500Medium: swappable(Inter_500Medium),
    Inter_600SemiBold: swappable(Inter_600SemiBold),
    Inter_700Bold: swappable(Inter_700Bold),
  });

  // En web no se espera a las fuentes (dejaban la pantalla en blanco); en nativo van en el paquete
  const fontsReady = Platform.OS === 'web' || fontsLoaded || Boolean(fontsError);
  const bootBgColor =
    systemScheme === 'dark'
      ? PRIMITIVE_COLORS.charcoal[875]
      : PRIMITIVE_COLORS.stone[300];

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        {fontsReady ? (
          <ZenvuPreviewShell />
        ) : (
          <View
            style={[styles.bootContainer, { backgroundColor: bootBgColor }]}
          />
        )}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  appRoot: { flex: 1, width: '100%' },
  bootContainer: { flex: 1 },
});
