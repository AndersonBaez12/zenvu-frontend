import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  MOCK_CATEGORIES,
  MOCK_HERO_SLIDES,
  MOCK_PRODUCTS,
} from './src/data/catalogMock';
import {
  PREVIEW_SCREEN_OPTIONS,
  PreviewSwitcher,
} from './src/preview/PreviewSwitcher';
import { P01HomeScreen } from './src/screens/p01-home';
import { P02CatalogScreen } from './src/screens/p02-catalog';
import { P02AProductDetailScreen } from './src/screens/p02a-product-detail';
import {
  DEFAULT_CATALOG_FILTERS,
  filterAndSortProducts,
} from './src/services/catalogService';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { PRIMITIVE_COLORS } from './src/theme/tokens';
import type { CatalogFilters, CategoryId, HeroSlide } from './src/types/domain';
import type { DockTabId, PreviewScreenId } from './src/types/navigation';
import type { UiAsyncState } from './src/types/ui';

const HOME_CATEGORIES = MOCK_CATEGORIES.filter((c) => c.featuredInHome);

function ZenvuPreviewShell(): React.JSX.Element {
  const { isDark } = useTheme();

  const [activeScreen, setActiveScreen] =
    useState<PreviewScreenId>('p01-home');
  const [previousScreen, setPreviousScreen] = useState<
    'p01-home' | 'p02-catalog'
  >('p01-home');
  const [uiState, setUiState] = useState<UiAsyncState>('ideal');
  const [filters, setFilters] = useState<CatalogFilters>(
    DEFAULT_CATALOG_FILTERS,
  );
  const [selectedProductId, setSelectedProductId] =
    useState<string>('prod-laptop-z15');
  const [favoriteIds, setFavoriteIds] = useState<readonly string[]>([
    'prod-laptop-z15',
  ]);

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

  const handleToggleFavorite = (productId: string): void => {
    setFavoriteIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const handleOpenProduct = (productId: string): void => {
    if (activeScreen === 'p01-home' || activeScreen === 'p02-catalog') {
      setPreviousScreen(activeScreen);
    }
    setSelectedProductId(productId);
    setActiveScreen('p02a-product-detail');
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
    }
  };

  const handleRetry = (): void => {
    setUiState('ideal');
  };

  return (
    <View style={styles.appRoot}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {activeScreen === 'p01-home' ? (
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
          uiState={uiState}
          product={selectedProduct}
          isFavorite={favoriteIds.includes(selectedProductId)}
          isGuest
          onBack={() => setActiveScreen(previousScreen)}
          onSelectNavTab={(tab) =>
            setActiveScreen(tab === 'home' ? 'p01-home' : 'p02-catalog')
          }
          onToggleFavorite={handleToggleFavorite}
          onLoginToBuy={() => undefined}
          onOpenMenu={() => undefined}
          onRetry={handleRetry}
        />
      )}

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
    </View>
  );
}

export default function App(): React.JSX.Element {
  const systemScheme = useColorScheme();
  const [fontsLoaded, fontsError] = useFonts({
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const fontsReady = fontsLoaded || Boolean(fontsError);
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
  appRoot: {
    flex: 1,
    width: '100%',
  },
  bootContainer: {
    flex: 1,
  },
});
