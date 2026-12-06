import audifonosProXImg from '../../assets/products/audifonos-pro-x.webp';
import cargadorGanImg from '../../assets/products/cargador-gan.webp';
import controlGamingImg from '../../assets/products/control-gaming.webp';
import heroAudioDarkImg from '../../assets/products/hero-audio-dark.webp';
import heroAudioImg from '../../assets/products/hero-audio.webp';
import heroTechDarkImg from '../../assets/products/hero-tech-dark.webp';
import heroTechImg from '../../assets/products/hero-tech.webp';
import heroWorkspaceDarkImg from '../../assets/products/hero-workspace-dark.webp';
import heroWorkspaceImg from '../../assets/products/hero-workspace.webp';
import laptopZ15Img from '../../assets/products/laptop-z15.webp';
import smartphoneNovaImg from '../../assets/products/smartphone-nova.webp';
import smartwatchMinimalImg from '../../assets/products/smartwatch-minimal.webp';
import sneakersBlancosImg from '../../assets/products/sneakers-blancos.webp';
import tabletStudioImg from '../../assets/products/tablet-studio.webp';
import type {
  Category,
  CategoryId,
  HeroSlide,
  Product,
  WithdrawalPolicy,
} from '../types/domain';

const STANDARD_WITHDRAWAL_POLICY: WithdrawalPolicy = {
  isEligible: true,
  businessDaysWindow: 5,
  maxRefundCalendarDays: 15,
  requiresPhysicalReturn: true,
  isPersonalizedException: false,
  legalNotice:
    'Tienes 5 días hábiles desde la entrega para ejercer el derecho de retracto, con reembolso en máximo 15 días calendario previa devolución física del producto en las mismas condiciones recibidas.',
};

const PERSONALIZED_WITHDRAWAL_POLICY: WithdrawalPolicy = {
  isEligible: false,
  businessDaysWindow: 0,
  maxRefundCalendarDays: 15,
  requiresPhysicalReturn: false,
  isPersonalizedException: true,
  tiempoPreparacion: '5 a 7 días hábiles',
  legalNotice:
    'Producto personalizado confeccionado a medida (tiempo de preparación de 5 a 7 días hábiles). Conforme al artículo 47 numeral 3 de la Ley 1480 de 2011, este bien no aplica para derecho de retracto; conserva garantía legal por calidad o idoneidad.',
};

/** 3 slides editoriales manuales para P01 (sin auto-rotación, WCAG 2.2.2) */
export const MOCK_HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 'hero-slide-1',
    eyebrow: 'Selección ZENVU',
    title: 'Tecnología que va contigo',
    subtitle:
      'Hasta 14% de descuento en productos seleccionados con envío rápido.',
    ctaLabel: 'Ver',
    targetProductId: 'prod-audifonos-pro-x',
    targetCategoryId: 'audio',
    media: {
      id: 'hero-media-1',
      source: heroTechImg,
      darkSource: heroTechDarkImg,
      alt: 'Audífonos negros mate y portátil sobre pedestales arquitectónicos de estudio',
      aspectRatio: '16/10',
      fitMode: 'cover',
      width: 800,
      height: 500,
    },
  },
  {
    id: 'hero-slide-2',
    eyebrow: 'Edición estudio',
    title: 'Potencia sobria para cada proyecto',
    subtitle:
      'Portátiles y tablets con garantía directa y respaldo de vendedores verificados.',
    ctaLabel: 'Ver',
    targetProductId: 'prod-laptop-z15',
    targetCategoryId: 'laptops',
    media: {
      id: 'hero-media-2',
      source: heroWorkspaceImg,
      darkSource: heroWorkspaceDarkImg,
      alt: 'Portátil y tablet de estudio sobre pedestal arquitectónico neutro',
      aspectRatio: '16/10',
      fitMode: 'cover',
      width: 800,
      height: 500,
    },
  },
  {
    id: 'hero-slide-3',
    eyebrow: 'Sonido preciso',
    title: 'Calma acústica en cada detalle',
    subtitle:
      'Cancelación activa adaptable y autonomía real para jornadas continuas.',
    ctaLabel: 'Ver',
    targetProductId: 'prod-audifonos-pro-x',
    targetCategoryId: 'audio',
    media: {
      id: 'hero-media-3',
      source: heroAudioImg,
      darkSource: heroAudioDarkImg,
      alt: 'Audífonos circumaurales y smartwatch minimalista sobre pedestal de estudio',
      aspectRatio: '16/10',
      fitMode: 'cover',
      width: 800,
      height: 500,
    },
  },
] as const;

