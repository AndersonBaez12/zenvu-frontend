import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { HideProductSheet } from '../../components/company/HideProductSheet';
import { Icon } from '../../components/icons/Icons';
import { Button } from '../../components/ui/Button';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { TextAction } from '../../components/ui/ListParts';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { SwitchSettingRow } from '../../components/ui/SwitchSettingRow';
import { MOCK_COMPANY_CATEGORIES, MOCK_COMPANY_MEDIA_LIBRARY } from '../../data/companyMock';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { CompanyImage, CompanyProduct, CompanyProductDraft, CompanyResult, CompanyVariant } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { CategoryChoice, ProductChoice, ProductImageSection } from './components/ProductFormChoices';
import { VariantsSection } from './components/VariantsSection';

export interface P31AProductFormScreenProps {
  readonly uiState: UiAsyncState;
  readonly products: readonly CompanyProduct[];
  readonly selectedProduct: CompanyProduct | null;
  readonly onSelectProduct: (productId: string) => void;
  readonly onCreateNew: () => void;
  readonly onSave: (draft: CompanyProductDraft, productId?: string) => Promise<CompanyResult<CompanyProduct>>;
  readonly onRetry: () => void;
  readonly onOpenReservationRules?: (productId: string) => void;
  readonly onSetActive?: (productId: string, isActive: boolean) => Promise<CompanyResult<CompanyProduct>>;
}

