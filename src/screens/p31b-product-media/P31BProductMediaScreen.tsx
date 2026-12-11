import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { MOCK_COMPANY_MEDIA_LIBRARY } from '../../data/companyMock';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { CompanyImage, CompanyProduct, CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { MediaGalleryRow, MediaProductChip } from './components/MediaGalleryParts';

export interface P31BProductMediaScreenProps {
  readonly uiState: UiAsyncState;
  readonly products: readonly CompanyProduct[];
  readonly selectedProduct: CompanyProduct | null;
  readonly onSelectProduct: (productId: string) => void;
  readonly onSaveMedia: (productId: string, images: readonly CompanyImage[]) => Promise<CompanyResult<CompanyProduct>>;
  readonly onRetry: () => void;
}

function withPrimaryFirst(images: readonly CompanyImage[]): readonly CompanyImage[] {
  return images.map((image, index) => ({ ...image, isPrimary: index === 0 }));
}

export function P31BProductMediaScreen({
  uiState,
  products,
  selectedProduct,
  onSelectProduct,
  onSaveMedia,
  onRetry,
}: P31BProductMediaScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const [gallery, setGallery] = useState<readonly CompanyImage[]>(selectedProduct?.images ?? []);
  const [pendingRemoval, setPendingRemoval] = useState<CompanyImage | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setGallery(selectedProduct?.images ?? []);
    setPendingRemoval(null);
    setMessage(null);
  }, [selectedProduct]);

  if (uiState === 'loading') {
    return (
      <View style={styles.loading}>
        <Skeleton height={120} />
        <Skeleton height={260} />
      </View>
    );
  }
  if (uiState === 'error') {
    return (
      <ErrorState
        testID="p31b-error"
        title="No pudimos abrir la galería"
        message="Intenta cargar las imágenes de nuevo."
        onRetry={onRetry}
      />
    );
  }
  if (uiState === 'empty' || !selectedProduct) {
    return (
      <EmptyState
        testID="p31b-empty"
        title="Selecciona un producto"
        description="Elige un producto para ordenar su galería."
        icon="package"
      />
    );
  }

  const headingLevel = responsive.isMobileLayout ? 1 : 2;
  const subHeadingLevel = responsive.isMobileLayout ? 2 : 3;

  const addSampleImage = (): void => {
    const next = MOCK_COMPANY_MEDIA_LIBRARY.find((image) => !gallery.some((item) => item.id === image.id));
    if (!next) {
      setMessage('No hay más imágenes de muestra disponibles.');
      return;
    }
    setGallery((current) => withPrimaryFirst([...current, { ...next, isPrimary: false }]));
    setMessage('Imagen añadida a la galería.');
  };

  const moveImage = (index: number, direction: -1 | 1): void => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= gallery.length) return;
    const next = [...gallery];
    const [image] = next.splice(index, 1);
    if (!image) return;
    next.splice(nextIndex, 0, image);
    setGallery(withPrimaryFirst(next));
    setMessage('Orden de imágenes actualizado.');
  };

  const confirmRemoval = (): void => {
    if (!pendingRemoval || gallery.length <= 1) return;
    setGallery((current) => withPrimaryFirst(current.filter((image) => image.id !== pendingRemoval.id)));
    setPendingRemoval(null);
    setMessage('Imagen eliminada de la galería.');
  };

  const save = async (): Promise<void> => {
    if (!selectedProduct) return;
    setMessage(null);
    setIsSubmitting(true);
    try {
      const result = await onSaveMedia(selectedProduct.id, withPrimaryFirst(gallery));
      setMessage(result.ok ? 'Galería guardada en esta sesión de demostración.' : result.error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View testID="p31b-content" style={styles.content}>
      {uiState === 'offline' ? (
        <OfflineBanner
          testID="p31b-offline"
          message="Sin conexión. La galería se guarda en la sesión de demostración."
          onRetry={onRetry}
        />
      ) : null}

      <View style={styles.heading}>
        <Text
          role={Platform.OS === 'web' ? 'heading' : undefined}
          aria-level={Platform.OS === 'web' ? headingLevel : undefined}
          accessibilityRole="header"
          style={[
            responsive.isMobileLayout ? typography.pageTitle : typography.sectionTitle,
            { color: colors.textPrimary },
          ]}
        >
          Gestionar multimedia
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          Producto seleccionado · {selectedProduct.name}
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.productPicker}>
        {products.map((product) => (
          <MediaProductChip
            key={product.id}
            product={product}
            selected={product.id === selectedProduct.id}
            onPress={() => onSelectProduct(product.id)}
          />
        ))}
      </ScrollView>

      <SurfaceCard testID="p31b-gallery" contentStyle={styles.galleryCard}>
        <View style={styles.galleryHeader}>
          <View style={styles.heading}>
            <Text
              role={Platform.OS === 'web' ? 'heading' : undefined}
              aria-level={Platform.OS === 'web' ? subHeadingLevel : undefined}
              accessibilityRole="header"
              style={[typography.sectionTitle, { color: colors.textPrimary }]}
            >
              Galería del producto
            </Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>
              {gallery.length} imágenes · La primera es la principal.
            </Text>
          </View>
          <Button
            testID="p31b-add-image"
            variant="secondary"
            label="Añadir imagen de muestra"
            onPress={addSampleImage}
            disabled={isSubmitting}
          />
        </View>

        {gallery.length === 0 ? (
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            Añade una imagen de muestra para iniciar la galería.
          </Text>
        ) : null}

        <View style={styles.imageList}>
          {gallery.map((image, index) => (
            <MediaGalleryRow
              key={image.id}
              image={image}
              index={index}
              total={gallery.length}
              isSubmitting={isSubmitting}
              onMoveUp={() => moveImage(index, -1)}
              onMoveDown={() => moveImage(index, 1)}
              onRequestRemove={() => setPendingRemoval(image)}
            />
          ))}
        </View>

        {message ? (
          <Text
            testID="p31b-message"
            accessibilityLiveRegion="polite"
            style={[
              typography.micro,
              { color: message.startsWith('No hay') ? colors.statusWarning : colors.statusSuccess },
            ]}
          >
            {message}
          </Text>
        ) : null}

        <Button
          testID="p31b-save-gallery"
          label="Guardar galería"
          isSubmitting={isSubmitting}
          disabled={isSubmitting || gallery.length === 0}
          onPress={() => void save()}
          fullWidth
          style={styles.saveButton}
        />
      </SurfaceCard>

      <AccessibleModal
        visible={pendingRemoval !== null}
        onClose={() => setPendingRemoval(null)}
        title="¿Eliminar esta imagen?"
        subtitle={pendingRemoval?.alt}
        placement={responsive.isMobileLayout ? 'sheet' : 'center'}
        maxWidth={420}
        testID="p31b-confirm-remove"
      >
        <View style={styles.confirmActions}>
          <Button
            testID="p31b-cancel-remove"
            variant="secondary"
            label="Conservar imagen"
            onPress={() => setPendingRemoval(null)}
            style={styles.confirmButton}
          />
          <Button
            testID="p31b-confirm-remove-button"
            label="Eliminar imagen"
            onPress={confirmRemoval}
            style={styles.confirmButton}
          />
        </View>
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[4] },
  loading: { gap: SPACING[3] },
  heading: { gap: 4, minWidth: 0 },
  productPicker: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingEnd: 4 },
  galleryCard: { padding: 16, gap: 14 },
  galleryHeader: { gap: 10 },
  imageList: { width: '100%' },
  saveButton: { minHeight: 50 },
  confirmActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  confirmButton: { flex: 1, minWidth: 130 },
});