/** Catálogo público semilla es-CO con cumplimiento íntegro de Ley 1480/2011 y Ley 2439/2024 */
export const MOCK_PRODUCTS: readonly Product[] = [
  {
    id: 'prod-laptop-z15',
    slug: 'laptop-gaming-z15-rtx-4060',
    name: 'Laptop Gaming Z15',
    detailTitle: 'Laptop Gaming Z15 RTX 4060',
    shortDescription:
      'Chasis de aluminio anodizado, pantalla 15.6 pulgadas 165 Hz y gráficos RTX 4060.',
    description:
      'Diseñada para creación avanzada, desarrollo y sesiones exigentes sin ruido innecesario. Incorpora procesador de alto rendimiento, 16 GB de memoria RAM, SSD de 1 TB y refrigeración silenciosa calibrada en cuerpo grafito mate.',
    categoryId: 'laptops',
    categoryLabel: 'Laptops',
    secondaryCategoryIds: ['gaming'],
    priceCop: 4199000,
    originalPriceCop: 4899000,
    discountPercent: 14,
    includesIva: true,
    shippingCostCop: 0,
    rating: 4.9,
    reviewCount: 227,
    stockAvailable: 12,
    availabilityStatus: 'available',
    isFeatured: true,
    isPersonalized: false,
    media: [
      {
        id: 'media-laptop-z15-1',
        source: laptopZ15Img,
        alt: 'Portátil Laptop Gaming Z15 abierto en ángulo tres cuartos con acabado carbón',
        aspectRatio: '4/3',
        fitMode: 'contain',
        width: 720,
        height: 540,
      },
      {
        id: 'media-laptop-z15-2',
        source: heroWorkspaceImg,
        darkSource: heroWorkspaceDarkImg,
        alt: 'Vista editorial del portátil Laptop Gaming Z15 sobre pedestal neutro',
        aspectRatio: '4/3',
        fitMode: 'cover',
        width: 800,
        height: 500,
      },
    ],
    seller: {
      id: 'seller-tecnoandes',
      commercialName: 'TecnoAndes S.A.S.',
      city: 'Bogotá D.C.',
      verified: true,
      verificationLabel: 'Vendedor verificado',
      maxDeliveryCalendarDays: 8,
      deliveryPromiseText:
        'Hasta 5 días hábiles (máximo 8 días calendario; tope legal 30 días)',
      withdrawalPolicy: STANDARD_WITHDRAWAL_POLICY,
    },
    specs: [
      { label: 'Gráficos', value: 'RTX 4060 8 GB' },
      { label: 'Memoria', value: '16 GB RAM · 1 TB SSD' },
      { label: 'Pantalla', value: '15.6 pulgadas IPS antirreflejo' },
      { label: 'Garantía', value: '12 meses en Colombia' },
    ],
  },
  {
    id: 'prod-audifonos-pro-x',
    slug: 'audifonos-pro-x',
    name: 'Audífonos Pro X',
    shortDescription:
      'Cancelación activa híbrida ANC, hasta 40 horas de autonomía y almohadillas suaves.',
    description:
      'Audífonos circumaurales de estudio con cancelación activa adaptable y micrófonos de haz para llamadas nítidas. Estructura ligera de aluminio cepillado, conexión multipunto y carga rápida por USB.',
    categoryId: 'audio',
    categoryLabel: 'Audio',
    secondaryCategoryIds: ['accesorios'],
    priceCop: 899000,
    originalPriceCop: 1020000,
    discountPercent: 12,
    includesIva: true,
    shippingCostCop: 0,
    rating: 4.8,
    reviewCount: 1024,
    stockAvailable: 24,
    availabilityStatus: 'available',
    isFeatured: true,
    isPersonalized: false,
    media: [
      {
        id: 'media-audifonos-1',
        source: audifonosProXImg,
        alt: 'Audífonos Pro X en acabado negro mate con diadema minimalista',
        aspectRatio: '4/3',
        fitMode: 'contain',
        width: 720,
        height: 540,
      },
      {
        id: 'media-audifonos-2',
        source: heroAudioImg,
        darkSource: heroAudioDarkImg,
        alt: 'Audífonos Pro X sobre superficie arquitectónica de estudio',
        aspectRatio: '4/3',
        fitMode: 'cover',
        width: 800,
        height: 500,
      },
    ],
    seller: {
      id: 'seller-sonora-co',
      commercialName: 'Sonora Estudio Colombia S.A.S.',
      city: 'Medellín',
      verified: true,
      verificationLabel: 'Vendedor verificado',
      maxDeliveryCalendarDays: 7,
      deliveryPromiseText:
        'Hasta 4 días hábiles (máximo 7 días calendario; tope legal 30 días)',
      withdrawalPolicy: STANDARD_WITHDRAWAL_POLICY,
    },
    specs: [
      { label: 'Cancelación', value: 'ANC híbrida adaptable' },
      { label: 'Autonomía', value: 'Hasta 40 horas continuas' },
      { label: 'Conectividad', value: 'Multipunto inalámbrico y USB' },
    ],
  },
  {
    id: 'prod-smartwatch-minimal',
    slug: 'smartwatch-minimal-titanio',
    name: 'Smartwatch Minimal',
    shortDescription:
      'Caja de titanio mate, pantalla OLED siempre activa y GPS de doble banda.',
    description:
      'Reloj inteligente de perfil limpio pensado para seguimiento diario de salud, entrenamiento y notificaciones sin distracciones. Resistencia al agua IP68, sensores biométricos precisos y hasta 7 días de batería.',
    categoryId: 'wearables',
    categoryLabel: 'Wearables',
    secondaryCategoryIds: ['accesorios', 'uso-cotidiano'],
    priceCop: 749000,
    originalPriceCop: 915000,
    discountPercent: 18,
    includesIva: true,
    shippingCostCop: 0,
    rating: 4.8,
    reviewCount: 318,
    stockAvailable: 15,
    availabilityStatus: 'available',
    isFeatured: true,
    isPersonalized: false,
    media: [
      {
        id: 'media-smartwatch-1',
        source: smartwatchMinimalImg,
        alt: 'Smartwatch Minimal con caja carbón mate y pulso de fluoroelastómero',
        aspectRatio: '4/3',
        fitMode: 'contain',
        width: 720,
        height: 540,
      },
    ],
    seller: {
      id: 'seller-pulso-norte',
      commercialName: 'Pulso Norte Tecnología S.A.S.',
      city: 'Bogotá D.C.',
      verified: true,
      verificationLabel: 'Vendedor verificado',
      maxDeliveryCalendarDays: 9,
      deliveryPromiseText:
        'Hasta 6 días hábiles (máximo 9 días calendario; tope legal 30 días)',
      withdrawalPolicy: STANDARD_WITHDRAWAL_POLICY,
    },
    specs: [
      { label: 'Pantalla', value: 'OLED 1.43 pulgadas con cristal zafiro' },
      { label: 'Resistencia', value: 'IP68 hasta 50 metros' },
      { label: 'Navegación', value: 'GPS doble banda y NFC' },
    ],
  },
  {
    id: 'prod-control-pro-gaming',
    slug: 'control-pro-gaming-inalambrico',
    name: 'Control Pro Gaming',
    detailTitle: 'Control Pro Gaming inalámbrico',
    shortDescription:
      'Gatillos de precisión con efecto Hall, baja latencia y agarre texturizado mate.',
    description:
      'Control ergonómico compatible con consola, computador y dispositivos móviles. Incorpora sensores magnéticos libres de deriva, botones traseros programables y batería recargable de larga duración.',
    categoryId: 'gaming',
    categoryLabel: 'Gaming',
    secondaryCategoryIds: ['accesorios'],
    priceCop: 359000,
    originalPriceCop: 399000,
    discountPercent: 10,
    includesIva: true,
    shippingCostCop: 14900,
    rating: 4.7,
    reviewCount: 194,
    stockAvailable: 19,
    availabilityStatus: 'available',
    isFeatured: true,
    isPersonalized: false,
    media: [
      {
        id: 'media-control-1',
        source: controlGamingImg,
        alt: 'Control Pro Gaming inalámbrico en color carbón mate visto de frente',
        aspectRatio: '4/3',
        fitMode: 'contain',
        width: 720,
        height: 540,
      },
    ],
    seller: {
      id: 'seller-arena-sur',
      commercialName: 'Arena Sur Periféricos S.A.S.',
      city: 'Cali',
      verified: true,
      verificationLabel: 'Vendedor verificado',
      maxDeliveryCalendarDays: 8,
      deliveryPromiseText:
        'Hasta 5 días hábiles (máximo 8 días calendario; tope legal 30 días)',
      withdrawalPolicy: STANDARD_WITHDRAWAL_POLICY,
    },
    specs: [
      { label: 'Sensores', value: 'Palancas y gatillos con efecto Hall' },
      { label: 'Batería', value: 'Hasta 28 horas por carga' },
      { label: 'Conexión', value: 'Receptor inalámbrico y cable USB' },
    ],
  },
  {
    id: 'prod-sneakers-blancos',
    slug: 'sneakers-premium-blancos-taller',
    name: 'Sneakers Premium Blancos edición taller',
    shortDescription:
      'Cuero curtido vegetal hecho bajo pedido con iniciales grabadas y plantilla ergonómica.',
    description:
      'Calzado minimalista ensamblado a mano en taller colombiano bajo especificaciones de talla y grabado personalizado. Suela cosida de caucho natural de alta durabilidad y forro transpirable para uso cotidiano.',
    categoryId: 'uso-cotidiano',
    categoryLabel: 'Uso cotidiano',
    priceCop: 429000,
    originalPriceCop: 505000,
    discountPercent: 15,
    includesIva: true,
    shippingCostCop: 0,
    rating: 4.9,
    reviewCount: 142,
    stockAvailable: 8,
    availabilityStatus: 'available',
    isFeatured: true,
    isPersonalized: true,
    tiempoPreparacion: '5 a 7 días hábiles',
    media: [
      {
        id: 'media-sneakers-1',
        source: sneakersBlancosImg,
        alt: 'Sneakers Premium Blancos minimalistas en perfil lateral sobre fondo limpio',
        aspectRatio: '4/3',
        fitMode: 'contain',
        width: 720,
        height: 540,
      },
    ],
    seller: {
      id: 'seller-taller-albor',
      commercialName: 'Taller Albor Calzado S.A.S.',
      city: 'Bucaramanga',
      verified: true,
      verificationLabel: 'Vendedor verificado',
      maxDeliveryCalendarDays: 15,
      deliveryPromiseText:
        'Preparación de 5 a 7 días hábiles + envío (máximo 15 días calendario; tope legal 30 días)',
      withdrawalPolicy: PERSONALIZED_WITHDRAWAL_POLICY,
    },
    specs: [
      { label: 'Confección', value: 'Personalizado bajo pedido' },
      { label: 'Tiempo de preparación', value: '5 a 7 días hábiles' },
      { label: 'Material', value: 'Cuero natural y suela cosida' },
    ],
  },
  {
    id: 'prod-smartphone-nova',
    slug: 'smartphone-nova-5g-256gb',
    name: 'Smartphone Nova 5G 256 GB',
    shortDescription:
      'Pantalla OLED 120 Hz, cámara principal estabilizada de 50 megapíxeles y cuerpo sellado.',
    description:
      'Teléfono desbloqueado homologado para redes móviles en Colombia. Combina pantalla OLED nítida bajo luz solar, batería para toda la jornada, carga rápida y actualizaciones de seguridad garantizadas.',
    categoryId: 'smartphones',
    categoryLabel: 'Smartphones',
    secondaryCategoryIds: ['wearables'],
    priceCop: 2499000,
    originalPriceCop: 2808000,
    discountPercent: 11,
    includesIva: true,
    shippingCostCop: 0,
    rating: 4.8,
    reviewCount: 412,
    stockAvailable: 9,
    availabilityStatus: 'available',
    isFeatured: true,
    isPersonalized: false,
    media: [
      {
        id: 'media-smartphone-1',
        source: smartphoneNovaImg,
        alt: 'Smartphone Nova 5G de frente con biseles delgados y pantalla OLED activa',
        aspectRatio: '4/3',
        fitMode: 'contain',
        width: 720,
        height: 540,
      },
    ],
    seller: {
      id: 'seller-tecnoandes',
      commercialName: 'TecnoAndes S.A.S.',
      city: 'Bogotá D.C.',
      verified: true,
      verificationLabel: 'Vendedor verificado',
      maxDeliveryCalendarDays: 8,
      deliveryPromiseText:
        'Hasta 5 días hábiles (máximo 8 días calendario; tope legal 30 días)',
      withdrawalPolicy: STANDARD_WITHDRAWAL_POLICY,
    },
    specs: [
      { label: 'Almacenamiento', value: '256 GB internos' },
      { label: 'Pantalla', value: 'OLED 6.5 pulgadas HDR' },
      { label: 'Resistencia', value: 'Certificación IP68' },
    ],
  },
  {
    id: 'prod-tablet-studio',
    slug: 'tablet-studio-11-oled',
    name: 'Tablet Studio 11 OLED',
    shortDescription:
      'Panel OLED calibrado de 11 pulgadas, compatibilidad con lápiz óptico y peso ultraligero.',
    description:
      'Herramienta versátil para lectura técnica, bocetos de diseño y trabajo móvil. Integra cuatro altavoces balanceados, cuerpo metálico unibody de 5.8 milímetros y batería optimizada para jornadas fuera de oficina.',
    categoryId: 'laptops',
    categoryLabel: 'Laptops',
    secondaryCategoryIds: ['smartphones'],
    priceCop: 1899000,
    includesIva: true,
    shippingCostCop: 0,
    rating: 4.7,
    reviewCount: 96,
    stockAvailable: 6,
    availabilityStatus: 'available',
    isFeatured: true,
    isPersonalized: false,
    media: [
      {
        id: 'media-tablet-1',
        source: tabletStudioImg,
        alt: 'Tablet Studio 11 OLED acompañada de lápiz óptico minimalista',
        aspectRatio: '4/3',
        fitMode: 'contain',
        width: 720,
        height: 540,
      },
    ],
    seller: {
      id: 'seller-kubo-digital',
      commercialName: 'Kubo Digital Medellín S.A.S.',
      city: 'Medellín',
      verified: true,
      verificationLabel: 'Vendedor verificado',
      maxDeliveryCalendarDays: 9,
      deliveryPromiseText:
        'Hasta 6 días hábiles (máximo 9 días calendario; tope legal 30 días)',
      withdrawalPolicy: STANDARD_WITHDRAWAL_POLICY,
    },
    specs: [
      { label: 'Pantalla', value: '11 pulgadas OLED de alta precisión' },
      { label: 'Memoria', value: '8 GB RAM · 256 GB almacenamiento' },
      { label: 'Peso', value: '465 gramos en chasis de aluminio' },
    ],
  },
  {
    id: 'prod-cargador-gan',
    slug: 'cargador-rapido-gan-100w',
    name: 'Cargador rápido GaN 100 W multipuerto',
    shortDescription:
      'Tres puertos USB de carga inteligente con protección térmica para portátil y teléfono.',
    description:
      'Bloque compacto de nitruro de galio diseñado para reemplazar múltiples adaptadores de viaje y escritorio. Distribuye hasta 100 vatios de forma segura con clavijas plegables y control activo de temperatura.',
    categoryId: 'accesorios',
    categoryLabel: 'Accesorios',
    secondaryCategoryIds: ['uso-cotidiano'],
    priceCop: 189900,
    includesIva: true,
    shippingCostCop: null,
    rating: 4.9,
    reviewCount: 531,
    stockAvailable: 32,
    availabilityStatus: 'available',
    isFeatured: true,
    isPersonalized: false,
    media: [
      {
        id: 'media-cargador-1',
        source: cargadorGanImg,
        alt: 'Cargador rápido GaN 100 W compacto con clavija plegable minimalista',
        aspectRatio: '4/3',
        fitMode: 'contain',
        width: 720,
        height: 540,
      },
    ],
    seller: {
      id: 'seller-energia-pura',
      commercialName: 'Energía Pura Accesorios S.A.S.',
      city: 'Barranquilla',
      verified: true,
      verificationLabel: 'Vendedor verificado',
      maxDeliveryCalendarDays: 8,
      deliveryPromiseText:
        'Hasta 5 días hábiles (máximo 8 días calendario; tope legal 30 días)',
      withdrawalPolicy: STANDARD_WITHDRAWAL_POLICY,
    },
    specs: [
      { label: 'Potencia máxima', value: '100 vatios salida combinada' },
      { label: 'Puertos', value: '3 salidas USB con reparto inteligente' },
      { label: 'Seguridad', value: 'Protección contra sobrecarga térmica' },
    ],
  },
] as const;