export function P31AProductFormScreen({
  uiState,
  products,
  selectedProduct,
  onSelectProduct,
  onCreateNew,
  onSave,
  onRetry,
  onOpenReservationRules,
  onSetActive,
}: P31AProductFormScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [categoryId, setCategoryId] = useState<CompanyProduct['categoryId']>('laptops');
  const [description, setDescription] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [tiempoPreparacion, setTiempoPreparacion] = useState('');
  const [images, setImages] = useState<readonly CompanyImage[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [variants, setVariants] = useState<readonly CompanyVariant[]>([]);
  const [hiding, setHiding] = useState<CompanyProduct | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loaded = useRef<CompanyProduct | null>(null);

  useEffect(() => {
    const previous = loaded.current;
    loaded.current = selectedProduct;
    // Cambiar solo la visibilidad no debe borrar lo que se está editando
    if (previous && previous.id === selectedProduct?.id && previous.isActive !== selectedProduct.isActive) return;
    setName(selectedProduct?.name ?? '');
    setPrice(selectedProduct ? String(selectedProduct.priceCop) : '');
    setStock(selectedProduct ? String(selectedProduct.stock) : '');
    setCategoryId(selectedProduct?.categoryId ?? 'laptops');
    setDescription(selectedProduct?.description ?? '');
    setIsCustom(selectedProduct?.isCustom ?? false);
    setTiempoPreparacion(selectedProduct?.tiempoPreparacion ?? '');
    setImages(selectedProduct?.images ?? []);
    setVariants(selectedProduct?.variants ?? []);
    setMessage(null);
  }, [selectedProduct]);

  if (uiState === 'loading') {
    return (
      <View style={styles.loading}>
        <Skeleton height={160} />
        <Skeleton height={280} />
      </View>
    );
  }
  if (uiState === 'error') {
    return (
      <ErrorState
        testID="p31a-error"
        title="No pudimos abrir el formulario"
        message="Intenta cargar el producto de nuevo."
        onRetry={onRetry}
      />
    );
  }

  const headingLevel = responsive.isMobileLayout ? 1 : 2;
  // Salir a las condiciones descartaría el formulario: primero hay que guardar
  const savedImages = selectedProduct?.images ?? [];
  const hasUnsavedChanges = selectedProduct !== null && (
    name !== selectedProduct.name
    || Number(price.replace(/\D/g, '')) !== selectedProduct.priceCop
    || stock !== String(selectedProduct.stock)
    || categoryId !== selectedProduct.categoryId
    || description !== selectedProduct.description
    || isCustom !== selectedProduct.isCustom
    || tiempoPreparacion !== selectedProduct.tiempoPreparacion
    || images.length !== savedImages.length
    || images.some((image, index) => image !== savedImages[index])
    || variants !== (selectedProduct.variants ?? variants)
    || (!selectedProduct.variants && variants.length > 0)
  );

  const variantStock = variants.reduce((total, variant) => total + variant.stock, 0);
  const stockText = variants.length > 0 ? String(variantStock) : stock;

  const addSampleImage = (): void => {
    const sample = MOCK_COMPANY_MEDIA_LIBRARY[0];
    if (!sample) return;
    setImages([{ ...sample, isPrimary: true }]);
    setMessage('Imagen de muestra lista para el producto.');
  };

  const handleSave = async (): Promise<void> => {
    const normalizedStock = stockText.trim();
    if (!/^\d+$/.test(normalizedStock)) {
      setMessage('Ingresa una cantidad entera de stock. Usa 0 si no hay unidades.');
      return;
    }
    Keyboard.dismiss();
    setMessage(null);
    setIsSubmitting(true);
    try {
      const draft: CompanyProductDraft = {
        name,
        priceCop: Number(price.replace(/\D/g, '')),
        stock: Number(normalizedStock),
        categoryId,
        description,
        isCustom,
        tiempoPreparacion,
        images,
        variants,
      };
      const result = await onSave(draft, selectedProduct?.id);
      const reservationTurnedOff = result.ok && selectedProduct?.reservationEnabled && !result.data.reservationEnabled;
      setMessage(!result.ok
        ? result.error.message
        : reservationTurnedOff
          ? 'Producto guardado. Desactivamos la reserva porque el abono ya no es menor que el precio.'
          : 'Producto guardado en esta sesión de demostración.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View testID="p31a-content" style={styles.content}>
      {uiState === 'offline' ? (
        <OfflineBanner
          testID="p31a-offline"
          message="Sin conexión. Los cambios permanecen en esta sesión de demostración."
          onRetry={onRetry}
        />
      ) : null}

      <View style={styles.pageHeading}>
        <Text
          role={Platform.OS === 'web' ? 'heading' : undefined}
          aria-level={Platform.OS === 'web' ? headingLevel : undefined}
          accessibilityRole="header"
          style={[
            responsive.isMobileLayout ? typography.pageTitle : typography.sectionTitle,
            { color: colors.textPrimary },
          ]}
        >
          {selectedProduct
            ? 'Modificar producto'
            : uiState === 'empty'
              ? 'Registra tu primer producto'
              : 'Registrar producto'}
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          {uiState === 'empty'
            ? 'Aún no hay productos. Completa el formulario para iniciar tu catálogo.'
            : 'Completa la información de tu catálogo.'}
        </Text>
      </View>

      <View style={styles.productPicker}>
        <TextAction testID="p31a-create-new" label="+ Nuevo" accessibilityLabel="Nuevo producto" onPress={onCreateNew} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={styles.productChips}>
          {products.map((product) => (
            <ProductChoice
              key={product.id}
              product={product}
              selected={selectedProduct?.id === product.id}
              onPress={() => onSelectProduct(product.id)}
            />
          ))}
        </ScrollView>
      </View>

      <SurfaceCard testID="p31a-form" contentStyle={styles.formCard}>
        <GlassTextField
          testID="p31a-name-input"
          label="Nombre del producto"
          value={name}
          onChangeText={setName}
          placeholder="Ej. Laptop Gaming Z15"
          editable={!isSubmitting}
          leadingIcon={(focused) => (
            <Icon name="package" size={18} color={focused ? colors.accentIcon : colors.textSecondary} />
          )}
        />

        <View style={[styles.twoFields, responsive.isCompact ? styles.twoFieldsStack : null]}>
          <GlassTextField
            testID="p31a-price-input"
            label="Precio (COP)"
            value={price}
            onChangeText={setPrice}
            placeholder="899000"
            keyboardType="numeric"
            editable={!isSubmitting}
            prefixText="$"
            style={responsive.isCompact ? undefined : styles.halfField}
          />
          <GlassTextField
            testID="p31a-stock-input"
            label="Stock"
            value={stockText}
            onChangeText={setStock}
            placeholder="12"
            keyboardType="numeric"
            editable={!isSubmitting && variants.length === 0}
            leadingIcon={(focused) => (
              <Icon name="grid" size={16} color={focused ? colors.accentIcon : colors.textSecondary} />
            )}
            style={responsive.isCompact ? undefined : styles.halfField}
          />
        </View>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          {variants.length > 0 ? 'Las existencias se suman desde las variantes.' : 'Ingresa 0 si no hay unidades disponibles.'}
        </Text>

        <View style={styles.fieldGroup}>
          <Text style={[typography.micro, styles.fieldLabel, { color: colors.textPrimary }]}>Categoría</Text>
          <View style={styles.categoryRow}>
            {MOCK_COMPANY_CATEGORIES.map((category) => (
              <CategoryChoice
                key={category.id}
                label={category.label}
                selected={categoryId === category.id}
                disabled={isSubmitting}
                onPress={() => setCategoryId(category.id)}
              />
            ))}
          </View>
        </View>

        <GlassTextField
          testID="p31a-description-input"
          label="Descripción"
          value={description}
          onChangeText={setDescription}
          placeholder="Describe el producto y sus características."
          editable={!isSubmitting}
          multiline
          leadingIcon={(focused) => (
            <Icon name="sliders" size={17} color={focused ? colors.accentIcon : colors.textSecondary} />
          )}
        />

        <VariantsSection variants={variants} disabled={isSubmitting} onChange={setVariants} />

        {selectedProduct && onSetActive ? (
          <View testID="p31a-visibility" style={styles.settingRow}>
            <View style={styles.settingCopy}>
              <Text style={[typography.micro, styles.fieldLabel, { color: colors.textPrimary }]}>Catálogo</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>
                {selectedProduct.isActive === false ? 'Oculto: los compradores no lo ven.' : 'Visible para los compradores.'}
              </Text>
            </View>
            <TextAction
              testID="p31a-visibility-toggle"
              label={selectedProduct.isActive === false ? 'Mostrar' : 'Ocultar'}
              accessibilityLabel={selectedProduct.isActive === false ? 'Mostrar en el catálogo' : 'Ocultar del catálogo'}
              disabled={isSubmitting || uiState === 'offline'}
              onPress={() => (selectedProduct.isActive === false ? void onSetActive(selectedProduct.id, true) : setHiding(selectedProduct))}
            />
          </View>
        ) : null}

        <View testID="p31a-reservation" style={styles.settingRow}>
          <View style={styles.settingCopy}>
            <Text style={[typography.micro, styles.fieldLabel, { color: colors.textPrimary }]}>Reserva</Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>
              {!selectedProduct
                ? 'Guarda el producto para configurar su reserva.'
                : hasUnsavedChanges
                  ? 'Guarda los cambios antes de configurar la reserva.'
                  : selectedProduct.reservationEnabled
                    ? 'Activa. El abono se cambia aparte.'
                    : 'Inactiva. Se activa al definir el abono.'}
            </Text>
          </View>
          {selectedProduct && onOpenReservationRules ? (
            <TextAction testID="p31a-open-rules" label="Configurar" accessibilityLabel="Configurar condiciones de reserva" disabled={isSubmitting || hasUnsavedChanges} onPress={() => onOpenReservationRules(selectedProduct.id)} />
          ) : null}
        </View>
        <SwitchSettingRow
          title="Producto personalizado"
          description="Activa esta opción si se fabrica o adapta a solicitud."
          value={isCustom}
          disabled={isSubmitting}
          onValueChange={setIsCustom}
          switchTestID="p31a-custom-switch"
          accessibilityLabel="Producto personalizado"
        />

        {isCustom ? (
          <>
            <GlassTextField
              testID="p31a-preparation-time-input"
              label="Tiempo de preparación"
              value={tiempoPreparacion}
              onChangeText={setTiempoPreparacion}
              placeholder="5 a 7 días hábiles"
              editable={!isSubmitting}
              leadingIcon={(focused) => (
                <Icon name="clock" size={18} color={focused ? colors.accentIcon : colors.textSecondary} />
              )}
            />
            <Text style={[typography.micro, { color: colors.textSecondary }]}>
              Informa el tiempo estimado de elaboración antes de publicar.
            </Text>
          </>
        ) : null}

        <ProductImageSection
          primaryImage={images[0]}
          disabled={isSubmitting}
          onAddSample={addSampleImage}
        />

        {message ? (
          <Text
            testID="p31a-form-message"
            accessibilityLiveRegion="polite"
            style={[
              typography.micro,
              {
                color:
                  message.startsWith('Producto guardado') || message.startsWith('Imagen')
                    ? colors.statusSuccess
                    : colors.statusDanger,
              },
            ]}
          >
            {message}
          </Text>
        ) : null}

        <Button
          testID="p31a-save"
          label={selectedProduct ? 'Guardar cambios' : 'Publicar producto'}
          isSubmitting={isSubmitting}
          disabled={isSubmitting || stockText.trim() === ''}
          onPress={() => void handleSave()}
          fullWidth
          style={styles.saveButton}
        />
      </SurfaceCard>
      <HideProductSheet product={hiding} onClose={() => setHiding(null)} onConfirm={async (productId) => onSetActive?.(productId, false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[4] },
  loading: { gap: SPACING[3] },
  pageHeading: { gap: 4 },
  productPicker: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chipScroll: { flex: 1, minWidth: 0 },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingCopy: { flex: 1, minWidth: 0, gap: 2 },
  productChips: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingEnd: 4 },
  formCard: { padding: 14, gap: 10 },
  twoFields: { flexDirection: 'row', gap: 10 },
  twoFieldsStack: { flexDirection: 'column' },
  halfField: { flex: 1, minWidth: 0 },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontWeight: '600' },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  saveButton: { minHeight: 50 },
});