function countProductsInCategory(categoryId: CategoryId): number {
  if (categoryId === 'all') {
    return MOCK_PRODUCTS.length;
  }
  return MOCK_PRODUCTS.filter(
    (product) =>
      product.categoryId === categoryId ||
      (product.secondaryCategoryIds?.includes(categoryId) ?? false),
  ).length;
}

/**
 * Categorías unificadas para P01 (5 curadas en inicio) y P02 (chips de catálogo público).
 * `productCount` se calcula dinámicamente sobre `MOCK_PRODUCTS` para evitar desincronizaciones.
 */
export const MOCK_CATEGORIES: readonly Category[] = [
  {
    id: 'all',
    label: 'Todos',
    icon: 'grid',
    productCount: countProductsInCategory('all'),
    featuredInHome: false,
    featuredInCatalog: true,
  },
  {
    id: 'wearables',
    label: 'Wearables',
    icon: 'watch',
    productCount: countProductsInCategory('wearables'),
    featuredInHome: true,
    featuredInCatalog: false,
  },
  {
    id: 'laptops',
    label: 'Laptops',
    icon: 'laptop',
    productCount: countProductsInCategory('laptops'),
    featuredInHome: true,
    featuredInCatalog: true,
  },
  {
    id: 'smartphones',
    label: 'Smartphones',
    icon: 'smartphone',
    productCount: countProductsInCategory('smartphones'),
    featuredInHome: false,
    featuredInCatalog: true,
  },
  {
    id: 'gaming',
    label: 'Gaming',
    icon: 'gamepad',
    productCount: countProductsInCategory('gaming'),
    featuredInHome: true,
    featuredInCatalog: false,
  },
  {
    id: 'audio',
    label: 'Audio',
    icon: 'headphones',
    productCount: countProductsInCategory('audio'),
    featuredInHome: true,
    featuredInCatalog: false,
  },
  {
    id: 'accesorios',
    label: 'Accesorios',
    icon: 'accessories',
    productCount: countProductsInCategory('accesorios'),
    featuredInHome: true,
    featuredInCatalog: true,
  },
  {
    id: 'uso-cotidiano',
    label: 'Uso cotidiano',
    icon: 'everyday',
    productCount: countProductsInCategory('uso-cotidiano'),
    featuredInHome: false,
    featuredInCatalog: true,
  },
] as const;
